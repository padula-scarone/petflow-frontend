import { obtenerFechaHoy, sumarDiasAFecha } from '@/features/ventas/deudores/utils/fechas-estimadas'
import type { ContadoresEnvios } from '@/features/ventas/types/envios'
import type { VentaHistorialConsultada } from '@/features/ventas/types/historial'

/**
 * Cuantos envios pendientes hay en total, atrasados, para hoy y para mañana: lo que se quiere saber de un vistazo. Un envio sin
 * fecha de entrega no cuenta en ninguno.
 * @param hoy Fecha de hoy en Argentina como AAAA-MM-DD.
 */
export function contarEnviosPorDia(
  envios: VentaHistorialConsultada[],
  hoy: string = obtenerFechaHoy(),
): ContadoresEnvios {
  const manana = sumarDiasAFecha(hoy, 1)
  return {
    total: envios.length,
    atrasados: envios.filter((envio) => envio.fechaEntrega !== null && envio.fechaEntrega < hoy).length,
    hoy: envios.filter((envio) => envio.fechaEntrega === hoy).length,
    manana: envios.filter((envio) => envio.fechaEntrega === manana).length,
  }
}
