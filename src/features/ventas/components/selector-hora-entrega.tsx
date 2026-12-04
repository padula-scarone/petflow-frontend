import { Label } from '@/components/ui/label'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'

/** Valor de la opcion que quita la hora: el desplegable no admite un valor vacio. */
const SIN_HORA = 'sin-hora'

/** Props del selector de un extremo del horario de entrega. */
interface SelectorHoraEntregaProps {
  id: string
  etiqueta: string
  /** HH:MM; null si no se puso este limite. */
  hora: string | null
  /** Las horas que se pueden elegir. */
  horas: string[]
  error?: string
  deshabilitado: boolean
  onCambiarHora: (hora: string | null) => void
}

/** Un extremo (desde o hasta) del horario de entrega, elegido de una lista. Es opcional: "Sin hora" lo vacia. */
export function SelectorHoraEntrega({
  id,
  etiqueta,
  hora,
  horas,
  error,
  deshabilitado,
  onCambiarHora,
}: SelectorHoraEntregaProps) {
  const idError = `${id}-error`

  return (
    <div className="flex min-w-0 flex-col gap-interno">
      <Label htmlFor={id} className="text-cuerpo font-medium">
        {etiqueta}
      </Label>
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
          className="tabular-nums"
          aria-invalid={error !== undefined}
          aria-describedby={error !== undefined ? idError : undefined}
        >
          <SelectValue placeholder="Elegir hora" />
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
      {error !== undefined && (
        <p id={idError} role="alert" className="text-auxiliar font-medium text-peligro">
          {error}
        </p>
      )}
    </div>
  )
}
