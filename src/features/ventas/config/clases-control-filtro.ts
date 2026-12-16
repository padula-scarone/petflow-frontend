/**
 * Los controles de una barra o una hoja de filtros que se tocan (selectores, fecha, opciones, "Filtros"): grises y sin
 * borde, a diferencia de los campos de un formulario, que siguen con borde para que se vea donde escribir. Se agrega al
 * control con `cn`, en lugar de su fondo y borde de siempre.
 */
export const CLASE_CONTROL_FILTRO = 'border-transparent bg-fondo-control hover:bg-fondo-control-hover'

/**
 * Un buscador: gris y sin borde como los filtros, pero sin hover (ahi se escribe, no se toca). Con el foco pasa a blanco
 * con un borde fino, sin el halo ancho de los demas campos: sobre el gris el lila no combinaba.
 */
export const CLASE_BUSCADOR =
  'border-transparent bg-fondo-control focus-visible:border-foco focus-visible:bg-fondo-tarjeta focus-visible:ring-1 focus-visible:ring-foco'
