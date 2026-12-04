/**
 * Con el dedo, despues de tocar la pantalla el navegador manda un clic a lo que quedo debajo. Si ese toque ya cerro
 * un desplegado, el clic actua sobre la pagina: vuelve a abrirlo (si fue sobre su boton) o activa otra cosa. Aca se
 * anula ese unico clic, asi tocar afuera solo cierra. Hay que llamarlo desde el apoyo del dedo que cierra.
 */
export function anularClicDelToque() {
  const anular = (evento: Event) => {
    evento.preventDefault()
    evento.stopPropagation()
    // El clic es lo ultimo que llega de un toque
    if (evento.type === 'click') retirar()
  }
  const retirar = () => {
    window.removeEventListener('mousedown', anular, true)
    window.removeEventListener('click', anular, true)
    window.removeEventListener('pointerdown', retirar, true)
    window.removeEventListener('keydown', retirar, true)
  }
  // El mousedown tambien: sin esto, tocar sobre un campo para cerrar lo enfocaria y abriria el teclado
  window.addEventListener('mousedown', anular, true)
  window.addEventListener('click', anular, true)
  // Si el dedo era para desplazar la pantalla no llega ningun clic: lo siguiente que se haga retira la guarda
  window.addEventListener('pointerdown', retirar, true)
  window.addEventListener('keydown', retirar, true)
}
