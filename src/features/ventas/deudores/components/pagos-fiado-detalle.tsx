import { TriangleAlert } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Skeleton } from '@/components/ui/skeleton'
import { formatearMoneda } from '@/lib/formatear-moneda'
import { DatoComprobante, DatosComprobante } from '@/features/ventas/components/datos-comprobante'
import { PagosAnuladosFiado, type DespliegueAnulados } from '@/features/ventas/deudores/components/pagos-anulados-fiado'
import { TablaPagosFiadoComprobante } from '@/features/ventas/deudores/components/tabla-pagos-fiado-comprobante'
import { describirFechaEstimada } from '@/features/ventas/deudores/utils/fechas-estimadas'
import type { EstadoDeudaFiadoDetalle } from '@/features/ventas/types/historial'

/** Props del contenido de "Pagos" de un fiado pendiente, dentro del detalle de la venta. */
interface PagosFiadoDetalleProps {
  /** AAAA-MM-DD; null = "Sin fecha". */
  fechaEstimadaPago: string | null
  /** Lo pagado, lo que falta y cada pago salen de la ficha del deudor: ni la lista ni el detalle de la venta lo traen. */
  deudaFiado: EstadoDeudaFiadoDetalle | null
  onReintentar: () => void
  onVerCobro: (idCobroDeudor: number) => void
  anulados: DespliegueAnulados
}

/**
 * Lo que va dentro de la seccion "Pagos" de un fiado pendiente con deudor: cuanto se pago, cuanto falta, para cuando se
 * estima el pago y la tabla con cada pago, con su carga y su error.
 */
export function PagosFiadoDetalle({
  fechaEstimadaPago,
  deudaFiado,
  onReintentar,
  onVerCobro,
  anulados,
}: PagosFiadoDetalleProps) {
  const pagos = deudaFiado?.tipo === 'listo' ? deudaFiado.pagos : []
  const pagosValidos = pagos.filter((pago) => !pago.anulado)

  return (
    <>
      <DatosComprobante>
        {deudaFiado?.tipo === 'listo' && (
          <>
            <DatoComprobante etiqueta="Pagado">{formatearMoneda(deudaFiado.montoPagado)}</DatoComprobante>
            <DatoComprobante etiqueta="Falta" destacado>
              {formatearMoneda(deudaFiado.montoFaltante)}
            </DatoComprobante>
          </>
        )}
        <DatoComprobante etiqueta="Fecha estimada de pago" ancho>
          {describirFechaEstimada(fechaEstimadaPago)}
        </DatoComprobante>
      </DatosComprobante>
      {pagosValidos.length > 0 && <TablaPagosFiadoComprobante pagos={pagosValidos} onVerCobro={onVerCobro} />}
      {deudaFiado?.tipo === 'listo' && pagosValidos.length === 0 && (
        <p className="text-texto-suave">Todavía no se registró ningún pago.</p>
      )}
      <PagosAnuladosFiado pagos={pagos.filter((pago) => pago.anulado)} despliegue={anulados} onVerCobro={onVerCobro} />
      {deudaFiado?.tipo === 'cargando' && (
        <div role="status" aria-busy="true" className="flex flex-col gap-interno">
          <span className="sr-only">Cargando lo que falta pagar</span>
          <Skeleton className="h-10 w-full" />
        </div>
      )}
      {deudaFiado?.tipo === 'error' && (
        <div role="alert" className="flex flex-col items-start gap-interno text-cuerpo text-peligro">
          <span className="flex items-start gap-2">
            <TriangleAlert aria-hidden="true" className="mt-0.5 size-4 shrink-0" />
            {deudaFiado.mensaje}
          </span>
          <Button type="button" variant="outline" className="bg-fondo-tarjeta text-texto-principal" onClick={onReintentar}>
            Reintentar
          </Button>
        </div>
      )}
      {deudaFiado?.tipo === 'fuera-de-la-cuenta' && (
        <p role="status" className="text-cuerpo text-texto-suave">
          Este fiado ya no figura entre los pendientes del deudor: se cobró por completo.
        </p>
      )}
    </>
  )
}
