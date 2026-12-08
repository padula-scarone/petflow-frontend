import { AccionesRegistroModificable } from '@/features/ventas/components/acciones-registro-modificable'
import type { FilaHistorial, PropiedadesAccionesVenta } from '@/features/ventas/types/historial'

/** Props de Anular en el pie del detalle de una venta. */
interface AccionesVentaHistorialProps {
  fila: FilaHistorial
  acciones: PropiedadesAccionesVenta
}

/**
 * Anular una venta, desde su detalle: en la lista y en la tabla no esta, para que se decida viendo la venta entera.
 */
export function AccionesVentaHistorial({ fila, acciones }: AccionesVentaHistorialProps) {
  const { idVenta, numeroComprobante, ventanaVigente } = fila

  return (
    <AccionesRegistroModificable
      nombreRegistro={`comprobante ${numeroComprobante}`}
      sustantivo="venta"
      ventanaVigente={ventanaVigente}
      variante="detalle"
      onVerDetalle={() => acciones.onVerDetalle(idVenta)}
      onAnular={() => acciones.onSolicitarAnulacion(idVenta)}
    />
  )
}
