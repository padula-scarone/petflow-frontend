import { Ban, CircleCheck, Clock } from 'lucide-react'
import type { PresentacionEstado } from '@/features/ventas/types/compartidos'
import type { EstadoVentaHistorial } from '@/features/ventas/types/historial'

/** Como se presenta cada estado de venta: siempre icono y texto, nunca solo color. */
export type PresentacionEstadoVenta = PresentacionEstado

export const PRESENTACION_ESTADO_VENTA: Record<EstadoVentaHistorial, PresentacionEstadoVenta> = {
  COMPLETADA: {
    etiqueta: 'Completada',
    icono: CircleCheck,
    claseInsignia: 'bg-green-100',
  },
  PENDIENTE_PAGO: {
    etiqueta: 'Fiada',
    icono: Clock,
    claseInsignia: 'bg-amber-100',
  },
  // Rojo donde se mira esa venta en particular (el detalle). En las listas va en gris, para que no compita
  ANULADA: {
    etiqueta: 'Anulada',
    icono: Ban,
    claseInsignia: 'bg-red-100',
  },
}
