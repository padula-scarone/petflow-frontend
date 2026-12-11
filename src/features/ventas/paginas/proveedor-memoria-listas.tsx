import { Outlet } from 'react-router'
import { ContextoMemoriaHistorial, type ListaHistorialGuardada } from '@/features/ventas/context/contexto-memoria-historial'
import { ContextoMemoriaDeudores, type ListaDeudoresGuardada } from '@/features/ventas/deudores/context/contexto-memoria-deudores'
import { useMemoriaLista } from '@/features/ventas/hooks/use-memoria-lista'

/**
 * Ruta que envuelve a las pantallas internas y recuerda los filtros y la pagina del Historial y de Deudores. Al cerrar
 * la sesion se descartan con ella.
 */
export function ProveedorMemoriaListas() {
  const memoriaHistorial = useMemoriaLista<ListaHistorialGuardada>()
  const memoriaDeudores = useMemoriaLista<ListaDeudoresGuardada>()

  return (
    <ContextoMemoriaHistorial value={memoriaHistorial}>
      <ContextoMemoriaDeudores value={memoriaDeudores}>
        <Outlet />
      </ContextoMemoriaDeudores>
    </ContextoMemoriaHistorial>
  )
}
