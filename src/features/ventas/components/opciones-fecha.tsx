import { useState } from 'react'
import { Button } from '@/components/ui/button'
import { cn } from '@/lib/utils'
import { CalendarioDia } from '@/features/ventas/components/calendario-dia'
import type { RangoFechasFiltro } from '@/features/ventas/types/compartidos'
import type { PeriodoRapido } from '@/features/ventas/types/historial'
import { PERIODOS_RAPIDOS } from '@/features/ventas/utils/describir-fechas'

const CLASE_OPCION = 'justify-start px-3'
const CLASE_OPCION_ELEGIDA = 'degradado-elegido bg-fondo-seleccion hover:bg-fondo-seleccion'

/** Props de lo que se ofrece al abrir el filtro de fecha. */
interface OpcionesFechaProps {
  hayFechas: boolean
  /** El dia puntual elegido en el calendario; null con un atajo o sin fechas. */
  diaElegido: string | null
  periodoRapidoActivo: PeriodoRapido | null
  onCambiarFiltros: (cambios: Partial<RangoFechasFiltro>) => void
  onSeleccionarPeriodoRapido: (periodo: PeriodoRapido) => void
  onCerrar: () => void
}

/** PC: atajos y, a pedido, el calendario al lado, donde un toque elige el dia. No hay rangos. */
export function OpcionesFecha({
  hayFechas,
  diaElegido,
  periodoRapidoActivo,
  onCambiarFiltros,
  onSeleccionarPeriodoRapido,
  onCerrar,
}: OpcionesFechaProps) {
  // Solo estado de presentacion; se monta con el cuadro, asi que cada vez que se abre arranca de nuevo
  const [calendarioPedido, setCalendarioPedido] = useState(false)
  const calendarioVisible = calendarioPedido || diaElegido !== null

  return (
    <div className="flex flex-col gap-2 sm:flex-row">
      <div role="group" aria-label="Atajos de fecha" className="flex flex-wrap gap-1 sm:w-40 sm:flex-col sm:flex-nowrap">
        <Button
          type="button"
          variant="ghost"
          aria-pressed={!hayFechas}
          className={cn(CLASE_OPCION, !hayFechas && CLASE_OPCION_ELEGIDA)}
          onClick={() => {
            onCambiarFiltros({ fechaDesde: null, fechaHasta: null })
            onCerrar()
          }}
        >
          Todas las fechas
        </Button>
        {PERIODOS_RAPIDOS.map(({ periodo, etiqueta }) => (
          <Button
            key={periodo}
            type="button"
            variant="ghost"
            aria-pressed={periodoRapidoActivo === periodo}
            className={cn(CLASE_OPCION, periodoRapidoActivo === periodo && CLASE_OPCION_ELEGIDA)}
            onClick={() => {
              onSeleccionarPeriodoRapido(periodo)
              onCerrar()
            }}
          >
            {etiqueta}
          </Button>
        ))}
        <Button
          type="button"
          variant="ghost"
          aria-expanded={calendarioVisible}
          className={cn(CLASE_OPCION, diaElegido !== null && CLASE_OPCION_ELEGIDA)}
          onClick={() => setCalendarioPedido(true)}
        >
          Elegir un día…
        </Button>
      </div>

      {calendarioVisible && (
        <CalendarioDia
          className="self-center sm:self-start"
          diaElegido={diaElegido}
          onElegirDia={(fecha) => {
            onCambiarFiltros({ fechaDesde: fecha, fechaHasta: fecha })
            onCerrar()
          }}
        />
      )}
    </div>
  )
}
