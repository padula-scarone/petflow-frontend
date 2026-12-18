import { formatearMoneda, formatearMonedaConSigno } from '@/lib/formatear-moneda'
import { DatoComprobante, DatosComprobante } from '@/features/ventas/components/datos-comprobante'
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
  /**
   * true: lo que suman los medios ya esta a la vista arriba (el total, o "Pagó ahora"). Con un solo medio sin ajuste no
   * hay tabla: solo se dice con que se pago, sin repetir el importe.
   */
  montoYaVisible?: boolean
}

/** Describe un porcentaje con signo, por ejemplo "−10 %" o "+15 %". */
function describirPorcentaje(porcentaje: number) {
  return `${porcentaje < 0 ? '−' : '+'}${Math.abs(porcentaje)} %`
}

/** Un renglon por medio de pago, con su monto; debajo, en nota, lo que lo aclara: la parte del total, lo recibido y el vuelto. */
export function TablaMediosPagoComprobante({
  pagos,
  explicarAjuste = false,
  montoYaVisible = false,
}: TablaMediosPagoComprobanteProps) {
  const sinMonto =
    montoYaVisible && pagos.length === 1 && pagos[0].montoAjuste === 0 && pagos[0].montoRevertido === undefined

  if (sinMonto) {
    const [pago] = pagos
    return (
      <DatosComprobante>
        <DatoComprobante etiqueta="Medio de pago" ancho>
          {pago.nombreMedioPago}
          {/* Sin vuelto, "Recibido" repetiria el mismo importe */}
          {pago.admiteVuelto && pago.montoRecibido !== null && pago.vuelto !== null && pago.vuelto !== 0 && (
            <>
              <span className="block text-auxiliar font-normal text-texto-suave tabular-nums">
                Recibido {formatearMoneda(pago.montoRecibido)}
              </span>
              <span className="block text-auxiliar font-normal text-texto-suave tabular-nums">
                Vuelto {formatearMoneda(pago.vuelto)}
              </span>
            </>
          )}
        </DatoComprobante>
      </DatosComprobante>
    )
  }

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
              <>
                <p className="text-auxiliar text-texto-suave tabular-nums">
                  Parte del total {formatearMoneda(pago.montoBase)}
                </p>
                {explicarAjuste && (
                  <p className="text-auxiliar text-texto-suave tabular-nums">
                    {pago.montoAjuste < 0 ? 'Descuento' : 'Recargo'} {describirPorcentaje(pago.porcentajeAjuste)}:{' '}
                    {formatearMonedaConSigno(pago.montoAjuste)}
                  </p>
                )}
              </>
            )}
            {/* Sin "Paga con" el back no registra recibido ni vuelto: no hay nada que mostrar */}
            {pago.admiteVuelto && pago.montoRecibido !== null && pago.vuelto !== null && (
              <>
                <p className="text-auxiliar text-texto-suave tabular-nums">Recibido {formatearMoneda(pago.montoRecibido)}</p>
                <p className="text-auxiliar text-texto-suave tabular-nums">Vuelto {formatearMoneda(pago.vuelto)}</p>
              </>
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
