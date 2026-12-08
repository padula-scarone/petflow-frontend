import type { ReactNode } from 'react'
import type { LucideIcon } from 'lucide-react'
import { Card } from '@/components/ui/card'
import { cn } from '@/lib/utils'

/** Props del estado vacio de una lista. */
interface EstadoVacioListaProps {
  icono: LucideIcon
  titulo: string
  descripcion: string
  /** Boton de la salida: "Limpiar filtros" o el alta del primer registro. Se omite si la salida ya esta a la vista. */
  accion?: ReactNode
  /** true: desde lg la salida no se muestra porque ya esta a la vista en otro lugar de la pantalla. */
  accionSoloEnCelular?: boolean
}

/**
 * Tarjeta con icono, texto y, si hace falta, una salida. Cada lista elige los textos de sus vacios. En celular el icono
 * va al costado del texto y el boton debajo, a todo el ancho, para que ocupe poco alto; desde sm va todo en columna y
 * centrado.
 */
export function EstadoVacioLista({
  icono: Icono,
  titulo,
  descripcion,
  accion,
  accionSoloEnCelular = false,
}: EstadoVacioListaProps) {
  return (
    <Card className="items-center gap-bloque px-contorno py-12 text-center max-sm:grid max-sm:grid-cols-[auto_minmax(0,1fr)] max-sm:gap-interno max-sm:px-3 max-sm:py-4 max-sm:text-left">
      <span className="flex size-14 items-center justify-center rounded-full bg-fondo-suave text-texto-suave max-sm:size-10">
        <Icono aria-hidden="true" className="size-7 max-sm:size-5" />
      </span>
      <div className="flex max-w-sm flex-col gap-1">
        <h2 className="text-titulo-seccion font-bold max-sm:text-cuerpo">{titulo}</h2>
        <p className="text-texto-suave">{descripcion}</p>
      </div>
      {accion && (
        <div className={cn('max-sm:col-span-2 max-sm:flex max-sm:flex-col', accionSoloEnCelular && 'lg:hidden')}>
          {accion}
        </div>
      )}
    </Card>
  )
}
