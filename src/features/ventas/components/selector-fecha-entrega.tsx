import { useState } from 'react'
import { cn } from '@/lib/utils'
import { Calendar } from '@/components/ui/calendar'
import { ToggleGroup, ToggleGroupItem } from '@/components/ui/toggle-group'
import { CalendarioEmergente } from '@/features/ventas/components/calendario-emergente'
import { CLASE_GRUPO_SELECTOR, CLASE_OPCION_SELECTOR } from '@/features/ventas/config/clases-selector-opciones'
import { obtenerFechaHoy, sumarDiasAFecha } from '@/features/ventas/deudores/utils/fechas-estimadas'
import { formatearFechaCalendario, parsearFechaCalendario } from '@/features/ventas/utils/calcular-periodo-rapido'
import { formatearFechaCalendarioCorta } from '@/features/ventas/utils/formatear-fecha-calendario-corta'

/** Lo que vale cada segmento del selector. "otra" no elige un dia: abre el calendario. */
type OpcionFecha = 'hoy' | 'manana' | 'otra'

/** Props del selector de la fecha de entrega. */
interface SelectorFechaEntregaProps {
  /** Id del primer segmento: ahi va el foco cuando la fecha tiene un error. */
  id: string
  /** AAAA-MM-DD; null si todavia no se eligio. */
  fecha: string | null
  error?: string
  deshabilitado: boolean
  onCambiarFecha: (fecha: string) => void
}

/**
 * Fecha en que el cliente quiere recibir el envio: un selector partido con Hoy, Manana y Otra fecha, igual a los demas
 * del cobro. "Otra fecha" abre el calendario (nunca dias pasados) y, una vez elegida, muestra el dia en el mismo
 * segmento. Arranca sin ninguna elegida. Si la fecha elegida es la de hoy o la de manana se marca ese segmento, venga
 * de donde venga.
 */
export function SelectorFechaEntrega({ id, fecha, error, deshabilitado, onCambiarFecha }: SelectorFechaEntregaProps) {
  // Solo estado de presentacion: si el calendario esta abierto
  const [calendarioAbierto, setCalendarioAbierto] = useState(false)
  const hoy = obtenerFechaHoy()
  const manana = sumarDiasAFecha(hoy, 1)
  const idEtiqueta = `${id}-etiqueta`
  const idError = `${id}-error`
  const descripcion = error !== undefined ? idError : undefined

  // Segmento marcado segun la fecha; '' mientras no hay ninguna
  const opcionElegida: OpcionFecha | '' =
    fecha === null ? '' : fecha === hoy ? 'hoy' : fecha === manana ? 'manana' : 'otra'

  const cambiarOpcion = (opcion: string) => {
    if (opcion === 'hoy') onCambiarFecha(hoy)
    if (opcion === 'manana') onCambiarFecha(manana)
    // "otra" no elige nada aca (abre el calendario desde su clic) y '' es volver a tocar la elegida: no se des-elige
  }

  return (
    <div className="flex flex-col gap-interno">
      <span id={idEtiqueta} className="text-cuerpo font-medium">
        Fecha de entrega
      </span>
      <CalendarioEmergente
        titulo="Fecha de entrega"
        abierto={calendarioAbierto}
        onCambiarAbierto={setCalendarioAbierto}
        ancla={
          <ToggleGroup
            type="single"
            aria-labelledby={idEtiqueta}
            // Tres columnas del mismo ancho: con opciones flexibles cada una crece segun su texto y su relleno, y en un
            // celular angosto "Otra fecha" queda distinta de las otras
            className={cn(CLASE_GRUPO_SELECTOR, 'grid grid-cols-[repeat(3,minmax(0,1fr))]')}
            value={opcionElegida}
            disabled={deshabilitado}
            onValueChange={cambiarOpcion}
          >
            <ToggleGroupItem id={id} value="hoy" aria-describedby={descripcion} className={cn(CLASE_OPCION_SELECTOR, 'px-2')}>
              Hoy
            </ToggleGroupItem>
            <ToggleGroupItem value="manana" aria-describedby={descripcion} className={cn(CLASE_OPCION_SELECTOR, 'px-2')}>
              Mañana
            </ToggleGroupItem>
            <ToggleGroupItem
              value="otra"
              aria-describedby={descripcion}
              // Abre el calendario siempre, tambien al tocar el segmento que ya esta elegido
              onClick={() => setCalendarioAbierto(true)}
              className={cn(CLASE_OPCION_SELECTOR, 'px-2')}
            >
              <span className="tabular-nums">
                {opcionElegida === 'otra' && fecha !== null ? formatearFechaCalendarioCorta(fecha) : 'Otra fecha'}
              </span>
            </ToggleGroupItem>
          </ToggleGroup>
        }
      >
        {(cerrar) => (
          <Calendar
            mode="single"
            defaultMonth={parsearFechaCalendario(fecha ?? hoy)}
            selected={fecha === null ? undefined : parsearFechaCalendario(fecha)}
            disabled={{ before: parsearFechaCalendario(hoy) }}
            classNames={{ selected: 'rounded-full bg-fondo-seleccion' }}
            onSelect={(elegida) => {
              if (!elegida) return
              onCambiarFecha(formatearFechaCalendario(elegida))
              // Elegir un dia cierra el calendario: no hay nada mas que decidir
              cerrar()
            }}
          />
        )}
      </CalendarioEmergente>
      {error !== undefined && (
        <p id={idError} role="alert" className="text-auxiliar font-medium text-peligro">
          {error}
        </p>
      )}
    </div>
  )
}
