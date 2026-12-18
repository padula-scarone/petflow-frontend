import type { FilaHistorial } from '@/features/ventas/types/historial'

/** true si la venta tiene un envio que ver en Envios: es con envio y no esta anulada (el envio de una anulada esta cancelado). */
export function tieneEnvioParaVer(fila: FilaHistorial) {
  return fila.modalidadEntrega === 'ENVIO' && fila.estado !== 'ANULADA'
}
