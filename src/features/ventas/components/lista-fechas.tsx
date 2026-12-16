import { CLASE_CONTROL_FILTRO } from '@/features/ventas/config/clases-control-filtro'
import { useState } from 'react'
import { CalendarDays } from 'lucide-react'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { CalendarioDia } from '@/features/ventas/components/calendario-dia'
import { CalendarioEmergente } from '@/features/ventas/components/calendario-emergente'
import type { RangoFechasFiltro } from '@/features/ventas/types/compartidos'
import type { PeriodoRapido } from '@/features/ventas/types/historial'
import { PERIODOS_RAPIDOS } from '@/features/ventas/utils/describir-fechas'

const VALOR_TODAS = 'TODAS'
const VALOR_ELEGIR_DIA = 'ELEGIR_DIA'
// Con un dia ya elegido el valor no es el de "Elegir un dia": asi se puede volver a tocarlo para elegir otro
const VALOR_DIA_ELEGIDO = 'DIA_ELEGIDO'

/** Props del filtro de fecha en celular. */
interface ListaFechasProps {
  idCampo: string
  etiquetaAccesible?: string
  descripcion: string
  hayFechas: boolean
  diaElegido: string | null
  periodoRapidoActivo: PeriodoRapido | null
  onCambiarFiltros: (cambios: Partial<RangoFechasFiltro>) => void
  onSeleccionarPeriodoRapido: (periodo: PeriodoRapido) => void
}

/**
 * Celular: una lista desplegable como las demas de los filtros. "Elegir un dia" abre el calendario en un cuadro
 * centrado, que es como van los calendarios en un celular.
 */
export function ListaFechas({
  idCampo,
  etiquetaAccesible,
  descripcion,
  hayFechas,
  diaElegido,
  periodoRapidoActivo,
  onCambiarFiltros,
  onSeleccionarPeriodoRapido,
}: ListaFechasProps) {
  // Solo estado de presentacion: si el calendario esta abierto
  const [calendarioAbierto, setCalendarioAbierto] = useState(false)
  const valor = !hayFechas ? VALOR_TODAS : (periodoRapidoActivo ?? VALOR_DIA_ELEGIDO)

  const elegirOpcion = (opcion: string) => {
    if (opcion === VALOR_ELEGIR_DIA) {
      setCalendarioAbierto(true)
      return
    }
    if (opcion === VALOR_TODAS) {
      onCambiarFiltros({ fechaDesde: null, fechaHasta: null })
      return
    }
    onSeleccionarPeriodoRapido(opcion as PeriodoRapido)
  }

  return (
    <>
      <Select value={valor} onValueChange={elegirOpcion}>
        <SelectTrigger id={idCampo} aria-label={etiquetaAccesible} className={CLASE_CONTROL_FILTRO}>
          <span className="flex min-w-0 items-center gap-2 tabular-nums">
            <CalendarDays aria-hidden="true" className="size-4 shrink-0 text-texto-suave" />
            <SelectValue>{descripcion}</SelectValue>
          </span>
        </SelectTrigger>
        <SelectContent>
          <SelectItem value={VALOR_TODAS}>Todas las fechas</SelectItem>
          {PERIODOS_RAPIDOS.map(({ periodo, etiqueta }) => (
            <SelectItem key={periodo} value={periodo}>
              {etiqueta}
            </SelectItem>
          ))}
          <SelectItem value={VALOR_ELEGIR_DIA} className={diaElegido !== null ? 'bg-fondo-seleccion' : undefined}>
            Elegir un día…
          </SelectItem>
        </SelectContent>
      </Select>

      <CalendarioEmergente titulo="Elegir un día" abierto={calendarioAbierto} onCambiarAbierto={setCalendarioAbierto}>
        {(cerrar) => (
          <CalendarioDia
            diaElegido={diaElegido}
            onElegirDia={(fecha) => {
              onCambiarFiltros({ fechaDesde: fecha, fechaHasta: fecha })
              cerrar()
            }}
          />
        )}
      </CalendarioEmergente>
    </>
  )
}
