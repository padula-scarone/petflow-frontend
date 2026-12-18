import { formatearFecha, formatearHora } from '@/lib/formatear-fecha-hora'

/**
 * Cuando y quien hizo algo, en una frase: "17/12/2026 a las 22:16 por Alejo". Va como valor de una etiqueta ("Anulada:"),
 * sin separar con puntos las dos cosas.
 */
export function describirFechaHoraYUsuario(fechaHoraIso: string, nombreUsuario: string) {
  return `${formatearFecha(fechaHoraIso)} a las ${formatearHora(fechaHoraIso)} por ${nombreUsuario}`
}
