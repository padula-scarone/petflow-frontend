import type { ReactNode } from 'react'
import { Trash2, TriangleAlert } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Card } from '@/components/ui/card'
import { formatearMoneda } from '@/lib/formatear-moneda'
import { cn } from '@/lib/utils'
import { CampoCantidadUnidades } from '@/features/ventas/components/campo-cantidad-unidades'
import { CampoPesoGranel } from '@/features/ventas/components/campo-peso-granel'
import { ImagenProducto } from '@/features/ventas/components/imagen-producto'
import { NombreProducto } from '@/features/ventas/components/nombre-producto'
import { formatearCantidad } from '@/features/ventas/utils/formatear-cantidad'
import { superaStockDisponible } from '@/features/ventas/utils/superar-stock'
import type { ArticuloCarrito } from '@/features/ventas/types/venta'

/**
 * Aviso de que la cantidad supera el stock. Se dibuja en dos lugares segun el ancho de pantalla y solo uno se ve
 * (el otro queda en display none, que tambien lo saca del lector de pantalla), asi que se anuncia una sola vez.
 * Todo el estilo vive aca: quien lo usa solo decide donde va, para que se vea igual en PC y en celular.
 * @param className Solo ubicacion: margenes, alineacion y en que tamano de pantalla se muestra.
 */
function AvisoSuperaStock({ className }: { className: string }) {
  return (
    <p
      role="alert"
      className={cn(
        'flex w-fit items-center gap-2 text-cuerpo font-medium text-texto-suave',
        className,
      )}
    >
      <TriangleAlert aria-hidden="true" className="size-4 shrink-0" />
      Supera el stock disponible
    </p>
  )
}

/** Props de un dato de la cuenta del articulo. */
interface DatoCuentaProps {
  etiqueta: string
  /** Lugar del dato en la tarjeta: ancho, alineacion y margenes. */
  className?: string
  /** Estilo de la etiqueta: por ejemplo, dejarla solo para el lector de pantalla. */
  claseEtiqueta?: string
  /** Estilo del renglon del valor: alto y alineacion. */
  claseValor?: string
  children: ReactNode
}

/**
 * Un dato de la cuenta (precio o subtotal): la etiqueta arriba y el valor pegado debajo. Nunca van separados a los
 * extremos: con mas ancho, etiqueta y valor seguirian lejos y se leerian como cosas distintas.
 */
function DatoCuenta({ etiqueta, className, claseEtiqueta, claseValor, children }: DatoCuentaProps) {
  return (
    <div className={cn('flex flex-col', className)}>
      <span className={cn('text-auxiliar whitespace-nowrap text-texto-suave', claseEtiqueta)}>{etiqueta}</span>
      <div className={cn('flex items-center', claseValor)}>{children}</div>
    </div>
  )
}

/** Props de la tarjeta de un articulo del carrito. */
interface TarjetaArticuloCarritoProps {
  articulo: ArticuloCarrito
  onAumentarCantidad: (idProducto: string) => void
  onDisminuirCantidad: (idProducto: string) => void
  onCambiarPesoGranel: (idProducto: string, gramos: number) => void
  onCambiarUnidades: (idProducto: string, unidades: number) => void
  onEliminarArticulo: (idProducto: string) => void
}

export function TarjetaArticuloCarrito({
  articulo,
  onAumentarCantidad,
  onDisminuirCantidad,
  onCambiarPesoGranel,
  onCambiarUnidades,
  onEliminarArticulo,
}: TarjetaArticuloCarritoProps) {
  const excedeStock = superaStockDisponible(articulo)
  // Un producto a granel se vende por kilo: las etiquetas lo dicen para que no se confunda con una unidad
  const esGranel = articulo.formato === 'granel'

  return (
    // Se adapta al ancho de la propia tarjeta (el <li> que la contiene es el contenedor), no al de la ventana: la
    // columna de productos mide unos 800 px incluso en una pantalla grande. Angosta (celular) va compacta y sin lineas
    // adentro: el producto con su precio y stock arriba, y debajo el subtotal a la izquierda y la cantidad a la derecha,
    // al alcance del pulgar de quien sostiene el celular con la derecha. Desde 32 rem
    // de tarjeta la cuenta muestra precio, cantidad y subtotal con sus etiquetas; desde 56 rem todo va en una sola fila
    <Card className="flex flex-col gap-bloque p-contorno @4xl:flex-row @4xl:items-center">
      {/* --- PRODUCTO: IMAGEN, DATOS, ELIMINAR Y AVISO DE STOCK --- */}
      <div className="flex flex-col gap-interno @4xl:contents">
        <div className="flex items-start gap-interno @4xl:contents">
          <ImagenProducto urlImagen={articulo.urlImagen} className="size-16 @lg:size-20 @4xl:size-26" />

          {/* El aire entre el nombre y sus datos evita que se lean como un solo parrafo */}
          <div className="flex min-w-0 flex-1 flex-col gap-interno">
            {/* Nada se corta con puntos suspensivos: lo que no entra en un renglon pasa al siguiente */}
            <p className="font-bold tabular-nums">
              <NombreProducto nombre={articulo.nombreProducto} formato={articulo.formato} />
            </p>
            {/* El precio va con el producto en la tarjeta angosta (desde 32 rem tiene su columna). El stock esta siempre a la
                vista, asi se sabe cuanto se puede agregar antes de que salte el aviso. La etiqueta va en gris y el dato en
                negro: se distinguen sin necesidad de leer todo */}
            <p className="flex flex-wrap gap-x-bloque gap-y-1 text-cuerpo tabular-nums">
              <span className="whitespace-nowrap @lg:hidden">
                {formatearMoneda(articulo.precioUnitario)}{' '}
                <span className="text-texto-suave">{esGranel ? '/kg' : 'c/u'}</span>
              </span>
              <span className="whitespace-nowrap">
                <span className="text-texto-suave">Stock:</span> {formatearCantidad(articulo.stockDisponible, articulo.formato)}
              </span>
            </p>
            {/* Solo con la tarjeta ancha: ahi el bloque del nombre es ancho. En la angosta el aviso va en su propia fila */}
            {excedeStock && <AvisoSuperaStock className="hidden @4xl:flex" />}
          </div>

          {/* En una esquina, lejos de los botones de la cantidad: un toque de mas no borra el articulo. Con la tarjeta ancha pasa
              al final de la fila */}
          <Button
            type="button"
            variant="ghost"
            size="icon"
            aria-label={`Eliminar ${articulo.nombreProducto}`}
            className="-mt-2 -mr-2 shrink-0 text-slate-500 @4xl:order-last @4xl:m-0"
            onClick={() => onEliminarArticulo(articulo.idProducto)}
          >
            <Trash2 />
          </Button>
        </div>

        {/* --- AVISO DE STOCK (TARJETA ANGOSTA) --- */}
        {/* En una fila propia entra en un renglon; dentro del bloque del nombre se partia en dos */}
        {excedeStock && <AvisoSuperaStock className="self-start @4xl:hidden" />}
      </div>

      {/* --- CUENTA: PRECIO, CANTIDAD Y SUBTOTAL --- */}
      {/* Angosta: el subtotal a la izquierda y la cantidad a la derecha, sin etiquetas (quedan para el lector de
          pantalla); si no entran, la cantidad baja de renglon. Desde 32 rem se suma la columna del precio y cada
          dato lleva su etiqueta */}
      <div className="flex flex-wrap items-start gap-x-interno gap-y-interno @lg:gap-x-bloque @4xl:flex-nowrap">
        <DatoCuenta
          etiqueta={esGranel ? 'Precio por kg' : 'Precio unidad'}
          className="hidden @lg:flex @4xl:min-w-28 @4xl:items-end"
          claseValor="h-control justify-end"
        >
          <span className="tabular-nums">{formatearMoneda(articulo.precioUnitario)}</span>
        </DatoCuenta>

        <div className={cn('ml-auto flex flex-none flex-col gap-1 sm:w-auto @lg:ml-0 @4xl:min-w-36', esGranel ? 'w-38' : 'w-36')}>
          <span aria-hidden="true" className="hidden text-auxiliar text-texto-suave @lg:block">
            Cantidad
          </span>
          {esGranel ? (
            <CampoPesoGranel
              nombreProducto={articulo.nombreProducto}
              gramos={Math.round(articulo.cantidad * 1000)}
              onCambiarGramos={(gramos) => onCambiarPesoGranel(articulo.idProducto, gramos)}
              onAumentar={() => onAumentarCantidad(articulo.idProducto)}
              onDisminuir={() => onDisminuirCantidad(articulo.idProducto)}
            />
          ) : (
            <CampoCantidadUnidades
              nombreProducto={articulo.nombreProducto}
              unidades={articulo.cantidad}
              onCambiarUnidades={(unidades) => onCambiarUnidades(articulo.idProducto, unidades)}
              onAumentar={() => onAumentarCantidad(articulo.idProducto)}
              onDisminuir={() => onDisminuirCantidad(articulo.idProducto)}
            />
          )}
        </div>

        <DatoCuenta
          etiqueta="Subtotal producto"
          claseEtiqueta="sr-only @lg:not-sr-only"
          className="order-first min-w-20 items-start @lg:order-none @lg:ml-auto @lg:items-end @4xl:ml-0 @4xl:min-w-28"
          claseValor="h-control justify-end"
        >
          <span className="text-cifra-secundaria font-bold tabular-nums">{formatearMoneda(articulo.montoTotal)}</span>
        </DatoCuenta>
      </div>
    </Card>
  )
}
