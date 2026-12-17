import type { PropiedadesComprobanteCobro } from '@/features/ventas/deudores/types/cobro-deudor'
import type { PagoFiado } from '@/features/ventas/deudores/types/cuenta-corriente'
import type { EstadoCargaRecurso } from '@/features/ventas/types/carga'
import type { PropiedadesCobro } from '@/features/ventas/types/cobro'
import type { Comprobante } from '@/features/ventas/types/comprobante'
import type { PaginacionResultados } from '@/features/ventas/types/compartidos'
import type { DatosEnvioGuardados, FechaHorarioEntrega, FormatoArticulo, TipoEnvio } from '@/features/ventas/types/venta'

// --- ENUMS DEL BACK ---

/** Estado de una venta en el historial. */
export type EstadoVentaHistorial = 'COMPLETADA' | 'PENDIENTE_PAGO' | 'ANULADA'

/** Canal por el que se origino la venta. */
export type OrigenVenta = 'MOSTRADOR' | 'DIGITAL'

/** Forma en que el cliente recibe la mercaderia. */
export type ModalidadEntrega = 'RETIRO' | 'ENVIO'

/** Estado de entrega de un envio, para filtrar: sin marca de entrega o con ella. */
export type EstadoEntrega = 'PENDIENTE' | 'ENTREGADO'

/** Unidad de venta de un producto. */
export type FormatoVenta = 'UNIDAD' | 'GRANEL'

/** Atajos del filtro de fecha. */
export type PeriodoRapido = 'HOY' | 'AYER' | 'ULTIMOS_7_DIAS' | 'ULTIMOS_30_DIAS'

/** Motivos para anular una venta. Valores fijos del back; OTRO exige un detalle escrito. */
export type CodigoMotivoAnulacion =
  | 'VENTA_DUPLICADA'
  | 'PAGO_NO_CONCRETADO'
  | 'CLIENTE_CANCELO'
  | 'PRODUCTO_NO_DISPONIBLE'
  | 'ENVIO_NO_POSIBLE'
  | 'ERROR_DE_CARGA'
  | 'OTRO'

/** Cualquier motivo de una venta: hoy solo los de la anulacion. */
export type CodigoMotivo = CodigoMotivoAnulacion

/** Filtro por medio de pago: un medio puntual, "MIXTO" (2 o mas pagos) o ninguno. */
export type FiltroMedioPago = number | 'MIXTO' | null

// --- LISTA (GET /api/ventas) ---

/** Venta tal como la devuelve la grilla del historial. Suma cuando quiere el cliente recibir un envio. */
export interface VentaHistorial extends FechaHorarioEntrega {
  idVenta: number
  numeroComprobante: string
  /** Fecha y hora de la venta en formato ISO 8601. */
  fechaHora: string
  estado: EstadoVentaHistorial
  /** En un fiado pendiente es el importe adeudado (subtotal menos descuento manual). */
  montoTotal: number
  clienteReferencia: string | null
  /**
   * A quien se le fio la venta. Un fiado pendiente sin deudor es uno anterior al vinculo con deudores, con el cliente
   * como texto libre; en contado tampoco hay.
   */
  deudor: DeudorFilaHistorial | null
  origen: OrigenVenta
  modalidadEntrega: ModalidadEntrega
  /** Quien lleva el envio; null con retiro, si no se eligio y cuando el back no lo manda. */
  tipoEnvio: TipoEnvio | null
  /** Cuando se marco el envio como entregado (ISO 8601); null con retiro, mientras esta pendiente y cuando el back no lo manda. */
  fechaHoraEntregado: string | null
  /**
   * Hasta cuando se puede anular, en ISO 8601: 15 minutos desde el pago si es un fiado saldado,
   * o desde la venta en el resto. null si la venta esta anulada. Lo calcula el back.
   */
  fechaHoraLimiteModificacion: string | null
  /** Lo pagado y lo que falta de un fiado; no estan en contado ni en una anulada. */
  montoPagado?: number
  montoFaltante?: number
}

/** Fila de GET /api/ventas con el dato que solo necesita Devoluciones: cuantas devoluciones ACTIVAS tiene la venta. */
export interface VentaHistorialConsultada extends VentaHistorial {
  cantidadDevolucionesActivas: number
  /** Los primeros productos, para reconocer la venta sin abrirla. */
  productos: ProductoResumidoVenta[]
  /** Cuantos tiene la venta en total. */
  cantidadProductos: number
}

/** Producto de una venta tal como se muestra en la lista del Historial. */
export interface ProductoResumidoVenta {
  nombreProducto: string
  cantidad: number
  formato: FormatoArticulo
}

/** Metadatos de paginacion de la respuesta. */
export type PaginacionHistorial = PaginacionResultados

/** Deudor al que se le fio una venta. */
export interface DeudorFilaHistorial {
  idDeudor: number
  nombreCompleto: string
}

/** Fila lista para renderizar: el hook ya calculo el plazo contra la hora del servidor. */
export interface FilaHistorial extends VentaHistorial {
  /** Solo en las filas de la lista: el detalle trae sus productos completos. */
  productos?: ProductoResumidoVenta[]
  cantidadProductos?: number
  /** AAAA-MM-DD en que se estima que se paga un fiado pendiente; null = sin fecha. */
  fechaEstimadaPago?: string | null
  /**
   * true mientras se puede anular: no esta anulada y no paso la hora de
   * fechaHoraLimiteModificacion. Cuando vence pasa a false sin que el usuario recargue.
   */
  ventanaVigente: boolean
}

// --- FILTROS ---

/** Producto elegido como filtro. */
export interface ProductoFiltro {
  idProducto: number
  nombreProducto: string
  /** Presentacion del producto; falta si el dato no la trae. */
  formato?: FormatoArticulo
  urlImagen?: string
}

/** Medio de pago ofrecido como filtro. */
export interface MedioPagoFiltro {
  idMedioPago: number
  nombre: string
}

/** Filtros del historial. Se combinan con AND. */
export interface FiltrosHistorial {
  /** AAAA-MM-DD, inclusiva. */
  fechaDesde: string | null
  /** AAAA-MM-DD, inclusiva. */
  fechaHasta: string | null
  productoSeleccionado: ProductoFiltro | null
  estado: EstadoVentaHistorial | null
  origen: OrigenVenta | null
  /** Retiro en el local o envio a domicilio; null = ambas. */
  modalidadEntrega: ModalidadEntrega | null
  /** Solo envios no anulados: pendientes de entrega o ya entregados. El hook lo fuerza a null con Retiro o con Anuladas. */
  estadoEntrega: EstadoEntrega | null
  /** El hook lo fuerza a null con PENDIENTE_PAGO: un fiado no tiene pagos. */
  medioPago: FiltroMedioPago
  /** Solo se muestra y se usa con estado PENDIENTE_PAGO. */
  textoCliente: string
  numeroComprobante: string
}

/** Datos que necesitan los filtros para mostrar sus opciones. */
export interface OpcionesFiltros {
  mediosPago: MedioPagoFiltro[]
  textoBusquedaProducto: string
  productosCoincidentes: ProductoFiltro[]
}

/** Los cinco estados de la lista; "sin-ventas" y "sin-resultados" son distintos a proposito. */
export type EstadoListaHistorial =
  | { tipo: 'cargando' }
  | { tipo: 'error'; mensaje: string }
  /** No hay ventas y no hay filtros activos. */
  | { tipo: 'sin-ventas' }
  /** Hay ventas, pero los filtros activos no devuelven ninguna. */
  | { tipo: 'sin-resultados' }
  | {
      tipo: 'con-ventas'
      filas: FilaHistorial[]
      paginacion: PaginacionHistorial
      /** La consulta que trajo estas ventas tenia filtros o busqueda. */
      filtrada: boolean
    }

// --- DETALLE (GET /api/ventas/:idVenta) ---

/** Renglon de producto de una venta. */
export interface ItemVentaDetalle {
  idProducto: number
  nombreProducto: string
  formatoVenta: FormatoVenta
  /** Admite decimales cuando el formato es GRANEL. */
  cantidad: number
  precioUnitario: number
  subtotal: number
}

/** Pago registrado con un medio. */
export interface PagoVentaDetalle {
  idMedioPago: number
  nombreMedioPago: string
  /** Parte del importe cubierta por este medio, antes de su ajuste. */
  montoBase: number
  /** Negativo = descuento, positivo = recargo. */
  porcentajeAplicado: number
  montoFinal: number
  /** Si el medio es efectivo (cruzado con los medios cargados). Solo entonces hay recibido y vuelto. */
  admiteVuelto: boolean
  /** Solo efectivo. */
  montoRecibido: number | null
  vuelto: number | null
}

/** Usuario que registro la venta. */
export interface VendedorVenta {
  idUsuario: number
  nombre: string
}

/**
 * Quien anulo la venta, cuando y por que. Usuario y fecha y hora los asigna el servidor.
 * El back no guarda codigos de motivo: guarda el texto que armo el front (ver construirTextoMotivo).
 */
export interface DatosAnulacion {
  /** Texto libre de 1 a 200 caracteres, tal como se guardo. */
  motivo: string
  idUsuario: number
  nombreUsuario: string
  /** ISO 8601. */
  fechaHora: string
}

/** Quien marco la entrega de un envio, con el mismo formato que el vendedor. */
export interface UsuarioEntregaVenta {
  idUsuario: number
  nombre: string
}

/** Venta completa con sus items y pagos. */
export interface VentaDetalle extends VentaHistorial, DatosEnvioGuardados {
  /** Telefono del envio (solo digitos, con codigo de pais); null con retiro, si no se cargo y en las ventas anteriores. Dato personal. */
  telefonoEnvio: string | null
  /** Indicaciones para la entrega; null con retiro y si no se cargaron. Dato personal. */
  notasEnvio: string | null
  /** Quien marco la entrega; null con retiro y mientras esta pendiente. */
  usuarioEntregado: UsuarioEntregaVenta | null
  /** null mientras la venta no esta anulada. */
  anulacion: DatosAnulacion | null
  /** null mientras el fiado no se cobro. */
  fechaHoraPago: string | null
  /** AAAA-MM-DD en que se estima que se paga un fiado; null si no tiene (o si no es un fiado). */
  fechaEstimadaPago: string | null
  vendedor: VendedorVenta
  subtotalBruto: number
  descuentoManual: number
  motivoDescuento: string | null
  items: ItemVentaDetalle[]
  /** Vacio en un fiado pendiente o en una venta anulada que era un fiado. */
  pagos: PagoVentaDetalle[]
  /** Todos los cobros de un fiado, del mas viejo al mas nuevo, validos y anulados; vacio en contado. */
  pagosFiado: PagoFiado[]
}

/** Estado del panel de detalle. null (fuera de este tipo) significa panel cerrado. */
export type EstadoDetalleVenta =
  | { tipo: 'cargando'; idVenta: number }
  | { tipo: 'error'; idVenta: number; mensaje: string }
  | {
      tipo: 'listo'
      venta: VentaDetalle
      fila: FilaHistorial
    }

// --- ACCIONES ---

/** Por que fallo una accion sobre una venta (anular). */
export interface ErrorAccionVenta {
  /**
   * 400: dato invalido. 403: ventana vencida (o sin permiso). 404: la venta no existe. 409: conflicto de
   * estado o sin caja abierta. null: no hubo respuesta del servidor y no se pudo confirmar el resultado.
   */
  estadoHttp: 400 | 403 | 404 | 409 | null
  /** Texto para la vista; nunca el mensaje tecnico del back. */
  mensaje: string
  /** true si no se sabe si la accion se aplico: reintentar es seguro, el back responde 409 a la repeticion. */
  incierto: boolean
  /** false cuando repetir la accion no tiene sentido (la venta no existe o ya la resolvio otra persona). */
  reintentable: boolean
}

/** Confirmacion abierta de anular. */
export interface ConfirmacionAccionVenta {
  fila: FilaHistorial
  enviando: boolean
  error: ErrorAccionVenta | null
  /** null hasta que se elige uno: no hay opcion preseleccionada. */
  codigoMotivo: CodigoMotivo | null
  /** Lo escrito en "Otro". Vacio con cualquier otro motivo. */
  detalleMotivo: string
  /** Hay motivo elegido y, si es OTRO, un detalle de 1 a 200 caracteres. */
  motivoValido: boolean
}

/** Mensaje de exito que se muestra sobre la lista. */
export interface AvisoHistorial {
  mensaje: string
}

/**
 * Recibo que se ofrece despues de cobrar un fiado. El comprobante sale de GET /api/ventas/:idVenta: si ese
 * pedido falla el cobro igual se hizo, y quedan en null el comprobante y los enlaces ("Ver recibo" reintenta).
 */
export interface ReciboFiado {
  comprobante: Comprobante | null
  enlaceWhatsApp: string | null
  enlaceMail: string | null
  /** Suma de los vueltos en efectivo; null si no hubo. */
  vuelto: number | null
  /** Total realmente cobrado, con los recargos y descuentos del dia. */
  montoTotalCobrado: number
}

// --- PROPS ---

/** Props del panel de filtros. */
export interface PropiedadesFiltrosHistorial {
  filtros: FiltrosHistorial
  opciones: OpcionesFiltros
  /** Todos los filtros con valor, incluido el N.º de comprobante. */
  cantidadFiltrosActivos: number
  /** Cuantos de los filtros de "Mas filtros" (origen, entrega y medio de pago) estan activos. */
  cantidadFiltrosAdicionales: number
  /** Cuantos de los filtros de la hoja de mobile estan activos: todos menos el N.º de comprobante, que esta a la vista. */
  cantidadFiltrosEnHoja: number
  /** Atajo que coincide con el rango elegido, o null si es un rango propio o no hay fechas. */
  periodoRapidoActivo: PeriodoRapido | null
  /** Total de la ultima consulta, para el boton "Ver n ventas" del Sheet mobile. */
  totalResultados: number | null
  onCambiarFiltros: (cambios: Partial<FiltrosHistorial>) => void
  onSeleccionarPeriodoRapido: (periodo: PeriodoRapido) => void
  onBuscarProducto: (textoBusqueda: string) => void
  onSeleccionarProducto: (producto: ProductoFiltro | null) => void
  onLimpiarFiltros: () => void
}

/** Marca de entrega de un envio, en el detalle de una venta. */
export interface PropiedadesMarcaEntrega {
  /** Id de la venta cuya marca se esta guardando; null si no hay ninguna en curso. */
  idVentaEnviando: number | null
  /** Por que no se pudo guardar la ultima marca; null si no hubo error o si se cerro. */
  error: ErrorAccionVenta | null
  /** `true` marca el envio como entregado y `false` quita la marca. */
  onMarcarEntrega: (idVenta: number, entregado: boolean) => void
  /** Descarta el error mostrado. */
  onDescartarError: () => void
}

/** Callbacks de las acciones sobre una venta. */
export interface PropiedadesAccionesVenta {
  onVerDetalle: (idVenta: number) => void
  /** Abre la confirmacion de anular. */
  onSolicitarAnulacion: (idVenta: number) => void
}

/** Props del componente presentacional de la seccion Historial. */
export interface HistorialVentasProps {
  estadoLista: EstadoListaHistorial
  propiedadesFiltros: PropiedadesFiltrosHistorial
  acciones: PropiedadesAccionesVenta
  /** Marca de entrega de un envio. */
  marcaEntrega: PropiedadesMarcaEntrega
  aviso: AvisoHistorial | null
  /** null mientras el panel de detalle esta cerrado. */
  detalle: EstadoDetalleVenta | null
  /** null mientras no hay una confirmacion abierta. */
  confirmacion: ConfirmacionAccionVenta | null
  onCambiarPagina: (pagina: number) => void
  onReintentar: () => void
  onCerrarAviso: () => void
  onCerrarDetalle: () => void
  /** Cierra la ventana cuando ademas se esta viendo el comprobante de un cobro adentro. */
  onCerrarDetalleConCobro: () => void
  onReintentarDetalle: () => void
  /** Vuelve a pedir lo que falta pagar de un fiado, en el detalle abierto. */
  /** El comprobante de un cobro de los que pagaron un fiado, dentro de la misma ventana. */
  comprobanteCobro: PropiedadesComprobanteCobro
  /** Confirma la anulacion (baja logica). */
  onAnularVenta: (idVenta: number) => void
  onCancelarConfirmacion: () => void
  onSeleccionarMotivo: (codigoMotivo: CodigoMotivo) => void
  onCambiarDetalleMotivo: (detalleMotivo: string) => void
}

/** Props del dialogo de cobro de un fiado. */
export interface CobroFiadoProps {
  fila: FilaHistorial
  /** Carga del detalle de la venta, de donde sale el importe adeudado. */
  estadoImporte: EstadoCargaRecurso
  onReintentarImporte: () => void
  /** Subtotal bruto menos descuento manual del detalle. 0 mientras no cargo. */
  importeAdeudado: number
  /** Carga de los medios de pago activos: sin ellos no hay con que cobrar. */
  estadoMediosPago: EstadoCargaRecurso
  onReintentarMediosPago: () => void
  /** Cobro unico o mixto reutilizado de Registrar Venta. */
  propiedadesCobro: PropiedadesCobro
  enviando: boolean
  error: ErrorAccionVenta | null
  /** Distinto de null cuando el cobro se confirmo: pasa al paso "cobrado". */
  recibo: ReciboFiado | null
  onConfirmarCobro: () => void
  onCerrar: () => void
  onVerRecibo: () => void
  /** Tras un 404 o 409, cierra el dialogo y vuelve a consultar la lista. */
  onActualizarListado: () => void
}
