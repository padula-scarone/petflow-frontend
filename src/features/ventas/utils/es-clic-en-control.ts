import type { MouseEvent } from 'react'

/**
 * true si el clic en una fila o tarjeta no es para abrir el detalle: cayo en un boton, un enlace o un desplegable de la
 * propia fila, o se esta seleccionando texto para copiarlo (`detail` es 0 cuando el clic viene del teclado).
 */
export function esClicEnControl(evento: MouseEvent) {
  if (evento.target instanceof Element && evento.target.closest('a, button, [role="combobox"], [role="listbox"]')) {
    return true
  }
  return evento.detail > 0 && Boolean(window.getSelection()?.toString())
}
