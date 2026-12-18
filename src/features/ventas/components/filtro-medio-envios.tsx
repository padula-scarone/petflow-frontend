import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { cn } from '@/lib/utils'
import { CLASE_CONTROL_FILTRO } from '@/features/ventas/config/clases-control-filtro'
import type { MedioFiltroEnvios } from '@/features/ventas/types/envios'

/** Props del filtro por medio del envio. */
interface FiltroMedioEnviosProps {
  medio: MedioFiltroEnvios
  onCambiarMedio: (medio: MedioFiltroEnvios) => void
  /** Ancho y demas del selector; en la hoja de celular, `md:w-full`. */
  className?: string
}

/** Medio del envio: todos, Propio, Tercerizado o los que todavia no tienen medio definido. */
export function FiltroMedioEnvios({ medio, onCambiarMedio, className }: FiltroMedioEnviosProps) {
  return (
    <Select value={medio} onValueChange={(valor) => onCambiarMedio(valor as MedioFiltroEnvios)}>
      <SelectTrigger aria-label="Filtrar por medio" className={cn(CLASE_CONTROL_FILTRO, 'w-full md:w-48', className)}>
        <span className="flex min-w-0 items-center gap-1.5">
          <span className="text-texto-suave">Medio</span>
          <SelectValue />
        </span>
      </SelectTrigger>
      <SelectContent>
        <SelectItem value="TODOS">Todos</SelectItem>
        <SelectItem value="PROPIO">Propio</SelectItem>
        <SelectItem value="TERCERIZADO">Tercerizado</SelectItem>
        <SelectItem value="SIN_DEFINIR">Sin definir</SelectItem>
      </SelectContent>
    </Select>
  )
}
