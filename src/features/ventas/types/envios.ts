import type { EstadoDetalleEnvio } from '@/features/ventas/hooks/use-detalles-envios'
import type { ErrorDeUnaVenta } from '@/features/ventas/hooks/use-marcar-entrega-venta'
import type { PaginacionHistorial, VentaHistorialConsultada } from '@/features/ventas/types/historial'

/** Que envios se ven: los que faltan entregar o los que ya se entregaron. */
export type VistaEnvios = 'PENDIENTES' | 'ENTREGADOS'

/** Filtro por el medio del envio. "Sin definir" son los que todavia no tienen Propio ni Tercerizado. */
export type MedioFiltroEnvios = 'TODOS' | 'PROPIO' | 'TERCERIZADO' | 'SIN_DEFINIR'

/** Los atajos del filtro de fecha de entrega. Cada vista ofrece los suyos; "DIA" es un dia elegido en el calendario. */
export type AtajoFechaEnvios =
  | 'ATRASADOS'
  | 'HOY'
  | 'MANANA'
  | 'PROXIMOS_7_DIAS'
  | 'PROXIMOS_30_DIAS'
  | 'AYER'
  | 'ULTIMOS_7_DIAS'
  | 'ULTIMOS_30_DIAS'
  | 'DIA'

/** Filtro por fecha de entrega: un rango inclusivo (AAAA-MM-DD), con el atajo con el que se eligio si lo hubo. */
export interface FiltroFechaEnvios {
  atajo: AtajoFechaEnvios | null
  fechaDesde: string | null
  fechaHasta: string | null
}

/** Filtros de la pantalla de Envios. */
export interface FiltrosEnvios {
  fecha: FiltroFechaEnvios
  medio: MedioFiltroEnvios
}

/** Cuantos envios pendientes hay atrasados, para hoy y para mañana. */
export interface ContadoresEnvios {
  /** Todos los pendientes, sin importar su dia. */
  total: number
  atrasados: number
  hoy: number
  manana: number
}

/** Los estados de la lista de envios; "sin-envios" es la lista vacia de la vista y los filtros elegidos. */
export type EstadoListaEnvios =
  | { tipo: 'cargando' }
  | { tipo: 'error'; mensaje: string }
  | { tipo: 'sin-envios'; hayFiltros: boolean }
  | {
      tipo: 'con-envios'
      /** Los envios de la pagina, en el orden en que se muestran. */
      filas: VentaHistorialConsultada[]
      paginacion: PaginacionHistorial
      /** Si hay mas envios que los que trae la pantalla de una vez: cuantos hay en total. null si estan todos. */
      totalNoMostrado: number | null
    }

/** Marcar o deshacer la entrega desde la lista. */
export interface PropiedadesMarcaEntregaEnvios {
  /** Id del envio cuya marca se esta guardando; null si no hay ninguna en curso. */
  idVentaEnviando: number | null
  /** El ultimo error y a que envio corresponde; se muestra en su fila. */
  errorDeVenta: ErrorDeUnaVenta | null
  /** `true` marca el envio como entregado y `false` quita la marca. */
  onMarcarEntrega: (idVenta: number, entregado: boolean) => void
}

/** El detalle de los envios a la vista, que se pide aparte porque el listado no lo trae. */
export interface PropiedadesDetallesEnvios {
  /** Por id de venta. Un envio sin entrada todavia se esta pidiendo. */
  detallePorVenta: Record<number, EstadoDetalleEnvio>
  /** Repite el pedido de un envio cuyo detalle no se pudo cargar. */
  onReintentar: (idVenta: number) => void
}

/** Props de la pantalla de Envios. */
export interface EnviosVentasProps {
  vista: VistaEnvios
  filtros: FiltrosEnvios
  /** Cuantos envios tiene la vista elegida con los filtros aplicados; null mientras no se sabe. */
  cantidadEnVista: number | null
  /** Pendientes atrasados, de hoy y de mañana (con el filtro de medio, sin el de fecha); null en Entregados o mientras carga. */
  contadores: ContadoresEnvios | null
  /** Lo escrito en el buscador por numero de comprobante (tambien lo llena "Ver envio" del Historial). */
  numeroComprobante: string
  onCambiarNumeroComprobante: (numeroComprobante: string) => void
  /** Quita todos los filtros y vuelve a ver los pendientes. */
  onLimpiarFiltros: () => void
  estadoLista: EstadoListaEnvios
  marcaEntrega: PropiedadesMarcaEntregaEnvios
  detalles: PropiedadesDetallesEnvios
  onCambiarVista: (vista: VistaEnvios) => void
  onCambiarFiltros: (cambios: Partial<FiltrosEnvios>) => void
  /** Abre el detalle de la venta de un envio. */
  onVerDetalle: (idVenta: number) => void
  onCambiarPagina: (pagina: number) => void
  onReintentar: () => void
}
