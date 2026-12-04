/**
 * La franja en que se pidio la entrega, en una frase. Cada extremo es opcional.
 * @returns null si no se puso ningun limite: no hay horario que mostrar.
 */
export function describirHorarioEntrega(desde: string | null, hasta: string | null) {
  if (desde !== null && hasta !== null) return desde === hasta ? `a las ${desde}` : `de ${desde} a ${hasta}`
  if (desde !== null) return `desde las ${desde}`
  if (hasta !== null) return `hasta las ${hasta}`
  return null
}
