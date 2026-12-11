import { CalendarX, CircleCheck } from 'lucide-react'
import type { PresentacionEstado } from '@/features/ventas/types/compartidos'

/** Lo que se destaca de un deudor en la lista. Quien debe y esta al dia no lleva estado. */
export const PRESENTACION_ESTADO_DEUDOR: Record<'ATRASADO' | 'SIN_DEUDA', PresentacionEstado> = {
  ATRASADO: {
    etiqueta: 'Atrasado',
    icono: CalendarX,
    claseInsignia: 'bg-red-100',
  },
  SIN_DEUDA: {
    etiqueta: 'Sin deuda',
    icono: CircleCheck,
    claseInsignia: 'bg-green-100',
  },
}
