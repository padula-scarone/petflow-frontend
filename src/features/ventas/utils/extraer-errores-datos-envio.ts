import type { ErrorApi } from '@/lib/cliente-http.types'
import type { ErroresDatosEnvio } from '@/features/ventas/types/venta'
import { CAMPOS_DATOS_ENVIO, MENSAJE_FECHA_ENTREGA_PASADA } from '@/features/ventas/utils/validar-datos-envio'

/** La fecha de entrega anterior a hoy llega sin errores[]: se reconoce por su mensaje. */
const PATRON_FECHA_ENTREGA = /fecha de entrega/i

/**
 * Los errores del 400 del back que corresponden a los datos del envio, segun el campo (`path`) que informa.
 * Devuelve null si el 400 no es de ninguno de ellos. El texto es el del back, que es fijo y nunca repite lo recibido;
 * de un campo con varios errores queda el primero.
 */
export function extraerErroresDatosEnvio(error: ErrorApi): ErroresDatosEnvio | null {
  const encontrados = CAMPOS_DATOS_ENVIO.flatMap((campo) => {
    const errorCampo = error.errores.find((candidato) => candidato.campo === campo)
    return errorCampo === undefined ? [] : [[campo, errorCampo.mensaje] as const]
  })
  if (encontrados.length > 0) return Object.fromEntries(encontrados)

  return error.errores.length === 0 && PATRON_FECHA_ENTREGA.test(error.mensaje ?? '')
    ? { fechaEntrega: MENSAJE_FECHA_ENTREGA_PASADA }
    : null
}
