import { ReceiptText } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { cn } from '@/lib/utils'

/** Props del boton que abre el comprobante de la venta de un fiado. */
interface BotonVerVentaProps {
  idVenta: number
  numeroComprobante: string
  onVerVenta: (idVenta: number) => void
  className?: string
}

/** Abre el comprobante de la venta encima de la ficha, sin salir de ella. */
export function BotonVerVenta({ idVenta, numeroComprobante, onVerVenta, className }: BotonVerVentaProps) {
  return (
    // Como "Ver deuda" en el Historial: el camino de ida y el de vuelta se ven igual
    <Button
      type="button"
      variant="outline"
      aria-label={`Ver la venta del comprobante ${numeroComprobante}`}
      className={cn('border-borde-boton bg-fondo-tarjeta hover:bg-fondo-hover', className)}
      onClick={() => onVerVenta(idVenta)}
    >
      <ReceiptText aria-hidden="true" />
      Ver venta
    </Button>
  )
}
