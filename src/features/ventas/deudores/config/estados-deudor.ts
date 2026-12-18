import { CircleCheck } from 'lucide-react'
import { PRESENTACION_ATRASADO } from '@/features/ventas/config/presentacion-atrasado'
import type { PresentacionEstado } from '@/features/ventas/types/compartidos'

/** Lo que se destaca de un deudor en la lista. Quien debe y esta al dia no lleva estado. */
export const PRESENTACION_ESTADO_DEUDOR: Record<'ATRASADO' | 'SIN_DEUDA', PresentacionEstado> = {
  ATRASADO: PRESENTACION_ATRASADO,
  SIN_DEUDA: {
    etiqueta: 'Sin deuda',
    icono: CircleCheck,
    claseInsignia: 'bg-green-200',
  },
}
