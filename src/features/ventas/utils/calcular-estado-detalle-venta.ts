import { convertirDetalleApiAVentaDetalle } from '@/features/ventas/api/convertir-detalle-api-a-venta-detalle'
import { MENSAJE_DETALLE_ILEGIBLE } from '@/features/ventas/config/mensajes-error-venta'
import type { useDetalleVenta } from '@/features/ventas/hooks/use-detalle-venta'
import type { MedioPago } from '@/features/ventas/types/cobro'
import type { EstadoDetalleVenta } from '@/features/ventas/types/historial'
import { crearFilaHistorial } from '@/features/ventas/utils/calcular-plazo-modificacion'
import { traducirErrorConsulta } from '@/features/ventas/utils/traducir-error-venta'

/**
 * Lo que muestra la ventana del comprobante, a partir de la venta abierta: lo usan el Historial y la ficha de un deudor.
 * @param ahoraServidor Hora del servidor, para saber si la venta todavia se puede anular.
 */
export function calcularEstadoDetalleVenta(
  { idVentaAbierta, estadoConsulta }: ReturnType<typeof useDetalleVenta>,
  medios: MedioPago[],
  ahoraServidor: number,
): EstadoDetalleVenta | null {
  if (idVentaAbierta === null || estadoConsulta === null) return null
  if (estadoConsulta.fase === 'cargando') return { tipo: 'cargando', idVenta: idVentaAbierta }
  if (estadoConsulta.fase === 'error') {
    return {
      tipo: 'error',
      idVenta: idVentaAbierta,
      mensaje: traducirErrorConsulta(estadoConsulta.error, 'la venta', 'ver la venta'),
    }
  }
  const venta = convertirDetalleApiAVentaDetalle(estadoConsulta.detalle.venta, medios)
  if (venta === null) return { tipo: 'error', idVenta: idVentaAbierta, mensaje: MENSAJE_DETALLE_ILEGIBLE }
  // La fila sale del propio detalle: la venta puede no estar en la pagina que se esta viendo
  return { tipo: 'listo', venta, fila: crearFilaHistorial(venta, ahoraServidor) }
}
