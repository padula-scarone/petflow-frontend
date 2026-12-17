import { cn } from '@/lib/utils'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'

/** Valor de la opcion que quita la hora: el desplegable no admite un valor vacio. */
const SIN_HORA = 'sin-hora'

/** Props del selector de un extremo del horario de entrega. */
interface SelectorHoraEntregaProps {
  id: string
  /** "Desde" o "Hasta": va dentro del control, antes de la hora, porque el titulo "Horario" es de los dos. */
  etiqueta: string
  /** HH:MM; null si no se puso este limite. */
  hora: string | null
  /** Las horas que se pueden elegir. */
  horas: string[]
  /** true si tiene un error: el texto lo muestra quien junta los dos extremos, en `${id}-error`. */
  conError: boolean
  /** Redondeo de la mitad (la izquierda o la derecha del campo): el resaltado al pasar el mouse tiene que seguir su forma. */
  claseForma: string
  deshabilitado: boolean
  onCambiarHora: (hora: string | null) => void
}

/**
 * Un extremo (desde o hasta) del horario de entrega, elegido de una lista. Es opcional: "Sin hora" lo vacia. No dibuja
 * borde ni fondo propios: es una mitad del campo dividido de `SelectorHorarioEntrega`, que los pone una sola vez.
 */
export function SelectorHoraEntrega({
  id,
  etiqueta,
  hora,
  horas,
  conError,
  claseForma,
  deshabilitado,
  onCambiarHora,
}: SelectorHoraEntregaProps) {
  return (
    <Select
      value={hora ?? ''}
      disabled={deshabilitado}
      onValueChange={(valor) => {
        // Radix puede avisar un valor vacio al cambiar las opciones: no es una eleccion del vendedor
        if (valor !== '') onCambiarHora(valor === SIN_HORA ? null : valor)
      }}
    >
      <SelectTrigger
        id={id}
        // Sin borde ni fondo: los del campo entero. El foco tambien se dibuja en el campo entero. Al pasar el mouse se
        // oscurece solo esta mitad
        className={cn(
          'min-w-0 flex-1 gap-1 border-0 bg-transparent px-3 tabular-nums not-disabled:hover:bg-fondo-control-hover focus-visible:border-0 focus-visible:bg-transparent focus-visible:ring-0',
          claseForma,
        )}
        aria-label={`${etiqueta} (horario de entrega)`}
        aria-invalid={conError}
        aria-describedby={conError ? `${id}-error` : undefined}
      >
        <span className="flex min-w-0 items-center gap-1.5">
          <span className="text-cuerpo text-texto-suave">{etiqueta}</span>
          <SelectValue placeholder="--:--" />
        </span>
      </SelectTrigger>
      <SelectContent>
        <SelectItem value={SIN_HORA}>Sin hora</SelectItem>
        {horas.map((opcion) => (
          <SelectItem key={opcion} value={opcion} className="tabular-nums">
            {opcion}
          </SelectItem>
        ))}
      </SelectContent>
    </Select>
  )
}
