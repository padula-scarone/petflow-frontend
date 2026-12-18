import { esObjeto } from '@/lib/es-objeto'
import type { ClienteHttp, ResultadoApi } from '@/lib/cliente-http.types'
import { crearFalloRespuestaInvalida } from '@/features/ventas/api/crear-fallo-respuesta-invalida'
import { descartarSiHayNulos } from '@/features/ventas/api/descartar-si-hay-nulos'
import { convertirTextoACentavos, convertirTextoAMilesimas } from '@/features/ventas/api/conversores-numericos'
import {
  convertirFormatoApiAFormato,
  convertirTipoApiATipoEnvio,
  esEstadoVentaApi,
  esFormatoVentaApi,
  esModalidadEntregaApi,
  esOrigenApi,
  esTipoEnvioApi,
} from '@/features/ventas/api/conversores-enums'
import {
  NUMERO_COMPROBANTE_AUSENTE,
  NUMERO_COMPROBANTE_LONGITUD_MAXIMA,
  TEXTO_CLIENTE_LONGITUD_MAXIMA,
} from '@/features/ventas/config/reglas-venta'
import type {
  ConsultaHistorialApi,
  ConsultarHistorialResponse,
  ProductoDeVentaHistorialApi,
  VentaHistorialApi,
} from '@/features/ventas/types/api-ventas'
import type {
  FiltrosHistorial,
  PaginacionHistorial,
  ProductoResumidoVenta,
  VentaHistorialConsultada,
} from '@/features/ventas/types/historial'
import { convertirCentavosAPesos } from '@/features/ventas/utils/calcular-centavos'

const RUTA_HISTORIAL_API = '/api/ventas'
const MILESIMAS_POR_UNIDAD = 1000

/** Una pagina del historial ya traducida, con el desfase entre el reloj del servidor y el del dispositivo. */
export interface PaginaHistorialConsultada {
  ventas: VentaHistorialConsultada[]
  paginacion: PaginacionHistorial
  /** Hora del servidor menos hora local, en milisegundos, medida al recibir la respuesta. */
  desfaseServidorMilisegundos: number
}

// --- REQUEST ---

/** Pasa los filtros de la pantalla a la query del back: omite lo vacio y recorta los textos a su largo maximo. */
export function convertirFiltrosAConsulta(
  filtros: FiltrosHistorial,
  pagina: number,
  cantidadPorPagina: number,
): ConsultaHistorialApi {
  const textoCliente = filtros.textoCliente.trim().slice(0, TEXTO_CLIENTE_LONGITUD_MAXIMA)
  const numeroComprobante = filtros.numeroComprobante.trim().slice(0, NUMERO_COMPROBANTE_LONGITUD_MAXIMA)
  return {
    pagina,
    cantidadPorPagina,
    ...(filtros.fechaDesde !== null && { fechaDesde: filtros.fechaDesde }),
    ...(filtros.fechaHasta !== null && { fechaHasta: filtros.fechaHasta }),
    ...(filtros.productoSeleccionado !== null && { idProducto: filtros.productoSeleccionado.idProducto }),
    ...(filtros.estado !== null && { estado: filtros.estado }),
    ...(filtros.origen !== null && { origen: filtros.origen }),
    ...(filtros.modalidadEntrega !== null && { modalidadEntrega: filtros.modalidadEntrega }),
    ...(filtros.estadoEntrega !== null && { estadoEntrega: filtros.estadoEntrega }),
    ...(filtros.medioPago !== null && { medioPago: filtros.medioPago }),
    ...(textoCliente !== '' && { textoCliente }),
    ...(numeroComprobante !== '' && { numeroComprobante }),
  }
}

/** Serializa una consulta como query string: todo texto, con "MIXTO" en mayusculas. Tambien la usa Devoluciones. */
export function convertirConsultaAParametros(consulta: object): Record<string, string> {
  return Object.fromEntries(
    Object.entries(consulta)
      .filter((entrada): entrada is [string, string | number] => entrada[1] !== undefined)
      .map(([clave, valor]) => [clave, String(valor)]),
  )
}

// --- RESPONSE ---

export const esEnteroNoNegativo = (valor: unknown) =>
  typeof valor === 'number' && Number.isInteger(valor) && valor >= 0

/** El deudor de una fila del historial viene reducido a su id y su nombre (nunca DNI ni telefono). */
function esDeudorResumidoApi(valor: unknown) {
  return esObjeto(valor) && typeof valor.idDeudor === 'number' && typeof valor.nombreCompleto === 'string'
}

/** Un dato de texto que puede venir null o faltar (un back que todavia no lo manda). */
export function esTextoOpcionalOAusente(valor: unknown) {
  return valor === undefined || valor === null || typeof valor === 'string'
}

/** Un importe que solo trae un fiado: texto, null o ausente. */
function esImporteOpcionalApi(valor: unknown) {
  return valor === undefined || valor === null || typeof valor === 'string'
}

export function esProductoDeVentaApi(valor: unknown) {
  return (
    esObjeto(valor) &&
    typeof valor.nombreProducto === 'string' &&
    typeof valor.cantidad === 'string' &&
    esFormatoVentaApi(valor.formatoVenta)
  )
}

function esVentaHistorialApi(valor: unknown): valor is VentaHistorialApi {
  return (
    esObjeto(valor) &&
    typeof valor.idVenta === 'number' &&
    (valor.numeroComprobante === null || typeof valor.numeroComprobante === 'string') &&
    typeof valor.fechaHora === 'string' &&
    (valor.deudor === undefined || valor.deudor === null || esDeudorResumidoApi(valor.deudor)) &&
    (esEstadoVentaApi(valor.estado) || valor.estado === 'ANULADA') &&
    (valor.fechaHoraLimiteModificacion === null || typeof valor.fechaHoraLimiteModificacion === 'string') &&
    typeof valor.montoTotal === 'string' &&
    (valor.clienteReferencia === null || typeof valor.clienteReferencia === 'string') &&
    esOrigenApi(valor.origen) &&
    esModalidadEntregaApi(valor.modalidadEntrega) &&
    // Tolerante: un back que todavia no manda el seguimiento del envio sigue sirviendo
    (valor.tipoEnvio === undefined || valor.tipoEnvio === null || esTipoEnvioApi(valor.tipoEnvio)) &&
    (valor.fechaHoraEntregado === undefined || valor.fechaHoraEntregado === null || typeof valor.fechaHoraEntregado === 'string') &&
    esTextoOpcionalOAusente(valor.fechaEntrega) &&
    esTextoOpcionalOAusente(valor.horaEntregaDesde) &&
    esTextoOpcionalOAusente(valor.horaEntregaHasta) &&
    esImporteOpcionalApi(valor.montoPagado) &&
    esImporteOpcionalApi(valor.montoFaltante) &&
    esEnteroNoNegativo(valor.cantidadCambiosActivos) &&
    (valor.productos === undefined || (Array.isArray(valor.productos) && valor.productos.every(esProductoDeVentaApi))) &&
    (valor.cantidadProductos === undefined || esEnteroNoNegativo(valor.cantidadProductos))
  )
}

export function esConsultarHistorialResponse(valor: unknown): valor is ConsultarHistorialResponse {
  return (
    esObjeto(valor) &&
    typeof valor.fechaHoraServidor === 'string' &&
    !Number.isNaN(Date.parse(valor.fechaHoraServidor)) &&
    Array.isArray(valor.ventas) &&
    valor.ventas.every(esVentaHistorialApi) &&
    esObjeto(valor.paginacion) &&
    esEnteroNoNegativo(valor.paginacion.pagina) &&
    esEnteroNoNegativo(valor.paginacion.cantidadPorPagina) &&
    esEnteroNoNegativo(valor.paginacion.totalRegistros) &&
    esEnteroNoNegativo(valor.paginacion.totalPaginas)
  )
}

/** Pasa un renglon de venta del back (del listado o del detalle) al del front; null si su cantidad no es valida. */
export function convertirProductoDeVentaApi(producto: ProductoDeVentaHistorialApi): ProductoResumidoVenta | null {
  const cantidadMilesimas = convertirTextoAMilesimas(producto.cantidad)
  if (cantidadMilesimas === null) return null
  return {
    nombreProducto: producto.nombreProducto,
    cantidad: cantidadMilesimas / MILESIMAS_POR_UNIDAD,
    formato: convertirFormatoApiAFormato(producto.formatoVenta),
  }
}

export function convertirVentaHistorialApi(venta: VentaHistorialApi): VentaHistorialConsultada | null {
  const montoTotalCentavos = convertirTextoACentavos(venta.montoTotal)
  if (montoTotalCentavos === null) return null
  const productos = descartarSiHayNulos((venta.productos ?? []).map(convertirProductoDeVentaApi))
  if (productos === null) return null
  const montoPagadoCentavos = convertirTextoACentavos(venta.montoPagado ?? '0')
  const montoFaltanteCentavos = convertirTextoACentavos(venta.montoFaltante ?? '0')
  if (montoPagadoCentavos === null || montoFaltanteCentavos === null) return null
  return {
    idVenta: venta.idVenta,
    numeroComprobante: venta.numeroComprobante ?? NUMERO_COMPROBANTE_AUSENTE,
    fechaHora: venta.fechaHora,
    estado: venta.estado,
    montoTotal: convertirCentavosAPesos(montoTotalCentavos),
    clienteReferencia: venta.clienteReferencia,
    // Sin deudor: contado, o un fiado anterior al vinculo con deudores (cliente como texto libre)
    deudor: venta.deudor ?? null,
    origen: venta.origen,
    modalidadEntrega: venta.modalidadEntrega,
    tipoEnvio: venta.tipoEnvio == null ? null : convertirTipoApiATipoEnvio(venta.tipoEnvio),
    fechaHoraEntregado: venta.fechaHoraEntregado ?? null,
    fechaEntrega: venta.fechaEntrega ?? null,
    horaEntregaDesde: venta.horaEntregaDesde ?? null,
    horaEntregaHasta: venta.horaEntregaHasta ?? null,
    fechaHoraLimiteModificacion: venta.fechaHoraLimiteModificacion,
    cantidadDevolucionesActivas: venta.cantidadCambiosActivos,
    productos,
    cantidadProductos: venta.cantidadProductos ?? productos.length,
    // Solo un fiado sin anular trae los dos
    ...(typeof venta.montoPagado === 'string' && typeof venta.montoFaltante === 'string'
      ? {
          montoPagado: convertirCentavosAPesos(montoPagadoCentavos),
          montoFaltante: convertirCentavosAPesos(montoFaltanteCentavos),
        }
      : {}),
  }
}

/**
 * GET /api/ventas: una pagina del historial con los filtros aplicados. Una pagina fuera de rango llega con
 * la lista vacia (no es un error): quien llama decide saltar a la ultima.
 */
export async function consultarHistorialApi(
  cliente: ClienteHttp,
  filtros: FiltrosHistorial,
  pagina: number,
  cantidadPorPagina: number,
): Promise<ResultadoApi<PaginaHistorialConsultada>> {
  const resultado = await cliente.solicitar<unknown>(RUTA_HISTORIAL_API, {
    parametros: convertirConsultaAParametros(convertirFiltrosAConsulta(filtros, pagina, cantidadPorPagina)),
  })
  if (!resultado.exitoso) return resultado
  if (!esConsultarHistorialResponse(resultado.datos)) return crearFalloRespuestaInvalida(200)

  const ventas = descartarSiHayNulos(resultado.datos.ventas.map(convertirVentaHistorialApi))
  if (ventas === null) return crearFalloRespuestaInvalida(200)
  return {
    exitoso: true,
    datos: {
      ventas,
      paginacion: resultado.datos.paginacion,
      desfaseServidorMilisegundos: Date.parse(resultado.datos.fechaHoraServidor) - Date.now(),
    },
  }
}
