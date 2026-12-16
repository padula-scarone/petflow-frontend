import { useEffect, type RefObject } from 'react'

/** Ancho (en px) del difuminado de cada borde de la fila de pestanas. */
const ANCHO_DIFUMINADO = 44

/**
 * Las pestanas que siguen fuera de pantalla se desvanecen en el borde (utilidad pestanas-difuminadas), solo del lado
 * donde quedan. La marcada se desliza como las demas.
 * @param filaRef La fila que se desplaza.
 */
export function useDifuminadoPestanas(filaRef: RefObject<HTMLElement | null>) {
  useEffect(() => {
    const fila = filaRef.current
    if (!fila) return

    const calcular = () => {
      const hayAntes = fila.scrollLeft > 1
      const hayDespues = fila.scrollLeft + fila.clientWidth < fila.scrollWidth - 1
      fila.style.setProperty('--difuminado-izq', `${hayAntes ? ANCHO_DIFUMINADO : 0}px`)
      fila.style.setProperty('--difuminado-der', `${hayDespues ? ANCHO_DIFUMINADO : 0}px`)
    }

    calcular()
    fila.addEventListener('scroll', calcular, { passive: true })
    const observador = new ResizeObserver(calcular)
    observador.observe(fila)
    Array.from(fila.children).forEach((pestana) => observador.observe(pestana))

    return () => {
      fila.removeEventListener('scroll', calcular)
      observador.disconnect()
    }
  }, [filaRef])
}
