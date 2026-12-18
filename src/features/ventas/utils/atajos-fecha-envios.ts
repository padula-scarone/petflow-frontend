import { obtenerFechaHoy, sumarDiasAFecha } from '@/features/ventas/deudores/utils/fechas-estimadas'
import type { AtajoFechaEnvios, FiltroFechaEnvios, VistaEnvios } from '@/features/ventas/types/envios'
import { formatearFechaCalendarioLegible } from '@/features/ventas/utils/formatear-fecha-calendario-legible'

/** Filtro sin ninguna restriccion de fecha. */
export const FILTRO_FECHA_ENVIOS_VACIO: FiltroFechaEnvios = { atajo: null, fechaDesde: null, fechaHasta: null }

const ETIQUETAS: Record<Exclude<AtajoFechaEnvios, 'DIA'>, string> = {
  ATRASADOS: 'Atrasados',
  HOY: 'Hoy',
  MANANA: 'Mañana',
  PROXIMOS_7_DIAS: 'Próximos 7 días',
  PROXIMOS_30_DIAS: 'Próximos 30 días',
  AYER: 'Ayer',
  ULTIMOS_7_DIAS: 'Últimos 7 días',
  ULTIMOS_30_DIAS: 'Últimos 30 días',
}

/**
 * Los atajos que ofrece el desplegable de fecha en cada vista, en el orden en que se ofrecen. Los pendientes miran hacia
 * adelante: Atrasados, Hoy y Mañana no estan aca porque ya son los contadores (en celular, el selector de la fila), y
 * repetirlos confundia. Los entregados miran hacia atras y no tienen atajos contadores (su total va en la opcion).
 */
export const ATAJOS_FECHA_POR_VISTA: Record<VistaEnvios, Exclude<AtajoFechaEnvios, 'DIA'>[]> = {
  PENDIENTES: ['PROXIMOS_7_DIAS', 'PROXIMOS_30_DIAS'],
  ENTREGADOS: ['HOY', 'AYER', 'ULTIMOS_7_DIAS', 'ULTIMOS_30_DIAS'],
}

/** El texto de un atajo, por ejemplo "Próximos 7 días". */
export function describirAtajoFechaEnvios(atajo: Exclude<AtajoFechaEnvios, 'DIA'>) {
  return ETIQUETAS[atajo]
}

/** El rango (inclusivo) de un atajo, contado desde hoy. Atrasados no tiene principio: es todo lo anterior a hoy. */
export function calcularAtajoFechaEnvios(
  atajo: Exclude<AtajoFechaEnvios, 'DIA'>,
  hoy: string = obtenerFechaHoy(),
): FiltroFechaEnvios {
  const rangos: Record<Exclude<AtajoFechaEnvios, 'DIA'>, [string | null, string | null]> = {
    ATRASADOS: [null, sumarDiasAFecha(hoy, -1)],
    HOY: [hoy, hoy],
    MANANA: [sumarDiasAFecha(hoy, 1), sumarDiasAFecha(hoy, 1)],
    PROXIMOS_7_DIAS: [hoy, sumarDiasAFecha(hoy, 6)],
    PROXIMOS_30_DIAS: [hoy, sumarDiasAFecha(hoy, 29)],
    AYER: [sumarDiasAFecha(hoy, -1), sumarDiasAFecha(hoy, -1)],
    ULTIMOS_7_DIAS: [sumarDiasAFecha(hoy, -6), hoy],
    ULTIMOS_30_DIAS: [sumarDiasAFecha(hoy, -29), hoy],
  }
  const [fechaDesde, fechaHasta] = rangos[atajo]
  return { atajo, fechaDesde, fechaHasta }
}

/** Que fechas se estan filtrando: "Todas las fechas", el atajo elegido o el dia puntual. */
export function describirFiltroFechaEnvios(filtro: FiltroFechaEnvios) {
  if (filtro.atajo === null) return 'Todas las fechas'
  if (filtro.atajo !== 'DIA') return ETIQUETAS[filtro.atajo]
  return filtro.fechaDesde === null ? 'Todas las fechas' : formatearFechaCalendarioLegible(filtro.fechaDesde)
}
