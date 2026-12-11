import { CalendarX } from 'lucide-react'
import { cn } from '@/lib/utils'
import { InsigniaEstado } from '@/features/ventas/components/insignia-estado'
import { PRESENTACION_ESTADO_DEUDOR } from '@/features/ventas/deudores/config/estados-deudor'
import { describirFechaEstimada } from '@/features/ventas/deudores/utils/fechas-estimadas'

/** Props de la proxima fecha de pago de un deudor. */
interface EstadoProximoPagoProps {
  /** AAAA-MM-DD; null si ningun fiado pendiente tiene fecha. */
  fecha: string | null
  /** Verdadero si la fecha ya paso: se muestra como "Atrasado". */
  vencido: boolean
  /** Sin saldo no hay nada que pagar: no se muestra "Sin fecha" sino un guion. */
  tieneSaldo: boolean
  /**
   * Donde va "Atrasado". apilada (por defecto, en las tablas): debajo de la fecha, para que la columna no se ensanche.
   * en-linea (en las tarjetas): al lado de la fecha.
   */
  disposicion?: 'apilada' | 'en-linea'
  className?: string
}

/** La fecha del proximo pago. Una fecha que ya paso se destaca como "Atrasado". */
export function EstadoProximoPago({
  fecha,
  vencido,
  tieneSaldo,
  disposicion = 'apilada',
  className,
}: EstadoProximoPagoProps) {
  if (!tieneSaldo) return <span className={cn('text-texto-suave', className)}>—</span>
  if (fecha === null) return <span className={cn('text-texto-suave', className)}>Sin fecha</span>

  if (!vencido) {
    return <span className={cn('whitespace-nowrap tabular-nums', className)}>{describirFechaEstimada(fecha)}</span>
  }

  if (disposicion === 'en-linea') {
    return (
      <span className={cn('inline-flex flex-wrap items-center gap-x-1 font-medium text-peligro tabular-nums', className)}>
        <CalendarX aria-hidden="true" className="size-4 shrink-0" />
        <span className="sr-only">Atrasado: </span>
        {describirFechaEstimada(fecha)}
        <span aria-hidden="true">· Atrasado</span>
      </span>
    )
  }

  // La fecha queda como las demas, alineada con su columna; el estado va debajo, con su icono
  return (
    <span className={cn('flex flex-col whitespace-nowrap tabular-nums', className)}>
      {describirFechaEstimada(fecha)}
      <InsigniaEstado presentacion={PRESENTACION_ESTADO_DEUDOR.ATRASADO} />
    </span>
  )
}
