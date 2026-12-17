import { Clock } from 'lucide-react'
import { InsigniaEstado } from '@/features/ventas/components/insignia-estado'
import type { VentaHistorialConsultada } from '@/features/ventas/types/historial'
import { describirDiaEntrega } from '@/features/ventas/utils/describir-dia-entrega'
import { describirFranjaEntrega } from '@/features/ventas/utils/describir-franja-entrega'

/** Props de la entrega de un envio. */
interface FranjaEnvioProps {
  fila: VentaHistorialConsultada
  /** true si sigue pendiente y su dia de entrega ya paso: se marca debajo. */
  atrasado: boolean
  /** Fecha de hoy en Argentina como AAAA-MM-DD: de ahi salen "Hoy", "Mañana" y "Ayer". */
  hoy: string
}

/**
 * Cuando hay que entregar un envio: el dia (lo unico en negrita de la fila, como el comprobante en el Historial), el
 * horario, el numero de venta en gris y, si corresponde, "Atrasado".
 */
export function FranjaEnvio({ fila, atrasado, hoy }: FranjaEnvioProps) {
  return (
    <div className="flex flex-col items-start">
      <p className="font-bold">{describirDiaEntrega(fila.fechaEntrega, hoy)}</p>
      <p className="tabular-nums">{describirFranjaEntrega(fila.horaEntregaDesde, fila.horaEntregaHasta)}</p>
      <p className="text-auxiliar text-texto-suave tabular-nums">{fila.numeroComprobante}</p>
      {atrasado && (
        <InsigniaEstado
          presentacion={{ etiqueta: 'Atrasado', icono: Clock, claseInsignia: 'bg-amber-200' }}
          className="mt-1"
        />
      )}
    </div>
  )
}
