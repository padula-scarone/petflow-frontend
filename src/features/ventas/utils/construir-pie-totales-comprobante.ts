import { formatearMoneda, formatearMonedaConSigno } from '@/lib/formatear-moneda'
import type { FilaPieTotales } from '@/features/ventas/components/pie-totales-comprobante'
import type { Comprobante, DescuentoManualComprobante } from '@/features/ventas/types/comprobante'

/** Lo que muestra el pie de la tabla de productos: el desglose y el total. */
export interface DatosPieTotales {
  filas: FilaPieTotales[]
  /** Ya formateado. */
  total: string
}

/** Describe un porcentaje con signo, por ejemplo "−10 %" o "+15 %". */
function describirPorcentaje(porcentaje: number) {
  return `${porcentaje < 0 ? '−' : '+'}${Math.abs(porcentaje)} %`
}

/** Las filas del subtotal y del descuento manual; vacio si no hubo descuento (el subtotal seria igual al total). */
export function construirFilasDescuentoManual(
  subtotalProductos: number,
  descuentoManual: DescuentoManualComprobante | null,
): FilaPieTotales[] {
  if (descuentoManual === null) return []
  return [
    { etiqueta: 'Subtotal productos', importe: formatearMoneda(subtotalProductos) },
    {
      etiqueta: 'Descuento manual',
      nota: descuentoManual.motivo,
      importe: formatearMonedaConSigno(-descuentoManual.monto),
    },
  ]
}

/**
 * El desglose y el total de una venta registrada. Una venta cobrada suma, ademas, el recargo o descuento de cada medio:
 * esta incluido en el total, asi que se muestra. Sin descuentos ni recargos queda solo el total (el subtotal seria igual).
 */
export function construirPieTotales(comprobante: Comprobante): DatosPieTotales {
  const ajustesMedios = comprobante.estado === 'completada' ? comprobante.pagos.filter((pago) => pago.montoAjuste !== 0) : []
  const hayDesglose = comprobante.descuentoManual !== null || ajustesMedios.length > 0
  const filas: FilaPieTotales[] = hayDesglose
    ? [
        { etiqueta: 'Subtotal productos', importe: formatearMoneda(comprobante.subtotalProductos) },
        ...(comprobante.descuentoManual === null
          ? []
          : [
              {
                etiqueta: 'Descuento manual',
                nota: comprobante.descuentoManual.motivo,
                importe: formatearMonedaConSigno(-comprobante.descuentoManual.monto),
              },
            ]),
        ...ajustesMedios.map((pago) => ({
          etiqueta: `${pago.montoAjuste < 0 ? 'Descuento' : 'Recargo'} ${pago.nombreMedioPago}`,
          nota: describirPorcentaje(pago.porcentajeAjuste),
          importe: formatearMonedaConSigno(pago.montoAjuste),
        })),
      ]
    : []
  return { filas, total: formatearMoneda(comprobante.montoTotal) }
}
