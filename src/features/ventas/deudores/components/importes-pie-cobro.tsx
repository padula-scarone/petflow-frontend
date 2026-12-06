import { formatearMoneda } from '@/lib/formatear-moneda'
import { FilasPagoParcial } from '@/features/ventas/deudores/components/filas-pago-parcial'
import type { ImportesDelPago } from '@/features/ventas/deudores/utils/describir-importes-pago'

/** Props de los importes del pie del cobro. */
interface ImportesPieCobroProps {
  importes: ImportesDelPago
}

/**
 * Bloque izquierdo del pie, en celular y tablet. Con un importe va la etiqueta arriba y la cifra abajo. En un pago
 * parcial son dos filas iguales, "Ahora" y "Debe", con las cifras alineadas: ocupan el mismo alto. En pantallas de
 * menos de 360 px esas cifras se achican para seguir entrando junto al boton.
 */
export function ImportesPieCobro({ importes: { principal, restoDeuda } }: ImportesPieCobroProps) {
  if (restoDeuda === null) {
    return (
      <p role="status" className="flex flex-col">
        <span className="text-cuerpo text-texto-suave">{principal.etiqueta}</span>
        <span className="text-cifra-secundaria font-bold tabular-nums">{formatearMoneda(principal.monto)}</span>
      </p>
    )
  }

  return (
    <FilasPagoParcial ahora={principal.monto} debe={restoDeuda} claseCifra="text-campo max-[22.5rem]:text-cuerpo" />
  )
}
