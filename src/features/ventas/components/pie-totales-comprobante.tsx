import type { ReactNode } from 'react'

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
  etiquetaTotal?: string
  /** Ya formateado. */
  total: string
}

/**
 * Lo que cierra la tabla de productos: el desglose (si lo hay) y el total. Cada fila ocupa todo el ancho de la tabla, con
 * la etiqueta a la izquierda y el importe a la derecha sin partirse nunca, asi nada baja de renglon ni se desalinea.
 * El total es la cifra mas grande del comprobante, una sola vez.
 */
export function PieTotalesComprobante({ filas, etiquetaTotal = 'Total', total }: PieTotalesComprobanteProps) {
  return (
    <dl className="flex flex-col gap-interno px-3 pt-interno text-cuerpo">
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
        <dt className="text-titulo-seccion font-bold">{etiquetaTotal}</dt>
        <dd className="shrink-0 text-cifra-principal font-bold whitespace-nowrap tabular-nums">{total}</dd>
      </div>
    </dl>
  )
}
