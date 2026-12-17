import { useEffect, useRef } from 'react'

/**
 * Mide la barra de modulos de celular y deja su alto en `--alto-menu`, sobre el contenedor que la comparte con el
 * contenido: index.css le hace lugar al final y, cuando hay un pie de accion, lo apoya encima.
 */
export function useAltoBarraModulos() {
  const referencia = useRef<HTMLDivElement>(null)

  useEffect(() => {
    const barra = referencia.current
    const contenedor = barra?.parentElement
    if (!barra || !contenedor) return

    const observador = new ResizeObserver(() => {
      contenedor.style.setProperty('--alto-menu', `${barra.offsetHeight}px`)
    })
    observador.observe(barra, { box: 'border-box' })

    return () => {
      observador.disconnect()
      contenedor.style.removeProperty('--alto-menu')
    }
  }, [])

  return referencia
}
