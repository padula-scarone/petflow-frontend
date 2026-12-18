import { formatearFechaHora } from '@/lib/formatear-fecha-hora'
import type { EstadoVentaHistorial, ModalidadEntrega } from '@/features/ventas/types/historial'
import type { TipoEnvio } from '@/features/ventas/types/venta'

/** Lo que hace falta de una venta para saber como va su entrega. */
interface VentaConEntrega {
  modalidadEntrega: ModalidadEntrega
  estado: EstadoVentaHistorial
  fechaHoraEntregado: string | null
  /** Quien marco la entrega. Solo el detalle de la venta lo trae: el listado no. */
  usuarioEntregado?: { nombre: string } | null
}

/** Como va la entrega de un envio, listo para mostrar. */
export interface EstadoEntregaVenta {
  /** true si el envio ya tiene la marca de entregado. */
  entregado: boolean
  /** "Pendiente de entrega" o "Entregado" con su fecha y hora. */
  texto: string
}

/**
 * Como va la entrega de una venta, con quien la marco si se sabe. null cuando no hay nada que seguir: con Retiro no hay envio, y en una venta anulada el
 * envio esta cancelado (conserva la marca que tuviera, pero ya no cuenta).
 */
export function describirEstadoEntrega(venta: VentaConEntrega): EstadoEntregaVenta | null {
  if (venta.modalidadEntrega !== 'ENVIO' || venta.estado === 'ANULADA') return null
  return venta.fechaHoraEntregado === null
    ? { entregado: false, texto: 'Pendiente de entrega' }
    : {
        entregado: true,
        // Quien lo marco no es quien lo entrego: con su nombre se dice que alguien lo marco, sin el, que esta entregado
        texto: venta.usuarioEntregado
          ? `Marcado como entregado el ${formatearFechaHora(venta.fechaHoraEntregado)} por ${venta.usuarioEntregado.nombre}`
          : `Entregado el ${formatearFechaHora(venta.fechaHoraEntregado)}`,
      }
}

/** Quien lleva el envio, para mostrar: "Propio" o "Tercerizado". */
export function describirTipoEnvio(tipoEnvio: TipoEnvio) {
  return tipoEnvio === 'propio' ? 'Propio' : 'Tercerizado'
}
