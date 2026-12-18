import { esObjeto } from '@/lib/es-objeto'
import type { ClienteHttp, ResultadoApi } from '@/lib/cliente-http.types'
import { crearFalloRespuestaInvalida } from '@/features/ventas/api/crear-fallo-respuesta-invalida'
import { convertirMedioFiltroATipoEnvioFiltroApi } from '@/features/ventas/api/conversores-enums'
import { convertirConsultaAParametros, esEnteroNoNegativo } from '@/features/ventas/api/consultar-historial-api'
import type { ConsultaResumenEnviosApi, ResumenEnviosResponse } from '@/features/ventas/types/api-ventas'
import type { ContadoresEnvios, MedioFiltroEnvios } from '@/features/ventas/types/envios'

const RUTA_RESUMEN_ENVIOS_API = '/api/ventas/envios/resumen'

function esResumenEnviosResponse(valor: unknown): valor is ResumenEnviosResponse {
  return (
    esObjeto(valor) &&
    esEnteroNoNegativo(valor.pendientes) &&
    esEnteroNoNegativo(valor.atrasados) &&
    esEnteroNoNegativo(valor.paraHoy) &&
    esEnteroNoNegativo(valor.paraManana) &&
    esEnteroNoNegativo(valor.entregados)
  )
}

/**
 * GET /api/ventas/envios/resumen: cuantos envios pendientes hay en total, atrasados, para hoy y para mañana, y cuantos
 * entregados, contados por el back con el "hoy" de Argentina. Solo se puede acotar por medio: no mira la fecha ni los buscadores.
 */
export async function consultarResumenEnviosApi(
  cliente: ClienteHttp,
  medio: MedioFiltroEnvios,
): Promise<ResultadoApi<ContadoresEnvios>> {
  const tipoEnvio = convertirMedioFiltroATipoEnvioFiltroApi(medio)
  const consulta: ConsultaResumenEnviosApi = tipoEnvio === undefined ? {} : { tipoEnvio }
  const resultado = await cliente.solicitar<unknown>(RUTA_RESUMEN_ENVIOS_API, {
    parametros: convertirConsultaAParametros(consulta),
  })
  if (!resultado.exitoso) return resultado
  if (!esResumenEnviosResponse(resultado.datos)) return crearFalloRespuestaInvalida(200)

  const { pendientes, atrasados, paraHoy, paraManana, entregados } = resultado.datos
  return { exitoso: true, datos: { total: pendientes, atrasados, hoy: paraHoy, manana: paraManana, entregados } }
}
