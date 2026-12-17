// Lo que comparten las listas que se recorren de un vistazo (Historial y Deudores): cada registro se toca entero.

/** En celular y tablet un vacio va sin marco ni lineas: no hay nada que separar. */
export const CLASE_VACIO_SIN_MARCO =
  'max-lg:[&>[data-slot=card]]:border-0 max-lg:[&>[data-slot=card]]:bg-transparent max-lg:[&>[data-slot=card]]:px-1'

/**
 * Tarjeta que se toca entera: su boton estira el area de toque (after:absolute after:inset-0) y ella marca el toque y
 * el foco.
 */
export const CLASE_TARJETA_TOCABLE =
  'relative h-full min-w-0 gap-1 p-contorno has-[button:active]:bg-fondo-hover has-[button:focus-visible]:ring-[3px] has-[button:focus-visible]:ring-foco/50 has-[button:focus-visible]:ring-inset [@media(hover:hover)]:has-[button:hover]:bg-fondo-hover'

// --- TABLA (DESDE XL) ---
// Grilla y no <table>: cada columna mide lo que su contenido y el espacio sobrante se reparte en separaciones iguales.
// Las filas usan subgrid para compartir las columnas. pr-interno: la flecha ya trae aire propio dentro de su boton.
export const CLASE_FILA_TABLA = 'col-span-full grid grid-cols-subgrid items-center border-b pr-interno pl-contorno'

/**
 * Los titulos de columna de una tabla: en PC quedan fijos al desplazar (utilidad encabezado-tabla, en index.css). La
 * tarjeta que los contiene usa overflow-clip, porque con hidden no se fijan.
 */
export const CLASE_ENCABEZADO_TABLA = 'encabezado-tabla'

/** Fila que se toca entera, con un alto minimo parejo. */
export const CLASE_FILA_TABLA_TOCABLE =
  'min-h-[5.25rem] cursor-pointer py-2 transition-colors last:border-b-0 hover:bg-fondo-hover/50 has-[button:focus-visible]:ring-[3px] has-[button:focus-visible]:ring-foco/50 has-[button:focus-visible]:ring-inset'
