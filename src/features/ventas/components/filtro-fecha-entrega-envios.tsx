import { useState } from 'react'
import { CalendarDays } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { cn } from '@/lib/utils'
import { CalendarioDia } from '@/features/ventas/components/calendario-dia'
import { CalendarioEmergente } from '@/features/ventas/components/calendario-emergente'
import { CLASE_CONTROL_FILTRO } from '@/features/ventas/config/clases-control-filtro'
import type { FiltroFechaEnvios, VistaEnvios } from '@/features/ventas/types/envios'
import {
  ATAJOS_FECHA_POR_VISTA,
  calcularAtajoFechaEnvios,
  describirAtajoFechaEnvios,
  describirFiltroFechaEnvios,
  FILTRO_FECHA_ENVIOS_VACIO,
} from '@/features/ventas/utils/atajos-fecha-envios'

const CLASE_OPCION = 'justify-start px-3'
const CLASE_OPCION_ELEGIDA = 'degradado-elegido bg-fondo-seleccion hover:bg-fondo-seleccion'

/** Props del filtro por fecha de entrega. */
interface FiltroFechaEntregaEnviosProps {
  /** Los atajos dependen de la vista: los pendientes miran hacia adelante y los entregados hacia atras. */
  vista: VistaEnvios
  filtro: FiltroFechaEnvios
  onCambiarFiltro: (filtro: FiltroFechaEnvios) => void
  /** Ancho y demas del boton; en la hoja de celular, `md:w-full`. */
  className?: string
}

/** Lo que se ofrece al abrir el filtro: los atajos de la vista y, a pedido, un calendario donde un toque elige el dia. */
function OpcionesFechaEnvios({
  vista,
  filtro,
  onCambiarFiltro,
  onCerrar,
}: Omit<FiltroFechaEntregaEnviosProps, 'className'> & { onCerrar: () => void }) {
  // Solo estado de presentacion; se monta con el cuadro, asi que cada vez que se abre arranca de nuevo
  const [calendarioPedido, setCalendarioPedido] = useState(false)
  const diaElegido = filtro.atajo === 'DIA' ? filtro.fechaDesde : null
  const elegir = (nuevo: FiltroFechaEnvios) => {
    onCambiarFiltro(nuevo)
    onCerrar()
  }

  return (
    <div className="flex flex-col gap-2 sm:flex-row">
      <div role="group" aria-label="Atajos de fecha de entrega" className="flex flex-wrap gap-1 sm:w-44 sm:flex-col sm:flex-nowrap">
        <Button
          type="button"
          variant="ghost"
          aria-pressed={filtro.atajo === null}
          className={cn(CLASE_OPCION, filtro.atajo === null && CLASE_OPCION_ELEGIDA)}
          onClick={() => elegir(FILTRO_FECHA_ENVIOS_VACIO)}
        >
          Todas las fechas
        </Button>
        {ATAJOS_FECHA_POR_VISTA[vista].map((atajo) => (
          <Button
            key={atajo}
            type="button"
            variant="ghost"
            aria-pressed={filtro.atajo === atajo}
            className={cn(CLASE_OPCION, filtro.atajo === atajo && CLASE_OPCION_ELEGIDA)}
            onClick={() => elegir(calcularAtajoFechaEnvios(atajo))}
          >
            {describirAtajoFechaEnvios(atajo)}
          </Button>
        ))}
        <Button
          type="button"
          variant="ghost"
          aria-expanded={calendarioPedido || diaElegido !== null}
          className={cn(CLASE_OPCION, diaElegido !== null && CLASE_OPCION_ELEGIDA)}
          onClick={() => setCalendarioPedido(true)}
        >
          Elegir un día…
        </Button>
      </div>

      {(calendarioPedido || diaElegido !== null) && (
        <CalendarioDia
          className="self-center sm:self-start"
          diaElegido={diaElegido}
          onElegirDia={(fecha) => elegir({ atajo: 'DIA', fechaDesde: fecha, fechaHasta: fecha })}
        />
      )}
    </div>
  )
}

/** Fecha de entrega de los envios: atajos propios de la vista y un dia puntual. */
export function FiltroFechaEntregaEnvios({ vista, filtro, onCambiarFiltro, className }: FiltroFechaEntregaEnviosProps) {
  const descripcion = describirFiltroFechaEnvios(filtro)

  return (
    <CalendarioEmergente
      titulo="Fecha de entrega"
      disparador={
        <Button
          type="button"
          variant="outline"
          aria-label={`Fecha de entrega: ${descripcion}`}
          className={cn(CLASE_CONTROL_FILTRO, 'w-full justify-start gap-2 px-3 font-normal md:w-52', className)}
        >
          <CalendarDays aria-hidden="true" className="shrink-0 text-texto-suave" />
          <span className="truncate tabular-nums">{descripcion}</span>
        </Button>
      }
    >
      {(cerrar) => (
        <OpcionesFechaEnvios vista={vista} filtro={filtro} onCambiarFiltro={onCambiarFiltro} onCerrar={cerrar} />
      )}
    </CalendarioEmergente>
  )
}
