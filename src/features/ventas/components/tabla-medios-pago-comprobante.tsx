import { formatearMoneda, formatearMonedaConSigno } from '@/lib/formatear-moneda'
import {
  CabeceraTablaComprobante,
  RenglonesTablaComprobante,
  RenglonTablaComprobante,
} from '@/features/ventas/components/tabla-comprobante'
import type { PagoComprobante } from '@/features/ventas/types/comprobante'

/** Props de la tabla de medios de pago. */
interface TablaMediosPagoComprobanteProps {
  pagos: readonly PagoComprobante[]
  /**
   * true: cada medio explica su recargo o descuento. Se usa cuando el total de arriba no lo incluye (un fiado con pago
   * parcial); en una venta cobrada el ajuste ya esta en el desglose del total y no se repite.
   */
  explicarAjuste?: boolean
}

/** Describe un porcentaje con signo, por ejemplo "−10 %" o "+15 %". */
function describirPorcentaje(porcentaje: number) {
  return `${porcentaje < 0 ? '−' : '+'}${Math.abs(porcentaje)} %`
}

/** Un renglon por medio de pago, con su monto; debajo, en nota, lo que lo aclara: la parte del total, lo recibido y el vuelto. */
export function TablaMediosPagoComprobante({ pagos, explicarAjuste = false }: TablaMediosPagoComprobanteProps) {
  return (
    <div className="flex flex-col">
      <CabeceraTablaComprobante className="flex justify-between gap-interno" aria-hidden="true">
        <span>Medio de pago</span>
        <span>Monto</span>
      </CabeceraTablaComprobante>
      <RenglonesTablaComprobante>
        {pagos.map((pago) => (
          <RenglonTablaComprobante key={pago.idMedioPago} className="flex flex-col gap-0.5">
            <p className="flex items-baseline justify-between gap-interno">
              <span className="font-medium">{pago.nombreMedioPago}</span>
              <span className="font-bold whitespace-nowrap tabular-nums">{formatearMoneda(pago.montoFinal)}</span>
            </p>
            {pago.montoAjuste !== 0 && (
              <p className="text-auxiliar text-texto-suave tabular-nums">
                Parte del total {formatearMoneda(pago.montoBase)}
                {explicarAjuste &&
                  ` · ${pago.montoAjuste < 0 ? 'Descuento' : 'Recargo'} ${describirPorcentaje(pago.porcentajeAjuste)}: ${formatearMonedaConSigno(pago.montoAjuste)}`}
              </p>
            )}
            {/* Sin "Paga con" el back no registra recibido ni vuelto: no hay nada que mostrar */}
            {pago.admiteVuelto && pago.montoRecibido !== null && pago.vuelto !== null && (
              <p className="text-auxiliar text-texto-suave tabular-nums">
                Recibido {formatearMoneda(pago.montoRecibido)} · Vuelto {formatearMoneda(pago.vuelto)}
              </p>
            )}
            {pago.montoRevertido !== undefined && (
              <p className="text-auxiliar text-texto-suave tabular-nums">
                Se revirtieron {formatearMoneda(pago.montoRevertido)}
              </p>
            )}
          </RenglonTablaComprobante>
        ))}
      </RenglonesTablaComprobante>
    </div>
  )
}
