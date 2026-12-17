// Limites que impone el back al registrar una venta (modulo ventas, ventas.schemas.ts). El front los valida
// antes de enviar para no depender de un 400.

/** Largo maximo del motivo del descuento manual, sin contar los espacios de los extremos. */
export const MOTIVO_DESCUENTO_LONGITUD_MAXIMA = 200

/** Largo maximo del nombre del cliente de un fiado, sin contar los espacios de los extremos. */
export const CLIENTE_REFERENCIA_LONGITUD_MAXIMA = 100

/** Largo maximo de la direccion de envio, sin contar los espacios de los extremos (columna VARCHAR(200) del back). */
export const DIRECCION_ENVIO_LONGITUD_MAXIMA = 200

/** Largo maximo del destinatario del envio, sin contar los espacios de los extremos (columna VARCHAR(100) del back). */
export const DESTINATARIO_ENVIO_LONGITUD_MAXIMA = 100

/** Largo maximo de las notas del envio, sin contar los espacios de los extremos (columna VARCHAR(200) del back). */
export const NOTAS_ENVIO_LONGITUD_MAXIMA = 200

/** Franja de reparto que se puede pedir, en minutos desde la medianoche (08:00 a 21:00), y cada cuanto se ofrece. */
export const PRIMERA_HORA_ENTREGA_MINUTOS = 8 * 60
export const ULTIMA_HORA_ENTREGA_MINUTOS = 21 * 60
export const PASO_HORA_ENTREGA_MINUTOS = 30

/** Tope del monto recibido ("Paga con"): 9.999.999.999,99 en centavos. */
export const MONTO_RECIBIDO_MAXIMO_CENTAVOS = 999_999_999_999

/**
 * Cifras enteras que admite el campo "Paga con": las del tope, 10. El campo no deja escribir mas, asi que no hay un mensaje
 * de "demasiado alto": el monto nunca llega a pasarse.
 */
export const CIFRAS_ENTERAS_MONTO_RECIBIDO = String(Math.floor(MONTO_RECIBIDO_MAXIMO_CENTAVOS / 100)).length

/** Texto de respaldo para un descuento sin motivo guardado (solo ventas anteriores a que el motivo fuera obligatorio). */
export const MOTIVO_DESCUENTO_NO_REGISTRADO = 'Sin motivo registrado'

/** Peso minimo de un producto a granel, en gramos: el limite tecnico del back (1 g = 0,001 kg). El negocio puede definir uno mayor. */
export const CANTIDAD_MINIMA_GRANEL_GRAMOS = 1

/** Cantidad minima de un producto que se vende por unidad. */
export const CANTIDAD_MINIMA_UNIDADES = 1

/** Cuanto suman o restan los botones + y - de un producto a granel, en gramos. */
export const PASO_GRANEL_GRAMOS = 100

/** Peso con el que entra al carrito un producto a granel, en gramos (1 kg). */
export const CANTIDAD_INICIAL_GRANEL_GRAMOS = 1000

/** Cantidad maxima de coincidencias en el desplegable del buscador: mantiene liviana la lista. */
export const CANTIDAD_MAXIMA_RESULTADOS_BUSQUEDA = 20

/** Texto que se muestra cuando una venta anterior a los comprobantes no tiene numero (el back lo manda null). */
export const NUMERO_COMPROBANTE_AUSENTE = 'Sin número'

// --- HISTORIAL ---

/** Ventas por pagina del historial: el valor por defecto del back (maximo 100). */
export const CANTIDAD_POR_PAGINA_HISTORIAL = 20

/**
 * Envios por pagina que muestra la pantalla de Envios. Son pocos porque el detalle de cada uno se pide aparte (un
 * pedido por envio) y el back tarda: con 20 la pagina completa demoraria demasiado. Subirlo cuando el listado lo traiga.
 */
export const CANTIDAD_POR_PAGINA_ENVIOS = 10

/**
 * Cuantos envios trae la pantalla de Envios de una sola vez (el maximo que admite el back). Los filtros por fecha de
 * entrega y por medio, las cantidades por dia y la paginacion se resuelven en el front sobre estos, porque el back todavia
 * no filtra envios por fecha de entrega ni por medio. Si hay mas, la pantalla avisa.
 */
export const CANTIDAD_MAXIMA_ENVIOS_CONSULTADOS = 100

/** Largo maximo de la busqueda por cliente; mas que eso el back responde 400. */
export const TEXTO_CLIENTE_LONGITUD_MAXIMA = 100

/** Largo maximo de la busqueda por numero de comprobante; mas que eso el back responde 400. */
export const NUMERO_COMPROBANTE_LONGITUD_MAXIMA = 30

/**
 * Margen, en milisegundos, con el que se compara la hora de una anulacion o un cobro contra el momento del
 * envio al verificar un resultado incierto: absorbe el error al estimar el reloj del servidor.
 */
export const MARGEN_VERIFICACION_MILISEGUNDOS = 60_000
