import { DetalleVentaHistorial } from '@/features/ventas/components/detalle-venta-historial'
import type { useDetalleVenta } from '@/features/ventas/hooks/use-detalle-venta'
import { useEstadoDetalleVenta } from '@/features/ventas/hooks/use-estado-detalle-venta'
import { useMediosPago } from '@/features/ventas/hooks/use-medios-pago'
import { usePlazoModificacionVenta } from '@/features/ventas/hooks/use-plazo-modificacion-venta'
import type { MedioPago } from '@/features/ventas/types/cobro'

// Lista vacia estable: un recurso todavia sin cargar no cambia de identidad en cada render
const SIN_MEDIOS: MedioPago[] = []

/**
 * El comprobante de un fiado, encima de la ficha y solo para ver y enviar: anular es desde el Historial. Al no salir de
 * la pantalla, lo que estaba elegido para cobrar se conserva.
 */
interface ContenedorDetalleVentaDeudorProps {
  detalle: ReturnType<typeof useDetalleVenta>
  /** Abre el comprobante de un cobro de los que pagaron el fiado. */
  onVerCobro: (idCobroDeudor: number) => void
}

export function ContenedorDetalleVentaDeudor({ detalle, onVerCobro }: ContenedorDetalleVentaDeudorProps) {
  const mediosPago = useMediosPago()
  const consultado = detalle.estadoConsulta?.fase === 'listo' ? detalle.estadoConsulta.detalle : null
  const ahoraServidor = usePlazoModificacionVenta(
    [consultado?.venta.fechaHoraLimiteModificacion ?? null],
    consultado?.desfaseServidorMilisegundos ?? 0,
  )
  const { estadoDetalle, reintentarDeudaFiado } = useEstadoDetalleVenta(
    detalle,
    mediosPago.datos ?? SIN_MEDIOS,
    ahoraServidor,
  )

  return (
    <DetalleVentaHistorial
      detalle={estadoDetalle}
      onCerrar={detalle.cerrar}
      onReintentar={detalle.recargar}
      onReintentarDeudaFiado={reintentarDeudaFiado}
      onVerCobro={onVerCobro}
    />
  )
}
