import { DetalleVentaHistorial } from '@/features/ventas/components/detalle-venta-historial'
import { DialogoConfirmarAccionVenta } from '@/features/ventas/components/dialogo-confirmar-accion-venta'
import { useComprobanteCobro } from '@/features/ventas/deudores/hooks/use-comprobante-cobro'
import { useAnularVenta } from '@/features/ventas/hooks/use-anular-venta'
import type { useDetalleVenta } from '@/features/ventas/hooks/use-detalle-venta'
import { useMediosPago } from '@/features/ventas/hooks/use-medios-pago'
import { usePlazoModificacionVenta } from '@/features/ventas/hooks/use-plazo-modificacion-venta'
import type { MedioPago } from '@/features/ventas/types/cobro'
import type { PropiedadesMarcaEntrega } from '@/features/ventas/types/historial'
import { calcularEstadoDetalleVenta } from '@/features/ventas/utils/calcular-estado-detalle-venta'

// Lista vacia estable: un recurso todavia sin cargar no cambia de identidad en cada render
const SIN_MEDIOS: MedioPago[] = []

/** Props del detalle de la venta de un envio. */
interface ContenedorDetalleVentaEnviosProps {
  detalle: ReturnType<typeof useDetalleVenta>
  /** Marcar la entrega desde el detalle. */
  marcaEntrega: PropiedadesMarcaEntrega
  /** Se anulo la venta (o uno de sus cobros): la lista y el detalle quedaron viejos y hay que volver a pedirlos. */
  alCambiarLaVenta: () => void
}

/**
 * El comprobante de un envio, encima de la lista, con lo mismo que en el Historial: la venta y sus cobros se anulan y la
 * entrega se marca desde aca. Al no salir de la pantalla, los filtros y la pagina se conservan.
 */
export function ContenedorDetalleVentaEnvios({
  detalle,
  marcaEntrega,
  alCambiarLaVenta,
}: ContenedorDetalleVentaEnviosProps) {
  const mediosPago = useMediosPago()
  const consultado = detalle.estadoConsulta?.fase === 'listo' ? detalle.estadoConsulta.detalle : null
  const desfaseServidorMilisegundos = consultado?.desfaseServidorMilisegundos ?? 0
  const comprobanteCobro = useComprobanteCobro({ desfaseServidorMilisegundos, alAnular: alCambiarLaVenta })
  const ahoraServidor = usePlazoModificacionVenta(
    [consultado?.venta.fechaHoraLimiteModificacion ?? null],
    desfaseServidorMilisegundos,
  )
  const estadoDetalle = calcularEstadoDetalleVenta(detalle, mediosPago.datos ?? SIN_MEDIOS, ahoraServidor)
  const anulacion = useAnularVenta({
    buscarFila: () => (estadoDetalle?.tipo === 'listo' ? estadoDetalle.fila : undefined),
    idVentaAbierta: detalle.idVentaAbierta,
    desfaseServidorMilisegundos,
    alCambiarVenta: alCambiarLaVenta,
  })

  return (
    <>
      <DetalleVentaHistorial
        detalle={estadoDetalle}
        acciones={{ onVerDetalle: detalle.abrir, onSolicitarAnulacion: anulacion.solicitarAnulacion }}
        marcaEntrega={marcaEntrega}
        onCerrar={detalle.cerrar}
        onCerrarConCobro={detalle.cerrarConCobro}
        onReintentar={detalle.recargar}
        cobro={comprobanteCobro}
      />
      <DialogoConfirmarAccionVenta
        confirmacion={anulacion.confirmacion}
        onAnularVenta={() => void anulacion.confirmarAnulacion()}
        onCancelar={anulacion.cancelarConfirmacion}
        onSeleccionarMotivo={anulacion.seleccionarMotivo}
        onCambiarDetalleMotivo={anulacion.cambiarDetalleMotivo}
      />
    </>
  )
}
