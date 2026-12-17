import type { ReactNode } from 'react'
import type { AnulacionCobro } from '@/features/ventas/deudores/types/cuenta-corriente'
import type { OrigenFicha } from '@/features/ventas/deudores/config/rutas-deudores'
import type { Deudor } from '@/features/ventas/deudores/types/deudor'
import type { EstadoFichaDeudor, FiadoPendiente } from '@/features/ventas/deudores/types/cuenta-corriente'
import type { PagoComprobante } from '@/features/ventas/types/comprobante'
import type { ErrorAccionVenta } from '@/features/ventas/types/historial'

/** Un fiado en la tabla de cobro, con lo que el vendedor tildo y tipeo. */
export interface FilaFiadoSeleccionable {
  fiado: FiadoPendiente
  seleccionado: boolean
  /** Pesos a cobrar de este fiado; null = campo vacio. Por defecto, lo que falta. */
  montoACobrar: number | null
  /** "Ingresá un monto mayor a cero" o "No puede superar lo que falta"; null si el monto es valido. */
  errorMonto: string | null
  /** Verdadero para el fiado que llego desde "Ver deuda" del Historial. */
  resaltado: boolean
}

/** Lo que resume la seleccion de fiados. */
export interface ResumenSeleccionFiados {
  cantidadSeleccionados: number
  totalACobrar: number
  todosSeleccionados: boolean
  hayErrores: boolean
  /** Hay al menos uno tildado, todos con monto valido. */
  puedeCobrar: boolean
}

/**
 * Por que el back rechazo el cobro. Es todo o nada: si falla uno, no se cobra ninguno. Los tres primeros dicen que
 * la cuenta cambio (hay que volver a pedirla); los dos siguientes, que se puede reintentar tal cual.
 */
export type MotivoRechazoCobro =
  | 'FIADO_NO_ENCONTRADO'
  | 'FIADO_NO_PENDIENTE'
  | 'MONTO_EXCEDE_FALTA'
  | 'SIN_CAJA_ABIERTA'
  | 'COBRO_SIMULTANEO'
  | 'DEUDOR_NO_ENCONTRADO'
  | 'DATOS_INVALIDOS'
  | 'MEDIO_PAGO_NO_DISPONIBLE'
  | 'SIN_PERMISO'
  /** Sin respuesta util y la ficha no alcanzo para saber si se cobro: no se reenvia a ciegas. */
  | 'RESULTADO_INCIERTO'
  | 'DESCONOCIDO'

/** Rechazo del cobro: el back respondio y no se guardo nada. */
export interface ErrorCobroDeudor {
  /** null cuando no hubo respuesta del back (resultado incierto). */
  estadoHttp: 400 | 401 | 403 | 404 | 409 | null
  motivo: MotivoRechazoCobro
  /** Texto propio, sin datos del deudor ni detalle tecnico. */
  mensaje: string
  /** Verdadero si el mismo cobro puede reenviarse tal cual (hay que abrir la caja, o reintentar en unos segundos). */
  reintentable: boolean
  /** Verdadero si hay que volver a pedir la ficha porque un fiado cambio. */
  refrescarFicha: boolean
}

/** Lo que registro un cobro, ya en tipos del front. */
export interface CobroDeudorRegistrado {
  idCobro: number
  numeroRecibo: string
  /** ISO 8601. */
  fechaHora: string
  fiadosAbonados: FiadoAbonado[]
  pagos: PagoComprobante[]
  /** Lo que baja la deuda: suma de las porciones base. */
  montoAbonado: number
  /** Lo que paga el cliente, con los ajustes de los medios. */
  montoTotalCobrado: number
  /** Suma de los vueltos de los pagos en efectivo; null si no hubo. */
  vuelto: number | null
  /** El saldo TOTAL del deudor despues del cobro. */
  saldoRestanteDeudor: number
}

/** Un cobro ya guardado, tal como lo devuelve el recibo del back: sin saldo posterior ni lo que falto de cada fiado. */
export interface CobroConsultado {
  idCobro: number
  numeroRecibo: string | null
  /** ISO 8601. */
  fechaHora: string
  /** Quien lo registro: el usuario de la sesion de ese momento. */
  nombreVendedor: string
  nombreDeudor: string
  /** null si el cobro sigue valido. */
  anulacion: AnulacionCobro | null
  /** Hasta cuando se puede anular (ISO 8601); null si esta anulado. */
  fechaHoraLimiteAnulacion: string | null
  /** Lo devuelto de los medios de pago (con sus ajustes): 0 si no se anulo nada. */
  montoRevertido: number
  /** anulado: esa parte del cobro ya no vale, porque se anulo el cobro o la venta. */
  fiados: { idVenta: number; numeroComprobante: string; montoAbonado: number; anulado: boolean }[]
  pagos: PagoComprobante[]
  montoTotalCobrado: number
  vuelto: number | null
}

/** Como termino el pedido de cobro. */
export type ResultadoCobroDeudor =
  | { tipo: 'cobrado'; cobro: CobroDeudorRegistrado }
  | { tipo: 'rechazado'; error: ErrorCobroDeudor }
  /** Sin respuesta util (sin red, tiempo agotado, 5xx o respuesta ilegible): el cobro pudo guardarse. */
  | { tipo: 'incierto' }

/** Un fiado dentro del recibo consolidado. */
export interface FiadoAbonado {
  idVenta: number
  numeroComprobante: string
  montoAbonado: number
  montoFaltanteResultante: number
  estadoResultante: 'PENDIENTE_PAGO' | 'COMPLETADA'
}

/** Recibo consolidado de un cobro; tiene numeracion propia, distinta de la de los comprobantes de venta. */
export interface ReciboCobroDeudor {
  idCobro: number
  numeroRecibo: string
  /** Fecha y hora del cobro en formato ISO 8601. */
  fechaHora: string
  deudor: Deudor
  nombreVendedor: string
  fiadosAbonados: FiadoAbonado[]
  pagos: PagoComprobante[]
  /** Lo que se abona a los fiados: suma de las porciones base. */
  montoAbonado: number
  /** Lo efectivamente cobrado, con los ajustes de los medios. */
  montoTotalCobrado: number
  vuelto: number | null
  saldoRestanteDeudor: number
  enlaceWhatsApp: string
  enlaceMail: string
}

/** Un fiado dentro de un comprobante de cobro. Como quedo el fiado solo se sabe al registrar el cobro, no al consultarlo. */
export interface FiadoAbonadoMostrable {
  idVenta: number
  numeroComprobante: string
  montoAbonado: number
  montoFaltanteResultante?: number
  estadoResultante?: 'PENDIENTE_PAGO' | 'COMPLETADA'
  anulado?: boolean
}

/** Lo que muestra el comprobante de un cobro: lo comun al recien registrado y al ya guardado. */
export interface ReciboCobroMostrable {
  numeroRecibo: string
  /** Fecha y hora del cobro en formato ISO 8601. */
  fechaHora: string
  deudor: Pick<Deudor, 'nombreCompleto'>
  nombreVendedor: string
  fiadosAbonados: FiadoAbonadoMostrable[]
  pagos: PagoComprobante[]
  /** Lo que se abona a los fiados: suma de las porciones base. */
  montoAbonado: number
  /** Lo efectivamente cobrado, con los ajustes de los medios. */
  montoTotalCobrado: number
  /** Solo se conoce al registrar el cobro: el back no lo devuelve al consultarlo. */
  saldoRestanteDeudor?: number
  /** El cobro completo anulado; un cobro recien registrado no lo trae. */
  anulacion?: AnulacionCobro | null
  /** Lo devuelto por ventas anuladas o por anular el cobro. */
  montoRevertido?: number
}

/** El comprobante de un cobro ya guardado, con los enlaces para enviarlo. */
export interface ReciboCobroGuardado extends ReciboCobroMostrable {
  idCobro: number
  fechaHoraLimiteAnulacion: string | null
  enlaceWhatsApp: string
  enlaceMail: string
}

/** Lo que la anulacion de un cobro necesita saber de el. */
export interface CobroAnulable {
  idCobro: number
  numeroRecibo: string
  /** Lo que sale de la caja al anularlo, en pesos. */
  totalARevertir: number
  /** Los fiados que vuelven a deberse, con lo que este cobro les habia pagado. */
  fiados: { idVenta: number; numeroComprobante: string; montoAbonado: number }[]
}

/** Confirmacion de anular un cobro, abierta. */
export interface ConfirmacionAnulacionCobro {
  cobro: CobroAnulable
  enviando: boolean
  error: ErrorAccionVenta | null
  codigoMotivo: string | null
  detalleMotivo: string
  motivoValido: boolean
}

/** Estado de la ventana con el comprobante de un cobro ya guardado. */
export type EstadoComprobanteCobro =
  | { tipo: 'cargando' }
  | { tipo: 'error'; mensaje: string }
  | { tipo: 'listo'; recibo: ReciboCobroGuardado }

/** El comprobante de cobro que se esta viendo dentro de la ventana de una venta, y como moverse. */
export interface PropiedadesComprobanteCobro {
  /** null mientras se ve la venta. */
  estado: EstadoComprobanteCobro | null
  abrir: (idCobroDeudor: number) => void
  /** Vuelve a la venta. */
  cerrar: () => void
  reintentar: () => void
  /** Hora del servidor menos hora local, para saber si todavia se puede anular. */
  desfaseServidorMilisegundos: number
  /** El cobro que se esta viendo se anulo. */
  alAnular: () => void
}

/** Las listas de la ficha de un deudor; se ve una por vez. */
export type PestanaFicha = 'pendientes' | 'saldados' | 'cobros'

/** Props de la ficha de un deudor: su cuenta y la seleccion de fiados a cobrar. */
export interface FichaDeudorProps {
  estadoFicha: EstadoFichaDeudor
  /** Un fiado por fila, con lo tildado y lo tipeado; vacio hasta que la ficha esta lista. */
  filasFiados: FilaFiadoSeleccionable[]
  resumenSeleccion: ResumenSeleccionFiados
  /** Pantalla desde la que se llego: dice a donde vuelve "Volver" (el texto del boton). */
  origen: OrigenFicha
  onVolver: () => void
  onReintentar: () => void
  onEditarDeudor: () => void
  onAlternarFiado: (idVenta: number) => void
  onCambiarMontoFiado: (idVenta: number, monto: number | null) => void
  /** Tilda todos los fiados; si ya estaban todos tildados, los destilda. */
  onSeleccionarTodos: () => void
  onCobrarFiados: () => void
  /** Abre el comprobante de la venta de un fiado, sin salir de la ficha. */
  onVerVenta: (idVenta: number) => void
  /** Que lista se esta mirando. */
  pestana: PestanaFicha
  onCambiarPestana: (pestana: PestanaFicha) => void
  /** El contenido de la pestana "Saldados". */
  listaSaldados: ReactNode
  /** El contenido de la pestana "Cobros". */
  listaCobros: ReactNode
}
