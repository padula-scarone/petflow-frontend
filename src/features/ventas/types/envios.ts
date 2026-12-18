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

/**
 * Un envio de la lista de Envios: la venta con a quien y adonde va. `productos` trae TODOS los renglones de la venta y
 * `cantidadProductos` es su cantidad. Los cuatro datos son personales: nunca se escriben en un log ni en un mensaje de
 * error, y los de contacto no van en el texto que se le manda al cliente.
 */
export interface EnvioConsultado extends VentaHistorialConsultada {
  destinatarioEnvio: string | null
  direccionEnvio: string | null
  /** Solo digitos con codigo de pais. */
  telefonoEnvio: string | null
  notasEnvio: string | null
}

/** Todo lo que se le pide al back para armar la lista de Envios: la vista, los filtros y los dos buscadores. */
export interface ConsultaEnvios {
  vista: VistaEnvios
  fecha: FiltroFechaEnvios
  medio: MedioFiltroEnvios
  /** Busca dentro del destinatario o la direccion. */
  textoEnvio: string
  numeroComprobante: string
}

/** Cuantos envios hay pendientes (en total, atrasados, para hoy y para mañana) y cuantos entregados, segun cuenta el back. */
export interface ContadoresEnvios {
  /** Todos los pendientes, sin importar su dia. */
  total: number
  atrasados: number
  hoy: number
  manana: number
  /** Todos los entregados. */
  entregados: number
}

/** Los estados de la lista de envios; "sin-envios" es la lista vacia de la vista y los filtros elegidos. */
export type EstadoListaEnvios =
  | { tipo: 'cargando' }
  | { tipo: 'error'; mensaje: string }
  | { tipo: 'sin-envios'; hayFiltros: boolean }
  | {
      tipo: 'con-envios'
      /** Los envios de la pagina, en el orden en que los manda el back. */
      filas: EnvioConsultado[]
      paginacion: PaginacionHistorial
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

/** Props de la pantalla de Envios. */
export interface EnviosVentasProps {
  vista: VistaEnvios
  filtros: FiltrosEnvios
  /** Cuantos envios tiene la vista elegida con los filtros aplicados (el texto "N envios encontrados" de arriba de la lista); null mientras no se sabe. */
  cantidadEnVista: number | null
  /** Lo que cuenta el back, con el filtro de medio y sin la fecha ni los buscadores: los pendientes (en total, atrasados, de hoy y de mañana) y los entregados; null mientras carga. */
  contadores: ContadoresEnvios | null
  /** Lo escrito en el buscador por destinatario o calle. */
  textoEnvio: string
  onCambiarTextoEnvio: (textoEnvio: string) => void
  /** Lo escrito en el buscador por numero de comprobante (tambien lo llena "Ver envio" del Historial). */
  numeroComprobante: string
  onCambiarNumeroComprobante: (numeroComprobante: string) => void
  /** Quita todos los filtros y vuelve a ver los pendientes. */
  onLimpiarFiltros: () => void
  estadoLista: EstadoListaEnvios
  marcaEntrega: PropiedadesMarcaEntregaEnvios
  onCambiarVista: (vista: VistaEnvios) => void
  onCambiarFiltros: (cambios: Partial<FiltrosEnvios>) => void
  /** Abre el detalle de la venta de un envio. */
  onVerDetalle: (idVenta: number) => void
  onCambiarPagina: (pagina: number) => void
  onReintentar: () => void
}
