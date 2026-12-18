import { CLASE_CONTROL_FILTRO } from '@/features/ventas/config/clases-control-filtro'
import { ToggleGroup, ToggleGroupItem } from '@/components/ui/toggle-group'
import type { EstadoEntrega } from '@/features/ventas/types/historial'

const CLASE_OPCION = `border ${CLASE_CONTROL_FILTRO} h-control rounded-full px-2 text-cuerpo`

/** Props del filtro por estado de la entrega de un envio. */
interface SelectorFiltroEstadoEntregaProps {
  /** Prefijo de ids: la barra y la hoja pueden coexistir en el DOM. */
  idPrefijo: string
  estadoEntrega: EstadoEntrega | null
  deshabilitado?: boolean
  /** Por que esta deshabilitado; se asocia al campo con aria-describedby. */
  textoAyuda?: string
  onCambiarEstadoEntrega: (estadoEntrega: EstadoEntrega | null) => void
}

/** Estado de la entrega de los envios: Todos, Pendiente o Entregado. Lleva su propia etiqueta. */
export function SelectorFiltroEstadoEntrega({
  idPrefijo,
  estadoEntrega,
  deshabilitado = false,
  textoAyuda,
  onCambiarEstadoEntrega,
}: SelectorFiltroEstadoEntregaProps) {
  const idEtiqueta = `${idPrefijo}-estado-entrega`
  const idAyuda = `${idPrefijo}-ayuda-estado-entrega`

  return (
    <div className="flex flex-col gap-1.5">
      <span id={idEtiqueta} className="text-cuerpo font-medium">
        Estado de la entrega
      </span>
      <ToggleGroup
        type="single"
        spacing={2}
        aria-labelledby={idEtiqueta}
        aria-describedby={deshabilitado && textoAyuda ? idAyuda : undefined}
        className="grid w-full grid-cols-3"
        value={estadoEntrega ?? 'TODOS'}
        disabled={deshabilitado}
        // Radix emite '' al des-seleccionar: se ignora, siempre hay una opcion elegida
        onValueChange={(valor) => {
          if (valor) onCambiarEstadoEntrega(valor === 'TODOS' ? null : (valor as EstadoEntrega))
        }}
      >
        <ToggleGroupItem value="TODOS" className={CLASE_OPCION}>
          Todos
        </ToggleGroupItem>
        <ToggleGroupItem value="PENDIENTE" className={CLASE_OPCION}>
          Pendiente
        </ToggleGroupItem>
        <ToggleGroupItem value="ENTREGADO" className={CLASE_OPCION}>
          Entregado
        </ToggleGroupItem>
      </ToggleGroup>
      {deshabilitado && textoAyuda && (
        <p id={idAyuda} className="text-auxiliar text-texto-suave">
          {textoAyuda}
        </p>
      )}
    </div>
  )
}
