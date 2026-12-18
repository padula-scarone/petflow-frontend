import { cn } from '@/lib/utils'
import { ToggleGroup, ToggleGroupItem } from '@/components/ui/toggle-group'
import { CLASE_CONTROL_FILTRO } from '@/features/ventas/config/clases-control-filtro'
import type { AtajoFechaEnvios, ContadoresEnvios } from '@/features/ventas/types/envios'

const CLASE_OPCION = `border ${CLASE_CONTROL_FILTRO} h-control rounded-full px-4 text-cuerpo`

/** Los atajos que tienen contador, con su texto y de donde sale su cantidad. */
const OPCIONES: { atajo: 'ATRASADOS' | 'HOY' | 'MANANA'; etiqueta: string; cantidad: keyof ContadoresEnvios }[] = [
  { atajo: 'ATRASADOS', etiqueta: 'Atrasados', cantidad: 'atrasados' },
  { atajo: 'HOY', etiqueta: 'Hoy', cantidad: 'hoy' },
  { atajo: 'MANANA', etiqueta: 'Mañana', cantidad: 'manana' },
]

/** Props de los contadores de envios pendientes por dia. */
interface FranjaContadoresEnviosProps {
  contadores: ContadoresEnvios
  /** El atajo de fecha elegido; solo se marca si es uno de los tres con contador. */
  atajoElegido: AtajoFechaEnvios | null
  /** null quita el filtro de fecha. */
  onElegirAtajo: (atajo: 'ATRASADOS' | 'HOY' | 'MANANA' | null) => void
  /** Por ejemplo `flex-nowrap w-max` para dejarlos en una sola fila que se desliza. */
  className?: string
}

/**
 * Cuantos envios pendientes hay atrasados, para hoy y para mañana. Cada uno es tambien un atajo: un toque filtra por
 * ese dia y otro toque lo quita. Mismo estilo que las opciones de los filtros del Historial.
 */
export function FranjaContadoresEnvios({
  contadores,
  atajoElegido,
  onElegirAtajo,
  className,
}: FranjaContadoresEnviosProps) {
  const valorElegido = OPCIONES.find((opcion) => opcion.atajo === atajoElegido)?.atajo ?? ''

  return (
    <ToggleGroup
      type="single"
      spacing={2}
      aria-label="Envíos pendientes por día"
      className={cn('flex flex-wrap', className)}
      value={valorElegido}
      // Radix emite '' al volver a tocar la opcion elegida: es quitar el filtro
      onValueChange={(valor) => onElegirAtajo(OPCIONES.find((opcion) => opcion.atajo === valor)?.atajo ?? null)}
    >
      {OPCIONES.map((opcion) => (
        <ToggleGroupItem key={opcion.atajo} value={opcion.atajo} className={CLASE_OPCION}>
          {opcion.etiqueta}
          <span className="tabular-nums text-texto-suave">{contadores[opcion.cantidad]}</span>
        </ToggleGroupItem>
      ))}
    </ToggleGroup>
  )
}
