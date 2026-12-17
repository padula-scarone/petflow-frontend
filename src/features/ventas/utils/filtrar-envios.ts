import type { VentaHistorialConsultada } from '@/features/ventas/types/historial'
import type { FiltrosEnvios, VistaEnvios } from '@/features/ventas/types/envios'

/** Compara dos horas HH:MM; sin hora va primero. */
function compararHoras(horaA: string | null, horaB: string | null) {
  if (horaA === horaB) return 0
  if (horaA === null) return -1
  if (horaB === null) return 1
  return horaA < horaB ? -1 : 1
}

/**
 * Deja los envios que cumplen los filtros: el medio y la fecha de entrega (rango inclusivo). Con un limite de fecha
 * puesto, un envio sin fecha de entrega no entra.
 */
export function filtrarEnvios(envios: VentaHistorialConsultada[], filtros: FiltrosEnvios): VentaHistorialConsultada[] {
  const { fecha, medio } = filtros
  return envios.filter((envio) => {
    if (medio === 'PROPIO' && envio.tipoEnvio !== 'propio') return false
    if (medio === 'TERCERIZADO' && envio.tipoEnvio !== 'tercerizado') return false
    if (medio === 'SIN_DEFINIR' && envio.tipoEnvio !== null) return false
    if (fecha.fechaDesde === null && fecha.fechaHasta === null) return true
    if (envio.fechaEntrega === null) return false
    if (fecha.fechaDesde !== null && envio.fechaEntrega < fecha.fechaDesde) return false
    if (fecha.fechaHasta !== null && envio.fechaEntrega > fecha.fechaHasta) return false
    return true
  })
}

/**
 * Ordena los envios para agruparlos por dia. Los pendientes ya llegan del back por fecha y horario de entrega, el mas
 * proximo primero, y quedan como estan. Los entregados llegan por fecha de venta: se ordenan por fecha de entrega, el dia
 * mas reciente primero y dentro del dia por horario.
 */
export function ordenarEnvios(envios: VentaHistorialConsultada[], vista: VistaEnvios): VentaHistorialConsultada[] {
  if (vista === 'PENDIENTES') return envios
  return [...envios].sort((a, b) => {
    if (a.fechaEntrega !== b.fechaEntrega) {
      if (a.fechaEntrega === null) return 1
      if (b.fechaEntrega === null) return -1
      return a.fechaEntrega < b.fechaEntrega ? 1 : -1
    }
    return compararHoras(a.horaEntregaDesde, b.horaEntregaDesde)
  })
}

/** true si el envio sigue pendiente y su dia de entrega ya paso. */
export function esEnvioAtrasado(envio: VentaHistorialConsultada, hoy: string) {
  return envio.fechaHoraEntregado === null && envio.fechaEntrega !== null && envio.fechaEntrega < hoy
}
