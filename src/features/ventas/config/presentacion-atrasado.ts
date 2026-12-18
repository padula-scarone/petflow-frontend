import { CalendarX } from 'lucide-react'
import type { PresentacionEstado } from '@/features/ventas/types/compartidos'

/**
 * "Atrasado", igual en todas las pantallas: un fiado que paso su fecha estimada y un envio que paso su dia de entrega.
 * Es rojo porque pide atencion; el amarillo ya significa "esperando" (Fiada, Pendiente).
 */
export const PRESENTACION_ATRASADO: PresentacionEstado = {
  etiqueta: 'Atrasado',
  icono: CalendarX,
  claseInsignia: 'bg-red-200',
}
