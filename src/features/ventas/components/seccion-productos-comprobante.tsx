import type { ReactNode } from 'react'
import { formatearMoneda } from '@/lib/formatear-moneda'
import { cn } from '@/lib/utils'
import { NombreProducto } from '@/features/ventas/components/nombre-producto'
import { SeccionComprobante } from '@/features/ventas/components/seccion-comprobante'
import {
  CabeceraTablaComprobante,
  RenglonesTablaComprobante,
  RenglonTablaComprobante,
} from '@/features/ventas/components/tabla-comprobante'
import { formatearCantidad } from '@/features/ventas/utils/formatear-cantidad'
import type { DetalleComprobante } from '@/features/ventas/types/comprobante'

/** Props de la seccion de productos. */
interface SeccionProductosComprobanteProps {
  detalles: DetalleComprobante[]
  /** El total y su desglose, pegados a la tabla que suman. */
  pie: ReactNode
}

// Siempre una tabla con encabezado y columnas fijas, para que se alineen de un renglon al otro. En celular el precio
// unitario baja a una linea chica bajo el nombre (no entra una cuarta columna); desde sm tiene su propia columna.
const COLUMNAS =
  'grid grid-cols-[minmax(0,1fr)_3rem_5.5rem] gap-x-2 sm:gap-x-interno sm:grid-cols-[minmax(0,1fr)_4rem_7rem_7rem]'

/** Los productos de la venta y, debajo, lo que suman: el desglose y el total. */
export function SeccionProductosComprobante({ detalles, pie }: SeccionProductosComprobanteProps) {
  return (
    <SeccionComprobante idTitulo="titulo-productos" titulo="Productos">
      <div className="flex flex-col">
        {/* --- ENCABEZADO DE COLUMNAS --- */}
        <CabeceraTablaComprobante aria-hidden="true" className={COLUMNAS}>
          <span>Producto</span>
          <span className="text-right">
            Cant<span className="hidden sm:inline">idad</span>
            <span className="sm:hidden">.</span>
          </span>
          <span className="hidden text-right sm:block">Precio unitario</span>
          <span className="text-right">Subtotal</span>
        </CabeceraTablaComprobante>

        {/* --- RENGLONES --- */}
        <RenglonesTablaComprobante>
          {detalles.map((detalle) => (
            <RenglonTablaComprobante key={detalle.idProducto} className={cn(COLUMNAS, 'items-baseline')}>
              {/* La presentacion va con el nombre, como en el carrito: ahi se ve de un vistazo si se vendio por unidad o
                  a granel, sin repetirlo en cada cantidad */}
              <div className="flex flex-col gap-0.5">
                <p className="font-medium">
                  <NombreProducto nombre={detalle.nombreProducto} formato={detalle.formato} />
                </p>
                <p className="text-auxiliar text-texto-suave tabular-nums sm:hidden">
                  {formatearMoneda(detalle.precioUnitario)} c/u
                </p>
              </div>
              <p className="text-right tabular-nums">{formatearCantidad(detalle.cantidad, detalle.formato)}</p>
              <p className="hidden text-right tabular-nums sm:block">{formatearMoneda(detalle.precioUnitario)}</p>
              <p className="text-right font-bold tabular-nums">{formatearMoneda(detalle.subtotal)}</p>
            </RenglonTablaComprobante>
          ))}
        </RenglonesTablaComprobante>
      </div>
      {pie}
    </SeccionComprobante>
  )
}
