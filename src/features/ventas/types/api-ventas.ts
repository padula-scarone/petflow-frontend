// Contrato crudo del back para Registrar Venta. Solo lo usa la capa api: el resto del front trabaja
// con los tipos de dominio (ids string, enums en minusculas, montos y cantidades numericos).

/** Origen de la venta, tal como lo manda el back. */
export type OrigenApi = 'MOSTRADOR' | 'DIGITAL'

/** Modalidad de entrega, tal como la manda el back. */
export type ModalidadEntregaApi = 'RETIRO' | 'ENVIO'

/** Quien lleva el envio, tal como lo nombra el back. */
/** UBER es hoy el unico valor del back para un envio de terceros (cualquier servicio, no solo Uber). */
export type TipoEnvioApi = 'PROPIO' | 'UBER'

/** Formato de venta del producto, tal como lo manda el back. */
export type FormatoVentaApi = 'UNIDAD' | 'GRANEL'

/** Tipo de medio de pago. Solo EFECTIVO admite monto recibido y vuelto. */
export type TipoMedioPagoApi = 'EFECTIVO' | 'TRANSFERENCIA' | 'TARJETA' | 'BILLETERA_VIRTUAL'

/** Estados con los que nace una venta. */
export type EstadoVentaApi = 'COMPLETADA' | 'PENDIENTE_PAGO'

/** Cualquier estado de una venta en el historial: los dos con los que nace mas ANULADA. */
export type EstadoVentaConAnuladaApi = EstadoVentaApi | 'ANULADA'

// --- GET /api/productos ---

/** Producto activo del catalogo. Montos y stock llegan como texto exacto. */
export interface ProductoApi {
  idProducto: number
  nombre: string
  /** Nombre vigente de la categoria; el back siempre la manda. */
  categoria: string
  /** Texto con 2 decimales, por ejemplo "48500.00". */
  precioVenta: string
  /** Texto con 3 decimales, por ejemplo "12.000". */
  stockFisico: string
  formatoVenta: FormatoVentaApi
  // Datos de "bolsa abierta" (para Devoluciones). Opcionales para no romper si el back no los manda: sin ellos
  // el producto simplemente no admite bolsa abierta.
  /** true si el producto se puede devolver como bolsa abierta (la regla la decide el back). */
  permiteBolsaAbierta?: boolean
  /** Producto a granel vinculado; se informa aunque ese granel este inactivo. */
  idProductoGranel?: number | null
  nombreProductoGranel?: string | null
  /** Kilos por unidad, texto con 3 decimales ("15.000"). */
  pesoUnitario?: string | null
}

/** Respuesta 200 de GET /api/productos. */
export interface ConsultarProductosResponse {
  productos: ProductoApi[]
}

// --- GET /api/medios-pago ---

/** Medio de pago activo. Los porcentajes llegan como texto con 2 decimales. */
export interface MedioPagoApi {
  idMedioPago: number
  nombre: string
  tipo: TipoMedioPagoApi
  porcentajeRecargo: string
  porcentajeDescuento: string
}

/** Respuesta 200 de GET /api/medios-pago. */
export interface ListarMediosPagoResponse {
  mediosPago: MedioPagoApi[]
}

// --- POST /api/ventas ---

/** Un pago del body. `monto` es la porcion base: sin el ajuste del medio. */
export interface PagoRequest {
  idMedioPago: number
  /** En pesos, hasta 2 decimales. */
  monto: number
  /** Solo en efectivo y solo si se cargo "Paga con". En pesos, hasta 2 decimales. */
  montoRecibido?: number
}

/** Body de POST /api/ventas. El vendedor sale del token: no se envia. */
export interface RegistrarVentaRequest {
  origen: OrigenApi
  modalidadEntrega: ModalidadEntregaApi
  /** Sin productos repetidos. */
  items: { idProducto: number; cantidad: number }[]
  /** Vacio en un fiado. */
  pagos: PagoRequest[]
  /** En pesos, hasta 2 decimales. Se omite junto con motivoDescuento cuando no hay descuento. */
  descuentoManual?: number
  motivoDescuento?: string
  /** Obsoleto: el fiado ahora lleva `idDeudor`. El back lo descarta sin error. */
  clienteReferencia?: string
  /** Obligatorio en un fiado (pagos vacio); no se admite en una venta de contado. */
  idDeudor?: number
  /** AAAA-MM-DD, solo en un fiado; se omite para "Sin fecha". */
  fechaEstimadaPago?: string
  /** 1 a 200 caracteres. Obligatoria con ENVIO y prohibida con RETIRO. */
  direccionEnvio?: string
  /** 1 a 100 caracteres. Opcional con ENVIO y prohibido con RETIRO. */
  destinatarioEnvio?: string
  /** AAAA-MM-DD. Obligatoria con ENVIO y prohibida con RETIRO. */
  fechaEntrega?: string
  /** HH:MM. Opcionales con ENVIO y prohibidas con RETIRO. */
  horaEntregaDesde?: string
  horaEntregaHasta?: string
  /** Opcional con ENVIO, prohibido con RETIRO. */
  tipoEnvio?: TipoEnvioApi
  /** 11 a 15 digitos con codigo de pais. Opcional con ENVIO, prohibido con RETIRO. */
  telefonoEnvio?: string
  /** 1 a 200 caracteres. Opcionales con ENVIO, prohibidas con RETIRO. */
  notasEnvio?: string
}

/**
 * Datos del envio tal como quedaron guardados, en el detalle de una venta. null con RETIRO, si no se cargaron y en las
 * ventas anteriores. Opcionales: un back anterior a alguno de ellos no lo manda. El historial no los trae. La
 * direccion y el destinatario son datos personales: nunca van en un mensaje ni en un log.
 */
export interface DatosEnvioApi {
  direccionEnvio?: string | null
  destinatarioEnvio?: string | null
  /** Solo digitos con codigo de pais (por ejemplo 5492214567890). Es un dato personal. */
  telefonoEnvio?: string | null
  /** Indicaciones para la entrega. Es un dato personal. */
  notasEnvio?: string | null
  /** AAAA-MM-DD. */
  fechaEntrega?: string | null
  /** HH:MM. */
  horaEntregaDesde?: string | null
  horaEntregaHasta?: string | null
}

/** Pago de la respuesta del alta. */
export interface PagoRegistradoApi {
  idMedioPago: number
  montoFinal: string
  montoRecibido: string | null
  vuelto: string | null
}

// --- GET /api/productos/sugerencias ---

/** Respuesta 200: ids de producto en orden de mostrado; cualquiera de las listas puede venir vacia. */
export interface ConsultarSugerenciasResponse {
  masVendidos: number[]
  /** Del vendido mas recientemente al mas antiguo, sin repetir los de `masVendidos`. */
  vendidosRecien: number[]
}

/** Respuesta 201 de POST /api/ventas. */
export interface RegistrarVentaResponse {
  venta: {
    idVenta: number
    numeroComprobante: string
    montoTotal: string
    estado: EstadoVentaApi
    fechaHora: string
    pagos: PagoRegistradoApi[]
    /** Lo que quedo guardado, ya recortado; null con RETIRO. Dato personal: nunca va en un log ni en un mensaje. */
    direccionEnvio?: string | null
    /** Lo que quedo guardado, ya recortado; null con RETIRO o si no se indico. Dato personal. */
    destinatarioEnvio?: string | null
  }
}

// --- GET /api/ventas/:idVenta ---

/** Renglon de producto del detalle. */
export interface ItemDetalleApi {
  idProducto: number
  nombreProducto: string
  formatoVenta: FormatoVentaApi
  /** Texto con 3 decimales. */
  cantidad: string
  precioUnitario: string
  subtotal: string
  /** Lo devuelto en devoluciones activas de la venta, texto con 3 decimales ("0.000" si nada). Es para Devoluciones. */
  cantidadYaDevuelta: string
}

/** Pago del detalle, con el porcentaje que se aplico al registrarlo. */
export interface PagoDetalleApi {
  idMedioPago: number
  nombreMedioPago: string
  montoBase: string
  /** Ajuste neto con signo, por ejemplo "-5.00" si el medio dio descuento. */
  porcentajeAplicado: string
  montoFinal: string
  /** null si no se informo "Paga con". */
  montoRecibido: string | null
  /** null siempre que montoRecibido sea null. */
  vuelto: string | null
}

/** Auditoria de una venta anulada. El usuario y la fecha y hora los asigna el servidor. */
export interface AnulacionApi {
  /** ISO 8601. */
  fechaHora: string
  /** Texto libre de 1 a 200 caracteres: el back no guarda codigos de motivo. */
  motivo: string
  usuario: { idUsuario: number; nombre: string }
}

/** Venta del detalle. */
export interface VentaDetalleApi extends DatosEnvioApi {
  idVenta: number
  numeroComprobante: string | null
  fechaHora: string
  /** null mientras el fiado no se cobro. */
  fechaHoraPago: string | null
  /** El detalle sirve para cualquier estado. */
  estado: EstadoVentaConAnuladaApi
  /** Hasta cuando se puede anular; null si esta anulada. */
  fechaHoraLimiteModificacion: string | null
  origen: OrigenApi
  modalidadEntrega: ModalidadEntregaApi
  /** Quien lleva el envio; null con retiro o si no se eligio. Falta en un back sin actualizar. */
  tipoEnvio?: TipoEnvioApi | null
  /** Cuando se marco el envio como entregado (ISO 8601); null con retiro y mientras esta pendiente. */
  fechaHoraEntregado?: string | null
  /** Quien marco la entrega; null con retiro y mientras esta pendiente. Una venta anulada lo conserva. Solo en el detalle. */
  usuarioEntregado?: { idUsuario: number; nombre: string } | null
  clienteReferencia: string | null
  /** El deudor del fiado, con sus cuatro datos; null en contado y en fiados anteriores al vinculo con deudores. */
  deudor?: { idDeudor: number; nombreCompleto: string; telefono: string; dni: string } | null
  /** AAAA-MM-DD; null si no tiene. Solo informativa. */
  fechaEstimadaPago?: string | null
  vendedor: { idUsuario: number; nombre: string }
  subtotalBruto: string
  descuentoManual: string
  motivoDescuento: string | null
  montoTotal: string
  items: ItemDetalleApi[]
  /** Vacio en un fiado. */
  pagos: PagoDetalleApi[]
  /** Los cobros de un fiado, validos y anulados. Falta en un back sin actualizar. */
  pagosFiado?: unknown[]
  /** Lo cobrado y lo que falta de un fiado, texto con 2 decimales; null en contado y anulada. */
  montoPagado?: string | null
  montoFaltante?: string | null
  /** null si la venta no esta anulada (o se anulo antes de que se registrara la auditoria). */
  anulacion: AnulacionApi | null
}

/** Respuesta 200 de GET /api/ventas/:idVenta. */
export interface ConsultarVentaResponse {
  /** Hora del servidor al responder (ISO 8601): sirve para corregir el reloj del dispositivo. */
  fechaHoraServidor: string
  venta: VentaDetalleApi
}

// --- GET /api/ventas ---

/** Valores de `tipoEnvio` como filtro: los dos tipos del alta mas SIN_DEFINIR (el tipo nulo, que solo existe como filtro). */
export type TipoEnvioFiltroApi = TipoEnvioApi | 'SIN_DEFINIR'

/** Query del historial. Todo es opcional y se combina con AND; la capa api omite lo vacio. */
export interface ConsultaHistorialApi {
  pagina: number
  cantidadPorPagina: number
  /** AAAA-MM-DD, inclusiva, hora de Argentina. No puede ser posterior a fechaHasta. */
  fechaDesde?: string
  fechaHasta?: string
  idProducto?: number
  estado?: EstadoVentaConAnuladaApi
  origen?: OrigenApi
  modalidadEntrega?: ModalidadEntregaApi
  /** Solo envios no anulados, sin marca de entrega (PENDIENTE) o con ella (ENTREGADO). Con PENDIENTE el back ordena por fecha y hora de entrega. */
  estadoEntrega?: EstadoEntregaApi
  /** Id de un medio (ventas con un unico pago de ese medio) o "MIXTO" (mas de un pago). */
  medioPago?: number | 'MIXTO'
  /** Hasta 100 caracteres. */
  textoCliente?: string
  /** Hasta 30 caracteres. */
  numeroComprobante?: string
  // --- Filtros de envio: se combinan con AND y dejan solo envios no anulados ---
  /** AAAA-MM-DD, inclusiva: el dia de entrega del envio (no la fecha de la venta). Un envio sin fecha de entrega no entra en ningun rango. */
  fechaEntregaDesde?: string
  fechaEntregaHasta?: string
  tipoEnvio?: TipoEnvioFiltroApi
  /** Busca dentro del destinatario o la direccion; hasta 100 caracteres, sin distinguir mayusculas pero si acentos. */
  textoEnvio?: string
  /** Suma a cada venta los datos del envio y todos sus productos. Solo admite `true`, y solo con `modalidadEntrega=ENVIO` o con `estadoEntrega`. */
  incluirDatosEnvio?: true
}

/** Estado de entrega de un envio, para filtrar el historial. */
export type EstadoEntregaApi = 'PENDIENTE' | 'ENTREGADO'

/** Fila de la grilla del historial. */
export interface VentaHistorialApi {
  idVenta: number
  /** null solo en datos anteriores a que toda venta emitiera comprobante. */
  numeroComprobante: string | null
  fechaHora: string
  estado: EstadoVentaConAnuladaApi
  /** null si esta anulada. */
  fechaHoraLimiteModificacion: string | null
  /** Texto con 2 decimales. */
  montoTotal: string
  clienteReferencia: string | null
  /** El deudor del fiado (id y nombre); null en contado y en fiados anteriores al vinculo con deudores. */
  deudor?: { idDeudor: number; nombreCompleto: string } | null
  origen: OrigenApi
  modalidadEntrega: ModalidadEntregaApi
  /** Quien lleva el envio; null con retiro o si no se eligio. Falta en un back sin actualizar. */
  tipoEnvio?: TipoEnvioApi | null
  /** Cuando se marco el envio como entregado (ISO 8601); null con retiro y mientras esta pendiente. */
  fechaHoraEntregado?: string | null
  /** Cuando quiere recibirlo el cliente: AAAA-MM-DD y HH:MM; null con retiro y en las ventas anteriores. Faltan en un back sin actualizar. */
  fechaEntrega?: string | null
  horaEntregaDesde?: string | null
  horaEntregaHasta?: string | null
  /** Lo cobrado y lo que falta de un fiado, texto con 2 decimales; null en contado y anulada. */
  montoPagado?: string | null
  montoFaltante?: string | null
  /** Devoluciones activas vinculadas a la venta. Es para Devoluciones. */
  cantidadCambiosActivos: number
  /** Hasta 2 renglones de la venta; con filtro por producto, ese va primero. Falta en un back sin actualizar. */
  productos?: ProductoDeVentaHistorialApi[]
  /** Cuantos renglones tiene la venta en total. */
  cantidadProductos?: number
  // --- Solo con `incluirDatosEnvio=true`: son datos personales, nunca se escriben en un log ni en un mensaje de error ---
  destinatarioEnvio?: string | null
  direccionEnvio?: string | null
  /** Solo digitos con codigo de pais. */
  telefonoEnvio?: string | null
  notasEnvio?: string | null
  /** TODOS los renglones de la venta (`productos` trae hasta 2). */
  items?: ProductoDeVentaHistorialApi[]
}

/** Renglon resumido de una venta del historial. */
export interface ProductoDeVentaHistorialApi {
  idProducto: number
  nombreProducto: string
  /** Texto con 3 decimales. */
  cantidad: string
  formatoVenta: FormatoVentaApi
}

/** Metadatos de paginacion del historial. */
export interface PaginacionHistorialApi {
  pagina: number
  cantidadPorPagina: number
  totalRegistros: number
  totalPaginas: number
}

/** Respuesta 200 de GET /api/ventas. Una pagina fuera de rango devuelve `ventas` vacio, no 404. */
export interface ConsultarHistorialResponse {
  fechaHoraServidor: string
  ventas: VentaHistorialApi[]
  paginacion: PaginacionHistorialApi
}

// --- POST /api/ventas/:idVenta/anulacion ---

/** Body de la anulacion. El usuario sale del token. */
export interface AnularVentaRequest {
  /** De 1 a 200 caracteres, recortado. */
  motivo: string
}

/** Respuesta 200 de la anulacion. */
export interface AnularVentaResponse {
  venta: {
    idVenta: number
    numeroComprobante: string | null
    estado: 'ANULADA'
    /** COMPLETADA: se repuso el stock y se revirtio la caja. PENDIENTE_PAGO: solo stock. */
    estadoAnterior: EstadoVentaApi
    anulacion: { fechaHora: string; motivo: string }
  }
}

// --- POST /api/ventas/:idVenta/cobro ---

/** Body del cobro de un fiado: al menos un pago y sin medios repetidos. */
export interface CobrarFiadoRequest {
  pagos: PagoRequest[]
}

/** Respuesta 200 del cobro. No trae items: el recibo se arma con GET /api/ventas/:idVenta. */
export interface CobrarFiadoResponse {
  venta: {
    idVenta: number
    numeroComprobante: string | null
    estado: 'COMPLETADA'
    /** Con los ajustes del dia: puede diferir del importe adeudado. */
    montoTotal: string
    fechaHoraPago: string
    pagos: PagoRegistradoApi[]
  }
}

// --- PATCH /api/ventas/:idVenta/entrega ---

/** Body de PATCH /api/ventas/:idVenta/entrega: `true` marca el envio como entregado y `false` quita la marca. */
export interface MarcarEntregaRequest {
  entregado: boolean
}

/** Respuesta 200 de PATCH /api/ventas/:idVenta/entrega. */
export interface MarcarEntregaResponse {
  exito: true
  mensaje: string
  idVenta: number
  /** ISO 8601 en UTC; null si se quito la marca. */
  fechaHoraEntregado: string | null
}

// --- GET /api/ventas/envios/resumen ---

/** Query del resumen de envios: `tipoEnvio` es opcional. */
export interface ConsultaResumenEnviosApi {
  tipoEnvio?: TipoEnvioFiltroApi
}

/** Respuesta 200: cuantos envios no anulados hay en cada situacion. */
export interface ResumenEnviosResponse {
  /** Sin marca de entrega, con o sin fecha de entrega. */
  pendientes: number
  /** Pendientes con fecha de entrega anterior a hoy (hora de Argentina). Los pendientes sin fecha no cuentan en estos tres. */
  atrasados: number
  paraHoy: number
  paraManana: number
  /** Con marca de entrega. */
  entregados: number
}
