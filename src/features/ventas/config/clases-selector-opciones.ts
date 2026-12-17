// Estilo unico de los selectores de opciones (Canal, Entrega, Unico / Mixto, Forma de pago). Todos usan estas dos
// clases, asi el ancho y el padding son iguales en cada pantalla y en cada tamano. El selector siempre tiene su propia
// fila, con el titulo arriba: nunca comparte fila con otro control.

/** Contenedor: ocupa todo el ancho de la tarjeta. */
export const CLASE_GRUPO_SELECTOR = 'w-full rounded-full border border-borde-control bg-fondo-control'

/** Cada opcion: reparten el ancho en partes iguales y llevan el mismo padding en todos los tamanos. */
export const CLASE_OPCION_SELECTOR = 'flex-1 px-4 hover:bg-fondo-control-hover'

/** Boton suelto con el que se elige una respuesta (fecha estimada de pago, fecha de entrega): es una eleccion, no una
 * accion. Se ve como los demas controles: gris con un borde muy tenue. */
export const CLASE_BOTON_ELECCION = 'flex-1 justify-center sm:flex-none sm:min-w-40'

/** El boton elegido, con el color de seleccion de todo el sistema. El peso de la letra no cambia: elegir no mueve nada. */
export const CLASE_BOTON_ELECCION_ELEGIDO = 'degradado-elegido border-transparent bg-fondo-seleccion hover:bg-fondo-seleccion'
