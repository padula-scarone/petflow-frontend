import { PREFIJO_TELEFONO } from '@/features/ventas/deudores/config/reglas-deudores'
import type { SolicitudVenta } from '@/features/ventas/types/solicitud-venta'
import type { DatosEnvioCargados, TipoEntrega } from '@/features/ventas/types/venta'

/** Los campos de la solicitud que describen el envio. */
type DatosEnvioSolicitud = Pick<
  SolicitudVenta,
  | 'direccionEnvio'
  | 'destinatarioEnvio'
  | 'fechaEntrega'
  | 'horaEntregaDesde'
  | 'horaEntregaHasta'
  | 'tipoEnvio'
  | 'telefonoEnvio'
  | 'notasEnvio'
>

/**
 * Los datos del envio que viajan en la solicitud. Con Retiro no viaja nada (el back responde 400 si llegan).
 * Con Envio la direccion y el destinatario van recortados, y las horas solo si se cargaron: el back rechaza una vacia.
 * El tipo, el telefono y las notas son opcionales y solo viajan si se cargaron; el telefono va solo con digitos y con el
 * 549 por delante, igual que el de un deudor. La direccion, el destinatario y la fecha ya se pidieron antes de confirmar.
 */
export function construirDatosEnvioSolicitud(
  tipoEntrega: TipoEntrega,
  {
    direccionEnvio,
    destinatarioEnvio,
    fechaEntrega,
    horaEntregaDesde,
    horaEntregaHasta,
    tipoEnvio,
    telefonoEnvio,
    notasEnvio,
  }: DatosEnvioCargados,
): DatosEnvioSolicitud {
  if (tipoEntrega === 'retiro') return {}

  const digitosTelefono = telefonoEnvio.replace(/\D/g, '')
  const notas = notasEnvio.trim()

  return {
    direccionEnvio: direccionEnvio.trim(),
    destinatarioEnvio: destinatarioEnvio.trim(),
    ...(fechaEntrega !== null && { fechaEntrega }),
    ...(horaEntregaDesde !== null && { horaEntregaDesde }),
    ...(horaEntregaHasta !== null && { horaEntregaHasta }),
    ...(tipoEnvio !== null && { tipoEnvio }),
    ...(digitosTelefono !== '' && { telefonoEnvio: `${PREFIJO_TELEFONO}${digitosTelefono}` }),
    ...(notas !== '' && { notasEnvio: notas }),
  }
}
