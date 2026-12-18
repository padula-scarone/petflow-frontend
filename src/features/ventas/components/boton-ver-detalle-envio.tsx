import { ChevronRight } from 'lucide-react'
import { cn } from '@/lib/utils'

/** Props de la flecha que abre el detalle de un envio. */
interface BotonVerDetalleEnvioProps {
  numeroComprobante: string
  onVerDetalle: () => void
  /** true: del tamano del icono, para que en la tarjeta no agrande el renglon del titulo. La tabla de PC usa 40 px. */
  pequeno?: boolean
}

/**
 * La flecha de una fila o tarjeta: es el boton para el teclado y el lector de pantalla. El resto de la fila tambien abre
 * el detalle con el mouse y el dedo, salvo sus propios botones.
 */
export function BotonVerDetalleEnvio({ numeroComprobante, onVerDetalle, pequeno = false }: BotonVerDetalleEnvioProps) {
  return (
    <button
      type="button"
      aria-label={`Ver detalle del comprobante ${numeroComprobante}`}
      className={cn(
        'flex items-center justify-center rounded-full outline-none',
        pequeno ? 'size-5 focus-visible:ring-[3px] focus-visible:ring-foco/50' : 'size-control',
      )}
      onClick={onVerDetalle}
    >
      <ChevronRight aria-hidden="true" className="size-5 text-texto-suave" />
    </button>
  )
}
