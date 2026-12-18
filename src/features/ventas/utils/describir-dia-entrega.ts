import { obtenerFechaHoy, sumarDiasAFecha } from '@/features/ventas/deudores/utils/fechas-estimadas'

const formateadorDia = new Intl.DateTimeFormat('es-AR', {
  weekday: 'short',
  day: 'numeric',
  month: 'short',
  // La fecha es un dia de calendario sin hora: se formatea en UTC para que la zona horaria no la corra un dia
  timeZone: 'UTC',
})

/**
 * El dia de entrega de un envio, corto, para una fila de la tabla: "Hoy", "Mañana", "Ayer" o "Sáb 5 dic" (con el
 * ejercicio si no es el de hoy: "Sáb 31 jul 2027").
 * @param hoy Fecha de hoy en Argentina como AAAA-MM-DD.
 */
export function describirDiaEntrega(fecha: string | null, hoy: string = obtenerFechaHoy()) {
  if (fecha === null) return 'Sin fecha'
  if (fecha === hoy) return 'Hoy'
  if (fecha === sumarDiasAFecha(hoy, 1)) return 'Mañana'
  if (fecha === sumarDiasAFecha(hoy, -1)) return 'Ayer'
  const texto = formateadorDia.format(new Date(`${fecha}T00:00:00Z`)).replace(/[.,]/g, '')
  const dia = texto.charAt(0).toUpperCase() + texto.slice(1)
  const ejercicio = fecha.slice(0, 4)
  return ejercicio === hoy.slice(0, 4) ? dia : `${dia} ${ejercicio}`
}
