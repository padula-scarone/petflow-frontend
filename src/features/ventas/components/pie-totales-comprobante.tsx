import type { ReactNode } from 'react'
import { cn } from '@/lib/utils'

/** Una fila del desglose: lo que suma o resta antes del total. */
export interface FilaPieTotales {
  etiqueta: string
  /** Aclaracion debajo de la etiqueta: el motivo de un descuento o el porcentaje de un medio. */
  nota?: ReactNode
  /** Ya formateado, con su signo si resta. */
  importe: string
}

/** Props del pie de totales. */
interface PieTotalesComprobanteProps {
  filas: FilaPieTotales[]
  /** Ya formateado. */
  total: string
  /** true: arriba no hay una tabla a la que alinearse, asi que va sin su sangria. */
  sinTabla?: boolean
}

/**
 * Lo que cierra la tabla de productos: el desglose (si lo hay) y el total. Cada fila ocupa todo el ancho de la tabla, con
 * la etiqueta a la izquierda y el importe a la derecha sin partirse nunca, asi nada baja de renglon ni se desalinea.
 * El total es la cifra mas grande del comprobante, una sola vez.
 */
export function PieTotalesComprobante({ filas, total, sinTabla = false }: PieTotalesComprobanteProps) {
  return (
    <dl className={cn('flex flex-col gap-interno pt-interno text-cuerpo', !sinTabla && 'px-3')}>
      {filas.map((fila) => (
        <div key={fila.etiqueta} className="flex items-baseline justify-between gap-bloque">
          <dt className="min-w-0 text-texto-suave">
            {fila.etiqueta}
            {fila.nota !== undefined && <span className="block text-auxiliar tabular-nums">{fila.nota}</span>}
          </dt>
          <dd className="shrink-0 font-medium whitespace-nowrap tabular-nums">{fila.importe}</dd>
        </div>
      ))}
      <div className="flex items-baseline justify-between gap-bloque">
        <dt className="text-titulo-seccion font-bold">Total</dt>
        <dd className="shrink-0 text-cifra-principal font-bold whitespace-nowrap tabular-nums">{total}</dd>
      </div>
    </dl>
  )
}
