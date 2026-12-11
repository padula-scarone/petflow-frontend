import { formatearMoneda, formatearMonedaConSigno } from '@/lib/formatear-moneda'
import { FilaDetalleConfirmacion } from '@/features/ventas/components/fila-detalle-confirmacion'
import type { PagoResumenVenta } from '@/features/ventas/types/resumen-confirmacion-venta'

/** Medios de pago de una confirmacion: el ajuste, lo recibido y el vuelto dependen de su medio. */
export function PagosConfirmacion({ pagos }: { pagos: PagoResumenVenta[] }) {
  return pagos.map((pago) => (
    <div key={pago.idMedioPago} className="flex flex-col gap-1.5">
      {/* Con ajuste la fila dice "Total": es lo que paga el medio, y debajo se explica de donde sale */}
      <FilaDetalleConfirmacion
        etiqueta={pago.montoAjuste === 0 ? pago.nombreMedioPago : `Total ${pago.nombreMedioPago}`}
        dato={formatearMoneda(pago.montoBase + pago.montoAjuste)}
      />
      {pago.montoAjuste !== 0 && (
        <FilaDetalleConfirmacion
          etiqueta={`${pago.montoAjuste < 0 ? 'Descuento' : 'Recargo'} aplicado (${pago.descripcionAjuste} sobre ${formatearMoneda(pago.montoBase)})`}
          dato={formatearMonedaConSigno(pago.montoAjuste)}
          sangria
        />
      )}
      {/* Sin "Paga con" no se registra recibido ni vuelto: no hay nada que mostrar */}
      {pago.montoRecibido !== null && (
        <FilaDetalleConfirmacion etiqueta="Recibido" dato={formatearMoneda(pago.montoRecibido)} sangria />
      )}
      {pago.montoRecibido !== null && pago.vuelto !== null && (
        <FilaDetalleConfirmacion etiqueta="Vuelto" dato={formatearMoneda(pago.vuelto)} sangria />
      )}
    </div>
  ))
}
