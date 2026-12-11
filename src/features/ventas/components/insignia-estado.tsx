import { cn } from '@/lib/utils'
import type { PresentacionEstado } from '@/features/ventas/types/compartidos'

/** Props de un estado. */
interface InsigniaEstadoProps {
  presentacion: PresentacionEstado
  className?: string
}

/**
 * Estado con icono y texto oscuro sobre un fondo suave de su color. Para que no parezca un boton: esquinas casi rectas
 * (los botones son capsulas) y sin borde. Cada modulo pasa los suyos.
 */
export function InsigniaEstado({ presentacion, className }: InsigniaEstadoProps) {
  const { etiqueta, icono: Icono, claseInsignia } = presentacion

  return (
    <span className={cn('inline-flex w-fit shrink-0 items-center gap-1.5 rounded-chico px-2 py-0.5 text-cuerpo font-medium whitespace-nowrap text-texto-principal', claseInsignia, className)}>
      <Icono aria-hidden="true" className="size-4 shrink-0" />
      {etiqueta}
    </span>
  )
}
