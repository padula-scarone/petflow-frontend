import type { AccionEntregaEnvioProps } from '@/features/ventas/components/accion-entrega-envio'
import type { PropiedadesMarcaEntregaEnvios } from '@/features/ventas/types/envios'
import type { VentaHistorialConsultada } from '@/features/ventas/types/historial'

/** Lo que cada envio necesita para su accion de entrega, tomado de lo que pasa en la pantalla. */
export function prepararAccionEnvio(
  fila: VentaHistorialConsultada,
  marcaEntrega: PropiedadesMarcaEntregaEnvios,
): AccionEntregaEnvioProps {
  const { idVentaEnviando, errorDeVenta, onMarcarEntrega } = marcaEntrega
  return {
    fila,
    guardando: idVentaEnviando === fila.idVenta,
    error: errorDeVenta !== null && errorDeVenta.idVenta === fila.idVenta ? errorDeVenta.error : null,
    onMarcarEntrega: (entregado) => onMarcarEntrega(fila.idVenta, entregado),
  }
}
