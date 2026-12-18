import type { ReactNode } from 'react'
import { Card } from '@/components/ui/card'
import { Separator } from '@/components/ui/separator'
import { DatosVentaComprobante } from '@/features/ventas/components/datos-venta-comprobante'
import { EncabezadoComprobante } from '@/features/ventas/components/encabezado-comprobante'
import { InsigniaEstadoVenta } from '@/features/ventas/components/insignia-estado-venta'
import { PieTotalesComprobante } from '@/features/ventas/components/pie-totales-comprobante'
import { SeccionComprobante } from '@/features/ventas/components/seccion-comprobante'
import { SeccionProductosComprobante } from '@/features/ventas/components/seccion-productos-comprobante'
import { TablaMediosPagoComprobante } from '@/features/ventas/components/tabla-medios-pago-comprobante'
import type { Comprobante } from '@/features/ventas/types/comprobante'
import { construirPieTotales } from '@/features/ventas/utils/construir-pie-totales-comprobante'
import { listarDatosEnvio } from '@/features/ventas/utils/listar-datos-envio'
import { listarDatosInternosEnvio } from '@/features/ventas/utils/listar-datos-internos-envio'

/** Props de la tarjeta con todo el desglose de la venta. */
interface TarjetaComprobanteProps {
  comprobante: Comprobante
  anulada?: boolean
  /** Lo que va al final de la tarjeta. */
  children?: ReactNode
}

/** El comprobante de la venta recien registrada: encabezado, datos, productos con su total y pagos. */
export function TarjetaComprobante({ comprobante, anulada = false, children }: TarjetaComprobanteProps) {
  const estado = comprobante.estado === 'pendiente-pago' ? 'PENDIENTE_PAGO' : 'COMPLETADA'
  const pie = construirPieTotales(comprobante)

  return (
    <Card className="gap-bloque p-contorno">
      <EncabezadoComprobante numeroComprobante={comprobante.numeroComprobante}>
        <InsigniaEstadoVenta estado={anulada ? 'ANULADA' : estado} />
      </EncabezadoComprobante>

      <DatosVentaComprobante
        fechaVenta={comprobante.fechaHora}
        origen={comprobante.canalVenta === 'mostrador' ? 'Mostrador' : 'Digital'}
        entrega={comprobante.tipoEntrega === 'retiro' ? 'Retiro' : 'Envío'}
        vendedor={comprobante.nombreVendedor}
        datosEnvio={[
          ...listarDatosEnvio(comprobante.tipoEntrega === 'envio', comprobante),
          ...listarDatosInternosEnvio(comprobante.tipoEntrega === 'envio', comprobante),
        ]}
      />

      <Separator />

      <SeccionProductosComprobante
        detalles={comprobante.detalles}
        pie={<PieTotalesComprobante filas={pie.filas} total={pie.total} />}
      />

      {/* --- PAGOS: UN FIADO TODAVIA NO TIENE --- */}
      {comprobante.estado === 'completada' && (
        <>
          <Separator />
          <SeccionComprobante idTitulo="titulo-pagos" titulo="Pagos">
            <TablaMediosPagoComprobante pagos={comprobante.pagos} montoYaVisible />
          </SeccionComprobante>
        </>
      )}
      {children}
    </Card>
  )
}
