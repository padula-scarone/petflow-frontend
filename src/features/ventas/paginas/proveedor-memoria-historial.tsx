import { useCallback, useMemo, useRef } from 'react'
import { Outlet } from 'react-router'
import { ContextoMemoriaHistorial, type ListaHistorialGuardada } from '@/features/ventas/context/contexto-memoria-historial'

/**
 * Ruta que envuelve a las pantallas internas y recuerda los filtros y la pagina del Historial. Va en una referencia y no
 * en un estado: guardarlos no tiene que volver a dibujar nada. Al cerrar la sesion se descarta con ella.
 */
export function ProveedorMemoriaHistorial() {
  const guardadaRef = useRef<ListaHistorialGuardada | null>(null)
  const leer = useCallback(() => guardadaRef.current, [])
  const guardar = useCallback((lista: ListaHistorialGuardada) => {
    guardadaRef.current = lista
  }, [])
  const memoria = useMemo(() => ({ leer, guardar }), [leer, guardar])

  return (
    <ContextoMemoriaHistorial value={memoria}>
      <Outlet />
    </ContextoMemoriaHistorial>
  )
}
