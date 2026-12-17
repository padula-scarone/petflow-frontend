import { esObjeto } from '@/lib/es-objeto'
import type { ClienteHttp, ResultadoApi } from '@/lib/cliente-http.types'
import { crearFalloRespuestaInvalida } from '@/features/ventas/api/crear-fallo-respuesta-invalida'
import type { MarcarEntregaRequest, MarcarEntregaResponse } from '@/features/ventas/types/api-ventas'

const ESTADO_OK = 200

/** Lo que importa de una marca de entrega guardada por el back. */
export interface MarcaEntregaGuardada {
  /** ISO 8601 en UTC; null si se quito la marca. */
  fechaHoraEntregado: string | null
}

function esMarcarEntregaResponse(valor: unknown): valor is MarcarEntregaResponse {
  return (
    esObjeto(valor) &&
    valor.exito === true &&
    typeof valor.idVenta === 'number' &&
    (valor.fechaHoraEntregado === null || typeof valor.fechaHoraEntregado === 'string')
  )
}

/**
 * PATCH /api/ventas/:idVenta/entrega: marca el envio como entregado (`true`) o quita la marca (`false`). Quien marca sale
 * del token, no se envia. Repetir el pedido es seguro: deja la misma marca. Un 200 con una forma que no cumple el contrato
 * se devuelve como fallo: la marca pudo guardarse igual, asi que quien llama vuelve a pedir la venta.
 */
export async function marcarEntregaApi(
  cliente: ClienteHttp,
  idVenta: number,
  entregado: boolean,
): Promise<ResultadoApi<MarcaEntregaGuardada>> {
  const cuerpo: MarcarEntregaRequest = { entregado }
  const resultado = await cliente.solicitar<unknown>(`/api/ventas/${idVenta}/entrega`, {
    metodo: 'PATCH',
    cuerpo,
  })
  if (!resultado.exitoso) return resultado
  if (!esMarcarEntregaResponse(resultado.datos)) return crearFalloRespuestaInvalida(ESTADO_OK)
  return { exitoso: true, datos: { fechaHoraEntregado: resultado.datos.fechaHoraEntregado } }
}
