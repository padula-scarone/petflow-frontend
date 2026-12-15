import { useEffect, useRef } from 'react'
import { subirAlComienzo } from '@/features/ventas/utils/subir-al-comienzo'

/** Al anular lo que se esta viendo se vuelve arriba, donde queda dicho. La referencia va en el contenedor. */
export function useSubirAlAnular(anulado: boolean) {
  const referencia = useRef<HTMLElement>(null)
  useEffect(() => {
    if (anulado && referencia.current) subirAlComienzo(referencia.current)
  }, [anulado])
  return referencia
}
