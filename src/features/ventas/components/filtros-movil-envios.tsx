import { HojaFiltrosEnvios } from '@/features/ventas/components/hoja-filtros-envios'
import { SelectorVistaEnviosMovil } from '@/features/ventas/components/selector-vista-envios-movil'
import type { EnviosVentasProps } from '@/features/ventas/types/envios'

/** Props de la fila fija de filtros de Envios en celular. */
type FilaFiltrosMovilEnviosProps = Pick<
  EnviosVentasProps,
  | 'vista'
  | 'filtros'
  | 'cantidadEnVista'
  | 'contadores'
  | 'textoEnvio'
  | 'numeroComprobante'
  | 'onCambiarVista'
  | 'onCambiarFiltros'
  | 'onCambiarTextoEnvio'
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
