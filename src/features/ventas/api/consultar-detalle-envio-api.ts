import type { ClienteHttp, ResultadoApi } from '@/lib/cliente-http.types'
import { descartarSiHayNulos } from '@/features/ventas/api/descartar-si-hay-nulos'
import { convertirProductoDeVentaApi } from '@/features/ventas/api/consultar-historial-api'
import { consultarVentaApi } from '@/features/ventas/api/consultar-venta-api'
import type { ProductoResumidoVenta } from '@/features/ventas/types/historial'

/**
 * Lo que el listado del Historial no trae de un envio y el detalle de la venta si: a quien y adonde va (datos
 * personales, nunca se escriben en un log ni en un mensaje de error) y todo lo que lleva.
 */
export interface DetalleEnvio {
  destinatarioEnvio: string | null
  direccionEnvio: string | null
  /** Solo digitos con codigo de pais. */
  telefonoEnvio: string | null
  notasEnvio: string | null
  /** Todos los productos de la venta. null si alguna cantidad no se pudo leer: se queda con los del listado. */
  productos: ProductoResumidoVenta[] | null
}

/**
 * Pide el detalle de la venta y se queda con lo que necesita la pantalla de Envios. Es un pedido por envio mientras el
 * listado no lo devuelva (ver `useDetallesEnvios`).
 */
export async function consultarDetalleEnvioApi(
  cliente: ClienteHttp,
  idVenta: number,
): Promise<ResultadoApi<DetalleEnvio>> {
  const resultado = await consultarVentaApi(cliente, String(idVenta))
  if (!resultado.exitoso) return resultado
  const { venta } = resultado.datos
  return {
    exitoso: true,
    datos: {
      destinatarioEnvio: venta.destinatarioEnvio ?? null,
      direccionEnvio: venta.direccionEnvio ?? null,
      telefonoEnvio: venta.telefonoEnvio ?? null,
      notasEnvio: venta.notasEnvio ?? null,
      productos: descartarSiHayNulos(venta.items.map(convertirProductoDeVentaApi)),
    },
  }
}
