import { ID_MODULO_VENTAS } from '@/features/ventas/config/rutas-registrar-venta'
import type { VistaEnvios } from '@/features/ventas/types/envios'

/** Id de Envios en MODULOS_MENU; la ruta se deriva de el. */
export const ID_SECCION_ENVIOS = 'envios'

/** Ruta absoluta de la pantalla de Envios. */
export const RUTA_ENVIOS = `/${ID_MODULO_VENTAS}/${ID_SECCION_ENVIOS}`

/**
 * `location.state` con el que "Ver envio" (en el Historial) abre Envios: la venta que se quiere ver (queda escrita en el buscador por comprobante) y en que vista esta
 * (pendiente o entregada). Entrando desde el menu no hay estado.
 */
export interface EstadoAbrirEnvios {
  numeroComprobante: string
  vista: VistaEnvios
}

/** Lee del `location.state` la venta a mostrar en Envios; null si se entro sin estado o con uno desconocido. */
export function leerEstadoAbrirEnvios(estado: unknown): EstadoAbrirEnvios | null {
  const { numeroComprobante, vista } = (estado as Partial<EstadoAbrirEnvios> | null) ?? {}
  if (typeof numeroComprobante !== 'string' || numeroComprobante === '') return null
  return { numeroComprobante, vista: vista === 'ENTREGADOS' ? 'ENTREGADOS' : 'PENDIENTES' }
}
