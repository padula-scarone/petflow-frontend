import type { ProductoResumidoVenta } from '@/features/ventas/types/historial'
import { ProductosVentaResumidos } from '@/features/ventas/components/productos-venta-resumidos'

/** Props de lo que lleva un envio. */
interface ProductosEnvioProps {
  productos: ProductoResumidoVenta[]
  /** Cuantos productos no estan en la lista (mientras llegan todos); 0 o ausente cuando ya estan todos. */
  restantes?: number
}

/**
 * Lo que lleva un envio, escrito igual que en el Historial ("1 u" y el nombre en el mismo renglon, que si es largo baja
 * entero). Con la lista completa no hay "y N mas": quien lleva el envio tiene que ver todo.
 */
export function ProductosEnvio({ productos, restantes = 0 }: ProductosEnvioProps) {
  return <ProductosVentaResumidos productos={productos} cantidadProductos={productos.length + restantes} />
}
