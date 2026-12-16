import { CLASE_CONTROL_FILTRO } from '@/features/ventas/config/clases-control-filtro'
import type { ReactNode } from 'react'
import { Filter } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover'
import { cn } from '@/lib/utils'

/** Props de la barra de filtros de escritorio. */
interface BarraFiltrosProps {
  /** Los controles principales (fecha, producto, estado...), ya armados con variante "barra". */
  children: ReactNode
  /** Contenido del popover "Mas filtros". */
  contenidoAdicional: ReactNode
  cantidadFiltrosAdicionales: number
  /** Solo la distribucion de las columnas, cuando una lista suma controles. */
  className?: string
}

/**
 * Una sola fila de controles de la misma altura y, al final, "Mas filtros". Sin etiquetas visibles:
 * cada control se entiende por su valor o su placeholder y lleva su aria-label.
 */
export function BarraFiltros({
  children,
  contenidoAdicional,
  cantidadFiltrosAdicionales,
  className,
}: BarraFiltrosProps) {
  return (
    // auto-fit: los controles se reparten parejos y, si no entran, bajan alineados por columna. items-center: un control
    // que crece (un producto elegido de dos renglones) no estira a los demas, que descolocaria sus iconos
    <div className={cn('grid grid-cols-[repeat(auto-fit,minmax(11rem,1fr))] items-center gap-interno', className)}>
      {children}

      {/* --- MAS FILTROS --- */}
      <Popover>
        <PopoverTrigger asChild>
          <Button type="button" variant="outline" className={cn(CLASE_CONTROL_FILTRO, 'w-full gap-2')}>
            <Filter />
            Más filtros
            {cantidadFiltrosAdicionales > 0 && (
              <span className="tabular-nums">
                (<span className="sr-only">Activos: </span>
                {cantidadFiltrosAdicionales})
              </span>
            )}
          </Button>
        </PopoverTrigger>
        <PopoverContent align="end" className="w-80 p-contorno">
          {contenidoAdicional}
        </PopoverContent>
      </Popover>
    </div>
  )
}
