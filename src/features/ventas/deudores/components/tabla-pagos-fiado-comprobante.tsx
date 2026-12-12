import { ChevronRight } from 'lucide-react'
import { formatearFecha } from '@/lib/formatear-fecha-hora'
import { formatearMoneda } from '@/lib/formatear-moneda'
import {
  CabeceraTablaComprobante,
  RenglonesTablaComprobante,
  RenglonTablaComprobante,
  RenglonTocableTablaComprobante,
} from '@/features/ventas/components/tabla-comprobante'
import type { PagoFiado } from '@/features/ventas/deudores/types/cuenta-corriente'

/** Props de la tabla con los pagos de un fiado. */
interface TablaPagosFiadoComprobanteProps {
  pagos: PagoFiado[]
  /** Con esto cada pago se toca y abre el comprobante de su cobro; sin esto es solo para leer. */
  onVerCobro?: (idCobroDeudor: number) => void
}

// Desde sm, tres columnas. En celular no entran tres con esta letra, asi que son dos (pago y monto) y el comprobante baja
// a una linea chica bajo la fecha, igual que el precio unitario bajo el producto. Siempre con encabezado y anchos fijos.
const COLUMNAS = 'grid grid-cols-[minmax(0,1fr)_6rem] gap-x-2 sm:grid-cols-[7rem_minmax(0,1fr)_8rem] sm:gap-x-interno'

/** Cada pago que recibio un fiado: cuando, con que comprobante y cuanto se abono a ESTE fiado. */
export function TablaPagosFiadoComprobante({ pagos, onVerCobro }: TablaPagosFiadoComprobanteProps) {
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
        {pagos.map((pago) => {
          const numero = pago.numeroRecibo ?? '—'
          const celdas = (
            <>
              <div className="flex flex-col gap-0.5">
                <span className="tabular-nums">{formatearFecha(pago.fechaHora)}</span>
                <span className="flex items-center gap-1 text-auxiliar whitespace-nowrap text-texto-suave tabular-nums sm:hidden">
                  {numero}
                  {onVerCobro !== undefined && <ChevronRight aria-hidden="true" className="size-3.5" />}
                </span>
              </div>
              <span className="hidden items-center gap-1 whitespace-nowrap tabular-nums sm:flex">
                {numero}
                {onVerCobro !== undefined && <ChevronRight aria-hidden="true" className="size-4 text-texto-suave" />}
              </span>
              <span className="text-right font-bold whitespace-nowrap tabular-nums">{formatearMoneda(pago.monto)}</span>
            </>
          )
          const clave = `${pago.idCobroDeudor}-${pago.fechaHora}`
          return onVerCobro === undefined ? (
            <RenglonTablaComprobante key={clave} className={`${COLUMNAS} items-baseline`}>
              {celdas}
            </RenglonTablaComprobante>
          ) : (
            <RenglonTocableTablaComprobante
              key={clave}
              aria-label={`Ver el comprobante ${numero} del pago del ${formatearFecha(pago.fechaHora)}, ${formatearMoneda(pago.monto)}`}
              className={`${COLUMNAS} items-baseline`}
              onClick={() => onVerCobro(pago.idCobroDeudor)}
            >
              {celdas}
            </RenglonTocableTablaComprobante>
          )
        })}
      </RenglonesTablaComprobante>
    </div>
  )
}
