/** Lleva al comienzo la zona con scroll que contiene al elemento: la pantalla o el cuerpo de un dialogo. */
export function subirAlComienzo(origen: Element) {
  for (let elemento = origen.parentElement; elemento !== null; elemento = elemento.parentElement) {
    const { overflowY } = window.getComputedStyle(elemento)
    if ((overflowY === 'auto' || overflowY === 'scroll') && elemento.scrollHeight > elemento.clientHeight) {
      elemento.scrollTo({ top: 0 })
      return
    }
  }
}
