import { useRef, useState } from 'react'
import { useSesion } from '@/features/auth/hooks/use-sesion'
import { consultarHistorialApi } from '@/features/ventas/api/consultar-historial-api'
import { consultarVentaApi } from '@/features/ventas/api/consultar-venta-api'
import { registrarVentaApi } from '@/features/ventas/api/registrar-venta-api'
import { CANTIDAD_POR_PAGINA_HISTORIAL } from '@/features/ventas/config/reglas-venta'
import { convertirDetalleApiAComprobanteConDeuda } from '@/features/ventas/deudores/api/convertir-detalle-api-a-comprobante-con-deuda'
import {
  consultarCobroApi,
  consultarEstadoCuentaApi,
  registrarCobroApi,
} from '@/features/ventas/deudores/api/cuentas-corrientes-api'
import {
  AVISO_COMPROBANTE_PAGO_INCIERTO,
  AVISO_COMPROBANTE_PAGO_NO_REGISTRADO,
  MENSAJE_COMPROBANTE_PENDIENTE,
  MENSAJE_FIADO_INCIERTO,
  MENSAJE_FIADO_NO_ENCONTRADO_TRAS_FALLO,
  MENSAJE_PAGO_INICIAL_INCIERTO,
  MENSAJE_PAGO_INICIAL_NO_REGISTRADO,
} from '@/features/ventas/deudores/config/mensajes-deudores'
import { useDeudaVenta } from '@/features/ventas/deudores/hooks/use-deuda-venta'
import type { RegistrarCobroRequest } from '@/features/ventas/deudores/types/api-deudores'
import type { CobroDeudorRegistrado } from '@/features/ventas/deudores/types/cobro-deudor'
import type { ComprobanteConDeuda } from '@/features/ventas/deudores/types/comprobante-con-deuda'
import type { Deudor } from '@/features/ventas/deudores/types/deudor'
import type {
  EstadoConfirmacionConDeuda,
  EstadoPagoConDeuda,
  FechaEstimadaPago,
  FormaPagoAhora,
  PropiedadesPagoConDeuda,
} from '@/features/ventas/deudores/types/pago-con-deuda'
import { calcularResumenPagoConDeuda } from '@/features/ventas/deudores/utils/calcular-resumen-pago-con-deuda'
import { evaluarPagoConDeuda } from '@/features/ventas/deudores/utils/evaluar-pago-con-deuda'
import { obtenerFechaHoy } from '@/features/ventas/deudores/utils/fechas-estimadas'
import { completarCobroConsultado } from '@/features/ventas/deudores/utils/armar-recibo-cobro-deudor'
import { traducirErrorAltaFiado, traducirErrorCobro } from '@/features/ventas/deudores/utils/traducir-error-deudores'
import {
  buscarFiadoRegistrado,
  verificarCobroEnFicha,
} from '@/features/ventas/deudores/utils/verificar-resultado-deuda'
import type { PropiedadesCobroRegistrarVenta } from '@/features/ventas/types/cobro'
import type { SolicitudVenta, PagoSolicitud } from '@/features/ventas/types/solicitud-venta'
import type {
  ArticuloCarrito,
  CanalVenta,
  DatosEnvioCargados,
  ErroresDatosEnvio,
  TipoEntrega,
} from '@/features/ventas/types/venta'
import {
  calcularAjusteBasisPoints,
  calcularBaseDesdeMontoFinalCentavos,
  calcularMontoFinalCentavos,
  convertirCentavosAPesos,
  convertirPesosACentavos,
} from '@/features/ventas/utils/calcular-centavos'
import { construirDatosEnvioSolicitud } from '@/features/ventas/utils/construir-datos-envio-solicitud'
import { describirSiguientePaso } from '@/features/ventas/deudores/utils/describir-siguiente-paso'
import { buscarDatoEnvioFaltante } from '@/features/ventas/utils/validar-datos-envio'
import { construirResumenConfirmacionVenta } from '@/features/ventas/utils/construir-resumen-confirmacion-venta'
import { FILTROS_HISTORIAL_VACIOS } from '@/features/ventas/utils/contar-filtros-activos'

/** Lo que necesita el pago con deuda de la venta en curso. */
interface OpcionesPagoConDeuda {
  articulos: ArticuloCarrito[]
  /** null hasta que el vendedor lo elige; sin el no se puede confirmar. */
  canalVenta: CanalVenta | null
  /** null hasta que el vendedor la elige; sin ella no se puede confirmar. */
  tipoEntrega: TipoEntrega | null
  /** Tal como los cargo el vendedor en el cobro; aca se recortan y se descartan con Retiro. Hay datos personales. */
  datosEnvio: DatosEnvioCargados
  /** Valida los datos del envio antes de confirmar: true si se puede seguir, false si hay algo que corregir. */
  validarDatosEnvio: () => boolean
  /** Marca en la entrega lo que el back rechazo de los datos del envio. */
  alRechazarDatosEnvio: (errores: ErroresDatosEnvio) => void
  /** El cobro de siempre: de el salen los medios, el descuento manual y el pago mixto. No se modifica. */
  propiedadesCobro: PropiedadesCobroRegistrarVenta
  /** Registra la venta de contado contra el back real. */
  confirmarCobro: () => Promise<void>
  /** Borra el mensaje de un rechazo del back de la venta de contado, al cerrar la confirmacion. */
  descartarRechazoEnvio: () => void
  /** Descarta la venta en curso y vuelve al carrito vacio: lo usa quien ya no puede reenviarla sin riesgo. */
  alAbandonarVenta: () => void
  /** El fiado ya esta guardado en el back, o no se puede saber: ese carrito no se debe volver a registrar. */
  alGuardarVenta: () => void
}

/** Monto que el vendedor escribio en "Cobrar ahora"; vale solo para el importe con el que se escribio. */
interface MontoAhoraEscrito {
  monto: number | null
  importeVentaCentavos: number
}

/**
 * Paso de pago de Registrar Venta con deuda. La forma de pago responde "con que paga ahora"; lo que no se paga
 * queda como deuda. Reutiliza el cobro de siempre para los medios, el descuento y el pago mixto, y solo agrega lo
 * nuevo: el monto parcial, "Fiar todo", el deudor y la fecha estimada.
 *
 * Toda venta, de contado o con deuda, pasa por la misma confirmacion: el boton de pago solo la abre, y recien al
 * confirmar ahi se registra. Una venta de contado se registra con el cobro real de siempre. Una venta con deuda son DOS llamadas, que no son
 * atomicas: (1) POST /api/ventas con pagos vacios, el deudor y la fecha estimada; (2) si se pago algo ahora,
 * POST /api/cuentas-corrientes/:idDeudor/cobros con ese fiado y los medios. Si el paso 1 funciona y el paso 2 falla, la
 * venta YA existe como deuda total: nunca se reenvia el POST de la venta, solo se reintenta el pago (o se sigue sin el).
 */
export function usePagoConDeuda({
  articulos,
  canalVenta,
  tipoEntrega,
  datosEnvio,
  validarDatosEnvio,
  alRechazarDatosEnvio,
  propiedadesCobro,
  confirmarCobro,
  descartarRechazoEnvio,
  alAbandonarVenta,
  alGuardarVenta,
}: OpcionesPagoConDeuda) {
  const { cliente } = useSesion()
  const deuda = useDeudaVenta()
  const { estadoCobro } = propiedadesCobro

  // --- ESTADOS ---
  const [fiarTodo, setFiarTodo] = useState(false)
  const [montoAhoraEscrito, setMontoAhoraEscrito] = useState<MontoAhoraEscrito | null>(null)
  const [estadoConfirmacionLocal, setEstadoConfirmacion] = useState<EstadoConfirmacionConDeuda>({ fase: 'cerrada' })
  const [comprobante, setComprobante] = useState<ComprobanteConDeuda | null>(null)
  // Refs y no estados: lo que ya paso en el back no se puede deshacer, y un segundo toque puede llegar antes del
  // siguiente render. Mientras alguno este cargado, el POST de la venta no vuelve a salir.
  const envioEnCursoRef = useRef(false)
  const idFiadoRegistradoRef = useRef<number | null>(null)
  const ventaInciertaRef = useRef(false)
  const cobroInicialRef = useRef<CobroDeudorRegistrado | null>(null)
  /** Aviso del comprobante cuando se sigue sin el pago inicial; null mientras no se haya decidido. */
  const avisoPagoDescartadoRef = useRef<string | null>(null)

  // --- CALCULOS ---
  const formaPago: FormaPagoAhora | null =
    estadoCobro.formaPago === null ? null : estadoCobro.formaPago === 'mixto' ? 'mixto' : 'unico'
  const importeVentaCentavos =
    convertirPesosACentavos(estadoCobro.resumen.subtotalProductos) -
    convertirPesosACentavos(estadoCobro.resumen.montoDescuentoManual)
  const medioUnico = estadoCobro.mediosDisponibles.find(
    (medio) => medio.idMedioPago === estadoCobro.idMedioSeleccionado,
  )

  // Por defecto se cobra todo; el monto escrito deja de valer si cambio el importe (por ejemplo, por un descuento)
  const montoEscritoVigente =
    montoAhoraEscrito !== null && montoAhoraEscrito.importeVentaCentavos === importeVentaCentavos
      ? montoAhoraEscrito
      : null
  const montoAhoraUnico = montoEscritoVigente ? montoEscritoVigente.monto : convertirCentavosAPesos(importeVentaCentavos)

  const pagadoAhoraBaseCentavos = (() => {
    if (fiarTodo) return 0
    // Sin forma de pago todavia no se decidio dejar nada a deber: se muestra el total, sin deuda
    if (formaPago === null) return importeVentaCentavos
    if (formaPago === 'unico') return convertirPesosACentavos(montoAhoraUnico ?? 0)
    return estadoCobro.lineasPagoMixto.reduce(
      (acumulado, linea) => acumulado + convertirPesosACentavos(linea.montoACubrir ?? 0),
      0,
    )
  })()
  const ajusteMediosPagoCentavos = (() => {
    if (fiarTodo) return 0
    if (formaPago === 'unico') {
      return medioUnico
        ? calcularMontoFinalCentavos(pagadoAhoraBaseCentavos, calcularAjusteBasisPoints(medioUnico)) -
            pagadoAhoraBaseCentavos
        : 0
    }
    return estadoCobro.lineasPagoMixto.reduce(
      (acumulado, linea) => acumulado + convertirPesosACentavos(linea.montoAjuste),
      0,
    )
  })()

  const resumen = calcularResumenPagoConDeuda({
    subtotalProductosCentavos: convertirPesosACentavos(estadoCobro.resumen.subtotalProductos),
    montoDescuentoManualCentavos: convertirPesosACentavos(estadoCobro.resumen.montoDescuentoManual),
    pagadoAhoraBaseCentavos,
    ajusteMediosPagoCentavos,
  })
  const cobradoAhoraCentavos = pagadoAhoraBaseCentavos + ajusteMediosPagoCentavos
  // Los campos de monto muestran lo que se cobra (base mas ajuste del medio); lo que se guarda y viaja es la base
  const ajusteMedioUnicoBasisPoints = medioUnico ? calcularAjusteBasisPoints(medioUnico) : 0
  const montoAhoraMostrado =
    montoAhoraUnico === null
      ? null
      : convertirCentavosAPesos(
          calcularMontoFinalCentavos(convertirPesosACentavos(montoAhoraUnico), ajusteMedioUnicoBasisPoints),
        )
  const montoMaximoUnicoCentavos = calcularMontoFinalCentavos(importeVentaCentavos, ajusteMedioUnicoBasisPoints)
  const restanteBaseMixtoCentavos = Math.max(importeVentaCentavos - pagadoAhoraBaseCentavos, 0)
  // Lo que el atajo suma a cada linea: cuanto crece su monto final al agregarle el restante en base
  const restanteFinalPorMedio: Record<number, number> = Object.fromEntries(
    estadoCobro.lineasPagoMixto.flatMap((linea) => {
      const medio = estadoCobro.mediosDisponibles.find((candidato) => candidato.idMedioPago === linea.idMedioPago)
      if (!medio || restanteBaseMixtoCentavos === 0) return []
      const ajusteBasisPoints = calcularAjusteBasisPoints(medio)
      const baseLineaCentavos = convertirPesosACentavos(linea.montoACubrir ?? 0)
      const crecimientoCentavos =
        calcularMontoFinalCentavos(baseLineaCentavos + restanteBaseMixtoCentavos, ajusteBasisPoints) -
        calcularMontoFinalCentavos(baseLineaCentavos, ajusteBasisPoints)
      return [[linea.idMedioPago, convertirCentavosAPesos(crecimientoCentavos)] as const]
    }),
  )
  const pagaConCentavos = estadoCobro.pagaCon === null ? null : convertirPesosACentavos(estadoCobro.pagaCon)
  const vueltoUnico =
    !fiarTodo && formaPago === 'unico' && medioUnico?.admiteVuelto && pagaConCentavos !== null
      ? convertirCentavosAPesos(Math.max(pagaConCentavos - cobradoAhoraCentavos, 0))
      : null

  const hayDeuda = resumen.queDebe > 0
  // El bloque Deuda aparece recien cuando el vendedor ya eligio como paga (un medio, o "Fiar todo") y no alcanza
  const hayMedioElegido =
    fiarTodo || (formaPago === 'unico' ? medioUnico !== undefined : estadoCobro.lineasPagoMixto.length > 0)
  const mostrarDeuda = hayDeuda && hayMedioElegido
  const { confirmable, motivoNoConfirmable: motivoPago, errorMontoAhora } = evaluarPagoConDeuda({
    formaPago,
    fiarTodo,
    estadoMediosPago: propiedadesCobro.estadoMediosPago,
    resumen,
    hayMedioUnicoElegido: medioUnico !== undefined,
    medioUnicoAdmiteVuelto: medioUnico?.admiteVuelto ?? false,
    montoAhoraUnico,
    pagaConCentavos,
    cobradoAhoraCentavos,
    montoMaximoUnicoCentavos,
    cantidadLineasMixto: estadoCobro.lineasPagoMixto.length,
    motivoCobroMixto: estadoCobro.motivoNoConfirmable,
    hayDeuda,
    hayDeudorElegido: deuda.deudorElegido !== null,
    hayFechaEstimadaElegida: deuda.fechaEstimada !== null,
  })
  // Sin deuda es una venta de contado: ademas se exige lo que exige el cobro real (envio posible, forma de pago valida)
  const contadoConfirmable = estadoCobro.puedeConfirmar && estadoCobro.formaPago !== 'fiado'
  const hayCanalYEntrega = canalVenta !== null && tipoEntrega !== null
  // Con Envio, sin direccion, destinatario o fecha no se puede seguir: el boton queda apagado y el aviso dice cual falta
  const datoEnvioFaltante = buscarDatoEnvioFaltante(tipoEntrega, datosEnvio)
  const puedeConfirmar =
    confirmable && hayCanalYEntrega && datoEnvioFaltante === null && (hayDeuda || contadoConfirmable)
  const siguientePaso = describirSiguientePaso({
    formaPago: !fiarTodo && formaPago === null,
    medioPago: !hayMedioElegido,
    deudor: mostrarDeuda && deuda.deudorElegido === null,
    fechaEstimada: mostrarDeuda && deuda.fechaEstimada === null,
    canal: canalVenta === null,
    entrega: tipoEntrega === null,
    direccionEnvio: datoEnvioFaltante === 'direccionEnvio',
    destinatarioEnvio: datoEnvioFaltante === 'destinatarioEnvio',
    fechaEntrega: datoEnvioFaltante === 'fechaEntrega',
  })

  /**
   * Lo que muestra la confirmacion. Una venta con deuda lleva su propio estado. Una de contado lo toma del envio, que ya
   * sabe si viaja, si el back la rechazo o si no se supo que paso. Un resultado incierto manda aunque la confirmacion
   * se haya cerrado: la venta pudo guardarse y no se puede seguir como si nada.
   */
  const estadoConfirmacion = ((): EstadoConfirmacionConDeuda => {
    if (hayDeuda) return estadoConfirmacionLocal
    const { estadoEnvio } = propiedadesCobro
    if (estadoEnvio.fase === 'resultado-incierto') return { fase: 'venta-incierta', mensaje: estadoEnvio.mensaje }
    if (estadoConfirmacionLocal.fase === 'cerrada') return estadoConfirmacionLocal
    if (estadoEnvio.fase === 'enviando') {
      return { fase: 'enviando', paso: 'venta', segundosTranscurridos: estadoEnvio.segundosTranscurridos }
    }
    if (estadoEnvio.fase === 'rechazado') {
      return { fase: 'error', estadoHttp: null, mensaje: estadoEnvio.mensaje, reintentable: true }
    }
    return estadoConfirmacionLocal
  })()

  // En pago unico el campo habla en monto final (con el ajuste del medio): el excedente y el total se dicen igual, y el
  // ajuste del desglose es el del total, no el de lo escrito de mas
  const excedido = (() => {
    if (resumen.excedente === 0) return null
    // En mixto el recargo depende de como se reparta: hasta ajustar los montos no hay uno que mostrar
    if (formaPago !== 'unico') return { monto: resumen.excedente, total: resumen.importeVenta, ajusteMedios: null }
    return {
      monto: convertirCentavosAPesos(cobradoAhoraCentavos - montoMaximoUnicoCentavos),
      total: convertirCentavosAPesos(montoMaximoUnicoCentavos),
      ajusteMedios: convertirCentavosAPesos(montoMaximoUnicoCentavos - importeVentaCentavos),
    }
  })()

  const estadoPago: EstadoPagoConDeuda = {
    formaPago,
    fiarTodo,
    mediosDisponibles: estadoCobro.mediosDisponibles,
    idMedioSeleccionado: estadoCobro.idMedioSeleccionado,
    montoAhora: montoAhoraMostrado,
    pagaCon: estadoCobro.pagaCon,
    vuelto: vueltoUnico,
    lineasPagoMixto: estadoCobro.lineasPagoMixto,
    restanteFinalPorMedio,
    resumen,
    deuda: mostrarDeuda
      ? {
          deudorElegido: deuda.deudorElegido,
          fechaEstimada: deuda.fechaEstimada,
          textoBusqueda: deuda.textoBusqueda,
          estadoBusqueda: deuda.estadoBusqueda,
          avisoDniExistente: deuda.avisoDniExistente,
        }
      : null,
    puedeConfirmar,
    motivoNoConfirmable: motivoPago,
    siguientePaso,
    errorMontoAhora,
    excedido,
  }

  // --- ACCIONES ---
  const cambiarFormaPago = (nuevaFormaPago: FormaPagoAhora) => {
    propiedadesCobro.onCambiarFormaPago(nuevaFormaPago)
    setFiarTodo(false)
    setMontoAhoraEscrito(null)
  }

  const seleccionarMedioPago = (idMedioPago: number) => {
    propiedadesCobro.onSeleccionarMedioPago(idMedioPago)
    setFiarTodo(false)
  }

  const agregarLineaPago = (idMedioPago: number) => {
    propiedadesCobro.onAgregarLineaPago(idMedioPago)
    setFiarTodo(false)
  }

  /** Lo que se pago ahora, para armar los pagos del cobro. El monto es la porcion BASE de cada medio. */
  const armarPagosAhora = (): PagoSolicitud[] => {
    if (fiarTodo) return []
    if (formaPago === 'unico') {
      return medioUnico
        ? [
            {
              idMedioPago: medioUnico.idMedioPago,
              montoBaseCentavos: pagadoAhoraBaseCentavos,
              montoRecibidoCentavos: medioUnico.admiteVuelto ? pagaConCentavos : null,
            },
          ]
        : []
    }
    return estadoCobro.lineasPagoMixto.map((linea) => ({
      idMedioPago: linea.idMedioPago,
      montoBaseCentavos: convertirPesosACentavos(linea.montoACubrir ?? 0),
      montoRecibidoCentavos:
        linea.pagaCon === null ||
        !estadoCobro.mediosDisponibles.find((medio) => medio.idMedioPago === linea.idMedioPago)?.admiteVuelto
          ? null
          : convertirPesosACentavos(linea.pagaCon),
    }))
  }

  // --- ACCIONES: LOS DOS PASOS DE UNA VENTA CON DEUDA ---
  /**
   * Paso 1: registra el fiado. Devuelve el id de la venta, o null si no se registro (el estado ya dice por que).
   * Ante un resultado incierto mira el Historial antes de decidir: nunca reenvia a ciegas.
   */
  const registrarFiado = async (deudor: Deudor, fechaEstimada: FechaEstimadaPago): Promise<number | null> => {
    if (canalVenta === null || tipoEntrega === null) return null
    setEstadoConfirmacion({ fase: 'enviando', paso: 'venta' })
    const descuento = estadoCobro.descuentoManual
    const solicitud: SolicitudVenta = {
      canalVenta,
      tipoEntrega,
      items: articulos.map((articulo) => ({ idProducto: articulo.idProducto, cantidad: articulo.cantidad })),
      // Un fiado va sin pagos: lo que se pague ahora es el paso 2
      pagos: [],
      descuentoManual: descuento
        ? { montoCentavos: convertirPesosACentavos(descuento.montoDescontado), motivo: descuento.motivo.trim() }
        : null,
      clienteReferencia: null,
      idDeudor: deudor.idDeudor,
      // "Sin fecha" se omite: el back la toma como nula
      ...(fechaEstimada.modo === 'fecha' && { fechaEstimadaPago: fechaEstimada.fecha }),
      ...construirDatosEnvioSolicitud(tipoEntrega, datosEnvio),
    }
    const enviadoEnMilisegundos = Date.now()
    // El dia del envio, por si la verificacion cruza la medianoche
    const fechaDelEnvio = obtenerFechaHoy()

    const resultado = await registrarVentaApi(cliente, solicitud)
    if (resultado.exitoso) {
      idFiadoRegistradoRef.current = Number(resultado.datos.idVenta)
      alGuardarVenta()
      return idFiadoRegistradoRef.current
    }

    const traduccion = traducirErrorAltaFiado(resultado.error, articulos)
    if (traduccion.tipo === 'rechazado') {
      // El back rechazo el pedido sin guardar nada: se puede corregir y reintentar
      if (traduccion.erroresDatosEnvio !== undefined) alRechazarDatosEnvio(traduccion.erroresDatosEnvio)
      setEstadoConfirmacion({
        fase: 'error',
        estadoHttp: traduccion.estadoHttp,
        mensaje: traduccion.mensaje,
        reintentable: traduccion.reintentable,
      })
      return null
    }

    // Resultado incierto: la venta pudo guardarse. Se busca entre las pendientes de hoy antes de decidir
    const pendientes = await consultarHistorialApi(
      cliente,
      { ...FILTROS_HISTORIAL_VACIOS, estado: 'PENDIENTE_PAGO', fechaDesde: fechaDelEnvio },
      1,
      CANTIDAD_POR_PAGINA_HISTORIAL,
    )
    if (pendientes.exitoso) {
      const encontrada = buscarFiadoRegistrado(pendientes.datos.ventas, {
        idDeudor: deudor.idDeudor,
        importeVentaCentavos,
        enviadoEnMilisegundos,
      })
      if (encontrada !== undefined) {
        idFiadoRegistradoRef.current = encontrada.idVenta
        alGuardarVenta()
        return encontrada.idVenta
      }
      setEstadoConfirmacion({
        fase: 'error',
        estadoHttp: null,
        mensaje: MENSAJE_FIADO_NO_ENCONTRADO_TRAS_FALLO,
        reintentable: true,
      })
      return null
    }

    // No se puede saber: se bloquea el reenvio
    ventaInciertaRef.current = true
    alGuardarVenta()
    setEstadoConfirmacion({ fase: 'venta-incierta', mensaje: MENSAJE_FIADO_INCIERTO })
    return null
  }

  /**
   * Paso 2: cobra lo que se pago ahora contra el fiado recien creado. Devuelve true si el flujo puede seguir hacia el
   * comprobante, false si quedo detenido en una decision del vendedor (el estado ya dice cual).
   */
  const cobrarPagoInicial = async (idVenta: number, deudor: Deudor): Promise<boolean> => {
    setEstadoConfirmacion({ fase: 'enviando', paso: 'pago' })
    const monto = convertirCentavosAPesos(pagadoAhoraBaseCentavos)
    const cuerpo: RegistrarCobroRequest = {
      fiados: [{ idVenta, monto }],
      pagos: armarPagosAhora().map((pago) => ({
        idMedioPago: pago.idMedioPago,
        monto: convertirCentavosAPesos(pago.montoBaseCentavos),
        ...(pago.montoRecibidoCentavos !== null && {
          montoRecibido: convertirCentavosAPesos(pago.montoRecibidoCentavos),
        }),
      })),
    }
    const enviadoEnMilisegundos = Date.now()

    const resultado = await registrarCobroApi(cliente, deudor.idDeudor, cuerpo, estadoCobro.mediosDisponibles)
    if (resultado.exitoso) {
      cobroInicialRef.current = resultado.datos
      return true
    }

    const traduccion = traducirErrorCobro(resultado.error)
    if (traduccion.tipo === 'rechazado') {
      setEstadoConfirmacion({
        fase: 'pago-no-registrado',
        mensaje: `${MENSAJE_PAGO_INICIAL_NO_REGISTRADO} ${traduccion.error.mensaje}`,
        reintentable: traduccion.error.reintentable,
        incierto: false,
      })
      return false
    }

    // Resultado incierto: el cobro pudo guardarse. La ficha dice si se aplico antes de volver a cobrar
    const cuenta = await consultarEstadoCuentaApi(cliente, deudor.idDeudor)
    if (cuenta.exitoso) {
      const verificacion = verificarCobroEnFicha(cuenta.datos, [{ idVenta, monto }], enviadoEnMilisegundos)
      if (verificacion.tipo === 'aplicado') {
        const consultado = await consultarCobroApi(cliente, verificacion.idCobroDeudor, estadoCobro.mediosDisponibles)
        if (consultado.exitoso) {
          cobroInicialRef.current = completarCobroConsultado(consultado.datos, cuenta.datos)
          return true
        }
      }
      if (verificacion.tipo === 'no-aplicado') {
        setEstadoConfirmacion({
          fase: 'pago-no-registrado',
          mensaje: MENSAJE_PAGO_INICIAL_NO_REGISTRADO,
          reintentable: true,
          incierto: false,
        })
        return false
      }
    }
    setEstadoConfirmacion({
      fase: 'pago-no-registrado',
      mensaje: MENSAJE_PAGO_INICIAL_INCIERTO,
      reintentable: false,
      incierto: true,
    })
    return false
  }

  /** Arma el comprobante con lo que guardo el servidor. Si el detalle falla, la venta ya existe: solo se reintenta esto. */
  const mostrarComprobante = async (idVenta: number) => {
    setEstadoConfirmacion({ fase: 'enviando', paso: 'comprobante' })
    const detalle = await consultarVentaApi(cliente, String(idVenta))
    const comprobanteArmado = detalle.exitoso
      ? convertirDetalleApiAComprobanteConDeuda(detalle.datos.venta, cobroInicialRef.current, avisoPagoDescartadoRef.current)
      : null
    if (comprobanteArmado === null) {
      setEstadoConfirmacion({ fase: 'comprobante-pendiente', mensaje: MENSAJE_COMPROBANTE_PENDIENTE })
      return
    }
    setComprobante(comprobanteArmado)
    setEstadoConfirmacion({ fase: 'cerrada' })
  }

  /**
   * Avanza la venta con deuda desde donde quedo: cada paso que ya se hizo no se repite. Se vuelve a llamar para
   * reintentar el pago o el comprobante sin tocar el POST de la venta.
   */
  const confirmarVentaConDeuda = async () => {
    const { deudorElegido, fechaEstimada } = deuda
    if (!puedeConfirmar || !hayDeuda || deudorElegido === null || fechaEstimada === null) return
    if (envioEnCursoRef.current || ventaInciertaRef.current) return
    envioEnCursoRef.current = true

    try {
      const idVenta = idFiadoRegistradoRef.current ?? (await registrarFiado(deudorElegido, fechaEstimada))
      if (idVenta === null) return

      const hayPagoInicialPendiente =
        pagadoAhoraBaseCentavos > 0 && cobroInicialRef.current === null && avisoPagoDescartadoRef.current === null
      if (hayPagoInicialPendiente && !(await cobrarPagoInicial(idVenta, deudorElegido))) return

      await mostrarComprobante(idVenta)
    } finally {
      envioEnCursoRef.current = false
    }
  }

  /** Sigue sin el pago inicial: la venta queda como deuda total y el comprobante lo avisa. */
  const continuarSinPagoInicial = () => {
    if (estadoConfirmacion.fase !== 'pago-no-registrado') return
    avisoPagoDescartadoRef.current = estadoConfirmacion.incierto
      ? AVISO_COMPROBANTE_PAGO_INCIERTO
      : AVISO_COMPROBANTE_PAGO_NO_REGISTRADO
    void confirmarVentaConDeuda()
  }

  // Sin canal o sin entrega no hay venta completa que resumir, y tampoco se puede abrir la confirmacion
  const resumenConfirmacion =
    canalVenta === null || tipoEntrega === null
      ? null
      : construirResumenConfirmacionVenta({
          articulos,
          canalVenta,
          tipoEntrega,
          datosEnvio,
          descuentoManual: estadoCobro.descuentoManual,
          estadoPago,
        })

  const propiedadesPago: PropiedadesPagoConDeuda = {
    estadoPago,
    estadoConfirmacion,
    resumenConfirmacion,
    onCambiarFormaPago: cambiarFormaPago,
    onSeleccionarMedioPago: seleccionarMedioPago,
    // El campo habla en monto final: aca se lo lleva a la porcion base, que es lo que se guarda
    onCambiarMontoAhora: (montoFinal) => {
      const monto =
        montoFinal === null
          ? null
          : convertirCentavosAPesos(
              calcularBaseDesdeMontoFinalCentavos(convertirPesosACentavos(montoFinal), ajusteMedioUnicoBasisPoints),
            )
      setMontoAhoraEscrito({ monto, importeVentaCentavos })
      setFiarTodo(false)
    },
    onCambiarPagaCon: propiedadesCobro.onCambiarPagaCon,
    onFiarTodo: () => setFiarTodo(true),
    onCobrarAlgoAhora: () => setFiarTodo(false),
    onAgregarLineaPago: agregarLineaPago,
    onQuitarLineaPago: propiedadesCobro.onQuitarLineaPago,
    // El campo de cada linea habla en monto final: se lo lleva a la porcion base de su medio
    onCambiarMontoLinea: (idMedioPago, montoFinal) => {
      const medio = estadoCobro.mediosDisponibles.find((candidato) => candidato.idMedioPago === idMedioPago)
      const monto =
        montoFinal === null || !medio
          ? montoFinal
          : convertirCentavosAPesos(
              calcularBaseDesdeMontoFinalCentavos(convertirPesosACentavos(montoFinal), calcularAjusteBasisPoints(medio)),
            )
      propiedadesCobro.onCambiarMontoLinea(idMedioPago, monto)
    },
    onCambiarPagaConLinea: propiedadesCobro.onCambiarPagaConLinea,
    onCompletarConRestante: propiedadesCobro.onCompletarConRestante,
    // En pago unico alcanza con volver a cobrar el total; en mixto se descuenta de los medios
    onAjustarMontosAutomaticamente: () => {
      if (formaPago === 'unico') return setMontoAhoraEscrito(null)
      propiedadesCobro.onAjustarMontosAutomaticamente()
    },
    onBuscarDeudor: deuda.buscar,
    onReintentarBusquedaDeudor: deuda.reintentarBusqueda,
    onSeleccionarDeudor: deuda.seleccionarDeudor,
    onCambiarDeudor: deuda.cambiarDeudor,
    onCrearDeudor: deuda.crearDeudor,
    onCambiarFechaEstimada: deuda.cambiarFechaEstimada,
    onConfirmarPago: () => {
      if (!puedeConfirmar || estadoConfirmacion.fase !== 'cerrada') return
      // Con un dato del envio invalido (muy largo, fecha pasada) no se abre la confirmacion: el error queda marcado en su campo
      if (!validarDatosEnvio()) return
      setEstadoConfirmacion({ fase: 'resumen' })
    },
    onCerrarResumen: () => {
      setEstadoConfirmacion({ fase: 'cerrada' })
      // El mensaje del rechazo ya se vio en la confirmacion: no queda colgado en el cobro
      descartarRechazoEnvio()
    },
    onConfirmarVenta: () => {
      if (hayDeuda) void confirmarVentaConDeuda()
      else void confirmarCobro()
    },
    onContinuarSinPagoInicial: continuarSinPagoInicial,
    onAbandonarVentaIncierta: alAbandonarVenta,
  }

  return { propiedadesPago, comprobante }
}
