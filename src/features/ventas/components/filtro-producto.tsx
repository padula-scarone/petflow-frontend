import { X } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { BuscadorProductos } from '@/features/ventas/components/buscador-productos'
import { EtiquetaFiltro, type VarianteFiltro } from '@/features/ventas/components/etiqueta-filtro'
import { NombreProducto } from '@/features/ventas/components/nombre-producto'
import type { ProductoFiltro } from '@/features/ventas/types/historial'

/** Props del filtro por producto. */
interface FiltroProductoProps {
  idCampo: string
  variante: VarianteFiltro
  productoSeleccionado: ProductoFiltro | null
  textoBusqueda: string
  productosCoincidentes: ProductoFiltro[]
  onBuscarProducto: (textoBusqueda: string) => void
  onSeleccionarProducto: (producto: ProductoFiltro | null) => void
}

/**
 * Filtro por producto. Busca con el mismo buscador que Registrar Venta (a pantalla completa en celular y tablet), sin
 * sugerencias antes de escribir; con un producto elegido, el campo pasa a mostrarlo.
 */
export function FiltroProducto({
  idCampo,
  variante,
  productoSeleccionado,
  textoBusqueda,
  productosCoincidentes,
  onBuscarProducto,
  onSeleccionarProducto,
}: FiltroProductoProps) {
  return (
    <div className="flex min-w-0 flex-col gap-1.5">
      <EtiquetaFiltro variante={variante} idCampo={idCampo}>
        Producto
      </EtiquetaFiltro>

      {/* --- PRODUCTO ELEGIDO --- */}
      {productoSeleccionado ? (
        // rounded-alto y alto minimo: un nombre largo pasa a dos renglones en vez de cortarse
        <div className="flex min-h-control items-center justify-between gap-1 degradado-elegido rounded-alto border border-transparent bg-fondo-seleccion pl-4">
          <span id={idCampo} className="min-w-0 py-1 text-cuerpo font-medium">
            <span className="sr-only">Producto: </span>
            <NombreProducto nombre={productoSeleccionado.nombreProducto} formato={productoSeleccionado.formato} />
          </span>
          <Button
            type="button"
            variant="ghost"
            size="icon"
            aria-label="Quitar el filtro por producto"
            className="size-control shrink-0 rounded-full"
            onClick={() => onSeleccionarProducto(null)}
          >
            <X />
          </Button>
        </div>
      ) : (
        <BuscadorProductos
          idCampo={idCampo}
          variante="filtro"
          pantallaCompletaEnCelular
          // Corto en la barra (en celular comparte la fila con otros botones); con etiqueta, el texto completo
          placeholder={variante === 'barra' ? 'Producto' : 'Buscar producto'}
          etiquetaAccesible="Producto"
          textoBusqueda={textoBusqueda}
          resultadosBusqueda={productosCoincidentes}
          onBuscarProducto={onBuscarProducto}
          onAgregarProducto={(idProducto) => {
            const elegido = productosCoincidentes.find((producto) => producto.idProducto === idProducto)
            if (elegido) onSeleccionarProducto(elegido)
          }}
        />
      )}
    </div>
  )
}
