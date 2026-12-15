import { esObjeto } from '@/lib/es-objeto'
import type { ClienteHttp, ResultadoApi } from '@/lib/cliente-http.types'
import { crearFalloRespuestaInvalida } from '@/features/ventas/api/crear-fallo-respuesta-invalida'
import {
  convertirAnulacionCobroApi,
  esAnulacionCobroApi,
} from '@/features/ventas/deudores/api/conversores-deudores'
import type { AnulacionCobro } from '@/features/ventas/deudores/types/cuenta-corriente'

const RUTA_COBROS_API = '/api/cuentas-corrientes/cobros'
const ESTADO_OK = 200

/** La anulacion que trae `cobro` en la respuesta; null si no la trae. */
function leerAnulacion(datos: unknown): AnulacionCobro | null {
  if (!esObjeto(datos) || !esObjeto(datos.cobro) || !esAnulacionCobroApi(datos.cobro.anulacion)) return null
  return convertirAnulacionCobroApi(datos.cobro.anulacion)
}

/**
 * POST /api/cuentas-corrientes/cobros/:idCobroDeudor/anulacion. Un 200 sin la anulacion se devuelve como fallo: el cobro
 * pudo anularse igual, asi que quien llama lo trata como resultado incierto y lo consulta.
 */
export async function anularCobroApi(
  cliente: ClienteHttp,
  idCobroDeudor: number,
  motivo: string,
): Promise<ResultadoApi<AnulacionCobro>> {
  const resultado = await cliente.solicitar<unknown>(`${RUTA_COBROS_API}/${idCobroDeudor}/anulacion`, {
    metodo: 'POST',
    cuerpo: { motivo },
  })
  if (!resultado.exitoso) return resultado
  const anulacion = leerAnulacion(resultado.datos)
  return anulacion === null ? crearFalloRespuestaInvalida(ESTADO_OK) : { exitoso: true, datos: anulacion }
}

/** Como esta un cobro despues de un intento sin respuesta clara: su anulacion, o null si sigue valido. */
export async function consultarAnulacionCobroApi(
  cliente: ClienteHttp,
  idCobroDeudor: number,
): Promise<ResultadoApi<AnulacionCobro | null>> {
  const resultado = await cliente.solicitar<unknown>(`${RUTA_COBROS_API}/${idCobroDeudor}`)
  if (!resultado.exitoso) return resultado
  if (!esObjeto(resultado.datos) || !esObjeto(resultado.datos.cobro)) return crearFalloRespuestaInvalida(ESTADO_OK)
  return { exitoso: true, datos: leerAnulacion(resultado.datos) }
}
