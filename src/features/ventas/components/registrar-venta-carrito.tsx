import { ArrowRight, ShoppingCart } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { formatearMoneda } from '@/lib/formatear-moneda'
import { cn } from '@/lib/utils'
import { BuscadorProductos } from '@/features/ventas/components/buscador-productos'
import { EstadoVacioLista } from '@/features/ventas/components/estado-vacio-lista'
import {
  CLASE_TOP_BAJO_ETAPAS,
  CLASE_BUSCADOR_FIJO,
  IndicadorEtapasVenta,
} from '@/features/ventas/components/indicador-etapas-venta'
import { TarjetaArticuloCarrito } from '@/features/ventas/components/tarjeta-articulo-carrito'
import type { RegistrarVentaCarritoProps } from '@/features/ventas/types/venta'

export function RegistrarVentaCarrito({
  estadoVenta,
  textoBusqueda,
  resultadosBusqueda,
  gruposSugerencias,
  estadoCatalogo,
  onReintentarCatalogo,
  onBuscarProducto,
  onAgregarProducto,
  onAumentarCantidad,
  onDisminuirCantidad,
  onCambiarPesoGranel,
  onCambiarUnidades,
  onEliminarArticulo,
  onContinuarACobro,
}: RegistrarVentaCarritoProps) {
  const { articulos, subtotal, algunArticuloSuperaStock } = estadoVenta
  const carritoVacio = articulos.length === 0
  // Tras elegir en la busqueda a pantalla completa se lleva la vista al producto, para ver que entro y ajustarlo. El
  // scroll-mt de cada producto deja lugar a lo que queda fijo arriba: cabecera y buscador
  const mostrarArticulo = (idProducto: string) =>
    requestAnimationFrame(() =>
      document.querySelector(`[data-articulo="${CSS.escape(idProducto)}"]`)?.scrollIntoView({ block: 'start' }),
    )

  return (
    // En celular y tablet: una columna (etapas, productos y el cobro pegado abajo; el orden lo da `order`).
    // Desde xl, igual que el cobro: las etapas arriba y debajo una grilla con los productos a la izquierda y el cobro a
    // la derecha
    <section className="pantalla-plana flex min-h-full flex-col gap-bloque">
      {/* --- ETAPAS (FIJAS ARRIBA DESDE LG) --- */}
      {/* Hija directa de la seccion: dentro de la grilla solo quedaria fija mientras se viera su propia fila */}
      {/* En celular y tablet va como el cobro: secciones planas separadas por lineas, con un margen de 12 px */}
      <IndicadorEtapasVenta etapaActual="carrito" className="max-lg:px-3" />

      {/* --- GRILLA (DESDE XL) --- */}
      {/* Hasta lg no es una caja (contents): sus hijos lo son de la seccion */}
      <div className="contents xl:grid xl:grid-cols-[minmax(0,1fr)_20rem] xl:items-start xl:gap-bloque">
        {/* --- COLUMNA DERECHA: COBRO --- */}
        {/* Hasta lg tampoco es una caja: los productos y el pie siguen siendo hijos de la columna de la seccion, en el
            orden de `order`. Desde xl es una columna fija, debajo de las etapas: no se mueve al bajar por la lista */}
        <div
          className={cn(
            'contents xl:sticky xl:col-start-2 xl:row-start-1 xl:flex xl:flex-col xl:gap-bloque',
            CLASE_TOP_BAJO_ETAPAS,
          )}
        >
          {/* --- FOOTER COBRO --- */}
          {/* En mobile queda pegado al borde inferior del area con scroll; -bottom-contorno y los margenes negativos
              compensan el padding del contenedor. Desde xl es una tarjeta bajo el canal: el subtotal y el boton a todo
              el ancho. Con el carrito vacio la barra pegada abajo no se muestra, porque no hay nada que cobrar y quita
              alto; aparece al agregar el primer producto. La tarjeta de xl si se mantiene: ahi no le quita lugar a nada */}
          <footer
            // Con el carrito vacio no hay nada que cobrar: se sigue viendo el menu
            data-pie-accion={carritoVacio ? undefined : true}
            className={cn(
              'sticky -bottom-contorno z-10 order-3 mt-auto -mx-contorno -mb-contorno flex items-center justify-between gap-interno border-t bg-fondo-tarjeta p-contorno max-lg:px-3 xl:static xl:mx-0 xl:mb-0 xl:mt-0 xl:flex-col xl:items-stretch xl:gap-bloque xl:rounded-extragrande xl:border',
              carritoVacio && 'max-xl:hidden',
            )}
          >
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
              <ArrowRight aria-hidden="true" className="size-5 lg:size-6" />
            </Button>
          </footer>
        </div>

        {/* --- COLUMNA PRINCIPAL: BUSCADOR Y ARTICULOS --- */}
        <div className="order-2 flex min-w-0 flex-col gap-bloque xl:col-start-1 xl:row-start-1">
          {/* --- BUSCADOR --- */}
          {/* El campo se ve y se usa siempre: mientras carga el catalogo muestra la huella girando, y con error, un aviso
              debajo con Reintentar (lo resuelve el propio buscador). Queda fijo arriba: se puede agregar otro
              producto sin volver al inicio. Con la busqueda a pantalla completa pasa por encima de la cabecera */}
          <div
            className={cn(
              'franja-fija -mb-3 bg-fondo-pagina pb-3 max-lg:-mb-1 transition-[top] duration-200 motion-reduce:transition-none has-[[data-busqueda-completa]]:z-50 max-xl:-mx-contorno max-xl:px-contorno max-lg:px-3',
              CLASE_BUSCADOR_FIJO,
            )}
          >
            <BuscadorProductos
              textoBusqueda={textoBusqueda}
              resultadosBusqueda={resultadosBusqueda}
              gruposSugerencias={gruposSugerencias}
              onBuscarProducto={onBuscarProducto}
              onAgregarProducto={onAgregarProducto}
              estadoCatalogo={estadoCatalogo}
              onReintentarCatalogo={onReintentarCatalogo}
              pantallaCompletaEnCelular
              onCerradoTrasElegir={mostrarArticulo}
            />
          </div>

          {/* --- LISTA DE PRODUCTOS --- */}
          {/* Vacio: el mismo estado vacio de las listas del sistema, en lugar del titulo y la lista. Sin boton: la
              salida es el buscador, que esta justo arriba. En celular y tablet va sin marco ni lineas: no hay nada que
              separar y un recuadro o dos lineas alrededor de un aviso no significan nada. Desde lg es la tarjeta */}
          {carritoVacio ? (
            <div className="max-lg:[&>[data-slot=card]]:border-0 max-lg:[&>[data-slot=card]]:bg-transparent max-lg:[&>[data-slot=card]]:px-1">
              <EstadoVacioLista
                icono={ShoppingCart}
                titulo="Todavía no agregaste artículos"
                descripcion="Buscá un producto por su nombre para empezar la venta."
              />
            </div>
          ) : (
            <div className="flex flex-col gap-interno">
              <h2 className="text-titulo-seccion font-bold max-lg:px-1">Artículos agregados ({articulos.length})</h2>

              <ul className="flex flex-col gap-interno max-lg:gap-0">
                {articulos.map((articulo) => (
                  <li key={articulo.idProducto} data-articulo={articulo.idProducto} className="secciones-planas @container scroll-mt-40">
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
            </div>
          )}
        </div>
      </div>
    </section>
  )
}
