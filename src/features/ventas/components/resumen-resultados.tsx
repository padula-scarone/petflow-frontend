import { FilterX } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { ChipsFiltrosActivos } from '@/features/ventas/components/chips-filtros-activos'
import { cn } from '@/lib/utils'
import type { ChipFiltro } from '@/features/ventas/types/compartidos'

/** Props del resumen que va entre los filtros y la lista. */
interface ResumenResultadosProps {
  /** Por ejemplo "Mostrando 1-10 de 47 devoluciones". */
  textoResultados: string
  cantidadFiltrosActivos: number
  /** Escritorio: solo lo escondido en "Mas filtros". */
  chipsAdicionales: ChipFiltro[]
  /** Mobile: todo lo aplicado, porque la hoja de filtros esta cerrada. */
  chipsTodos: ChipFiltro[]
  onLimpiarFiltros: () => void
  /** true: el conteo se ve tambien en celular y tablet, arriba de la lista. */
  conteoEnCelular?: boolean
}

/**
 * Cuantos resultados se ven y que filtros hay aplicados. No es fijo: scrollea junto con la lista.
 * Escritorio: texto, "Limpiar filtros" (solo con filtros activos) y chips de "Mas filtros".
 * Mobile: los chips de lo aplicado y, con `conteoEnCelular`, el conteo arriba de ellos. "Limpiar" esta en la hoja.
 */
export function ResumenResultados({
  textoResultados,
  cantidadFiltrosActivos,
  chipsAdicionales,
  chipsTodos,
  onLimpiarFiltros,
  conteoEnCelular = false,
}: ResumenResultadosProps) {
  return (
    // Fragmento: cada pieza es hija directa de la seccion, asi lo que no se muestra no deja huecos
    <>
      <div
        className={cn(
          'min-h-control items-center justify-between gap-interno lg:flex',
          // En celular va cerca de la fila de filtros (con 12 px de aire, para no quedar contra su linea) y pegado a lo que
          // sigue, para no restarle alto a la lista
          conteoEnCelular && textoResultados !== ''
            ? 'flex max-lg:-mt-1 max-lg:-mb-2 max-lg:min-h-0 max-lg:px-1'
            : 'hidden',
        )}
      >
        <p role="status" className="text-cuerpo tabular-nums">
          {textoResultados}
        </p>
        {cantidadFiltrosActivos > 0 && (
          <Button
            type="button"
            variant="ghost"
            className="shrink-0 gap-1.5 px-3 max-lg:hidden"
            onClick={onLimpiarFiltros}
          >
            <FilterX />
            Limpiar filtros
          </Button>
        )}
      </div>

      <ChipsFiltrosActivos chips={chipsAdicionales} className="hidden lg:flex" />
      <ChipsFiltrosActivos chips={chipsTodos} className="lg:hidden" />
    </>
  )
}
