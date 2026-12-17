import {
  MENSAJE_ANULACION_COBRO_FALLIDA,
  MENSAJE_COBRO_CAJA_CERRADA,
  MENSAJE_COBRO_CON_DEVOLUCION,
  MENSAJE_COBRO_INEXISTENTE,
  MENSAJE_COBRO_OCUPADO,
  MENSAJE_COBRO_PLAZO_VENCIDO,
  MENSAJE_COBRO_SIN_PERMISO,
} from '@/features/ventas/deudores/config/anulacion-cobro'
import { MENSAJE_MOTIVO_INVALIDO } from '@/features/ventas/config/mensajes-error-venta'
import type { ErrorAccionVenta } from '@/features/ventas/types/historial'
import { crearErrorAccionVenta } from '@/features/ventas/utils/traducir-error-accion-venta'
import type { ErrorApi } from '@/lib/cliente-http.types'

/** Traduce un rechazo (4xx) de anular un cobro. El back manda un `codigo`, asi que no hace falta leer su texto. */
export function traducirRechazoAnulacionCobro(error: ErrorApi): ErrorAccionVenta {
  if (error.estado === 400) return crearErrorAccionVenta(400, MENSAJE_MOTIVO_INVALIDO)
  if (error.estado === 403) {
    const mensaje = error.codigo === 'PLAZO_VENCIDO' ? MENSAJE_COBRO_PLAZO_VENCIDO : MENSAJE_COBRO_SIN_PERMISO
    return crearErrorAccionVenta(403, mensaje, { reintentable: false })
  }
  if (error.estado === 404) return crearErrorAccionVenta(404, MENSAJE_COBRO_INEXISTENTE, { reintentable: false })
  if (error.codigo === 'CAJA_DEL_COBRO_CERRADA') {
    return crearErrorAccionVenta(409, MENSAJE_COBRO_CAJA_CERRADA, { reintentable: false })
  }
  if (error.codigo === 'VENTA_CON_CAMBIOS') {
    return crearErrorAccionVenta(409, MENSAJE_COBRO_CON_DEVOLUCION, { reintentable: false })
  }
  if (error.codigo === 'COBRO_SIMULTANEO') return crearErrorAccionVenta(409, MENSAJE_COBRO_OCUPADO)
  return crearErrorAccionVenta(null, MENSAJE_ANULACION_COBRO_FALLIDA)
}
