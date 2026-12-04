import type { GrupoSugerenciasProductos, ProductoCatalogo, SugerenciasProductos } from '@/features/ventas/types/venta'

/**
 * Cruza los ids sugeridos con el catalogo vigente y arma los grupos que muestra el buscador, en el orden del back.
 * Quedan afuera los que no estan en el catalogo o ya no tienen stock (puede haberse recargado despues), y un grupo sin
 * productos no se muestra.
 */
export function agruparSugerencias(
  sugerencias: SugerenciasProductos | null,
  catalogo: ProductoCatalogo[],
): GrupoSugerenciasProductos[] {
  if (sugerencias === null) return []

  const productosPorId = new Map(catalogo.map((producto) => [producto.idProducto, producto]))
  const buscarVendibles = (ids: string[]) =>
    ids.flatMap((id) => {
      const producto = productosPorId.get(id)
      return producto !== undefined && producto.stockDisponible > 0 ? [producto] : []
    })

  return [
    { titulo: 'Más vendidos', productos: buscarVendibles(sugerencias.idsMasVendidos) },
    // El back los llama "recien", pero no tienen limite de antiguedad
    { titulo: 'Últimos vendidos', productos: buscarVendibles(sugerencias.idsUltimosVendidos) },
  ].filter((grupo) => grupo.productos.length > 0)
}
