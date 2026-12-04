import {
  DESTINATARIO_ENVIO_LONGITUD_MAXIMA,
  DIRECCION_ENVIO_LONGITUD_MAXIMA,
} from '@/features/ventas/config/reglas-venta'
import { esFechaPasada, obtenerFechaHoy } from '@/features/ventas/deudores/utils/fechas-estimadas'
import type { DatosEnvioCargados, ErroresDatosEnvio, TipoEntrega } from '@/features/ventas/types/venta'

export const MENSAJE_DIRECCION_ENVIO_OBLIGATORIA = 'Ingresá la dirección de envío.'
export const MENSAJE_DIRECCION_ENVIO_LARGA = `La dirección admite hasta ${DIRECCION_ENVIO_LONGITUD_MAXIMA} caracteres.`
export const MENSAJE_DESTINATARIO_ENVIO_LARGO = `El destinatario admite hasta ${DESTINATARIO_ENVIO_LONGITUD_MAXIMA} caracteres.`
export const MENSAJE_FECHA_ENTREGA_OBLIGATORIA = 'Elegí la fecha de entrega.'
export const MENSAJE_FECHA_ENTREGA_PASADA = 'La fecha de entrega no puede ser anterior a hoy.'

/** Los datos del envio en el orden en que aparecen en pantalla. */
export const CAMPOS_DATOS_ENVIO: (keyof DatosEnvioCargados)[] = [
  'direccionEnvio',
  'destinatarioEnvio',
  'fechaEntrega',
  'horaEntregaDesde',
  'horaEntregaHasta',
]

/**
 * Valida los datos del envio con las mismas reglas del back. Con Retiro no hay nada que validar: los campos no
 * se muestran ni se envian. Con Envio son obligatorias la direccion y la fecha de entrega, que no puede ser pasada
 * (una venta que quedo a medias puede traer la de ayer). El destinatario y las horas son opcionales; el orden de las
 * horas no se valida aca porque la pantalla no permite elegir "hasta" antes de "desde". Los textos se miden sin los
 * espacios de los extremos, igual que el back. Los mensajes son fijos: nunca repiten lo que escribio el vendedor.
 * @param hoy Fecha de hoy en Argentina como AAAA-MM-DD.
 */
export function validarDatosEnvio(
  tipoEntrega: TipoEntrega | null,
  { direccionEnvio, destinatarioEnvio, fechaEntrega }: DatosEnvioCargados,
  hoy: string = obtenerFechaHoy(),
): ErroresDatosEnvio {
  if (tipoEntrega !== 'envio') return {}

  const direccion = direccionEnvio.trim()
  const destinatario = destinatarioEnvio.trim()
  const errorDireccion =
    direccion === ''
      ? MENSAJE_DIRECCION_ENVIO_OBLIGATORIA
      : direccion.length > DIRECCION_ENVIO_LONGITUD_MAXIMA
        ? MENSAJE_DIRECCION_ENVIO_LARGA
        : undefined
  const errorDestinatario =
    destinatario.length > DESTINATARIO_ENVIO_LONGITUD_MAXIMA ? MENSAJE_DESTINATARIO_ENVIO_LARGO : undefined
  const errorFecha =
    fechaEntrega === null
      ? MENSAJE_FECHA_ENTREGA_OBLIGATORIA
      : esFechaPasada(fechaEntrega, hoy)
        ? MENSAJE_FECHA_ENTREGA_PASADA
        : undefined

  return {
    ...(errorDireccion !== undefined && { direccionEnvio: errorDireccion }),
    ...(errorDestinatario !== undefined && { destinatarioEnvio: errorDestinatario }),
    ...(errorFecha !== undefined && { fechaEntrega: errorFecha }),
  }
}

/** true si no hay ningun error. */
export function sinErroresDatosEnvio(errores: ErroresDatosEnvio) {
  return CAMPOS_DATOS_ENVIO.every((campo) => errores[campo] === undefined)
}

/** Junta dos grupos de errores campo por campo; en un campo que esta en los dos, manda el primero. */
export function combinarErroresDatosEnvio(
  prioritarios: ErroresDatosEnvio,
  resto: ErroresDatosEnvio,
): ErroresDatosEnvio {
  return Object.fromEntries(CAMPOS_DATOS_ENVIO.map((campo) => [campo, prioritarios[campo] ?? resto[campo]]))
}
