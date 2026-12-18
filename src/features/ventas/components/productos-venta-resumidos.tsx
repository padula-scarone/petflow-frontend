import { cn } from '@/lib/utils'
import type { ProductoResumidoVenta } from '@/features/ventas/types/historial'
import { formatearCantidad } from '@/features/ventas/utils/formatear-cantidad'

/** Props de los productos de una venta en el Historial. */
interface ProductosVentaResumidosProps {
  /** Los primeros de la venta, en el orden en que los manda el back. */
  productos: ProductoResumidoVenta[]
  /** Cuantos tiene la venta en total. */
  cantidadProductos: number
  className?: string
}

/**
 * Para reconocer una venta sin abrirla: cantidad y nombre de sus primeros productos, sin precios, y cuantos quedan.
 * La unidad de la cantidad ("u" o "kg") ya dice si es por unidad o a granel, y alcanza con un espacio para separarla del nombre. Sin productos no dibuja nada.
 */
export function ProductosVentaResumidos({ productos, cantidadProductos, className }: ProductosVentaResumidosProps) {
  if (productos.length === 0) return null
  const restantes = cantidadProductos - productos.length

  return (
    <ul aria-label="Productos" className={cn('flex flex-col', className)}>
      {productos.map((producto, indice) => (
        // La posicion como clave: en ventas antiguas un mismo producto puede ocupar dos renglones
        <li key={indice}>
          <span className="tabular-nums">{formatearCantidad(producto.cantidad, producto.formato)}</span>{' '}
          {producto.nombreProducto}
        </li>
      ))}
      {restantes > 0 && (
        <li className="text-texto-suave">
          y {restantes} {restantes === 1 ? 'producto' : 'productos'} más
        </li>
      )}
    </ul>
  )
}
