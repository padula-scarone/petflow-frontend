import { useContext } from 'react'
import { Outlet } from 'react-router'
import { ContextoVentaEnCurso } from '@/features/ventas/context/contexto-venta-en-curso'

/** Ruta padre de Registrar Venta: entrega la venta en curso a Carrito, Cobro y Comprobante. */
export function LayoutRegistrarVenta() {
  const venta = useContext(ContextoVentaEnCurso)
  if (venta === null) throw new Error('Registrar Venta necesita ProveedorVentaEnCurso por encima')

  return (
    // Cambiar la key vuelve a montar las pantallas: nada de lo propio de cada una pasa a la venta siguiente
    <div key={venta.numeroVenta} className="mx-auto w-full max-w-6xl flex-1">
      <Outlet context={venta} />
    </div>
  )
}
