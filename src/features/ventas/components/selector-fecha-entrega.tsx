import { CalendarDays } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Calendar } from '@/components/ui/calendar'
import { cn } from '@/lib/utils'
import { CalendarioEmergente } from '@/features/ventas/components/calendario-emergente'
import { CLASE_BOTON_ELECCION, CLASE_BOTON_ELECCION_ELEGIDO } from '@/features/ventas/config/clases-selector-opciones'
import { obtenerFechaHoy, sumarDiasAFecha } from '@/features/ventas/deudores/utils/fechas-estimadas'
import { formatearFechaCalendario, parsearFechaCalendario } from '@/features/ventas/utils/calcular-periodo-rapido'
import { formatearFechaCalendarioLegible } from '@/features/ventas/utils/formatear-fecha-calendario-legible'

// Son tres y tienen que entrar en un renglon en un celular angosto: en celular llevan menos relleno a los costados
const CLASE_BOTON = cn(CLASE_BOTON_ELECCION, 'px-3 has-[>svg]:px-3 sm:min-w-36')

/** Props del selector de la fecha de entrega. */
interface SelectorFechaEntregaProps {
  /** Id del primer boton: ahi va el foco cuando la fecha tiene un error. */
  id: string
  /** AAAA-MM-DD; null si todavia no se eligio. */
  fecha: string | null
  error?: string
  deshabilitado: boolean
  onCambiarFecha: (fecha: string) => void
}

/**
 * Fecha en que el cliente quiere recibir el envio: Hoy, Manana u otra del calendario, nunca pasada. Arranca sin
 * ninguna elegida. Si la fecha elegida es la de hoy o la de manana se marca ese boton, venga de donde venga.
 */
export function SelectorFechaEntrega({ id, fecha, error, deshabilitado, onCambiarFecha }: SelectorFechaEntregaProps) {
  const hoy = obtenerFechaHoy()
  const manana = sumarDiasAFecha(hoy, 1)
  const otraFecha = fecha !== null && fecha !== hoy && fecha !== manana ? fecha : null
  const idEtiqueta = `${id}-etiqueta`
  const idError = `${id}-error`
  const descripcion = error !== undefined ? idError : undefined

  const opcionesRapidas = [
    { id, etiqueta: 'Hoy', valor: hoy },
    { id: undefined, etiqueta: 'Mañana', valor: manana },
  ]

  return (
    <div className="flex flex-col gap-interno">
      <span id={idEtiqueta} className="text-cuerpo font-medium">
        Fecha de entrega
      </span>
      <div role="group" aria-labelledby={idEtiqueta} className="flex flex-wrap gap-interno">
        {opcionesRapidas.map((opcion) => (
          <Button
            key={opcion.etiqueta}
            id={opcion.id}
            type="button"
            variant="outline"
            disabled={deshabilitado}
            aria-pressed={fecha === opcion.valor}
            aria-describedby={descripcion}
            className={cn(CLASE_BOTON, fecha === opcion.valor && CLASE_BOTON_ELECCION_ELEGIDO)}
            onClick={() => onCambiarFecha(opcion.valor)}
          >
            {opcion.etiqueta}
          </Button>
        ))}

        <CalendarioEmergente
          titulo="Fecha de entrega"
          disparador={
            <Button
              type="button"
              variant="outline"
              disabled={deshabilitado}
              aria-pressed={otraFecha !== null}
              aria-describedby={descripcion}
              className={cn(CLASE_BOTON, otraFecha !== null && CLASE_BOTON_ELECCION_ELEGIDO)}
            >
              <CalendarDays aria-hidden="true" />
              <span className="tabular-nums">
                {otraFecha === null ? 'Otra fecha' : formatearFechaCalendarioLegible(otraFecha)}
              </span>
            </Button>
          }
        >
          {(cerrar) => (
            <Calendar
              mode="single"
              defaultMonth={parsearFechaCalendario(fecha ?? hoy)}
              selected={fecha === null ? undefined : parsearFechaCalendario(fecha)}
              disabled={{ before: parsearFechaCalendario(hoy) }}
              classNames={{ selected: 'rounded-full bg-fondo-seleccion font-bold' }}
              onSelect={(elegida) => {
                if (!elegida) return
                onCambiarFecha(formatearFechaCalendario(elegida))
                // Elegir un dia cierra el calendario: no hay nada mas que decidir
                cerrar()
              }}
            />
          )}
        </CalendarioEmergente>
      </div>
      {error !== undefined && (
        <p id={idError} role="alert" className="text-auxiliar font-medium text-peligro">
          {error}
        </p>
      )}
    </div>
  )
}
