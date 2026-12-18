import type { FiltrosEnvios, VistaEnvios } from '@/features/ventas/types/envios'

/**
 * Cuantos filtros hay puestos desde la hoja de celular: la fecha (salvo Atrasados, Hoy y Mañana de los pendientes, que
 * estan en la fila fija), el medio y el numero de comprobante. Elegir pendientes o entregados tambien esta en la fila.
 */
export function contarFiltrosEnvios(vista: VistaEnvios, filtros: FiltrosEnvios, numeroComprobante: string) {
  const { atajo } = filtros.fecha
  const fechaEnFila = vista === 'PENDIENTES' && (atajo === 'ATRASADOS' || atajo === 'HOY' || atajo === 'MANANA')
  return [
    atajo !== null && !fechaEnFila,
    filtros.medio !== 'TODOS',
    numeroComprobante.trim() !== '',
  ].filter(Boolean).length
}

/** El texto de cuantos envios se ven, por ejemplo "4 envíos pendientes" o "1 envío entregado". */
export function describirCantidadEnvios(vista: VistaEnvios, cantidad: number) {
  const sustantivo = cantidad === 1 ? 'envío' : 'envíos'
  const estado = vista === 'PENDIENTES' ? 'pendiente' : 'entregado'
  return `${cantidad} ${sustantivo} ${cantidad === 1 ? estado : `${estado}s`}`
}
