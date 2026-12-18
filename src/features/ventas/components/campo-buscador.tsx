import { CLASE_BUSCADOR } from '@/features/ventas/config/clases-control-filtro'
import { cn } from '@/lib/utils'
import { Search } from 'lucide-react'
import { Input } from '@/components/ui/input'

/** Props de un buscador de texto de una barra de filtros. */
interface CampoBuscadorProps {
  idCampo: string
  valor: string
  onCambiar: (valor: string) => void
  /** Lo que dice el lector de pantalla; tiene que decir que se busca, porque el campo no lleva etiqueta visible. */
  etiquetaAccesible: string
  /** Lo que se ve en el campo vacio. */
  marcador: string
  /** true para numeros y codigos, que se alinean mejor con cifras de ancho fijo. */
  cifrasFijas?: boolean
}

/** Buscador siempre a la vista, sin etiqueta (el marcador y la etiqueta accesible dicen que es). Escape lo vacia. */
export function CampoBuscador({
  idCampo,
  valor,
  onCambiar,
  etiquetaAccesible,
  marcador,
  cifrasFijas = false,
}: CampoBuscadorProps) {
  return (
    <div className="relative min-w-0">
      <Search
        aria-hidden="true"
        className="pointer-events-none absolute top-1/2 left-4 size-5 -translate-y-1/2 text-texto-suave"
      />
      <Input
        id={idCampo}
        type="text"
        autoComplete="off"
        aria-label={etiquetaAccesible}
        placeholder={marcador}
        className={cn(CLASE_BUSCADOR, 'rounded-full pl-11', cifrasFijas && 'tabular-nums')}
        value={valor}
        onChange={(evento) => onCambiar(evento.target.value)}
        onKeyDown={(evento) => {
          if (evento.key === 'Escape' && valor !== '') {
            evento.stopPropagation()
            onCambiar('')
          }
        }}
      />
    </div>
  )
}
