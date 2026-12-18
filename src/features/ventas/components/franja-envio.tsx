import { InsigniaEstado } from '@/features/ventas/components/insignia-estado'
import { PRESENTACION_ATRASADO } from '@/features/ventas/config/presentacion-atrasado'
import type { VentaHistorialConsultada } from '@/features/ventas/types/historial'
import { describirDiaEntrega } from '@/features/ventas/utils/describir-dia-entrega'
import { describirFranjaEntrega } from '@/features/ventas/utils/describir-franja-entrega'

/** Props de cada pieza de la entrega de un envio. */
interface PiezaEnvioProps {
  fila: VentaHistorialConsultada
}

/** El dia de entrega ("Hoy", "Mañana", "Sáb 5 dic"), en negrita: es el titulo de un envio. */
export function DiaEntregaEnvio({ fila, hoy }: PiezaEnvioProps & { hoy: string }) {
  return <p className="font-bold">{describirDiaEntrega(fila.fechaEntrega, hoy)}</p>
}

/** El horario de entrega, por ejemplo "15:00 a 20:00". */
export function HorarioEntregaEnvio({ fila }: PiezaEnvioProps) {
  return <p className="tabular-nums">{describirFranjaEntrega(fila.horaEntregaDesde, fila.horaEntregaHasta)}</p>
}

/** "Atrasado", en rojo como en Deudores: un envio pendiente cuyo dia de entrega ya paso. */
export function InsigniaAtrasadoEnvio({ className }: { className?: string }) {
  return <InsigniaEstado presentacion={PRESENTACION_ATRASADO} className={className} />
}

/** Props de la entrega de un envio. */
interface FranjaEnvioProps extends PiezaEnvioProps {
  /** true si sigue pendiente y su dia de entrega ya paso: se marca debajo. */
  atrasado: boolean
  /** Fecha de hoy en Argentina como AAAA-MM-DD: de ahi salen "Hoy", "Mañana" y "Ayer". */
  hoy: string
}

/**
 * Cuando hay que entregar un envio, en la tabla de PC: el dia (negrita, como el comprobante en el Historial), el horario,
 * el numero de venta en gris y, si corresponde, "Atrasado".
 */
export function FranjaEnvio({ fila, atrasado, hoy }: FranjaEnvioProps) {
  return (
    <div className="flex flex-col items-start">
      <DiaEntregaEnvio fila={fila} hoy={hoy} />
      <HorarioEntregaEnvio fila={fila} />
      <p className="text-auxiliar text-texto-suave tabular-nums">{fila.numeroComprobante}</p>
      {atrasado && <InsigniaAtrasadoEnvio className="mt-1" />}
    </div>
  )
}
