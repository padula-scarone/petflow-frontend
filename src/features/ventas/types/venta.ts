import type { EstadoCargaRecurso } from '@/features/ventas/types/carga'

/** Origen de la venta. */
export type CanalVenta = 'mostrador' | 'digital'

/** Modalidad en que el cliente recibe la mercaderia. */
export type TipoEntrega = 'retiro' | 'envio'

/** Unidad de venta del articulo. */
export type FormatoArticulo = 'unidad' | 'granel'

/** Articulo cargado en el carrito, con sus montos ya calculados fuera de la vista. */
export interface ArticuloCarrito {
  /** Identificador del producto en el catalogo. */
  idProducto: string
  nombreProducto: string
  /** Nombre de la categoria del producto, tal como lo manda el back. */
  categoria: string
  formato: FormatoArticulo
  /** URL de la imagen; si falta, se muestra un marcador de posicion. */
  urlImagen?: string
  precioUnitario: number
  cantidad: number
  /** Resultado de precioUnitario * cantidad. */
  montoTotal: number
  /** Stock fisico disponible; si la cantidad lo supera se muestra una alerta visual. */
  stockDisponible: number
}

/** Producto del catalogo que coincide con el texto buscado. */
export interface ResultadoBusqueda {
  idProducto: string
  nombreProducto: string
  /** URL de la miniatura del producto; conviene que sea una version chica, no la original. */
  urlImagen?: string
  precioUnitario: number
  stockDisponible: number
}

/** Ids de los productos que el back sugiere para vender, en orden de mostrado. */
export interface SugerenciasProductos {
  idsMasVendidos: string[]
  /** Los vendidos mas recientemente que no estan entre los mas vendidos. */
  idsUltimosVendidos: string[]
}

/** Productos que el buscador ofrece antes de escribir, bajo un mismo titulo. */
export interface GrupoSugerenciasProductos {
  titulo: string
  productos: ProductoCatalogo[]
}

/** Datos con los que un producto en unidades se puede devolver como "bolsa abierta" (los usa Devoluciones). */
export interface DatosBolsaAbierta {
  idProductoGranel: number
  nombreProductoGranel: string
  /** Kilos por unidad, en milesimas de kg (15 kg = 15000). */
  pesoUnitarioMilesimas: number
}

/** Producto del catalogo del back: lo que se necesita para buscarlo y sumarlo al carrito. */
export interface ProductoCatalogo extends ResultadoBusqueda {
  categoria: string
  formato: FormatoArticulo
  /** null o ausente: el producto no admite bolsa abierta. */
  bolsaAbierta?: DatosBolsaAbierta | null
}

/** Quien lleva el envio: el negocio (propio) o un tercero (Uber, Didi, remis, etc.). El back lo guarda como UBER. */
export type TipoEnvio = 'propio' | 'tercerizado'

/** Cuando quiere el cliente recibir el envio. */
export interface FechaHorarioEntrega {
  /** AAAA-MM-DD; null si no se eligio (o no corresponde). Con Envio es obligatoria. */
  fechaEntrega: string | null
  /** HH:MM desde la que se puede entregar; null si no se puso ese limite. */
  horaEntregaDesde: string | null
  /** HH:MM hasta la que se puede entregar; null si no se puso ese limite. */
  horaEntregaHasta: string | null
}

/**
 * Datos del envio tal como los carga el vendedor, con los textos sin recortar. Solo se usan con Envio: al pasar a
 * Retiro se vacian. La direccion, el destinatario, el telefono y las notas son datos personales: nunca van en un log ni en un mensaje.
 */
export interface DatosEnvioCargados extends FechaHorarioEntrega {
  direccionEnvio: string
  /** Quien recibe el envio. Opcional. */
  destinatarioEnvio: string
  /** Quien lleva el envio; null si no se eligio. Opcional. */
  tipoEnvio: TipoEnvio | null
  /** Telefono de contacto del envio, tal como lo escribe el vendedor (10 digitos). Opcional: vacio si no se cargo. */
  telefonoEnvio: string
  /** Indicaciones para la entrega. Opcional: vacio si no se cargaron. */
  notasEnvio: string
}

/**
 * Datos del envio de una venta registrada, para mostrar. Cada uno es null con Retiro, si no se cargo, en las ventas
 * anteriores a que se registrara y cuando el back no lo manda. La direccion y el destinatario son datos personales.
 */
export interface DatosEnvioGuardados extends FechaHorarioEntrega {
  direccionEnvio: string | null
  destinatarioEnvio: string | null
}

/** Entrega de la venta tal como se muestra en el cobro: la modalidad y, con Envio, sus datos. */
export interface PropiedadesEntrega extends DatosEnvioCargados {
  /** null hasta que el vendedor la elige. */
  tipoEntrega: TipoEntrega | null
  /** Errores que se muestran en cada campo (los de la validacion y los que devolvio el back). */
  erroresDatosEnvio: ErroresDatosEnvio
  /** Sube con cada intento fallido de confirmar: la vista lleva el foco al primer campo con error. */
  intentosFallidos: number
  onCambiarEntrega: (tipoEntrega: TipoEntrega) => void
  onCambiarDireccionEnvio: (direccionEnvio: string) => void
  onCambiarDestinatarioEnvio: (destinatarioEnvio: string) => void
  onCambiarFechaEntrega: (fechaEntrega: string) => void
  /** null quita el limite. Si "hasta" queda antes que la nueva hora, tambien se quita. */
  onCambiarHoraEntregaDesde: (hora: string | null) => void
  onCambiarHoraEntregaHasta: (hora: string | null) => void
  /** null deja el tipo sin elegir. */
  onCambiarTipoEnvio: (tipoEnvio: TipoEnvio | null) => void
  onCambiarTelefonoEnvio: (telefonoEnvio: string) => void
  onCambiarNotasEnvio: (notasEnvio: string) => void
}

/**
 * Error de cada dato del envio, ya con el texto para el vendedor. Un campo sin error no aparece. Los textos son
 * fijos o los del back: nunca repiten lo que escribio el vendedor, porque son datos personales.
 */
export type ErroresDatosEnvio = Partial<Record<keyof DatosEnvioCargados, string>>

/** Canal de la venta tal como se elige en el cobro. */
export interface PropiedadesCanal {
  /** null hasta que el vendedor lo elige. */
  canalVenta: CanalVenta | null
  onCambiarCanal: (canalVenta: CanalVenta) => void
}

/** Estado de la venta en curso; la vista solo lo renderiza. */
export interface EstadoVentaEnCurso {
  articulos: ArticuloCarrito[]
  subtotal: number
  /** true si algun articulo supera su stock disponible: mientras sea asi no se puede cobrar. */
  algunArticuloSuperaStock: boolean
}

/** Props del componente presentacional de la Seccion 1 de Registrar Venta. */
export interface RegistrarVentaCarritoProps {
  estadoVenta: EstadoVentaEnCurso
  /** Texto actual del buscador (componente controlado). */
  textoBusqueda: string
  /** Coincidencias a mostrar en el desplegable; vacio si no hay texto buscado. */
  resultadosBusqueda: ProductoCatalogo[]
  /** Lo que se ofrece al tocar el buscador sin escribir; vacio si no hay sugerencias. */
  gruposSugerencias: GrupoSugerenciasProductos[]
  /** Carga del catalogo de productos: mientras no este listo no hay nada que buscar. */
  estadoCatalogo: EstadoCargaRecurso
  onReintentarCatalogo: () => void
  onBuscarProducto: (textoBusqueda: string) => void
  onAgregarProducto: (idProducto: string) => void
  onAumentarCantidad: (idProducto: string) => void
  onDisminuirCantidad: (idProducto: string) => void
  /** Peso de un producto a granel, en gramos enteros y de al menos el minimo. */
  onCambiarPesoGranel: (idProducto: string, gramos: number) => void
  /** Cantidad de un producto por unidad, entera y de al menos el minimo. */
  onCambiarUnidades: (idProducto: string, unidades: number) => void
  onEliminarArticulo: (idProducto: string) => void
  onContinuarACobro: () => void
}
