import type { PeriodoRapido } from '@/features/ventas/types/historial'
import { formatearFechaCalendarioLegible } from '@/features/ventas/utils/formatear-fecha-calendario-legible'

/** Los atajos del filtro de fecha, en el orden en que se ofrecen. */
export const PERIODOS_RAPIDOS: Array<{ periodo: PeriodoRapido; etiqueta: string }> = [
  { periodo: 'HOY', etiqueta: 'Hoy' },
  { periodo: 'AYER', etiqueta: 'Ayer' },
  { periodo: 'ULTIMOS_7_DIAS', etiqueta: 'Últimos 7 días' },
  { periodo: 'ULTIMOS_30_DIAS', etiqueta: 'Últimos 30 días' },
]

/** Que fechas se estan filtrando: "Todas las fechas", el atajo elegido o el dia puntual. */
export function describirFechas(
  fechaDesde: string | null,
  fechaHasta: string | null,
  periodoRapidoActivo: PeriodoRapido | null,
) {
  if (fechaDesde === null && fechaHasta === null) return 'Todas las fechas'
  if (periodoRapidoActivo) {
    return PERIODOS_RAPIDOS.find(({ periodo }) => periodo === periodoRapidoActivo)?.etiqueta ?? ''
  }
  const desde = fechaDesde ? formatearFechaCalendarioLegible(fechaDesde) : null
  const hasta = fechaHasta ? formatearFechaCalendarioLegible(fechaHasta) : null
  // Dos fechas distintas solo quedan de un atajo elegido otro dia, con la lista retomada
  if (desde && hasta) return desde === hasta ? desde : `${desde} – ${hasta}`
  return desde ? `Desde ${desde}` : `Hasta ${hasta}`
}
