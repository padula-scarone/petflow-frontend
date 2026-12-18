import { ChipsFiltrosActivos } from '@/features/ventas/components/chips-filtros-activos'
import { HojaFiltrosEnvios } from '@/features/ventas/components/hoja-filtros-envios'
import { SelectorVistaEnviosMovil } from '@/features/ventas/components/selector-vista-envios-movil'
import type { EnviosVentasProps } from '@/features/ventas/types/envios'
import { construirChipsFiltrosEnvios } from '@/features/ventas/utils/construir-chips-filtros-envios'
import { describirCantidadEnvios } from '@/features/ventas/utils/contar-filtros-envios'

/** Props de la fila fija de filtros de Envios en celular. */
type FilaFiltrosMovilEnviosProps = Pick<
  EnviosVentasProps,
  | 'vista'
  | 'filtros'
  | 'cantidadEnVista'
  | 'contadores'
  | 'numeroComprobante'
  | 'onCambiarVista'
  | 'onCambiarFiltros'
  | 'onCambiarNumeroComprobante'
  | 'onLimpiarFiltros'
>

/**
 * Celular: una sola fila fija. A la izquierda, que envios ver: los pendientes, Atrasados, Hoy, Mañana (con su
 * cantidad) o los entregados; a la derecha, el boton que abre la hoja con el resto de los filtros.
 */
export function FilaFiltrosMovilEnvios(propiedades: FilaFiltrosMovilEnviosProps) {
  const { vista, filtros, contadores, onCambiarVista, onCambiarFiltros } = propiedades

  return (
    <div className="flex items-center gap-2 lg:hidden">
      <div className="min-w-0 flex-1">
        <SelectorVistaEnviosMovil
          vista={vista}
          fecha={filtros.fecha}
          contadores={contadores}
          onCambiarVista={onCambiarVista}
          onCambiarFecha={(fecha) => onCambiarFiltros({ fecha })}
        />
      </div>
      <HojaFiltrosEnvios {...propiedades} />
    </div>
  )
}

/** Props de lo que va debajo de la fila fija en celular. */
type ResumenFiltrosMovilEnviosProps = Pick<
  EnviosVentasProps,
  | 'vista'
  | 'filtros'
  | 'cantidadEnVista'
  | 'numeroComprobante'
  | 'onCambiarFiltros'
  | 'onCambiarNumeroComprobante'
>

/** Celular, sin ser fijo: los chips de lo aplicado desde la hoja (fecha, medio y comprobante) y cuantos envios se ven. */
export function ResumenFiltrosMovilEnvios({
  vista,
  filtros,
  cantidadEnVista,
  numeroComprobante,
  onCambiarFiltros,
  onCambiarNumeroComprobante,
}: ResumenFiltrosMovilEnviosProps) {
  const chips = construirChipsFiltrosEnvios(vista, filtros, numeroComprobante, onCambiarFiltros, onCambiarNumeroComprobante)
  if (chips.length === 0 && cantidadEnVista === null) return null

  return (
    <div className="flex flex-col gap-interno px-1 lg:hidden">
      <ChipsFiltrosActivos chips={chips} />
      {cantidadEnVista !== null && (
        <p role="status" className="text-cuerpo text-texto-suave tabular-nums">
          {describirCantidadEnvios(vista, cantidadEnVista)}
        </p>
      )}
    </div>
  )
}
