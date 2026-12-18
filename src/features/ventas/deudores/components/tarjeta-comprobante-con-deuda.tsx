import type { ReactNode } from 'react'
import { TriangleAlert } from 'lucide-react'
import { Alert, AlertDescription } from '@/components/ui/alert'
import { Card } from '@/components/ui/card'
import { Separator } from '@/components/ui/separator'
import { formatearMoneda } from '@/lib/formatear-moneda'
import { DatoComprobante, DatosComprobante } from '@/features/ventas/components/datos-comprobante'
import { DatosVentaComprobante } from '@/features/ventas/components/datos-venta-comprobante'
import { EncabezadoComprobante } from '@/features/ventas/components/encabezado-comprobante'
import { InsigniaEstadoVenta } from '@/features/ventas/components/insignia-estado-venta'
import { PieTotalesComprobante } from '@/features/ventas/components/pie-totales-comprobante'
import { SeccionComprobante } from '@/features/ventas/components/seccion-comprobante'
import { SeccionProductosComprobante } from '@/features/ventas/components/seccion-productos-comprobante'
import { TablaMediosPagoComprobante } from '@/features/ventas/components/tabla-medios-pago-comprobante'
import type { ComprobanteConDeuda } from '@/features/ventas/deudores/types/comprobante-con-deuda'
import { describirFechaEstimada } from '@/features/ventas/deudores/utils/fechas-estimadas'
import { formatearTelefonoDeudor } from '@/features/ventas/deudores/utils/validar-datos-deudor'
import { construirFilasDescuentoManual } from '@/features/ventas/utils/construir-pie-totales-comprobante'
import { listarDatosEnvio } from '@/features/ventas/utils/listar-datos-envio'
import { listarDatosInternosEnvio } from '@/features/ventas/utils/listar-datos-internos-envio'

/** Props de la tarjeta con todo el desglose de una venta con deuda. */
interface TarjetaComprobanteConDeudaProps {
  comprobante: ComprobanteConDeuda
  anulada?: boolean
  /** Lo que va al final de la tarjeta. */
  children?: ReactNode
}

/**
 * Comprobante de una venta con deuda, con las mismas secciones que cualquier otro. Una deuda total no tiene medios de
 * pago (no pago nada); una parcial muestra con que pago la parte inicial.
 */
export function TarjetaComprobanteConDeuda({ comprobante, anulada = false, children }: TarjetaComprobanteConDeudaProps) {
  const { deudor, tipoDeuda } = comprobante
  const subtotalProductos = comprobante.detalles.reduce((acumulado, detalle) => acumulado + detalle.subtotal, 0)

  return (
    <Card className="gap-bloque p-contorno">
      <EncabezadoComprobante numeroComprobante={comprobante.numeroComprobante}>
        <InsigniaEstadoVenta estado={anulada ? 'ANULADA' : 'PENDIENTE_PAGO'} />
      </EncabezadoComprobante>

      <DatosVentaComprobante
        fechaVenta={comprobante.fechaHora}
        origen={comprobante.canalVenta === 'mostrador' ? 'Mostrador' : 'Digital'}
        entrega={comprobante.tipoEntrega === 'retiro' ? 'Retiro' : 'Envío'}
        vendedor={comprobante.nombreVendedor}
        cliente={{ etiqueta: 'Deudor', nombre: deudor.nombreCompleto }}
        datosEnvio={[
          ...listarDatosEnvio(comprobante.tipoEntrega === 'envio', comprobante),
          ...listarDatosInternosEnvio(comprobante.tipoEntrega === 'envio', comprobante),
        ]}
      >
        <DatoComprobante etiqueta="DNI">{deudor.dni}</DatoComprobante>
        <DatoComprobante etiqueta="Teléfono">{formatearTelefonoDeudor(deudor.telefono)}</DatoComprobante>
      </DatosVentaComprobante>

      {/* --- AVISO: EL PAGO INICIAL NO QUEDO REGISTRADO (O NO SE PUDO CONFIRMAR) --- */}
      {!anulada && comprobante.avisoPagoInicial !== null && (
        <Alert>
          <TriangleAlert aria-hidden="true" />
          <AlertDescription>{comprobante.avisoPagoInicial}</AlertDescription>
        </Alert>
      )}

      <Separator />

      <SeccionProductosComprobante
        detalles={comprobante.detalles}
        pie={
          <PieTotalesComprobante
            filas={construirFilasDescuentoManual(subtotalProductos, comprobante.descuentoManual)}
            total={formatearMoneda(comprobante.importeVenta)}
          />
        }
      />

      {/* Anulada no debe nada ni queda nada por cobrar: los pagos no se muestran */}
      {!anulada && (
        <>
      <Separator />

      {/* --- PAGOS: LO PAGADO AHORA, LO QUE QUEDA DEBIENDO Y CON QUE SE PAGO --- */}
      {/* No se muestra "pagado + debe = total": con recargos o descuentos de los medios esa suma no cierra, porque el
          ajuste solo alcanza a lo que se pago ahora */}
      <SeccionComprobante idTitulo="titulo-pagos" titulo="Pagos">
        <DatosComprobante>
          {tipoDeuda === 'PARCIAL' && (
            <DatoComprobante etiqueta="Pagó ahora">{formatearMoneda(comprobante.montoPagadoAhora)}</DatoComprobante>
          )}
          <DatoComprobante etiqueta="Queda debiendo" destacado>
            {formatearMoneda(comprobante.montoAdeudado)}
          </DatoComprobante>
          <DatoComprobante etiqueta="Fecha estimada de pago">{describirFechaEstimada(comprobante.fechaEstimadaPago)}</DatoComprobante>
          {/* El pago inicial es un cobro del fiado: tiene su propio comprobante, distinto del de la venta */}
          {comprobante.numeroReciboPagoInicial !== null && (
            <DatoComprobante etiqueta="Comprobante del pago">{comprobante.numeroReciboPagoInicial}</DatoComprobante>
          )}
        </DatosComprobante>
        {comprobante.pagos.length > 0 && <TablaMediosPagoComprobante pagos={comprobante.pagos} explicarAjuste montoYaVisible />}
        <p className="text-auxiliar text-texto-suave">
          {tipoDeuda === 'TOTAL'
            ? 'No ingresó a la caja: queda pendiente hasta que el cliente la pague.'
            : 'Lo pagado ahora ingresó a la caja. El resto queda pendiente hasta que el cliente lo pague.'}
        </p>
      </SeccionComprobante>
        </>
      )}
      {children}
    </Card>
  )
}
