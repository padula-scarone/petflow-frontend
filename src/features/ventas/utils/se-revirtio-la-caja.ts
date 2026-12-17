import type { PagoFiado } from '@/features/ventas/deudores/types/cuenta-corriente'

/**
 * Si anular la venta saco plata de la caja. Un fiado cuyos cobros ya se habian anulado antes no tenia nada adentro,
 * aunque sus pagos sigan en la lista.
 */
export function seRevirtioLaCaja(venta: { pagos: readonly unknown[]; pagosFiado: PagoFiado[] }) {
  return venta.pagos.length > 0 || venta.pagosFiado.some((pago) => pago.anuladoConLaVenta)
}
