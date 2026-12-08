import { useLocation } from 'react-router'
import { CLAVE_VENTA_ABIERTA, leerIdVentaAbiertaHistorial } from '@/features/ventas/config/rutas-historial'
import { useAperturaEnHistorial } from '@/features/ventas/hooks/use-apertura-en-historial'
import { useConsultaVenta } from '@/features/ventas/hooks/use-consulta-venta'

/**
 * Comprobante abierto en el Historial: cual es (se guarda en el historial del navegador, asi "atras" lo cierra; otra
 * pantalla puede mandar al Historial con uno ya abierto) y su consulta al back.
 */
export function useDetalleVenta() {
  const { state } = useLocation()
  const apertura = useAperturaEnHistorial<number>(CLAVE_VENTA_ABIERTA)
  const idVentaAbierta = leerIdVentaAbiertaHistorial(state)
  const consulta = useConsultaVenta(idVentaAbierta)

  return {
    idVentaAbierta,
    estadoConsulta: consulta.estado,
    abrir: apertura.abrir,
    cerrar: apertura.cerrar,
    /** Repite el pedido; con el detalle ya cargado, la recarga es silenciosa. */
    recargar: consulta.recargar,
  }
}
