import type { SolicitudVenta } from '@/features/ventas/types/solicitud-venta'
import type { DatosEnvioCargados, TipoEntrega } from '@/features/ventas/types/venta'

/** Los campos de la solicitud que describen el envio. */
type DatosEnvioSolicitud = Pick<
  SolicitudVenta,
  'direccionEnvio' | 'destinatarioEnvio' | 'fechaEntrega' | 'horaEntregaDesde' | 'horaEntregaHasta'
>

/**
 * Los datos del envio que viajan en la solicitud. Con Retiro no viaja nada (el back responde 400 si llegan).
 * Con Envio la direccion va recortada, y lo opcional solo si se cargo: un destinatario o una hora vacios se omiten,
 * porque el back tambien los rechaza si llegan vacios. La fecha ya se valido antes de confirmar.
 */
export function construirDatosEnvioSolicitud(
  tipoEntrega: TipoEntrega,
  { direccionEnvio, destinatarioEnvio, fechaEntrega, horaEntregaDesde, horaEntregaHasta }: DatosEnvioCargados,
): DatosEnvioSolicitud {
  if (tipoEntrega === 'retiro') return {}

  const destinatario = destinatarioEnvio.trim()
  return {
    direccionEnvio: direccionEnvio.trim(),
    ...(destinatario !== '' && { destinatarioEnvio: destinatario }),
    ...(fechaEntrega !== null && { fechaEntrega }),
    ...(horaEntregaDesde !== null && { horaEntregaDesde }),
    ...(horaEntregaHasta !== null && { horaEntregaHasta }),
  }
}
