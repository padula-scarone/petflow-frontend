import { cn } from '@/lib/utils'
import { esVentaFiada, type DatosFiadoVenta } from '@/features/ventas/utils/describir-cliente-fiado'

/** Props del aviso de un fiado que ya se pago. */
interface AvisoFiadoSaldadoProps {
  venta: DatosFiadoVenta
  className?: string
}

/**
 * "Fiado saldado" debajo de "Pagada": "Pagada" sola no dice si se pago en el momento o si fue un fiado que ya se cobro.
 * No dibuja nada en una venta de contado, en un fiado que todavia se debe ni en uno anulado.
 */
export function AvisoFiadoSaldado({ venta, className }: AvisoFiadoSaldadoProps) {
  if (venta.estado !== 'COMPLETADA' || !esVentaFiada(venta)) return null

  return <span className={cn('text-auxiliar text-texto-suave', className)}>Fiado saldado</span>
}
