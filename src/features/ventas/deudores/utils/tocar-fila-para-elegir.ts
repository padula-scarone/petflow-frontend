import type { MouseEvent } from 'react'

/**
 * Elegir un fiado tocando en cualquier parte de su fila o tarjeta, y no solo en la casilla. No cuenta el toque sobre un
 * control (la casilla y su texto, "Ver venta", el campo "A cobrar": lo que lleve `data-sin-seleccion`) ni cuando se esta
 * seleccionando texto para copiarlo. Con el teclado se sigue usando la casilla.
 * @param evento El clic sobre la fila o la tarjeta.
 * @param alternar Tilda o destilda el fiado.
 */
export function tocarFilaParaElegir(evento: MouseEvent, alternar: () => void) {
  if (evento.target instanceof Element && evento.target.closest('button, a, input, label, [data-sin-seleccion]')) return
  if (evento.detail > 0 && window.getSelection()?.toString()) return
  alternar()
}
