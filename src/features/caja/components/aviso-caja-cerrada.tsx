import { cn } from '@/lib/utils'

/** Props del aviso de caja cerrada. */
interface AvisoCajaCerradaProps {
  cajaAbierta: boolean
  className?: string
}

/**
 * La caja solo se avisa cuando esta cerrada: abierta es lo normal y no hace falta decirlo (el menu del usuario lo dice
 * siempre). Cerrada impide cobrar, asi que va en una franja propia, con el mismo rojo suave que los avisos de error,
 * debajo de la cabecera: en celular no se aprieta con el logo y los iconos. El texto lleva el significado y el color
 * solo lo refuerza.
 */
export function AvisoCajaCerrada({ cajaAbierta, className }: AvisoCajaCerradaProps) {
  if (cajaAbierta) return null

  return (
    <p
      role="status"
      className={cn(
        'flex items-center gap-interno rounded-grande border border-peligro/30 bg-red-50 px-4 py-2 text-cuerpo font-medium text-peligro',
        className,
      )}
    >
      <span aria-hidden="true" className="size-2 shrink-0 rounded-full bg-peligro" />
      La caja está cerrada
    </p>
  )
}
