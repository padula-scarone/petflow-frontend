import type { Comprobante, PagoComprobante } from '@/features/ventas/types/comprobante'
import type { PagoVentaDetalle, VentaDetalle } from '@/features/ventas/types/historial'

/** Pasa un pago del back a la forma que usan los componentes del comprobante. */
function convertirPago(pago: PagoVentaDetalle): PagoComprobante {
  const datosComunes = {
    idMedioPago: pago.idMedioPago,
    nombreMedioPago: pago.nombreMedioPago,
    montoBase: pago.montoBase,
    porcentajeAjuste: pago.porcentajeAplicado,
    montoAjuste: pago.montoFinal - pago.montoBase,
    montoFinal: pago.montoFinal,
  }
  // El back solo informa recibido y vuelto en efectivo; sin "Paga con" ambos quedan en null
  return pago.admiteVuelto
    ? { ...datosComunes, admiteVuelto: true, montoRecibido: pago.montoRecibido, vuelto: pago.vuelto }
    : { ...datosComunes, admiteVuelto: false }
}

/**
 * Adapta una venta del back al Comprobante de Registrar Venta, para reutilizar sus componentes
 * y sus enlaces de envio. Con pagos es cobrada. Sin pagos hay dos casos y los distingue el estado de la venta: una
 * pendiente (o anulada) es un fiado; una completada es un fiado ya saldado con cobros de la deuda, que se guardan aparte
 * y por eso la venta no tiene pagos propios. Mirar solo los pagos hacia pasar un fiado saldado por una deuda.
 * El comprobante no tiene estado anulada: la vista de detalle muestra ese caso por su cuenta.
 */
export function convertirVentaAComprobante(venta: VentaDetalle): Comprobante {
  const datosComunes = {
    idVenta: String(venta.idVenta),
    numeroComprobante: venta.numeroComprobante,
    fechaHora: venta.fechaHora,
    canalVenta: venta.origen === 'MOSTRADOR' ? ('mostrador' as const) : ('digital' as const),
    tipoEntrega: venta.modalidadEntrega === 'RETIRO' ? ('retiro' as const) : ('envio' as const),
    direccionEnvio: venta.direccionEnvio,
    destinatarioEnvio: venta.destinatarioEnvio,
    tipoEnvio: venta.tipoEnvio,
    telefonoEnvio: venta.telefonoEnvio,
    notasEnvio: venta.notasEnvio,
    fechaEntrega: venta.fechaEntrega,
    horaEntregaDesde: venta.horaEntregaDesde,
    horaEntregaHasta: venta.horaEntregaHasta,
    nombreVendedor: venta.vendedor.nombre,
    detalles: venta.items.map((item) => ({
      idProducto: String(item.idProducto),
      nombreProducto: item.nombreProducto,
      formato: item.formatoVenta === 'GRANEL' ? ('granel' as const) : ('unidad' as const),
      cantidad: item.cantidad,
      precioUnitario: item.precioUnitario,
      subtotal: item.subtotal,
    })),
    descuentoManual:
      venta.descuentoManual > 0
        ? {
            motivo: venta.motivoDescuento ?? 'Sin motivo registrado',
            monto: venta.descuentoManual,
          }
        : null,
    subtotalProductos: venta.subtotalBruto,
    montoTotal: venta.montoTotal,
  }

  const [primerPago, ...otrosPagos] = venta.pagos.map(convertirPago)
  if (!primerPago) {
    // Quien pago es la persona del fiado; si el back no la manda queda el texto de respaldo de siempre
    const clienteDelFiado = venta.clienteReferencia ?? venta.deudor?.nombreCompleto ?? 'Sin cliente'
    if (venta.estado === 'COMPLETADA') {
      return { ...datosComunes, estado: 'fiado-saldado', clienteReferencia: clienteDelFiado, fechaHoraPago: venta.fechaHoraPago }
    }
    return {
      ...datosComunes,
      estado: 'pendiente-pago',
      // Un fiado nuevo no tiene cliente como texto: el que debe es el deudor
      clienteReferencia: clienteDelFiado,
    }
  }
  return {
    ...datosComunes,
    estado: 'completada',
    clienteReferencia: venta.clienteReferencia,
    pagos: [primerPago, ...otrosPagos],
  }
}
