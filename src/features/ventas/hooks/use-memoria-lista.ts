import { useCallback, useMemo, useRef } from 'react'

/**
 * Guarda como estaba una lista. Va en una referencia y no en un estado: guardarla no tiene que volver a dibujar nada.
 */
export function useMemoriaLista<Lista>() {
  const guardadaRef = useRef<Lista | null>(null)
  const leer = useCallback(() => guardadaRef.current, [])
  const guardar = useCallback((lista: Lista) => {
    guardadaRef.current = lista
  }, [])
  return useMemo(() => ({ leer, guardar }), [leer, guardar])
}
