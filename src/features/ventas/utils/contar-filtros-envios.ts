import type { FiltrosEnvios, VistaEnvios } from '@/features/ventas/types/envios'

/**
 * Cuantos filtros hay puestos desde la hoja de celular: la fecha (salvo Atrasados, Hoy y Mañana de los pendientes, que
 * estan en la fila fija), el medio, el destinatario o calle y el numero de comprobante. Elegir pendientes o entregados
 * tambien esta en la fila.
 */
export function contarFiltrosEnvios(
  vista: VistaEnvios,
  filtros: FiltrosEnvios,
  textoEnvio: string,
  numeroComprobante: string,
) {
  const { atajo } = filtros.fecha
  const fechaEnFila = vista === 'PENDIENTES' && (atajo === 'ATRASADOS' || atajo === 'HOY' || atajo === 'MANANA')
  return [
    atajo !== null && !fechaEnFila,
    filtros.medio !== 'TODOS',
    textoEnvio.trim() !== '',
    numeroComprobante.trim() !== '',
  ].filter(Boolean).length
}

/** Cuantos filtros hay puestos en total, los que se ven en la barra de PC: la fecha (con sus atajos), el medio y los dos buscadores. */
export function contarFiltrosAplicadosEnvios(filtros: FiltrosEnvios, textoEnvio: string, numeroComprobante: string) {
  return [
    filtros.fecha.atajo !== null,
    filtros.medio !== 'TODOS',
    textoEnvio.trim() !== '',
    numeroComprobante.trim() !== '',
  ].filter(Boolean).length
}

/**
 * Cuantos envios hay, igual que en el Historial: sin filtros dice a que vista pertenecen ("4 envíos pendientes" o
 * "1 envío entregado") y con filtros "3 envíos encontrados", para que no se crea que son todos.
 */
export function describirCantidadEnvios(vista: VistaEnvios, cantidad: number, conFiltros: boolean) {
  const sustantivo = cantidad === 1 ? 'envío' : 'envíos'
  const estado = conFiltros ? 'encontrado' : vista === 'PENDIENTES' ? 'pendiente' : 'entregado'
  return `${cantidad} ${sustantivo} ${cantidad === 1 ? estado : `${estado}s`}`
}
