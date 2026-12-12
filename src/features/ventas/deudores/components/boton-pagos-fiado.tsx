import { ChevronRight } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { cn } from '@/lib/utils'
import { formatearMoneda } from '@/lib/formatear-moneda'

/** Props del boton que muestra los pagos de un fiado. */
interface BotonPagosFiadoProps {
  numeroComprobante: string
  montoPagado: number
  cantidadPagos: number
  onVerPagos: () => void
  className?: string
}

/**
 * Lo ya pagado de un fiado. Si tiene pagos, el monto es un boton (marcado con `›`) que abre la lista de sus pagos; sin
 * pagos es solo el monto (cero).
 */
export function BotonPagosFiado({
  numeroComprobante,
  montoPagado,
  cantidadPagos,
  onVerPagos,
  className,
}: BotonPagosFiadoProps) {
  if (cantidadPagos === 0) {
    return <span className={cn('whitespace-nowrap tabular-nums', className)}>{formatearMoneda(montoPagado)}</span>
  }

  return (
    <Button
      type="button"
      variant="ghost"
      aria-label={`${formatearMoneda(montoPagado)} pagado en ${cantidadPagos} ${cantidadPagos === 1 ? 'pago' : 'pagos'}. Ver ${cantidadPagos === 1 ? 'el pago' : 'los pagos'} del fiado ${numeroComprobante}`}
      className={cn('gap-1 px-3 font-normal tabular-nums', className)}
      onClick={onVerPagos}
    >
      {formatearMoneda(montoPagado)}
      <ChevronRight aria-hidden="true" className="size-4 text-texto-suave" />
    </Button>
  )
}
