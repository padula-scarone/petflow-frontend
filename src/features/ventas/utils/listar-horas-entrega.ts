import {
  PASO_HORA_ENTREGA_MINUTOS,
  PRIMERA_HORA_ENTREGA_MINUTOS,
  ULTIMA_HORA_ENTREGA_MINUTOS,
} from '@/features/ventas/config/reglas-venta'

const MINUTOS_POR_HORA = 60

const formatearHora = (minutos: number) =>
  [Math.floor(minutos / MINUTOS_POR_HORA), minutos % MINUTOS_POR_HORA]
    .map((parte) => String(parte).padStart(2, '0'))
    .join(':')

const CANTIDAD_HORAS = (ULTIMA_HORA_ENTREGA_MINUTOS - PRIMERA_HORA_ENTREGA_MINUTOS) / PASO_HORA_ENTREGA_MINUTOS + 1

/** Todas las horas de la franja de reparto, como HH:MM. */
const HORAS_ENTREGA = Array.from({ length: CANTIDAD_HORAS }, (_, indice) =>
  formatearHora(PRIMERA_HORA_ENTREGA_MINUTOS + indice * PASO_HORA_ENTREGA_MINUTOS),
)

/**
 * Las horas que se pueden elegir.
 * @param desde Si viene, solo las de esa hora en adelante: asi "hasta" nunca queda antes que "desde". Con HH:MM el
 * orden alfabetico es el cronologico.
 */
export function listarHorasEntrega(desde: string | null = null) {
  return desde === null ? HORAS_ENTREGA : HORAS_ENTREGA.filter((hora) => hora >= desde)
}
