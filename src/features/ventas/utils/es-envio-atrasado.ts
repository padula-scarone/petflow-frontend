import type { VentaHistorialConsultada } from '@/features/ventas/types/historial'

/** true si el envio sigue pendiente y su dia de entrega ya paso. */
export function esEnvioAtrasado(envio: VentaHistorialConsultada, hoy: string) {
  return envio.fechaHoraEntregado === null && envio.fechaEntrega !== null && envio.fechaEntrega < hoy
}
