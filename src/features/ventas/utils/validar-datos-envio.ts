import {
  DESTINATARIO_ENVIO_LONGITUD_MAXIMA,
  DIRECCION_ENVIO_LONGITUD_MAXIMA,
  NOTAS_ENVIO_LONGITUD_MAXIMA,
} from '@/features/ventas/config/reglas-venta'
import { esFechaPasada, obtenerFechaHoy } from '@/features/ventas/deudores/utils/fechas-estimadas'
import { validarCampoDeudor } from '@/features/ventas/deudores/utils/validar-datos-deudor'
import type { DatosEnvioCargados, ErroresDatosEnvio, TipoEntrega } from '@/features/ventas/types/venta'

export const MENSAJE_DIRECCION_ENVIO_OBLIGATORIA = 'Ingresá la calle y el número.'
export const MENSAJE_DIRECCION_ENVIO_LARGA = `La calle y el número admiten hasta ${DIRECCION_ENVIO_LONGITUD_MAXIMA} caracteres.`
export const MENSAJE_DESTINATARIO_ENVIO_OBLIGATORIO = 'Ingresá el destinatario.'
export const MENSAJE_DESTINATARIO_ENVIO_LARGO = `El destinatario admite hasta ${DESTINATARIO_ENVIO_LONGITUD_MAXIMA} caracteres.`
export const MENSAJE_NOTAS_ENVIO_LARGAS = `Las notas admiten hasta ${NOTAS_ENVIO_LONGITUD_MAXIMA} caracteres.`
export const MENSAJE_TELEFONO_ENVIO_OBLIGATORIO = 'Ingresá el teléfono.'
export const MENSAJE_FECHA_ENTREGA_OBLIGATORIA = 'Elegí la fecha de entrega.'
export const MENSAJE_FECHA_ENTREGA_PASADA = 'La fecha de entrega no puede ser anterior a hoy.'

/** Los datos del envio en el orden en que aparecen en pantalla. */
export const CAMPOS_DATOS_ENVIO: (keyof DatosEnvioCargados)[] = [
  'destinatarioEnvio',
  'telefonoEnvio',
  'direccionEnvio',
  'fechaEntrega',
  'horaEntregaDesde',
  'horaEntregaHasta',
  'tipoEnvio',
  'notasEnvio',
]

/** Los datos del envio que el vendedor tiene que cargar siempre, en el orden en que aparecen en pantalla. */
export type DatoEnvioObligatorio = 'destinatarioEnvio' | 'telefonoEnvio' | 'direccionEnvio' | 'fechaEntrega'

/**
 * El primer dato obligatorio del envio que todavia falta, o null si estan todos (o si la entrega no es Envio). Es lo que
 * mantiene apagado el boton de confirmar: mientras falte uno no se puede seguir, y se dice cual. Los textos se miden
 * sin los espacios de los extremos. El largo y la fecha pasada no cuentan aca: son errores, no datos que faltan.
 */
export function buscarDatoEnvioFaltante(
  tipoEntrega: TipoEntrega | null,
  { direccionEnvio, destinatarioEnvio, telefonoEnvio, fechaEntrega }: DatosEnvioCargados,
): DatoEnvioObligatorio | null {
  if (tipoEntrega !== 'envio') return null
  if (destinatarioEnvio.trim() === '') return 'destinatarioEnvio'
  if (telefonoEnvio.trim() === '') return 'telefonoEnvio'
  if (direccionEnvio.trim() === '') return 'direccionEnvio'
  if (fechaEntrega === null) return 'fechaEntrega'
  return null
}

/**
 * Valida los datos del envio. Con Retiro no hay nada que validar: los campos no se muestran ni se envian. Con Envio son
 * obligatorios el destinatario, el telefono (mismo formato que el de un deudor), la calle y numero, y la fecha de
 * entrega, que no puede ser pasada (una venta que quedo a medias puede traer la de ayer). El tipo de envio, las notas
 * (con su largo maximo) y las horas son opcionales; el orden de las horas no se valida aca porque la pantalla no permite
 * elegir "hasta" antes de "desde". Los textos se miden sin los espacios de los extremos, igual que el back. Los mensajes
 * son fijos: nunca repiten lo que escribio el vendedor.
 * El back admite un envio sin destinatario ni telefono: que sean obligatorios es una regla de esta pantalla.
 * @param hoy Fecha de hoy en Argentina como AAAA-MM-DD.
 */
export function validarDatosEnvio(
  tipoEntrega: TipoEntrega | null,
  { direccionEnvio, destinatarioEnvio, fechaEntrega, telefonoEnvio, notasEnvio }: DatosEnvioCargados,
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
    destinatario === ''
      ? MENSAJE_DESTINATARIO_ENVIO_OBLIGATORIO
      : destinatario.length > DESTINATARIO_ENVIO_LONGITUD_MAXIMA
        ? MENSAJE_DESTINATARIO_ENVIO_LARGO
        : undefined
  const errorFecha =
    fechaEntrega === null
      ? MENSAJE_FECHA_ENTREGA_OBLIGATORIA
      : esFechaPasada(fechaEntrega, hoy)
        ? MENSAJE_FECHA_ENTREGA_PASADA
        : undefined

  const telefono = telefonoEnvio.trim()
  const errorTelefono =
    telefono === '' ? MENSAJE_TELEFONO_ENVIO_OBLIGATORIO : validarCampoDeudor('telefono', telefono)
  const errorNotas = notasEnvio.trim().length > NOTAS_ENVIO_LONGITUD_MAXIMA ? MENSAJE_NOTAS_ENVIO_LARGAS : undefined

  return {
    ...(errorDireccion !== undefined && { direccionEnvio: errorDireccion }),
    ...(errorDestinatario !== undefined && { destinatarioEnvio: errorDestinatario }),
    ...(errorFecha !== undefined && { fechaEntrega: errorFecha }),
    ...(errorTelefono !== undefined && { telefonoEnvio: errorTelefono }),
    ...(errorNotas !== undefined && { notasEnvio: errorNotas }),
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
