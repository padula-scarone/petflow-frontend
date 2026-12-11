import { useState } from 'react'
import { ChevronDown } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Skeleton } from '@/components/ui/skeleton'
import { cn } from '@/lib/utils'
import { ProductosVentaResumidos } from '@/features/ventas/components/productos-venta-resumidos'
import { useProductosFiado } from '@/features/ventas/deudores/hooks/use-productos-fiado'

/** Como en el Historial: con dos alcanza para reconocer la venta. */
const PRODUCTOS_A_LA_VISTA = 2

/** Props de los productos de un fiado que se va a cobrar. */
interface ContenedorProductosFiadoProps {
  idVenta: number
  numeroComprobante: string
}

/** Los productos de un fiado: los primeros a la vista y el resto se despliega en el mismo lugar. */
export function ContenedorProductosFiado({ idVenta, numeroComprobante }: ContenedorProductosFiadoProps) {
  const estado = useProductosFiado(idVenta)
  // Solo estado de presentacion: si estan todos desplegados
  const [abierto, setAbierto] = useState(false)

  if (estado.fase === 'sin-datos') return null
  if (estado.fase === 'cargando') {
    return (
      <div role="status" aria-busy="true">
        <span className="sr-only">Cargando los productos</span>
        <Skeleton className="h-4 w-48" />
      </div>
    )
  }

  const visibles = abierto ? estado.productos : estado.productos.slice(0, PRODUCTOS_A_LA_VISTA)
  const restantes = estado.productos.length - PRODUCTOS_A_LA_VISTA

  return (
    <div className="flex flex-col items-start gap-1">
      <ProductosVentaResumidos productos={visibles} cantidadProductos={visibles.length} />
      {restantes > 0 && (
        <Button
          type="button"
          variant="outline"
          aria-expanded={abierto}
          aria-label={`${abierto ? 'Ver menos' : 'Ver todos los'} productos del fiado ${numeroComprobante}`}
          className="gap-1 bg-fondo-tarjeta"
          onClick={() => setAbierto(!abierto)}
        >
          {abierto ? 'Ver menos' : `y ${restantes} ${restantes === 1 ? 'producto' : 'productos'} más`}
          <ChevronDown
            aria-hidden="true"
            className={cn('transition-transform motion-reduce:transition-none', abierto && 'rotate-180')}
          />
        </Button>
      )}
    </div>
  )
}
