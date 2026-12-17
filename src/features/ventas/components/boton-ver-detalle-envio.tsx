import { ChevronRight } from 'lucide-react'

/** Props de la flecha que abre el detalle de un envio. */
interface BotonVerDetalleEnvioProps {
  numeroComprobante: string
  onVerDetalle: () => void
}

/**
 * La flecha de una fila o tarjeta: es el boton para el teclado y el lector de pantalla. El resto de la fila tambien abre
 * el detalle con el mouse y el dedo, salvo sus propios botones.
 */
export function BotonVerDetalleEnvio({ numeroComprobante, onVerDetalle }: BotonVerDetalleEnvioProps) {
  return (
    <button
      type="button"
      aria-label={`Ver detalle del comprobante ${numeroComprobante}`}
      className="flex size-control items-center justify-center rounded-full outline-none"
      onClick={onVerDetalle}
    >
      <ChevronRight aria-hidden="true" className="size-5 text-texto-suave" />
    </button>
  )
}
