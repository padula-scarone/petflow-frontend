import { formatearMoneda } from '@/lib/formatear-moneda'
import { cn } from '@/lib/utils'

/** Props de las dos filas de un pago parcial. */
interface FilasPagoParcialProps {
  /** Lo que se cobra ahora. */
  ahora: number
  /** Lo que queda debiendo. */
  debe: number
  className?: string
  /** Tamano de las dos cifras, que siempre es el mismo: lo decide el lugar donde van. */
  claseCifra: string
}

/** "Ahora" y "Debe" en dos filas iguales, con las cifras alineadas. Van asi en el pie del cobro y en el panel. */
export function FilasPagoParcial({ ahora, debe, className, claseCifra }: FilasPagoParcialProps) {
  const clasesCifra = cn('text-right font-bold tabular-nums', claseCifra)

  return (
    <dl role="status" className={cn('grid grid-cols-[auto_auto] items-baseline gap-x-interno', className)}>
      <dt className="text-cuerpo text-texto-suave">Ahora</dt>
      <dd className={clasesCifra}>{formatearMoneda(ahora)}</dd>
      <dt className="text-cuerpo text-texto-suave">Debe</dt>
      <dd className={clasesCifra}>{formatearMoneda(debe)}</dd>
    </dl>
  )
}
