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
  /** Datos propios del cliente de un comprobante (el DNI y el telefono del deudor), junto a su nombre. */
  children?: ReactNode
}

/**
 * Los datos de la venta, en el mismo orden y con las mismas palabras en todos los comprobantes, en grupos separados por
 * aire y sin titulos: la venta (fechas, origen, entrega y vendedor), el cliente de un fiado (con sus datos, que llegan
 * como `children`) y, con envio, el envio (ver `FilasDatosEnvio`). Cada grupo va en dos columnas.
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
  const hayCliente = (cliente !== null && cliente !== undefined) || children !== undefined

  return (
    <div className="flex flex-col gap-bloque">
      {/* --- LA VENTA --- */}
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
      </DatosComprobante>

      {/* --- EL CLIENTE DE UN FIADO: deudor, DNI y telefono juntos --- */}
      {hayCliente && (
        <DatosComprobante>
          {cliente !== null && cliente !== undefined && (
            <DatoComprobante etiqueta={cliente.etiqueta}>{cliente.nombre}</DatoComprobante>
          )}
          {children}
        </DatosComprobante>
      )}

      {/* --- EL ENVIO --- */}
      {datosEnvio.length > 0 && (
        <DatosComprobante>
          <FilasDatosEnvio datos={datosEnvio} />
        </DatosComprobante>
      )}
    </div>
  )
}
