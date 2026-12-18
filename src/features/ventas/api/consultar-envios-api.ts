import { esObjeto } from '@/lib/es-objeto'
import type { ClienteHttp, ResultadoApi } from '@/lib/cliente-http.types'
import { crearFalloRespuestaInvalida } from '@/features/ventas/api/crear-fallo-respuesta-invalida'
import { descartarSiHayNulos } from '@/features/ventas/api/descartar-si-hay-nulos'
import { convertirMedioFiltroATipoEnvioFiltroApi } from '@/features/ventas/api/conversores-enums'
import {
  convertirConsultaAParametros,
  convertirProductoDeVentaApi,
  convertirVentaHistorialApi,
  esConsultarHistorialResponse,
  esProductoDeVentaApi,
  esTextoOpcionalOAusente,
  type PaginaHistorialConsultada,
} from '@/features/ventas/api/consultar-historial-api'
import {
  NUMERO_COMPROBANTE_LONGITUD_MAXIMA,
  TEXTO_ENVIO_LONGITUD_MAXIMA,
} from '@/features/ventas/config/reglas-venta'
import type { ConsultaHistorialApi, VentaHistorialApi } from '@/features/ventas/types/api-ventas'
import type { ConsultaEnvios, EnvioConsultado } from '@/features/ventas/types/envios'

const RUTA_HISTORIAL_API = '/api/ventas'

/** Una pagina de envios ya traducida, con el desfase entre el reloj del servidor y el del dispositivo. */
export interface PaginaEnviosConsultada extends Omit<PaginaHistorialConsultada, 'ventas'> {
  envios: EnvioConsultado[]
}

/**
 * Pasa lo que se ve en la pantalla de Envios a la query del back. Siempre pide solo envios (`modalidadEntrega=ENVIO`) de
 * la vista elegida, con los datos del envio y todos sus productos (`incluirDatosEnvio`), asi que la lista no necesita
 * pedir nada mas por cada envio. Omite lo vacio y recorta los textos a su largo maximo.
 */
export function convertirConsultaEnviosAParametros(
  consulta: ConsultaEnvios,
  pagina: number,
  cantidadPorPagina: number,
): ConsultaHistorialApi {
  const textoEnvio = consulta.textoEnvio.trim().slice(0, TEXTO_ENVIO_LONGITUD_MAXIMA)
  const numeroComprobante = consulta.numeroComprobante.trim().slice(0, NUMERO_COMPROBANTE_LONGITUD_MAXIMA)
  const tipoEnvio = convertirMedioFiltroATipoEnvioFiltroApi(consulta.medio)
  return {
    pagina,
    cantidadPorPagina,
    modalidadEntrega: 'ENVIO',
    estadoEntrega: consulta.vista === 'ENTREGADOS' ? 'ENTREGADO' : 'PENDIENTE',
    incluirDatosEnvio: true,
    ...(consulta.fecha.fechaDesde !== null && { fechaEntregaDesde: consulta.fecha.fechaDesde }),
    ...(consulta.fecha.fechaHasta !== null && { fechaEntregaHasta: consulta.fecha.fechaHasta }),
    ...(tipoEnvio !== undefined && { tipoEnvio }),
    ...(textoEnvio !== '' && { textoEnvio }),
    ...(numeroComprobante !== '' && { numeroComprobante }),
  }
}

/** Una venta del listado de envios: ademas de lo del historial, trae los datos del envio y todos sus renglones. */
function esEnvioApi(valor: unknown) {
  return (
    esObjeto(valor) &&
    esTextoOpcionalOAusente(valor.destinatarioEnvio) &&
    esTextoOpcionalOAusente(valor.direccionEnvio) &&
    esTextoOpcionalOAusente(valor.telefonoEnvio) &&
    esTextoOpcionalOAusente(valor.notasEnvio) &&
    Array.isArray(valor.items) &&
    valor.items.every(esProductoDeVentaApi)
  )
}

function convertirEnvioApi(venta: VentaHistorialApi): EnvioConsultado | null {
  const base = convertirVentaHistorialApi(venta)
  if (base === null) return null
  const productos = descartarSiHayNulos((venta.items ?? []).map(convertirProductoDeVentaApi))
  if (productos === null) return null
  return {
    ...base,
    productos,
    cantidadProductos: productos.length,
    destinatarioEnvio: venta.destinatarioEnvio ?? null,
    direccionEnvio: venta.direccionEnvio ?? null,
    telefonoEnvio: venta.telefonoEnvio ?? null,
    notasEnvio: venta.notasEnvio ?? null,
  }
}

/**
 * GET /api/ventas con los filtros de envio: una pagina de envios con a quien y adonde va cada uno y todo lo que lleva.
 * Los pendientes llegan por fecha y horario de entrega, el mas proximo primero; los entregados, el mas reciente primero.
 * Una pagina fuera de rango llega con la lista vacia (no es un error): quien llama decide saltar a la ultima.
 */
export async function consultarEnviosApi(
  cliente: ClienteHttp,
  consulta: ConsultaEnvios,
  pagina: number,
  cantidadPorPagina: number,
): Promise<ResultadoApi<PaginaEnviosConsultada>> {
  const resultado = await cliente.solicitar<unknown>(RUTA_HISTORIAL_API, {
    parametros: convertirConsultaAParametros(convertirConsultaEnviosAParametros(consulta, pagina, cantidadPorPagina)),
  })
  if (!resultado.exitoso) return resultado
  if (!esConsultarHistorialResponse(resultado.datos) || !resultado.datos.ventas.every(esEnvioApi)) {
    return crearFalloRespuestaInvalida(200)
  }

  const envios = descartarSiHayNulos(resultado.datos.ventas.map(convertirEnvioApi))
  if (envios === null) return crearFalloRespuestaInvalida(200)
  return {
    exitoso: true,
    datos: {
      envios,
      paginacion: resultado.datos.paginacion,
      desfaseServidorMilisegundos: Date.parse(resultado.datos.fechaHoraServidor) - Date.now(),
    },
  }
}
