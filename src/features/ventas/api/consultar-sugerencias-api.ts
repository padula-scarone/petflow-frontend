import { esObjeto } from '@/lib/es-objeto'
import type { ClienteHttp, ResultadoApi } from '@/lib/cliente-http.types'
import { crearFalloRespuestaInvalida } from '@/features/ventas/api/crear-fallo-respuesta-invalida'
import type { ConsultarSugerenciasResponse } from '@/features/ventas/types/api-ventas'
import type { SugerenciasProductos } from '@/features/ventas/types/venta'

const RUTA_SUGERENCIAS_API = '/api/productos/sugerencias'

const esListaDeIds = (valor: unknown) => Array.isArray(valor) && valor.every((id) => typeof id === 'number')

function esConsultarSugerenciasResponse(valor: unknown): valor is ConsultarSugerenciasResponse {
  return esObjeto(valor) && esListaDeIds(valor.masVendidos) && esListaDeIds(valor.vendidosRecien)
}

/** GET /api/productos/sugerencias. Trae solo ids: el nombre, el precio y el stock salen del catalogo. */
export async function consultarSugerenciasApi(cliente: ClienteHttp): Promise<ResultadoApi<SugerenciasProductos>> {
  const resultado = await cliente.solicitar<unknown>(RUTA_SUGERENCIAS_API)
  if (!resultado.exitoso) return resultado
  if (!esConsultarSugerenciasResponse(resultado.datos)) return crearFalloRespuestaInvalida(200)

  return {
    exitoso: true,
    datos: {
      idsMasVendidos: resultado.datos.masVendidos.map(String),
      idsUltimosVendidos: resultado.datos.vendidosRecien.map(String),
    },
  }
}
