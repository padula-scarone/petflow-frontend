import type { ProductoResumidoVenta } from '@/features/ventas/types/historial'
import { formatearCantidad } from '@/features/ventas/utils/formatear-cantidad'

/** Props de lo que lleva un envio. */
interface ProductosEnvioProps {
  productos: ProductoResumidoVenta[]
  /** Cuantos productos no estan en la lista (mientras llegan todos); 0 o ausente cuando ya estan todos. */
  restantes?: number
}

/**
 * Lo que lleva un envio, un producto por renglon: la cantidad a la izquierda y el nombre al lado, que si es largo baja
 * alineado bajo si mismo y no bajo la cantidad. Con la lista completa no hay "y N mas": quien lleva el envio tiene que
 * ver todo.
 */
export function ProductosEnvio({ productos, restantes = 0 }: ProductosEnvioProps) {
  return (
    <ul aria-label="Lleva" className="flex flex-col gap-0.5">
      {productos.map((producto, indice) => (
        // La posicion como clave: en ventas antiguas un mismo producto puede ocupar dos renglones
        <li key={indice} className="flex gap-2">
          <span className="min-w-10 shrink-0 text-texto-suave tabular-nums">
            {formatearCantidad(producto.cantidad, producto.formato)}
          </span>
          <span className="min-w-0 wrap-break-word">{producto.nombreProducto}</span>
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
