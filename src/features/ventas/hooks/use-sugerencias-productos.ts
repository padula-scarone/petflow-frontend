import { consultarSugerenciasApi } from '@/features/ventas/api/consultar-sugerencias-api'
import { useRecursoRemoto } from '@/features/ventas/hooks/use-recurso-remoto'

const DESCRIPCION_SUGERENCIAS = { recurso: 'las sugerencias', accion: 'ver las sugerencias' }

/**
 * Ids de los productos que el back sugiere para vender. Se piden junto con el catalogo, no en cada toque del
 * buscador. Son una ayuda: si no llegan, el buscador funciona igual y no se avisa nada.
 */
export function useSugerenciasProductos(entrada?: number) {
  return useRecursoRemoto(consultarSugerenciasApi, DESCRIPCION_SUGERENCIAS, entrada)
}
