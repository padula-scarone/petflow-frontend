import { cn } from '@/lib/utils'
import type { PresentacionEstado } from '@/features/ventas/types/compartidos'

/** Props de un estado. */
interface InsigniaEstadoProps {
  presentacion: PresentacionEstado
  className?: string
}

/** Estado con icono y texto de su color, sin borde ni fondo para que no parezca un boton; cada modulo pasa los suyos. */
export function InsigniaEstado({ presentacion, className }: InsigniaEstadoProps) {
  const { etiqueta, icono: Icono, claseInsignia } = presentacion

  return (
    <span className={cn('inline-flex w-fit shrink-0 items-center gap-1.5 text-cuerpo font-medium whitespace-nowrap', claseInsignia, className)}>
      <Icono aria-hidden="true" className="size-4 shrink-0" />
      {etiqueta}
    </span>
  )
}
