import type { EstadoListaHistorial } from '@/features/ventas/types/historial'

/**
 * Cuantas ventas hay: "77 ventas en total" o, con filtros o busqueda, "56 ventas encontradas", para que no se crea que
 * son todas. No dice cuales se estan viendo: eso es de la paginacion.
 */
export function describirResultados(estadoLista: EstadoListaHistorial) {
  if (estadoLista.tipo === 'cargando') return 'Cargando…'
  // Sin resultados tampoco dice nada: ya lo dice el aviso que ocupa el lugar de la lista
  if (estadoLista.tipo !== 'con-ventas') return ''
  const total = estadoLista.paginacion.totalRegistros
  const sustantivo = total === 1 ? 'venta' : 'ventas'
  if (!estadoLista.filtrada) return `${total} ${sustantivo} en total`
  return `${total} ${sustantivo} ${total === 1 ? 'encontrada' : 'encontradas'}`
}
