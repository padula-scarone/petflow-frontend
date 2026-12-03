import { useCanalVenta } from '@/features/ventas/hooks/use-canal-venta'
import { useCarritoVenta } from '@/features/ventas/hooks/use-carrito-venta'
import { useCatalogoProductos } from '@/features/ventas/hooks/use-catalogo-productos'
import { useCobroVenta } from '@/features/ventas/hooks/use-cobro-venta'
import { useComprobanteVenta } from '@/features/ventas/hooks/use-comprobante-venta'
import { useEntregaVenta } from '@/features/ventas/hooks/use-entrega-venta'
import { useEnvioVenta } from '@/features/ventas/hooks/use-envio-venta'
import { useMediosPago } from '@/features/ventas/hooks/use-medios-pago'
import type { MedioPago } from '@/features/ventas/types/cobro'
import type { ContextoRegistrarVenta } from '@/features/ventas/types/contexto-registrar-venta'
import type { ProductoCatalogo } from '@/features/ventas/types/venta'
import { construirSolicitudVenta } from '@/features/ventas/utils/construir-solicitud-venta'

// Listas vacias estables: asi un recurso todavia sin cargar no cambia de identidad en cada render
const SIN_PRODUCTOS: ProductoCatalogo[] = []
const SIN_MEDIOS: MedioPago[] = []

interface OpcionesRegistrarVenta {
  /** Avisa al layout para que descarte esta venta; el estado se reinicia al remontarse. */
  alIniciarNuevaVenta: () => void
}

/**
 * Orquesta Registrar Venta (carrito, cobro y comprobante) contra el back y entrega el contexto que
 * comparten las tres pantallas. Cada parte vive en su propio hook; aca solo se conectan.
 */
export function useRegistrarVenta({ alIniciarNuevaVenta }: OpcionesRegistrarVenta): ContextoRegistrarVenta {
  // --- DATOS DEL BACK ---
  const catalogo = useCatalogoProductos()
  const mediosPago = useMediosPago()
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

  // --- ACCIONES ---
  const confirmarCobro = async () => {
    if (!cobro.propiedadesCobro.estadoCobro.puedeConfirmar) return
    if (canal.canalVenta === null || entrega.tipoEntrega === null) return
    await envio.enviarVenta(
      construirSolicitudVenta({
        canalVenta: canal.canalVenta,
        tipoEntrega: entrega.tipoEntrega,
        direccionEnvio: entrega.direccionEnvio,
        destinatarioEnvio: entrega.destinatarioEnvio,
        articulos: carrito.articulos,
        datosCobro: cobro.datosCobro,
      }),
    )
  }

  return {
    propiedadesCarrito: {
      ...carrito.propiedadesCarrito,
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
    iniciarNuevaVenta: alIniciarNuevaVenta,
  }
}
