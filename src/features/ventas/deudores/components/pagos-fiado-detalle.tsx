import { formatearMoneda } from '@/lib/formatear-moneda'
import { DatoComprobante, DatosComprobante } from '@/features/ventas/components/datos-comprobante'
import { PagosAnuladosFiado, type DespliegueAnulados } from '@/features/ventas/deudores/components/pagos-anulados-fiado'
import { TablaPagosFiadoComprobante } from '@/features/ventas/deudores/components/tabla-pagos-fiado-comprobante'
import { describirFechaEstimada } from '@/features/ventas/deudores/utils/fechas-estimadas'
import type { VentaDetalle } from '@/features/ventas/types/historial'

/** Props del contenido de "Pagos" de un fiado, dentro del detalle de la venta. */
interface PagosFiadoDetalleProps {
  venta: VentaDetalle
  onVerCobro: (idCobroDeudor: number) => void
  anulados: DespliegueAnulados
}

/**
 * Lo que va dentro de la seccion "Pagos" de un fiado, deba o ya este saldado: la misma lista con cada pago. Mientras se
 * debe, ademas, lo que falta y para cuando se estima. Cada importe se ve una vez: "Pagado" aparece solo si hay mas de un
 * pago que sumar, y "Falta" solo si ya pago algo (sin pagos, lo que debe es el total).
 */
export function PagosFiadoDetalle({ venta, onVerCobro, anulados }: PagosFiadoDetalleProps) {
  const debe = venta.estado === 'PENDIENTE_PAGO'
  const pagosValidos = venta.pagosFiado.filter((pago) => !pago.anulado)

  return (
    <>
      {debe && (
        <DatosComprobante>
          {pagosValidos.length > 1 && venta.montoPagado !== undefined && (
            <DatoComprobante etiqueta="Pagado">{formatearMoneda(venta.montoPagado)}</DatoComprobante>
          )}
          {pagosValidos.length > 0 && venta.montoFaltante !== undefined && (
            <DatoComprobante etiqueta="Falta" destacado>
              {formatearMoneda(venta.montoFaltante)}
            </DatoComprobante>
          )}
          {/* Ancho completo: al lado de otro dato la etiqueta se partia en celulares angostos */}
          <DatoComprobante etiqueta="Fecha estimada de pago" ancho>
            {describirFechaEstimada(venta.fechaEstimadaPago)}
          </DatoComprobante>
        </DatosComprobante>
      )}
      {pagosValidos.length > 0 ? (
        <TablaPagosFiadoComprobante pagos={pagosValidos} onVerCobro={onVerCobro} />
      ) : (
        <p className="text-texto-suave">
          {debe ? 'Todavía no se registró ningún pago.' : 'Se pagó sin un comprobante de cobro.'}
        </p>
      )}
      <PagosAnuladosFiado
        pagos={venta.pagosFiado.filter((pago) => pago.anulado)}
        despliegue={anulados}
        onVerCobro={onVerCobro}
      />
    </>
  )
}
