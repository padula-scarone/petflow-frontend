import { useEffect, type RefObject } from 'react'

/**
 * En celular, un buscador que queda fijo se une con la cabecera en un solo bloque. Marca con `data-arriba` la franja que
 * esta pegada arriba (contra la cabecera, o contra el borde cuando esta se oculto): index.css saca ahi la linea del
 * medio. Se mide porque no siempre estan juntas: en el Carrito, al principio, entre las dos van las etapas.
 * @param contenidoRef Elemento con el scroll, que contiene la cabecera y la franja.
 * @param cabeceraRef La cabecera de celular.
 */
export function useUnirFranjaFija(
  contenidoRef: RefObject<HTMLElement | null>,
  cabeceraRef: RefObject<HTMLElement | null>,
) {
  useEffect(() => {
    const contenido = contenidoRef.current
    const cabecera = cabeceraRef.current
    if (!contenido || !cabecera) return

    const marcar = () => {
      // La franja pegada queda metida bajo el aire inferior de la cabecera (ver ContenedorFiltrosFijos); el margen de
      // tolerancia evita que parpadee mientras las dos se mueven juntas
      const aire = parseFloat(getComputedStyle(cabecera).paddingBottom)
      const limite = Math.max(cabecera.getBoundingClientRect().bottom - aire, contenido.getBoundingClientRect().top)
      for (const franja of contenido.querySelectorAll('.franja-fija')) {
        franja.toggleAttribute('data-arriba', franja.getBoundingClientRect().top <= limite + 4)
      }
    }

    marcar()
    // Al desplazar, al terminar de moverse la cabecera o la franja, cuando cambia lo que hay en pantalla y cuando
    // cambian las medidas (girar el celular o achicar la ventana)
    contenido.addEventListener('scroll', marcar, { passive: true })
    contenido.addEventListener('transitionend', marcar)
    const cambios = new MutationObserver(marcar)
    cambios.observe(contenido, { childList: true, subtree: true })
    const medidas = new ResizeObserver(marcar)
    medidas.observe(contenido)
    medidas.observe(cabecera)

    return () => {
      contenido.removeEventListener('scroll', marcar)
      contenido.removeEventListener('transitionend', marcar)
      cambios.disconnect()
      medidas.disconnect()
    }
  }, [contenidoRef, cabeceraRef])
}
