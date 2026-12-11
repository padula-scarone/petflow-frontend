import { Card } from '@/components/ui/card'
import { Skeleton } from '@/components/ui/skeleton'
import { cn } from '@/lib/utils'

const CANTIDAD_ESQUELETOS = 6

/** Props del marcador de posicion de una lista. */
interface EstadoCargandoListaProps {
  /** Lo que anuncia el lector de pantalla, por ejemplo "Cargando ventas". */
  textoAccesible: string
  /** true: la forma de las filas del Historial y Deudores (resumen compacto, y secciones planas antes de lg). */
  filasCompactas?: boolean
}

/** Marcador de posicion mientras se consulta una lista: tarjetas hasta xl y filas desde xl. */
export function EstadoCargandoLista({ textoAccesible, filasCompactas = false }: EstadoCargandoListaProps) {
  return (
    <div role="status" aria-busy="true" className="flex flex-col gap-interno">
      <span className="sr-only">{textoAccesible}</span>

      {/* --- TARJETAS --- */}
      <ul
        className={cn(
          'grid grid-cols-1 gap-interno xl:hidden',
          filasCompactas ? 'max-lg:gap-0 lg:grid-cols-2' : 'md:grid-cols-2',
        )}
      >
        {Array.from({ length: CANTIDAD_ESQUELETOS }, (_, indice) => (
          <li key={indice} className={cn('min-w-0', filasCompactas && 'secciones-planas secciones-compactas')}>
            {filasCompactas ? (
              <Card className="gap-2 p-contorno">
                <div className="flex justify-between gap-interno">
                  <Skeleton className="h-5 w-32" />
                  <Skeleton className="h-5 w-24" />
                </div>
                <div className="flex justify-between gap-interno">
                  <Skeleton className="h-4 w-28" />
                  <Skeleton className="h-4 w-24" />
                </div>
                <Skeleton className="h-4 w-3/4" />
                <Skeleton className="h-4 w-1/3" />
              </Card>
            ) : (
              <Card className="gap-interno p-contorno">
                <div className="flex justify-between gap-interno">
                  <Skeleton className="h-10 w-32" />
                  <Skeleton className="h-7 w-28 rounded-full" />
                </div>
                <Skeleton className="h-4 w-3/4" />
                <Skeleton className="h-7 w-full" />
                <Skeleton className="h-control w-full" />
              </Card>
            )}
          </li>
        ))}
      </ul>

      {/* --- FILAS --- */}
      <Card className="hidden gap-0 p-0 xl:flex">
        {Array.from({ length: CANTIDAD_ESQUELETOS }, (_, indice) => (
          <div key={indice} className="flex items-center gap-bloque border-b px-3 py-4 last:border-b-0">
            <Skeleton className="h-10 w-36" />
            <Skeleton className="h-5 w-32" />
            <Skeleton className="h-10 w-24" />
            <Skeleton className="h-7 w-32 rounded-full" />
            <Skeleton className="ml-auto h-6 w-24" />
            <Skeleton className="h-control w-44" />
          </div>
        ))}
      </Card>
    </div>
  )
}
