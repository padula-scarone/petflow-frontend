import { useState } from 'react'
import { ChevronDown, Pencil } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Card } from '@/components/ui/card'
import { formatearMoneda } from '@/lib/formatear-moneda'
import { cn } from '@/lib/utils'
import { NombreProducto } from '@/features/ventas/components/nombre-producto'
import { usePantallaChica } from '@/features/ventas/hooks/use-pantalla-chica'
import { formatearCantidad } from '@/features/ventas/utils/formatear-cantidad'
import type { ArticuloCarrito } from '@/features/ventas/types/venta'

/** Props de la tarjeta de productos del cobro. */
interface TarjetaProductosVentaProps {
  articulos: ArticuloCarrito[]
  subtotal: number
  /** Verdadero mientras la venta viaja al back: no se vuelve al carrito. */
  deshabilitado: boolean
  onEditar: () => void
}

/**
 * Los productos de la venta, de solo lectura, para tenerlos a la vista mientras se elige descuento, medio de pago y
 * entrega. Para cambiarlos se vuelve al carrito. En celular arranca cerrada, con la cantidad y el subtotal en el
 * encabezado, para no empujar el pago hacia abajo; en pantallas grandes arranca abierta.
 */
export function TarjetaProductosVenta({ articulos, subtotal, deshabilitado, onEditar }: TarjetaProductosVentaProps) {
  const pantallaChica = usePantallaChica()
  // Mientras no se toca, se abre o se cierra segun la pantalla; una vez elegido, manda lo que eligio
  const [abiertaPorUsuario, setAbiertaPorUsuario] = useState<boolean | null>(null)
  const abierta = abiertaPorUsuario ?? !pantallaChica

  return (
    <Card className="gap-bloque p-contorno">
      {/* --- ENCABEZADO --- */}
      <div className="flex items-center gap-interno">
        <h2 className="min-w-0 flex-1 text-titulo-seccion font-bold">
          <button
            type="button"
            aria-expanded={abierta}
            aria-controls="lista-productos-cobro"
            className="flex w-full items-center justify-between gap-interno rounded-grande text-left font-bold focus-visible:ring-[3px] focus-visible:ring-foco/50 focus-visible:outline-none"
            onClick={() => setAbiertaPorUsuario(!abierta)}
          >
            {/* Cerrada, el subtotal va debajo del titulo: al lado no entra en 320 px junto con el boton Editar */}
            <span className="flex min-w-0 flex-col">
              <span className="whitespace-nowrap">Productos ({articulos.length})</span>
              {!abierta && (
                <span className="text-cuerpo font-normal text-texto-suave tabular-nums">{formatearMoneda(subtotal)}</span>
              )}
            </span>
            <ChevronDown
              aria-hidden="true"
              className={cn(
                'size-5 shrink-0 text-texto-suave transition-transform motion-reduce:transition-none',
                abierta && 'rotate-180',
              )}
            />
          </button>
        </h2>
        {/* En celular solo el lapiz (con su nombre para el lector de pantalla): el texto no entra en 320 px */}
        <Button
          type="button"
          variant="ghost"
          aria-label="Editar productos"
          className="shrink-0 text-texto-suave max-sm:size-control max-sm:px-0"
          disabled={deshabilitado}
          onClick={onEditar}
        >
          <Pencil />
          <span aria-hidden="true" className="max-sm:hidden">
            Editar
          </span>
        </Button>
      </div>

      {/* --- LISTA --- */}
      {abierta && (
        <ul id="lista-productos-cobro" className="flex flex-col gap-interno text-cuerpo">
          {articulos.map((articulo) => (
            <li key={articulo.idProducto} className="flex items-baseline justify-between gap-interno">
              <span className="min-w-0">
                <span className="font-medium">
                  <NombreProducto nombre={articulo.nombreProducto} formato={articulo.formato} />
                </span>
                <span className="block text-texto-suave tabular-nums">
                  {formatearCantidad(articulo.cantidad, articulo.formato)} × {formatearMoneda(articulo.precioUnitario)}
                </span>
              </span>
              <span className="shrink-0 font-medium whitespace-nowrap tabular-nums">{formatearMoneda(articulo.montoTotal)}</span>
            </li>
          ))}
        </ul>
      )}
    </Card>
  )
}
