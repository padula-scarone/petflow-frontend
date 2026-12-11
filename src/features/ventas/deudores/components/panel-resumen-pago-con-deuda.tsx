import { Card } from '@/components/ui/card'
import { formatearMoneda, formatearMonedaConSigno } from '@/lib/formatear-moneda'
import { cn } from '@/lib/utils'
import { CLASE_TOP_BAJO_ETAPAS } from '@/features/ventas/components/indicador-etapas-venta'
import { BotonCancelarVenta } from '@/features/ventas/components/boton-cancelar-venta'
import { BotonConfirmarCobro } from '@/features/ventas/components/boton-confirmar-cobro'
import { AvisoConfirmarCobro } from '@/features/ventas/deudores/components/aviso-confirmar-cobro'
import { FilasPagoParcial } from '@/features/ventas/deudores/components/filas-pago-parcial'
import type { EstadoPagoConDeuda } from '@/features/ventas/deudores/types/pago-con-deuda'
import { describirImportesPago } from '@/features/ventas/deudores/utils/describir-importes-pago'
import type { EstadoEnvioVenta } from '@/features/ventas/types/envio-venta'
import type { TipoEntrega } from '@/features/ventas/types/venta'

/** Props del panel de resumen del pago con deuda. Los botones solo se muestran en escritorio. */
interface PanelResumenPagoConDeudaProps {
  estadoPago: EstadoPagoConDeuda
  /** Estado del envio de una venta de contado (la que va al back real). */
  estadoEnvio: EstadoEnvioVenta
  /** Para que el resumen diga como se entrega, aunque la seccion Entrega quede fuera de la vista. */
  tipoEntrega: TipoEntrega | null
  /** Verdadero mientras se registra una venta con deuda. */
  registrandoConDeuda: boolean
  onConfirmarPago: () => void
  onCancelarVenta: () => void
  onAjustarMontosAutomaticamente: () => void
}

/** Resumen de la venta: lo que vale, lo que se cobra ahora y lo que queda debiendo. */
export function PanelResumenPagoConDeuda({
  estadoPago,
  estadoEnvio,
  tipoEntrega,
  registrandoConDeuda,
  onConfirmarPago,
  onCancelarVenta,
  onAjustarMontosAutomaticamente,
}: PanelResumenPagoConDeudaProps) {
  const { resumen, puedeConfirmar } = estadoPago
  const { principal, restoDeuda } = describirImportesPago(estadoPago)
  // Con un excedente el recargo es el del total y no el de lo escrito de mas; null es "todavia no se sabe" (pago mixto)
  const ajusteMediosPago = estadoPago.excedido === null ? resumen.ajusteMediosPago : estadoPago.excedido.ajusteMedios
  // Sin descuentos ni recargos el desglose solo repetiria el total del pie
  const sinDescuentosNiRecargos = resumen.montoDescuentoManual === 0 && (ajusteMediosPago ?? 0) === 0
  const enviando = estadoEnvio.fase === 'enviando' || registrandoConDeuda

  return (
    // Fijo debajo de la franja de etapas. Hasta xl, donde solo se ve el desglose, la tarjeta aparece unicamente si hay
    // un descuento o un recargo que explicar
    <Card className={cn('gap-bloque p-contorno xl:sticky', CLASE_TOP_BAJO_ETAPAS, sinDescuentosNiRecargos && 'max-xl:hidden')}>
      {/* --- DESGLOSE --- */}
      <dl className="flex flex-col gap-interno text-cuerpo">
        <div className="flex justify-between gap-interno">
          <dt className="text-texto-suave">Subtotal productos</dt>
          <dd className="shrink-0 font-medium whitespace-nowrap tabular-nums">
            {formatearMoneda(resumen.subtotalProductos)}
          </dd>
        </div>
        <div className="flex justify-between gap-interno">
          <dt className="text-texto-suave">Descuento manual</dt>
          <dd className="shrink-0 font-medium whitespace-nowrap tabular-nums">
            {formatearMonedaConSigno(-resumen.montoDescuentoManual)}
          </dd>
        </div>
        <div className="flex justify-between gap-interno border-t pt-interno">
          <dt className="font-medium">Importe de la venta</dt>
          <dd className="shrink-0 font-bold whitespace-nowrap tabular-nums">{formatearMoneda(resumen.importeVenta)}</dd>
        </div>
        <div className="flex justify-between gap-interno">
          <dt className="text-texto-suave">Descuento/recargo medio de pago</dt>
          <dd className="shrink-0 font-medium whitespace-nowrap tabular-nums">
            {ajusteMediosPago === null ? '—' : formatearMonedaConSigno(ajusteMediosPago)}
          </dd>
        </div>
        {tipoEntrega !== null && (
          <div className="flex justify-between gap-interno">
            <dt className="text-texto-suave">Entrega</dt>
            <dd className="shrink-0 font-medium">{tipoEntrega === 'envio' ? 'Envío' : 'Retiro'}</dd>
          </div>
        )}
      </dl>

      {/* --- IMPORTES: lo que se cobra ahora; en un fiado total, la deuda; en un pago parcial, las dos cosas --- */}
      {/* Solo desde xl: en celular los importes estan en el pie fijo, que siempre se ve */}
      {restoDeuda === null ? (
        // Si la cifra no entra al lado de la etiqueta, baja entera: la etiqueta no se parte
        <p className="hidden flex-wrap items-baseline justify-between gap-x-interno border-t pt-bloque xl:flex">
          <span className="text-cuerpo whitespace-nowrap text-texto-suave">{principal.etiqueta}</span>
          <span className="ml-auto text-cifra-principal font-bold tabular-nums">{formatearMoneda(principal.monto)}</span>
        </p>
      ) : (
        <FilasPagoParcial
          ahora={principal.monto}
          debe={restoDeuda}
          className="hidden grid-cols-[auto_1fr] gap-y-interno border-t pt-bloque xl:grid"
          claseCifra="text-cifra-secundaria"
        />
      )}

      {/* --- ACCIONES (ESCRITORIO) --- */}
      <div className="hidden flex-col gap-interno border-t pt-bloque xl:flex">
        <AvisoConfirmarCobro estadoPago={estadoPago} onAjustarAutomaticamente={onAjustarMontosAutomaticamente} />
        <BotonConfirmarCobro
          avanzaDePaso
          formaPago={estadoPago.fiarTodo ? 'fiado' : 'unico'}
          dejaDeuda={estadoPago.deuda !== null}
          etiqueta="REGISTRAR"
          habilitado={puedeConfirmar && !enviando}
          enviando={enviando}
          onConfirmarCobro={onConfirmarPago}
          className="w-full"
        />
        <BotonCancelarVenta etiqueta="Cancelar" onCancelarVenta={onCancelarVenta} deshabilitado={enviando} />
      </div>
    </Card>
  )
}
