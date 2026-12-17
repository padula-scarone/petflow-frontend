import {
  crearMensajeSinPermiso,
  MENSAJE_ENTREGA_FALLIDA,
  MENSAJE_ENTREGA_INCIERTA,
  MENSAJE_ENTREGA_SIN_ENVIO,
  MENSAJE_ENTREGA_VENTA_ANULADA,
  MENSAJE_ANULACION_FALLIDA,
  MENSAJE_ANULACION_CAJA_DEL_PAGO_CERRADA,
  MENSAJE_ANULACION_CON_DEVOLUCION,
  MENSAJE_ANULACION_SIN_CAJA,
  MENSAJE_MOTIVO_INVALIDO,
  MENSAJE_PLAZO_VENCIDO,
  MENSAJE_VENTA_INEXISTENTE,
} from '@/features/ventas/config/mensajes-error-venta'
import type { ErrorAccionVenta } from '@/features/ventas/types/historial'
import type { ErrorApi } from '@/lib/cliente-http.types'

const ESTADO_NO_AUTORIZADO = 401
const ESTADO_DATOS_INVALIDOS = 400
const ESTADO_SIN_PERMISO = 403
const ESTADO_NO_ENCONTRADO = 404
const ESTADO_CONFLICTO = 409
const PRIMER_ESTADO_ERROR_SERVIDOR = 500

/**
 * El 403 por rol ("No tiene permiso para realizar esta accion") y el 403 de ventana vencida comparten
 * estado: el back no manda un codigo, solo se distinguen por el mensaje. Las tres rutas admiten a los tres roles
 * de la app, asi que el de rol casi no puede ocurrir; cualquier otro 403 es la ventana vencida.
 */
const PATRON_SIN_PERMISO = /^no tiene permiso/i

/** Como termino un pedido de accion (POST) que no fue un 200. */
export type ClasificacionFallo =
  /** 401: el cliente HTTP ya cerro la sesion; la pantalla de login reemplaza a esta. */
  | 'sin-sesion'
  /** El back respondio con un 4xx: la accion no se aplico. El 409 puede ser la repeticion de una que si se aplico. */
  | 'rechazo'
  /** Sin red, tiempo agotado, respuesta ilegible o 5xx: la accion pudo haberse aplicado. */
  | 'incierto'

export function clasificarFalloAccion(error: ErrorApi): ClasificacionFallo {
  if (error.estado === ESTADO_NO_AUTORIZADO) return 'sin-sesion'
  const huboRespuestaDelServidor =
    error.tipo === 'RESPUESTA_DEL_SERVIDOR' &&
    error.estado !== null &&
    error.estado < PRIMER_ESTADO_ERROR_SERVIDOR
  return huboRespuestaDelServidor ? 'rechazo' : 'incierto'
}

/** Arma un error de accion. Por defecto es un rechazo firme: no es incierto y se puede reintentar. */
export function crearErrorAccionVenta(
  estadoHttp: ErrorAccionVenta['estadoHttp'],
  mensaje: string,
  opciones: { incierto?: boolean; reintentable?: boolean } = {},
): ErrorAccionVenta {
  return {
    estadoHttp,
    mensaje,
    incierto: opciones.incierto ?? false,
    reintentable: opciones.reintentable ?? true,
  }
}

/** Los 409 que no cambian por repetir: cada uno dice por que no se puede y no hace falta consultar la venta. */
const MENSAJE_POR_CODIGO_DE_CONFLICTO: Record<string, string> = {
  CAJA_DEL_COBRO_CERRADA: MENSAJE_ANULACION_CAJA_DEL_PAGO_CERRADA,
  VENTA_CON_CAMBIOS: MENSAJE_ANULACION_CON_DEVOLUCION,
}

export function esConflictoFirmeDeAnulacion(error: ErrorApi) {
  return error.estado === ESTADO_CONFLICTO && (error.codigo ?? '') in MENSAJE_POR_CODIGO_DE_CONFLICTO
}

/**
 * Traduce un rechazo (4xx) de la anulacion. Un 409 con `codigo` conocido es firme y tiene su propio texto; cualquier
 * otro 409 lo resuelve quien llama consultando el detalle.
 */
export function traducirRechazoAnulacion(error: ErrorApi): ErrorAccionVenta {
  if (error.estado === ESTADO_DATOS_INVALIDOS) {
    return crearErrorAccionVenta(400, MENSAJE_MOTIVO_INVALIDO)
  }
  if (error.estado === ESTADO_SIN_PERMISO) {
    return PATRON_SIN_PERMISO.test(error.mensaje ?? '')
      ? crearErrorAccionVenta(403, crearMensajeSinPermiso('anular ventas'), { reintentable: false })
      : crearErrorAccionVenta(403, MENSAJE_PLAZO_VENCIDO, { reintentable: false })
  }
  if (error.estado === ESTADO_NO_ENCONTRADO) {
    return crearErrorAccionVenta(404, MENSAJE_VENTA_INEXISTENTE, { reintentable: false })
  }
  if (error.estado === ESTADO_CONFLICTO) {
    if (esConflictoFirmeDeAnulacion(error)) {
      return crearErrorAccionVenta(409, MENSAJE_POR_CODIGO_DE_CONFLICTO[error.codigo ?? ''], { reintentable: false })
    }
    return crearErrorAccionVenta(409, MENSAJE_ANULACION_SIN_CAJA)
  }
  return crearErrorAccionVenta(null, MENSAJE_ANULACION_FALLIDA)
}

/** Los 409 de la marca de entrega: cada uno dice por que no se puede y no cambia por repetir. */
const MENSAJE_POR_CODIGO_DE_ENTREGA: Record<string, string> = {
  VENTA_SIN_ENVIO: MENSAJE_ENTREGA_SIN_ENVIO,
  VENTA_ANULADA: MENSAJE_ENTREGA_VENTA_ANULADA,
}

/**
 * Traduce el fallo de marcar o quitar la entrega de un envio. Un rechazo (4xx) es firme: no se guardo nada. Sin respuesta
 * del servidor (o un 5xx) la marca pudo guardarse, y como repetirla deja el mismo resultado se puede reintentar sin riesgo.
 * 401 no se traduce: el cliente HTTP ya cerro la sesion.
 */
export function traducirErrorMarcaEntrega(error: ErrorApi): ErrorAccionVenta {
  if (clasificarFalloAccion(error) === 'incierto') {
    return crearErrorAccionVenta(null, MENSAJE_ENTREGA_INCIERTA, { incierto: true })
  }
  if (error.estado === ESTADO_NO_ENCONTRADO) {
    return crearErrorAccionVenta(404, MENSAJE_VENTA_INEXISTENTE, { reintentable: false })
  }
  if (error.estado === ESTADO_CONFLICTO && (error.codigo ?? '') in MENSAJE_POR_CODIGO_DE_ENTREGA) {
    return crearErrorAccionVenta(409, MENSAJE_POR_CODIGO_DE_ENTREGA[error.codigo ?? ''], { reintentable: false })
  }
  if (error.estado === ESTADO_SIN_PERMISO) {
    return crearErrorAccionVenta(403, crearMensajeSinPermiso('marcar entregas'), { reintentable: false })
  }
  return crearErrorAccionVenta(
    error.estado === ESTADO_DATOS_INVALIDOS ? 400 : null,
    MENSAJE_ENTREGA_FALLIDA,
  )
}
