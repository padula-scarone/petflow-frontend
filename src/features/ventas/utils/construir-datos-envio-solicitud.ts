import type { SolicitudVenta } from '@/features/ventas/types/solicitud-venta'
import type { DatosEnvioCargados, TipoEntrega } from '@/features/ventas/types/venta'

/** Los campos de la solicitud que describen el envio. */
type DatosEnvioSolicitud = Pick<
  SolicitudVenta,
  'direccionEnvio' | 'destinatarioEnvio' | 'fechaEntrega' | 'horaEntregaDesde' | 'horaEntregaHasta'
>

/**
 * Los datos del envio que viajan en la solicitud. Con Retiro no viaja nada (el back responde 400 si llegan).
 * Con Envio la direccion y el destinatario van recortados, y las horas solo si se cargaron: el back rechaza una vacia.
 * La direccion, el destinatario y la fecha ya se pidieron antes de confirmar.
 */
export function construirDatosEnvioSolicitud(
  tipoEntrega: TipoEntrega,
  { direccionEnvio, destinatarioEnvio, fechaEntrega, horaEntregaDesde, horaEntregaHasta }: DatosEnvioCargados,
): DatosEnvioSolicitud {
  if (tipoEntrega === 'retiro') return {}

  return {
    direccionEnvio: direccionEnvio.trim(),
    destinatarioEnvio: destinatarioEnvio.trim(),
    ...(fechaEntrega !== null && { fechaEntrega }),
    ...(horaEntregaDesde !== null && { horaEntregaDesde }),
    ...(horaEntregaHasta !== null && { horaEntregaHasta }),
  }
}
