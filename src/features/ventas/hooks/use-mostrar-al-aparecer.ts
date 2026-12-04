import { useEffect, useRef } from 'react'

/**
 * Aire que debe quedar alrededor de lo que aparece: arriba, la cabecera de celular; abajo, el pie fijo del cobro. Va en
 * el elemento que se muestra, junto con la referencia del hook.
 */
export const CLASE_MARGEN_APARICION = 'scroll-mt-28 scroll-mb-32 xl:scroll-mt-24 xl:scroll-mb-4'

/**
 * Lleva a la vista algo que se despliega al elegir una opcion: se desplaza lo justo para que quede entero y, si ya se ve,
 * no mueve nada. No enfoca ningun campo, para no abrir el teclado del celular. Solo actua cuando `visible` pasa a true
 * con la pantalla ya armada: al volver a una pantalla donde ya estaba desplegado no se mueve.
 */
export function useMostrarAlAparecer<Elemento extends HTMLElement>(visible: boolean) {
  const referencia = useRef<Elemento>(null)
  const eraVisible = useRef(visible)

  useEffect(() => {
    const aparecio = visible && !eraVisible.current
    eraVisible.current = visible
    if (!aparecio) return
    const sinAnimacion = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    const cuadro = requestAnimationFrame(() =>
      referencia.current?.scrollIntoView({ block: 'nearest', behavior: sinAnimacion ? 'auto' : 'smooth' }),
    )
    return () => cancelAnimationFrame(cuadro)
  }, [visible])

  return referencia
}
