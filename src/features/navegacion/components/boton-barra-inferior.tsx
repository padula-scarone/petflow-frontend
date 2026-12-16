import type { ComponentProps } from 'react'
import type { Icon } from '@phosphor-icons/react'
import { cn } from '@/lib/utils'

/** Props de un boton de la barra inferior; el resto son las de un boton. */
interface BotonBarraInferiorProps extends ComponentProps<'button'> {
  icono: Icon
  etiqueta: string
  activo: boolean
}

/** Un lugar de la barra inferior: el icono en su capsula y el nombre debajo. Todos miden lo mismo de ancho. */
export function BotonBarraInferior({ icono: Icono, etiqueta, activo, className, ...props }: BotonBarraInferiorProps) {
  return (
    <button
      type="button"
      className={cn(
        // El relleno va en el boton y no en la barra: la barra queda baja y se puede tocar en todo su alto
        'flex min-w-0 flex-1 flex-col items-center gap-0.5 rounded-full py-1.25 text-auxiliar leading-none outline-none focus-visible:bg-fondo-hover',
        className,
      )}
      {...props}
    >
      <span
        className={cn(
          'flex h-7 w-12 items-center justify-center rounded-full sm:w-14',
          activo && 'degradado-elegido bg-fondo-seleccion text-texto-principal',
        )}
      >
        <Icono aria-hidden="true" weight={activo ? 'fill' : 'regular'} className="size-6" />
      </span>
      {/* El mismo peso activo o no: en negrita el nombre se ensancha y empuja a los demas modulos al tocarlo */}
      <span className="font-medium">{etiqueta}</span>
    </button>
  )
}
