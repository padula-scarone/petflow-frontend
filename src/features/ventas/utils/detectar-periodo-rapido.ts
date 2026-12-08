import { calcularPeriodoRapido } from '@/features/ventas/utils/calcular-periodo-rapido'
import type { PeriodoRapido } from '@/features/ventas/types/historial'
import { PERIODOS_RAPIDOS } from '@/features/ventas/utils/describir-fechas'


/** Devuelve el atajo que coincide exactamente con las fechas elegidas, o null si son otras. */
export function detectarPeriodoRapido(
  fechaDesde: string | null,
  fechaHasta: string | null,
  ahora: Date,
): PeriodoRapido | null {
  if (fechaDesde === null || fechaHasta === null) return null
  return (
    PERIODOS_RAPIDOS.map(({ periodo }) => periodo).find((periodo) => {
      const rango = calcularPeriodoRapido(periodo, ahora)
      return rango.fechaDesde === fechaDesde && rango.fechaHasta === fechaHasta
    }) ?? null
  )
}
