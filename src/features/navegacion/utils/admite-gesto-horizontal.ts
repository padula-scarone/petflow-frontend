/** Donde el dedo escribe o elige un texto, deslizar no cambia de pestana. */
const SELECTOR_SIN_GESTO = 'input, textarea, select, [contenteditable="true"], [role="slider"]'

/**
 * false si el toque empezo en algo que usa el movimiento horizontal para otra cosa (un campo, algo que ya se desplaza
 * de costado) o si hay una busqueda a pantalla completa abierta. Los menus y dialogos quedan afuera solos: no estan
 * dentro del contenido.
 * @param origen Elemento donde se apoyo el dedo.
 * @param limite El contenido que escucha el gesto.
 */
export function admiteGestoHorizontal(origen: EventTarget | null, limite: HTMLElement) {
  if (!(origen instanceof Element) || origen.closest(SELECTOR_SIN_GESTO)) return false
  if (limite.querySelector('[data-busqueda-completa]')) return false
  for (let elemento: Element | null = origen; elemento !== null && elemento !== limite; elemento = elemento.parentElement) {
    if (elemento.scrollWidth <= elemento.clientWidth) continue
    const { overflowX } = window.getComputedStyle(elemento)
    if (overflowX === 'auto' || overflowX === 'scroll') return false
  }
  return true
}
