import { CLAVE_PAGOS_FIADO_ABIERTOS } from '@/features/ventas/deudores/config/rutas-deudores'
import { useComprobanteCobro } from '@/features/ventas/deudores/hooks/use-comprobante-cobro'
import type { FiadoPendiente } from '@/features/ventas/deudores/types/cuenta-corriente'
import { useAperturaEnHistorial } from '@/features/ventas/hooks/use-apertura-en-historial'

/**
 * Los pagos de los fiados de la ficha. Tocar "Pagado" de un fiado abre la lista de sus pagos (solo los de esa venta) y de
 * ahi cada uno abre el comprobante de su cobro, que incluye todas las ventas que ese cobro pago.
 */
export function usePagosDeFiado(fiados: FiadoPendiente[]) {
  const comprobanteCobro = useComprobanteCobro()
  const lista = useAperturaEnHistorial<number>(CLAVE_PAGOS_FIADO_ABIERTOS)
  const fiadoConLista = fiados.find((fiado) => fiado.idVenta === lista.valor) ?? null

  const verPagos = (idVenta: number) => {
    const fiado = fiados.find((candidato) => candidato.idVenta === idVenta)
    if (fiado === undefined || fiado.pagos.length === 0) return
    lista.abrir(idVenta)
  }

  return { comprobanteCobro, fiadoConLista, verPagos, cerrarLista: lista.cerrar }
}
