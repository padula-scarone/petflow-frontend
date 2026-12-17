import { convertirItemApiAComprobante } from '@/features/ventas/api/convertir-detalle-api-a-comprobante'
import { descartarSiHayNulos } from '@/features/ventas/api/descartar-si-hay-nulos'
import { useConsultaVenta } from '@/features/ventas/hooks/use-consulta-venta'
import type { ProductoResumidoVenta } from '@/features/ventas/types/historial'

/** Lo que se sabe de los productos de un fiado. */
export type EstadoProductosFiado =
  | { fase: 'cargando' }
  /** No se pudieron traer: la pantalla sigue sin ellos, no hace falta verlos para cobrar. */
  | { fase: 'sin-datos' }
  | { fase: 'listo'; productos: ProductoResumidoVenta[] }

/**
 * Productos de la venta de un fiado. El estado de cuenta no los trae: salen del detalle de la venta, el mismo que usa
 * el Historial.
 */
export function useProductosFiado(idVenta: number): EstadoProductosFiado {
  const { estado } = useConsultaVenta(idVenta)
  if (estado === null || estado.fase === 'cargando') return { fase: 'cargando' }
  if (estado.fase === 'error') return { fase: 'sin-datos' }
  const productos = descartarSiHayNulos(estado.detalle.venta.items.map(convertirItemApiAComprobante))
  return productos === null ? { fase: 'sin-datos' } : { fase: 'listo', productos }
}
