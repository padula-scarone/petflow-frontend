import type { EstadoListaDeudores } from '@/features/ventas/deudores/types/cuenta-corriente'

/** Cuantos deudores hay: "12 deudores en total" o, con busqueda o filtro, "3 deudores encontrados". */
export function describirResultadosDeudores(estadoLista: EstadoListaDeudores) {
  if (estadoLista.tipo === 'cargando') return 'Cargando…'
  // Sin resultados no dice nada: ya lo dice el aviso que ocupa el lugar de la lista
  if (estadoLista.tipo !== 'con-deudores') return ''
  const total = estadoLista.paginacion.totalRegistros
  const sustantivo = total === 1 ? 'deudor' : 'deudores'
  if (!estadoLista.filtrada) return `${total} ${sustantivo} en total`
  return `${total} ${sustantivo} ${total === 1 ? 'encontrado' : 'encontrados'}`
}
