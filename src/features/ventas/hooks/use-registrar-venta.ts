import { useState } from 'react'
import { useCanalVenta } from '@/features/ventas/hooks/use-canal-venta'
import { useCarritoVenta } from '@/features/ventas/hooks/use-carrito-venta'
import { useCatalogoProductos } from '@/features/ventas/hooks/use-catalogo-productos'
import { useCobroVenta } from '@/features/ventas/hooks/use-cobro-venta'
import { useComprobanteVenta } from '@/features/ventas/hooks/use-comprobante-venta'
import { useEntregaVenta } from '@/features/ventas/hooks/use-entrega-venta'
import { useEnvioVenta } from '@/features/ventas/hooks/use-envio-venta'
import { useMediosPago } from '@/features/ventas/hooks/use-medios-pago'
import { useSugerenciasProductos } from '@/features/ventas/hooks/use-sugerencias-productos'
import type { MedioPago } from '@/features/ventas/types/cobro'
import type { ContextoRegistrarVenta } from '@/features/ventas/types/contexto-registrar-venta'
import type { ProductoCatalogo } from '@/features/ventas/types/venta'
import { agruparSugerencias } from '@/features/ventas/utils/agrupar-sugerencias'
import { construirSolicitudVenta } from '@/features/ventas/utils/construir-solicitud-venta'

// Listas vacias estables: asi un recurso todavia sin cargar no cambia de identidad en cada render
const SIN_PRODUCTOS: ProductoCatalogo[] = []
const SIN_MEDIOS: MedioPago[] = []

/**
 * Orquesta Registrar Venta (carrito, cobro y comprobante) contra el back y entrega el contexto que
 * comparten las tres pantallas. Cada parte vive en su propio hook; aca solo se conectan.
 * @param entrada Cuantas veces se entro a Registrar Venta: con cada una se vuelven a pedir catalogo y medios, porque
 * el stock y los precios pudieron cambiar. Con 0 todavia no se entro y no se pide nada.
 */
export function useRegistrarVenta(entrada: number): ContextoRegistrarVenta {
  // --- DATOS DEL BACK ---
  const catalogo = useCatalogoProductos(entrada)
  const mediosPago = useMediosPago(entrada)
  const sugerencias = useSugerenciasProductos(entrada)
  const medios = mediosPago.datos ?? SIN_MEDIOS

  // --- VENTA EN CURSO ---
  const carrito = useCarritoVenta(catalogo.datos ?? SIN_PRODUCTOS)
  // El canal y la entrega se definen en el cobro; los dos arrancan sin elegir
  const canal = useCanalVenta()
  const entrega = useEntregaVenta()
  // Tras un rechazo por stock, producto o medio inexistente, lo que se ve puede estar desactualizado
  const envio = useEnvioVenta({
    articulos: carrito.articulos,
    alNecesitarRecargarDatos: () => {
      catalogo.recargar()
      mediosPago.recargar()
    },
    alRechazarDatosEnvio: entrega.mostrarErroresDelBack,
  })
  const cobro = useCobroVenta({
    subtotalCentavos: carrito.subtotalCentavos,
    medios,
    estadoMediosPago: mediosPago.estado,
    onReintentarMediosPago: mediosPago.recargar,
    estadoEnvio: envio.estadoEnvio,
  })

  // --- COMPROBANTE ---
  const registro = envio.estadoEnvio.fase === 'registrada' ? envio.estadoEnvio.registro : null
  const comprobante = useComprobanteVenta(registro, medios)

  // --- CICLO DE LA VENTA ---
  const [numeroVenta, setNumeroVenta] = useState(0)
  const [ventaConDeudaGuardada, setVentaConDeudaGuardada] = useState(false)
  /** Descarta la venta entera y deja una vacia; vuelve a pedir catalogo y medios, porque el stock pudo cambiar. */
  const iniciarNuevaVenta = () => {
    carrito.reiniciar()
    canal.reiniciar()
    entrega.reiniciar()
    cobro.reiniciar()
    envio.reiniciar()
    setVentaConDeudaGuardada(false)
    setNumeroVenta((actual) => actual + 1)
    catalogo.recargar()
    mediosPago.recargar()
    sugerencias.recargar()
  }

  // --- ACCIONES ---
  const confirmarCobro = async () => {
    if (!cobro.propiedadesCobro.estadoCobro.puedeConfirmar) return
    if (canal.canalVenta === null || entrega.tipoEntrega === null) return
    await envio.enviarVenta(
      construirSolicitudVenta({
        canalVenta: canal.canalVenta,
        tipoEntrega: entrega.tipoEntrega,
        datosEnvio: entrega.datosEnvio,
        articulos: carrito.articulos,
        datosCobro: cobro.datosCobro,
      }),
    )
  }

  return {
    propiedadesCarrito: {
      ...carrito.propiedadesCarrito,
      gruposSugerencias: agruparSugerencias(sugerencias.datos, catalogo.datos ?? SIN_PRODUCTOS),
      estadoCatalogo: catalogo.estado,
      onReintentarCatalogo: catalogo.recargar,
    },
    propiedadesCobro: cobro.propiedadesCobro,
    propiedadesCanal: canal.propiedadesCanal,
    propiedadesEntrega: entrega.propiedadesEntrega,
    registro,
    estadoComprobante: comprobante.estadoComprobante,
    onReintentarComprobante: comprobante.reintentarComprobante,
    confirmarCobro,
    descartarRechazoEnvio: envio.descartarRechazo,
    validarDatosEnvio: entrega.validarDatosDelEnvio,
    mostrarErroresDatosEnvio: entrega.mostrarErroresDelBack,
    iniciarNuevaVenta,
    numeroVenta,
    ventaConDeudaGuardada,
    marcarVentaConDeudaGuardada: () => setVentaConDeudaGuardada(true),
  }
}
