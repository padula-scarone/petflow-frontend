import { formatearFechaHora } from '@/lib/formatear-fecha-hora'
import { formatearMoneda, formatearMonedaConSigno } from '@/lib/formatear-moneda'
import type { ReciboCobroMostrable } from '@/features/ventas/deudores/types/cobro-deudor'
import type { ComprobanteConDeuda } from '@/features/ventas/deudores/types/comprobante-con-deuda'
import { describirFechaEstimada } from '@/features/ventas/deudores/utils/fechas-estimadas'
import { formatearCantidad } from '@/features/ventas/utils/formatear-cantidad'
import { listarDatosEnvio } from '@/features/ventas/utils/listar-datos-envio'

// Los textos se precargan en WhatsApp o en el mail con deep links, igual que el resto de los comprobantes.

/** Texto del comprobante de una venta con deuda. */
export function construirTextoComprobanteConDeuda(comprobante: ComprobanteConDeuda) {
  const lineasProductos = comprobante.detalles.map(
    (detalle) =>
      `- ${formatearCantidad(detalle.cantidad, detalle.formato)} ${detalle.nombreProducto}: ${formatearMoneda(detalle.subtotal)}`,
  )
  const lineasAjustes = [
    ...(comprobante.descuentoManual
      ? [
          `- Descuento manual (${comprobante.descuentoManual.motivo}): ${formatearMonedaConSigno(-comprobante.descuentoManual.monto)}`,
        ]
      : []),
    ...comprobante.pagos
      .filter((pago) => pago.montoAjuste !== 0)
      .map(
        (pago) =>
          `- ${pago.montoAjuste < 0 ? 'Descuento' : 'Recargo'} ${pago.nombreMedioPago}: ${formatearMonedaConSigno(pago.montoAjuste)}`,
      ),
  ]
  const lineasPagos =
    comprobante.pagos.length > 0
      ? [
          'Pagó ahora:',
          ...comprobante.pagos.map((pago) => `- ${pago.nombreMedioPago}: ${formatearMoneda(pago.montoFinal)}`),
          ...(comprobante.numeroReciboPagoInicial === null ? [] : [`Comprobante del pago: ${comprobante.numeroReciboPagoInicial}`]),
        ]
      : []

  // El comprobante va al propio cliente: lleva a donde se envia y quien recibe
  const lineasEnvio = listarDatosEnvio(comprobante.tipoEntrega === 'envio', comprobante).map((dato) => `${dato.etiqueta}: ${dato.valor}`)

  return [
    `PetFlow - Comprobante ${comprobante.numeroComprobante}`,
    formatearFechaHora(comprobante.fechaHora),
    ...lineasEnvio,
    '',
    ...lineasProductos,
    ...(lineasAjustes.length > 0 ? ['', 'Descuentos y recargos:', ...lineasAjustes] : []),
    '',
    `IMPORTE DE LA VENTA: ${formatearMoneda(comprobante.importeVenta)}`,
    ...lineasPagos,
    `QUEDA DEBIENDO: ${formatearMoneda(comprobante.montoAdeudado)}`,
    `A nombre de: ${comprobante.deudor.nombreCompleto}`,
    `Fecha estimada de pago: ${describirFechaEstimada(comprobante.fechaEstimadaPago)}`,
  ].join('\n')
}

/** Texto del recibo consolidado de un cobro de fiados. */
export function construirTextoReciboCobro(recibo: ReciboCobroMostrable) {
  const lineasFiados = recibo.fiadosAbonados.map((fiado) => {
    const abonado = `- ${fiado.numeroComprobante}: abonó ${formatearMoneda(fiado.montoAbonado)}`
    if (fiado.anulado) return `${abonado} (venta anulada)`
    // Un cobro ya guardado no dice como quedo el fiado
    if (fiado.estadoResultante === undefined) return abonado
    const restante =
      fiado.estadoResultante === 'COMPLETADA'
        ? 'completado'
        : `falta ${formatearMoneda(fiado.montoFaltanteResultante ?? 0)}`
    return `${abonado} (${restante})`
  })
  const lineasPagos = recibo.pagos.map((pago) => `- ${pago.nombreMedioPago}: ${formatearMoneda(pago.montoFinal)}`)

  return [
    `PetFlow - Comprobante ${recibo.numeroRecibo}`,
    formatearFechaHora(recibo.fechaHora),
    `Deudor: ${recibo.deudor.nombreCompleto}`,
    '',
    'Fiados abonados:',
    ...lineasFiados,
    '',
    'Medios de pago:',
    ...lineasPagos,
    '',
    ...(recibo.montoRevertido ? [`Revertido: ${formatearMoneda(recibo.montoRevertido)}`] : []),
    `TOTAL COBRADO: ${formatearMoneda(recibo.montoTotalCobrado - (recibo.montoRevertido ?? 0))}`,
    ...(recibo.saldoRestanteDeudor === undefined ? [] : [`Saldo restante: ${formatearMoneda(recibo.saldoRestanteDeudor)}`]),
  ].join('\n')
}

/** Enlace wa.me con un texto precargado; sin telefono, WhatsApp abre el selector de contactos. */
export function construirEnlaceWhatsAppConTexto(texto: string) {
  return `https://wa.me/?text=${encodeURIComponent(texto)}`
}

/** Enlace mailto: con el asunto y el texto precargados. */
export function construirEnlaceMailConTexto(asunto: string, texto: string) {
  return `mailto:?subject=${encodeURIComponent(asunto)}&body=${encodeURIComponent(texto)}`
}
