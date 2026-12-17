import { describirClienteVenta, type DatosFiadoVenta } from '@/features/ventas/utils/describir-cliente-fiado'

/** Props de la linea con la persona de un fiado. */
interface LineaClienteVentaProps {
  venta: DatosFiadoVenta
  className?: string
}

/** "Deudor: Colapinto" mientras debe, "Fiada a Colapinto" si ya saldo o se anulo. Sin nada en una venta de contado. */
export function LineaClienteVenta({ venta, className }: LineaClienteVentaProps) {
  const cliente = describirClienteVenta(venta)
  if (cliente === null) return null

  return <p className={className}>{cliente.texto}</p>
}
