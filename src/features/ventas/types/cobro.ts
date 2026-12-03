import type { LucideIcon } from 'lucide-react'
import type { EstadoCargaRecurso } from '@/features/ventas/types/carga'
import type { EstadoEnvioVenta } from '@/features/ventas/types/envio-venta'

/** Forma de cobro. 'fiado' es excluyente: no se combina con otros medios. */
export type FormaPago = 'unico' | 'mixto' | 'fiado'

/** Ajuste automatico que aplica un medio de pago sobre su monto. */
export type TipoAjuste = 'descuento' | 'recargo' | 'ninguno'

/** Como se expresa un descuento manual. */
export type TipoDescuentoManual = 'porcentaje' | 'monto'

/** Motivo elegido de la lista fija del descuento manual. OTRO pide un detalle escrito. */
export type CodigoMotivoDescuento =
  | 'CLIENTE_FRECUENTE'
  | 'PROMOCION_VIGENTE'
  | 'COMPRA_POR_VOLUMEN'
  | 'PRODUCTO_DANADO_O_POR_VENCER'
  | 'COMPENSACION_POR_RECLAMO'
  | 'EMPLEADO_O_CONOCIDO'
  | 'OTRO'

/** Medio de pago configurado en la seccion "Medios de pago". */
export interface MedioPago {
  idMedioPago: number
  nombre: string
  /** Si falta, la vista usa un icono generico. */
  icono?: LucideIcon
  tipoAjuste: TipoAjuste
  /** Porcentaje del ajuste; 0 cuando tipoAjuste es 'ninguno'. */
  porcentajeAjuste: number
  /** Solo efectivo: habilita "Paga con" y "Vuelto". */
  admiteVuelto: boolean
}

/** Linea de un pago mixto; los montos derivados los calcula el hook. */
export interface LineaPagoMixto {
  idMedioPago: number
  /** Parte del total que cubre este medio, antes de aplicar su ajuste. */
  montoACubrir: number | null
  /** Solo si el medio admite vuelto. */
  pagaCon: number | null
  vuelto: number | null
  /** Negativo = descuento, positivo = recargo. */
  montoAjuste: number
  /** Lo que paga este medio: su parte mas el ajuste. Es el monto exacto que ofrece "Paga justo". */
  montoTotal: number
}

/** Datos que emite el formulario de descuento al aplicarse. */
export interface DatosDescuentoManual {
  motivo: string
  tipo: TipoDescuentoManual
  valor: number
}

/** Descuento manual unico de la venta. */
export interface DescuentoManual extends DatosDescuentoManual {
  /** Monto efectivamente descontado, calculado por el hook. */
  montoDescontado: number
}

/** Totales que la vista solo muestra. */
export interface ResumenCobro {
  subtotalProductos: number
  montoDescuentoManual: number
  /** Suma de ajustes de los medios elegidos (negativo = descuento). */
  montoAjusteMediosPago: number
  total: number
  /** Solo pago mixto; 0 cuando esta cubierto o excedido. */
  faltaCubrir: number
  /** Solo pago mixto; cuanto superan los montos al total. 0 si no hay exceso. */
  excedente: number
}

/** Estado del cobro en curso. */
export interface EstadoCobro {
  /** null hasta que el vendedor la elige. */
  formaPago: FormaPago | null
  mediosDisponibles: MedioPago[]
  /** Pago unico. */
  idMedioSeleccionado: number | null
  pagaCon: number | null
  vuelto: number | null
  /** Pago mixto. */
  lineasPagoMixto: LineaPagoMixto[]
  /** Fiado: nombre del cliente deudor, obligatorio. */
  nombreClienteFiado: string
  descuentoManual: DescuentoManual | null
  resumen: ResumenCobro
  puedeConfirmar: boolean
  /** Por que no se puede confirmar, ej. "Falta cubrir $ 2.000,00". */
  motivoNoConfirmable?: string
}

/** Props del cobro sin la navegacion, que decide cada pagina de ruta. Las comparten Registrar Venta y Liquidar fiado. */
export interface PropiedadesCobro {
  estadoCobro: EstadoCobro
  // --- Forma y medios de pago ---
  onCambiarFormaPago: (formaPago: FormaPago) => void
  onSeleccionarMedioPago: (idMedioPago: number) => void
  onCambiarPagaCon: (monto: number | null) => void
  // --- Pago mixto ---
  onAgregarLineaPago: (idMedioPago: number) => void
  onQuitarLineaPago: (idMedioPago: number) => void
  onCambiarMontoLinea: (idMedioPago: number, monto: number | null) => void
  onCambiarPagaConLinea: (idMedioPago: number, monto: number | null) => void
  onCompletarConRestante: (idMedioPago: number) => void
  /** Reduce los montos de los ultimos medios hasta que sumen el total exacto. */
  onAjustarMontosAutomaticamente: () => void
  // --- Descuento manual ---
  formularioDescuentoAbierto: boolean
  errorFormularioDescuento?: string
  onAbrirFormularioDescuento: () => void
  onCerrarFormularioDescuento: () => void
  onAplicarDescuento: (datos: DatosDescuentoManual) => void
  onQuitarDescuento: () => void
  // --- Fiado ---
  onCambiarNombreClienteFiado: (nombreCliente: string) => void
}

/** Lo que agrega el cobro de Registrar Venta: medios que vienen del back y envio de la venta. */
export interface PropiedadesCobroRegistrarVenta extends PropiedadesCobro {
  /** Carga de los medios de pago: sin ellos solo se puede registrar un fiado. */
  estadoMediosPago: EstadoCargaRecurso
  onReintentarMediosPago: () => void
  estadoEnvio: EstadoEnvioVenta
}

/** Props del componente presentacional de la Seccion 2 de Registrar Venta. */
export interface RegistrarVentaCobroProps extends PropiedadesCobroRegistrarVenta {
  // --- Navegacion y cierre ---
  onVolverAlCarrito: () => void
  onCancelarVenta: () => void
  onConfirmarCobro: () => void
}
