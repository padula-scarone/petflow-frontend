import { useEffect, useRef } from 'react'

/**
 * Mide la franja que queda fija arriba (filtros o etapas) y deja su alto en `--alto-franja-fija`, sobre la pantalla que
 * la contiene: con ese dato los titulos de las tablas se fijan justo debajo. Se mide y no se calcula porque los filtros
 * pueden ocupar dos renglones.
 */
export function useAltoFranjaFija() {
  const referencia = useRef<HTMLDivElement>(null)

  useEffect(() => {
    const franja = referencia.current
    const pantalla = franja?.parentElement
    if (!franja || !pantalla) return

    const observador = new ResizeObserver(() => {
      pantalla.style.setProperty('--alto-franja-fija', `${franja.offsetHeight}px`)
    })
    observador.observe(franja, { box: 'border-box' })

    return () => {
      observador.disconnect()
      pantalla.style.removeProperty('--alto-franja-fija')
    }
  }, [])

  return referencia
}
