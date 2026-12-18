import type { ReactNode } from 'react'
import { formatearMoneda, formatearMonedaConSigno } from '@/lib/formatear-moneda'
import { FilaDetalleConfirmacion } from '@/features/ventas/components/fila-detalle-confirmacion'
import { NombreProducto } from '@/features/ventas/components/nombre-producto'
import { PagosConfirmacion } from '@/features/ventas/components/pagos-confirmacion'
import type { ResumenConfirmacionVenta } from '@/features/ventas/types/resumen-confirmacion-venta'
import { formatearCantidad } from '@/features/ventas/utils/formatear-cantidad'

/** Props del detalle de la venta que se revisa antes de registrarla. */
interface DetalleConfirmacionVentaProps {
  resumen: ResumenConfirmacionVenta
  /** Las filas que cierran la lista (el total y, con deuda, el deudor); van a continuacion, con una sola linea arriba. */
  children?: ReactNode
}

/** Un grupo de filas: apenas mas de aire que entre filas del mismo grupo, sin titulo ni linea. */
function Grupo({ children }: { children: ReactNode }) {
  return <div className="mt-interno flex flex-col gap-1.5 first:mt-0">{children}</div>
}

/**
 * Lo que se revisa antes de registrar una venta, como una sola lista de filas: productos y cantidades, origen y
 * entrega, descuento con su motivo y medios de pago con lo recibido y el vuelto. Lo que depende de otra fila va
 * corrido a la derecha, debajo de ella.
 */
export function DetalleConfirmacionVenta({ resumen, children }: DetalleConfirmacionVentaProps) {
  const { productos, canalVenta, tipoEntrega, datosEnvio, descuentoManual, pagos } = resumen

  return (
    <dl className="flex flex-col text-cuerpo">
      {/* --- PRODUCTOS: nombre, cantidad y subtotal en una linea --- */}
      <Grupo>
        {productos.map((producto) => (
          <FilaDetalleConfirmacion
            key={producto.idProducto}
            etiqueta={
              <>
                {formatearCantidad(producto.cantidad, producto.formato)}{' '}
                <NombreProducto nombre={producto.nombreProducto} formato={producto.formato} />
              </>
            }
            dato={formatearMoneda(producto.montoTotal)}
          />
        ))}
      </Grupo>

      {/* --- ORIGEN Y ENTREGA: con Envio, la direccion y el destinatario dependen de la entrega --- */}
      <Grupo>
        <FilaDetalleConfirmacion etiqueta="Origen" dato={canalVenta === 'mostrador' ? 'Mostrador' : 'Digital'} />
        <FilaDetalleConfirmacion etiqueta="Entrega" dato={tipoEntrega === 'envio' ? 'Envío' : 'Retiro'} />
        {datosEnvio.map((dato) => (
          <FilaDetalleConfirmacion key={dato.etiqueta} etiqueta={dato.etiqueta} dato={dato.valor} sangria />
        ))}
      </Grupo>

      {/* --- DESCUENTO MANUAL: el motivo depende del descuento --- */}
      {descuentoManual !== null && (
        <Grupo>
          <FilaDetalleConfirmacion etiqueta="Descuento" dato={formatearMonedaConSigno(-descuentoManual.monto)} />
          <FilaDetalleConfirmacion etiqueta="Motivo" dato={descuentoManual.motivo} sangria />
        </Grupo>
      )}

      {/* --- MEDIOS DE PAGO --- */}
      {pagos.length > 0 && (
        <Grupo>
          <PagosConfirmacion pagos={pagos} />
        </Grupo>
      )}

      {/* --- CIERRE: una sola linea separa el total del resto --- */}
      {children && <div className="mt-interno flex flex-col gap-1.5 border-t pt-interno">{children}</div>}
    </dl>
  )
}
