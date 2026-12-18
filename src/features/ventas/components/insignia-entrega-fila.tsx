import { PackageCheck, Truck } from 'lucide-react'
import { InsigniaEstado } from '@/features/ventas/components/insignia-estado'
import type { FilaHistorial } from '@/features/ventas/types/historial'
import { describirEstadoEntrega } from '@/features/ventas/utils/describir-estado-entrega'

/** Props de la insignia de entrega de una fila del Historial. */
interface InsigniaEntregaFilaProps {
  fila: FilaHistorial
  className?: string
}

/**
 * Como va la entrega de un envio, con el mismo estilo que el estado de la venta: "Pendiente" (ambar) o "Entregado"
 * (verde). Es lo unico que el Historial dice del seguimiento: quien lleva el envio y el resto se ve en Envios. Con
 * Retiro no dibuja nada, y en una venta anulada tampoco (su envio esta cancelado).
 */
export function InsigniaEntregaFila({ fila, className }: InsigniaEntregaFilaProps) {
  const estado = describirEstadoEntrega(fila)
  if (estado === null) return null

  return (
    <InsigniaEstado
      className={className}
      presentacion={
        estado.entregado
          ? { etiqueta: 'Entregado', icono: PackageCheck, claseInsignia: 'bg-green-200' }
          : { etiqueta: 'Pendiente', icono: Truck, claseInsignia: 'bg-amber-200' }
      }
    />
  )
}
