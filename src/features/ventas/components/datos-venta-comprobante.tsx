import type { ReactNode } from 'react'
import { formatearFechaHora } from '@/lib/formatear-fecha-hora'
import { DatoComprobante, DatosComprobante } from '@/features/ventas/components/datos-comprobante'
import { FilasDatosEnvio } from '@/features/ventas/components/filas-datos-envio'
import type { DatoEnvio } from '@/features/ventas/utils/listar-datos-envio'

/** Props de los datos de la venta. */
interface DatosVentaComprobanteProps {
  /** ISO 8601. */
  fechaVenta: string
  /** ISO 8601; null si todavia no se pago. Sin valor (undefined), la fila no se muestra. */
  fechaPago?: string | null
  origen: string
  entrega: string
  vendedor: string
  /** La persona de un fiado: "Deudor" mientras debe, "Fiada a" si ya saldo o se anulo. */
  cliente?: { etiqueta: string; nombre: string } | null
  datosEnvio: DatoEnvio[]
  /** Datos propios de un comprobante (el DNI y el telefono del deudor, por ejemplo), al final. */
  children?: ReactNode
}

/**
 * Los datos de la venta, en el mismo orden y con las mismas palabras en todos los comprobantes: fecha de la venta y del
 * pago, origen y entrega, vendedor, la persona del fiado y, con envio, su direccion.
 */
export function DatosVentaComprobante({
  fechaVenta,
  fechaPago,
  origen,
  entrega,
  vendedor,
  cliente,
  datosEnvio,
  children,
}: DatosVentaComprobanteProps) {
  return (
    <DatosComprobante>
      <DatoComprobante etiqueta="Fecha de la venta" ancho={fechaPago === undefined}>
        {formatearFechaHora(fechaVenta)}
      </DatoComprobante>
      {fechaPago !== undefined && (
        // Sin pago (un fiado o una venta anulada) alcanza un guion: el estado ya esta arriba
        <DatoComprobante etiqueta="Fecha del pago">{fechaPago === null ? '—' : formatearFechaHora(fechaPago)}</DatoComprobante>
      )}
      <DatoComprobante etiqueta="Origen">{origen}</DatoComprobante>
      <DatoComprobante etiqueta="Entrega">{entrega}</DatoComprobante>
      <DatoComprobante etiqueta="Vendedor">{vendedor}</DatoComprobante>
      {cliente !== null && cliente !== undefined && (
        <DatoComprobante etiqueta={cliente.etiqueta}>{cliente.nombre}</DatoComprobante>
      )}
      <FilasDatosEnvio datos={datosEnvio} />
      {children}
    </DatosComprobante>
  )
}
