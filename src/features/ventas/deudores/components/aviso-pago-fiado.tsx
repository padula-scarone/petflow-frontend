import { cn } from '@/lib/utils'
import { formatearMoneda } from '@/lib/formatear-moneda'
import type { FilaHistorial } from '@/features/ventas/types/historial'

/** Props del aviso de lo pagado y lo que falta de un fiado. */
interface AvisoPagoFiadoProps {
  fila: FilaHistorial
  className?: string
}

/**
 * "Pagó $X" y "Debe $Y" debajo de "Fiada", en un fiado que ya pago una parte. Sin ningun pago no dice nada: lo que debe
 * es el total, que ya esta a la vista.
 */
export function AvisoPagoFiado({ fila, className }: AvisoPagoFiadoProps) {
  const { montoPagado, montoFaltante } = fila
  if (fila.estado !== 'PENDIENTE_PAGO' || montoPagado === undefined || montoFaltante === undefined || montoPagado === 0) {
    return null
  }

  return (
    <span className={cn('flex flex-col text-auxiliar whitespace-nowrap text-texto-suave tabular-nums', className)}>
      <span>Pagó {formatearMoneda(montoPagado)}</span>
      <span>Debe {formatearMoneda(montoFaltante)}</span>
    </span>
  )
}
