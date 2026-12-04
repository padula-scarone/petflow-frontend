import { useEffect, useRef } from 'react'

/** Medidas de la fila y de lo que contiene: si cambian, la pestana activa pudo quedar corrida. */
const describirMedidas = (fila: HTMLElement) => `${fila.clientWidth}/${fila.scrollWidth}`

/** Mueve solo la fila (scrollIntoView moveria ademas el contenido de la pantalla) hasta centrar la pestana marcada. */
function centrarMarcada(fila: HTMLElement, behavior: ScrollBehavior) {
  const marcada = fila.querySelector('[data-marcada]')
  if (!marcada) return
  const marcoFila = fila.getBoundingClientRect()
  const marcoMarcada = marcada.getBoundingClientRect()
  // Distancia entre los dos centros; en los extremos el navegador la recorta contra el principio o el final
  const distancia = marcoMarcada.left + marcoMarcada.width / 2 - (marcoFila.left + marcoFila.width / 2)
  fila.scrollBy({ left: distancia, behavior })
}

/**
 * Cuando las pestanas no entran en el ancho, desliza la fila para que la activa quede entera y lo mas centrada posible:
 * asi tambien asoman sus vecinas. Al llegar a la pantalla se acomoda de una; al cambiar de pestana, deslizando.
 * @param idSeccionMarcada La pestana activa, o aquella a la que esta por cambiar un gesto. Al cambiar se vuelve a
 * acomodar.
 * @returns La referencia para la fila que se desplaza; la pestana se reconoce por data-marcada.
 */
export function usePestanaActivaALaVista(idSeccionMarcada: string) {
  const filaRef = useRef<HTMLElement>(null)
  const yaAcomodada = useRef(false)

  useEffect(() => {
    const fila = filaRef.current
    if (!fila) return
    const sinAnimacion = !yaAcomodada.current || window.matchMedia('(prefers-reduced-motion: reduce)').matches
    yaAcomodada.current = true
    centrarMarcada(fila, sinAnimacion ? 'auto' : 'smooth')

    // El ancho puede cambiar despues: al girar el celular, al cargar la tipografia o al aparecer una barra de scroll.
    // Solo entonces se vuelve a acomodar; con las mismas medidas se respeta donde la haya dejado quien la deslizo
    let medidas = describirMedidas(fila)
    const observador = new ResizeObserver(() => {
      if (describirMedidas(fila) === medidas) return
      medidas = describirMedidas(fila)
      centrarMarcada(fila, 'auto')
    })
    observador.observe(fila)
    Array.from(fila.children).forEach((pestana) => observador.observe(pestana))
    return () => observador.disconnect()
  }, [idSeccionMarcada])

  return filaRef
}
