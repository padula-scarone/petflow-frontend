import { CLASE_CONTROL_FILTRO } from '@/features/ventas/config/clases-control-filtro'
import { cn } from '@/lib/utils'
import { CalendarDays } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { CalendarioEmergente } from '@/features/ventas/components/calendario-emergente'
import { EtiquetaFiltro, type VarianteFiltro } from '@/features/ventas/components/etiqueta-filtro'
import { ListaFechas } from '@/features/ventas/components/lista-fechas'
import { OpcionesFecha } from '@/features/ventas/components/opciones-fecha'
import { usePantallaChica } from '@/features/ventas/hooks/use-pantalla-chica'
import type { RangoFechasFiltro } from '@/features/ventas/types/compartidos'
import type { PeriodoRapido } from '@/features/ventas/types/historial'
import { describirFechas } from '@/features/ventas/utils/describir-fechas'

/** Props del filtro por fecha: atajos y la opcion de un dia puntual. */
interface FiltroFechaProps {
  idCampo: string
  variante: VarianteFiltro
  fechaDesde: string | null
  fechaHasta: string | null
  periodoRapidoActivo: PeriodoRapido | null
  /** Acepta cualquier funcion de filtros que contenga las dos fechas (Historial, Devoluciones, busqueda de venta). */
  onCambiarFiltros: (cambios: Partial<RangoFechasFiltro>) => void
  onSeleccionarPeriodoRapido: (periodo: PeriodoRapido) => void
}

export function FiltroFecha({
  idCampo,
  variante,
  fechaDesde,
  fechaHasta,
  periodoRapidoActivo,
  onCambiarFiltros,
  onSeleccionarPeriodoRapido,
}: FiltroFechaProps) {
  const descripcion = describirFechas(fechaDesde, fechaHasta, periodoRapidoActivo)
  const diaElegido = periodoRapidoActivo === null && fechaDesde === fechaHasta ? fechaDesde : null
  const hayFechas = fechaDesde !== null || fechaHasta !== null
  const pantallaChica = usePantallaChica()
  const etiquetaAccesible = variante === 'barra' ? `Fecha: ${descripcion}` : undefined

  return (
    <div className="flex min-w-0 flex-col gap-1.5">
      <EtiquetaFiltro variante={variante} idCampo={idCampo}>
        Fecha
      </EtiquetaFiltro>
      {pantallaChica ? (
        <ListaFechas
          idCampo={idCampo}
          etiquetaAccesible={etiquetaAccesible}
          descripcion={descripcion}
          hayFechas={hayFechas}
          diaElegido={diaElegido}
          periodoRapidoActivo={periodoRapidoActivo}
          onCambiarFiltros={onCambiarFiltros}
          onSeleccionarPeriodoRapido={onSeleccionarPeriodoRapido}
        />
      ) : (
        <CalendarioEmergente
          titulo="Filtrar por fecha"
          disparador={
            <Button
              id={idCampo}
              type="button"
              variant="outline"
              aria-label={etiquetaAccesible}
              className={cn(CLASE_CONTROL_FILTRO, 'w-full justify-start gap-2 px-3 font-normal')}
            >
              <CalendarDays aria-hidden="true" className="text-texto-suave" />
              <span className="truncate tabular-nums">{descripcion}</span>
            </Button>
          }
        >
          {(cerrar) => (
            <OpcionesFecha
              hayFechas={hayFechas}
              diaElegido={diaElegido}
              periodoRapidoActivo={periodoRapidoActivo}
              onCambiarFiltros={onCambiarFiltros}
              onSeleccionarPeriodoRapido={onSeleccionarPeriodoRapido}
              onCerrar={cerrar}
            />
          )}
        </CalendarioEmergente>
      )}
    </div>
  )
}
