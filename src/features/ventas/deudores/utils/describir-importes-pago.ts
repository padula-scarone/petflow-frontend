import type { EstadoPagoConDeuda } from '@/features/ventas/deudores/types/pago-con-deuda'

/** Los importes que el cobro muestra junto al boton de registrar, en el pie y en el panel. */
export interface ImportesDelPago {
  /** El importe que se destaca. */
  principal: { etiqueta: 'Total' | 'Cobrás ahora' | 'Queda debiendo'; monto: number }
  /** Lo que queda debiendo cuando ademas se cobra una parte; null si no hay un segundo importe que mostrar. */
  restoDeuda: number | null
}

/**
 * Decide que importes mostrar. En un fiado total no entra plata: lo que se destaca es la deuda, sin un "$ 0,00" al
 * lado. Mientras no se eligio como paga (`deuda` en null), todavia no hay deuda que anunciar: se muestra el total.
 * Con un excedente tambien: lo cargado de mas no se va a cobrar.
 */
export function describirImportesPago({ formaPago, fiarTodo, resumen, deuda, excedido }: EstadoPagoConDeuda): ImportesDelPago {
  if (excedido !== null) {
    return { principal: { etiqueta: 'Total', monto: excedido.total }, restoDeuda: null }
  }
  if (fiarTodo && resumen.queDebe > 0) {
    return { principal: { etiqueta: 'Queda debiendo', monto: resumen.queDebe }, restoDeuda: null }
  }
  if (deuda !== null) {
    return { principal: { etiqueta: 'Cobrás ahora', monto: resumen.cobradoAhora }, restoDeuda: resumen.queDebe }
  }
  if (resumen.queDebe > 0) {
    return { principal: { etiqueta: 'Total', monto: resumen.importeVenta }, restoDeuda: null }
  }
  const etiqueta = formaPago === null && !fiarTodo ? 'Total' : 'Cobrás ahora'
  return { principal: { etiqueta, monto: resumen.cobradoAhora }, restoDeuda: null }
}
