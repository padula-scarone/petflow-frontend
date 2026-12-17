import { Label } from '@/components/ui/label'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import type { TipoEnvio } from '@/features/ventas/types/venta'

/** Valor de la opcion que deja el tipo sin elegir: el desplegable no admite un valor vacio. */
const SIN_TIPO = 'sin-tipo'

/** Las opciones que se ofrecen, con el texto que ve el vendedor. */
const OPCIONES_TIPO_ENVIO: { valor: TipoEnvio; etiqueta: string }[] = [
  { valor: 'propio', etiqueta: 'Propio' },
  { valor: 'tercerizado', etiqueta: 'Tercerizado' },
]

/** Props del selector del tipo de envio. */
interface SelectorTipoEnvioProps {
  id: string
  /** null si todavia no se eligio. */
  tipoEnvio: TipoEnvio | null
  error?: string
  deshabilitado: boolean
  onCambiarTipoEnvio: (tipoEnvio: TipoEnvio | null) => void
}

/** Quien lleva el envio, elegido de una lista. Es opcional: "Sin especificar" lo vacia. */
export function SelectorTipoEnvio({ id, tipoEnvio, error, deshabilitado, onCambiarTipoEnvio }: SelectorTipoEnvioProps) {
  const idError = `${id}-error`

  return (
    <div className="flex min-w-0 flex-1 flex-col gap-interno">
      <Label htmlFor={id} className="text-cuerpo font-medium">
        Tipo de envío (opcional)
      </Label>
      <Select
        value={tipoEnvio ?? ''}
        disabled={deshabilitado}
        onValueChange={(valor) => {
          // Radix puede avisar un valor vacio al cambiar las opciones: no es una eleccion del vendedor
          if (valor === '') return
          onCambiarTipoEnvio(OPCIONES_TIPO_ENVIO.find((opcion) => opcion.valor === valor)?.valor ?? null)
        }}
      >
        <SelectTrigger
          id={id}
          className="not-disabled:hover:bg-fondo-control-hover"
          aria-invalid={error !== undefined}
          aria-describedby={error !== undefined ? idError : undefined}
        >
          <SelectValue placeholder="Elegir tipo" />
        </SelectTrigger>
        <SelectContent>
          <SelectItem value={SIN_TIPO}>Sin especificar</SelectItem>
          {OPCIONES_TIPO_ENVIO.map((opcion) => (
            <SelectItem key={opcion.valor} value={opcion.valor}>
              {opcion.etiqueta}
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
