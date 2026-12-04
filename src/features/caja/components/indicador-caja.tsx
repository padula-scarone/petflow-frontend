import { cn } from '@/lib/utils'

/** Props del indicador del estado de la caja. */
interface IndicadorCajaProps {
  cajaAbierta: boolean
  className?: string
}

/**
 * Estado de la caja, al lado del usuario: los dos son datos del puesto de trabajo. Punto de color y texto, sin borde ni
 * fondo porque informa y no se toca; el texto lleva el significado y el color solo lo refuerza, para que no dependa de
 * distinguir colores. El alto acompana al de la cabecera.
 */
export function IndicadorCaja({ cajaAbierta, className }: IndicadorCajaProps) {
  return (
    <p
      className={cn(
        'inline-flex h-compacto shrink-0 items-center gap-1.5 text-cuerpo lg:h-7 font-medium whitespace-nowrap',
        className,
      )}
    >
      <span
        aria-hidden="true"
        className={cn('size-2 shrink-0 rounded-full', cajaAbierta ? 'bg-exito' : 'bg-peligro')}
      />
      {cajaAbierta ? 'Caja abierta' : 'Caja cerrada'}
    </p>
  )
}
