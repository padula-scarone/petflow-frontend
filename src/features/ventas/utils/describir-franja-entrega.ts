/**
 * El horario en que el cliente quiere recibir un envio, para una fila de la lista: "09:00 a 13:00", "Desde 09:00",
 * "Hasta 13:00" o, sin ningun limite, "Todo el dia".
 */
export function describirFranjaEntrega(desde: string | null, hasta: string | null) {
  if (desde !== null && hasta !== null) return `${desde} a ${hasta}`
  if (desde !== null) return `Desde ${desde}`
  if (hasta !== null) return `Hasta ${hasta}`
  return 'Todo el día'
}
