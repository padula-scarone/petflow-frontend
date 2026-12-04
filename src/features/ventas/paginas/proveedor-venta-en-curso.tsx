import { Outlet } from 'react-router'
import { ContextoVentaEnCurso } from '@/features/ventas/context/contexto-venta-en-curso'
import { useVentaEnCurso } from '@/features/ventas/hooks/use-venta-en-curso'

/** Ruta que envuelve a las pantallas internas: dueno de la venta en curso, que asi sobrevive a la navegacion. */
export function ProveedorVentaEnCurso() {
  const venta = useVentaEnCurso()

  return (
    <ContextoVentaEnCurso value={venta}>
      <Outlet />
    </ContextoVentaEnCurso>
  )
}
