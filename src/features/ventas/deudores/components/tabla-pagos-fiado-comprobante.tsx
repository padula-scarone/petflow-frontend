import { formatearFecha } from '@/lib/formatear-fecha-hora'
import { formatearMoneda } from '@/lib/formatear-moneda'
import {
  CabeceraTablaComprobante,
  RenglonesTablaComprobante,
  RenglonTablaComprobante,
} from '@/features/ventas/components/tabla-comprobante'
import type { PagoFiado } from '@/features/ventas/deudores/types/cuenta-corriente'

/** Props de la tabla con los pagos de un fiado. */
interface TablaPagosFiadoComprobanteProps {
  pagos: PagoFiado[]
}

// Desde sm, tres columnas. En celular no entran tres con esta letra, asi que son dos (pago y monto) y el comprobante baja
// a una linea chica bajo la fecha, igual que el precio unitario bajo el producto. Siempre con encabezado y anchos fijos.
const COLUMNAS = 'grid grid-cols-[minmax(0,1fr)_6rem] gap-x-2 sm:grid-cols-[7rem_minmax(0,1fr)_8rem] sm:gap-x-interno'

/** Cada pago que recibio un fiado: cuando, con que comprobante y cuanto se abono a ESTE fiado. */
export function TablaPagosFiadoComprobante({ pagos }: TablaPagosFiadoComprobanteProps) {
  return (
    <div className="flex flex-col">
      <CabeceraTablaComprobante aria-hidden="true" className={COLUMNAS}>
        <span>
          <span className="sm:hidden">Pago</span>
          <span className="hidden sm:inline">Fecha de pago</span>
        </span>
        <span className="hidden sm:block">Comprobante</span>
        <span className="text-right">Monto</span>
      </CabeceraTablaComprobante>
      <RenglonesTablaComprobante>
        {pagos.map((pago) => (
          <RenglonTablaComprobante key={`${pago.idCobroDeudor}-${pago.fechaHora}`} className={`${COLUMNAS} items-baseline`}>
            <div className="flex flex-col gap-0.5">
              <span className="tabular-nums">{formatearFecha(pago.fechaHora)}</span>
              <span className="text-auxiliar whitespace-nowrap text-texto-suave tabular-nums sm:hidden">
                {pago.numeroRecibo ?? '—'}
              </span>
            </div>
            <span className="hidden whitespace-nowrap tabular-nums sm:block">{pago.numeroRecibo ?? '—'}</span>
            <span className="text-right font-bold whitespace-nowrap tabular-nums">{formatearMoneda(pago.monto)}</span>
          </RenglonTablaComprobante>
        ))}
      </RenglonesTablaComprobante>
    </div>
  )
}
