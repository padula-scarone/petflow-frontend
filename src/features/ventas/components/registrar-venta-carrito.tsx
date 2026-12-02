import { HandCoins } from 'lucide-react'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { formatearMoneda } from '@/lib/formatear-moneda'
import { cn } from '@/lib/utils'
import { BuscadorProductos } from '@/features/ventas/components/buscador-productos'
import { EstadoCatalogoProductos } from '@/features/ventas/components/estado-catalogo-productos'
import { CLASE_TOP_BAJO_ETAPAS, IndicadorEtapasVenta } from '@/features/ventas/components/indicador-etapas-venta'
import { SelectorCanalVenta } from '@/features/ventas/components/selector-canal-venta'
import { TarjetaArticuloCarrito } from '@/features/ventas/components/tarjeta-articulo-carrito'
import type { RegistrarVentaCarritoProps } from '@/features/ventas/types/venta'

export function RegistrarVentaCarrito({
  estadoVenta,
  textoBusqueda,
  resultadosBusqueda,
  estadoCatalogo,
  onReintentarCatalogo,
  onBuscarProducto,
  onAgregarProducto,
  onCambiarCanal,
  onAumentarCantidad,
  onDisminuirCantidad,
  onCambiarPesoGranel,
  onCambiarUnidades,
  onEliminarArticulo,
  onContinuarACobro,
}: RegistrarVentaCarritoProps) {
  const { canalVenta, articulos, subtotal, algunArticuloSuperaStock } = estadoVenta
  const carritoVacio = articulos.length === 0

  return (
    // En celular y tablet: una columna (etapas, canal, productos y el cobro pegado abajo; el orden lo da `order`).
    // Desde xl, igual que el cobro: las etapas arriba y debajo una grilla con los productos a la izquierda y, a la
    // derecha, el canal y el cobro juntos
    <section className="flex min-h-full flex-col gap-bloque">
      {/* --- ETAPAS (FIJAS ARRIBA) --- */}
      {/* Hija directa de la seccion: dentro de la grilla solo quedaria fija mientras se viera su propia fila */}
      <IndicadorEtapasVenta etapaActual="carrito" />

      {/* --- GRILLA (DESDE XL) --- */}
      {/* Hasta lg no es una caja (contents): sus hijos lo son de la seccion */}
      <div className="contents xl:grid xl:grid-cols-[minmax(0,1fr)_20rem] xl:items-start xl:gap-bloque">
        {/* --- COLUMNA DERECHA: CANAL Y COBRO --- */}
        {/* Hasta lg tampoco es una caja: el canal, los productos y el pie siguen siendo hijos de la columna de la
            seccion, en el orden de `order`. Desde xl es una sola columna fija, debajo de las etapas: no se mueve al
            bajar por la lista */}
        <div
          className={cn(
            'contents xl:sticky xl:col-start-2 xl:row-start-1 xl:flex xl:flex-col xl:gap-bloque',
            CLASE_TOP_BAJO_ETAPAS,
          )}
        >
          {/* --- CANAL --- */}
          <div className="order-1">
            <SelectorCanalVenta canalVenta={canalVenta} onCambiarCanal={onCambiarCanal} />
          </div>

          {/* --- FOOTER COBRO --- */}
          {/* En mobile queda pegado al borde inferior del area con scroll; -bottom-contorno y los margenes negativos
              compensan el padding del contenedor. Desde xl es una tarjeta bajo el canal: el subtotal y el boton a todo
              el ancho */}
          <footer className="sticky -bottom-contorno z-10 order-3 mt-auto -mx-contorno -mb-contorno flex items-center justify-between gap-interno border-t bg-fondo-tarjeta p-contorno xl:static xl:mx-0 xl:mb-0 xl:mt-0 xl:flex-col xl:items-stretch xl:gap-bloque xl:rounded-extragrande xl:border">
            <p className="flex flex-col xl:flex-row xl:items-baseline xl:justify-between xl:gap-2">
              <span className="text-cuerpo text-texto-suave">Subtotal:</span>
              <span className="text-cifra-secundaria font-bold tabular-nums">{formatearMoneda(subtotal)}</span>
            </p>
            <Button
              type="button"
              variant="exito"
              size="lg"
              className="min-w-0 flex-1 px-4 tracking-wide sm:flex-none xl:w-full xl:flex-none"
              // Un articulo por encima del stock se corrige antes de cobrar: el back lo rechazaria igual
              disabled={carritoVacio || algunArticuloSuperaStock}
              onClick={onContinuarACobro}
            >
              COBRAR
              <HandCoins className="size-5 lg:size-6" />
            </Button>
          </footer>
        </div>

        {/* --- COLUMNA PRINCIPAL: BUSCADOR Y ARTICULOS --- */}
        <div className="order-2 flex min-w-0 flex-col gap-bloque xl:col-start-1 xl:row-start-1">
          {/* --- BUSCADOR --- */}
          {/* Sin catalogo no hay nada que buscar: se muestra la carga o el error con reintento */}
          {estadoCatalogo.fase === 'listo' ? (
            <BuscadorProductos
              textoBusqueda={textoBusqueda}
              resultadosBusqueda={resultadosBusqueda}
              onBuscarProducto={onBuscarProducto}
              onAgregarProducto={onAgregarProducto}
            />
          ) : (
            <EstadoCatalogoProductos estadoCatalogo={estadoCatalogo} onReintentar={onReintentarCatalogo} />
          )}

          {/* --- LISTA DE PRODUCTOS --- */}
          <div className="flex flex-col gap-interno">
            <div className="flex items-center gap-2">
              <h2 className="text-titulo-seccion font-bold">Artículos agregados</h2>
              <Badge variant="outline" className="bg-fondo-tarjeta tabular-nums">
                {articulos.length}
              </Badge>
            </div>

            {carritoVacio ? (
              <p className="py-10 text-center text-texto-suave">Todavía no agregaste artículos</p>
            ) : (
              <ul className="flex flex-col gap-interno">
                {articulos.map((articulo) => (
                  <li key={articulo.idProducto} className="@container">
                    <TarjetaArticuloCarrito
                      articulo={articulo}
                      onAumentarCantidad={onAumentarCantidad}
                      onDisminuirCantidad={onDisminuirCantidad}
                      onCambiarPesoGranel={onCambiarPesoGranel}
                      onCambiarUnidades={onCambiarUnidades}
                      onEliminarArticulo={onEliminarArticulo}
                    />
                  </li>
                ))}
              </ul>
            )}
          </div>
        </div>
      </div>
    </section>
  )
}
