import type { ReactNode } from 'react'
import { cn } from '@/lib/utils'

/** Los datos de un comprobante, en dos columnas: la etiqueta en gris arriba y el valor debajo. */
export function DatosComprobante({ children }: { children: ReactNode }) {
  return <dl className="grid grid-cols-2 gap-x-bloque gap-y-interno text-cuerpo">{children}</dl>
}

/** Props de un dato. */
interface DatoComprobanteProps {
  etiqueta: string
  /** true: ocupa las dos columnas (una direccion larga, una fecha sola). */
  ancho?: boolean
  /** El valor sin negrita media: para el dato que es un monto clave se usa `destacado`. */
  destacado?: boolean
  children: ReactNode
}

/** Un dato: etiqueta (`texto-suave`) y valor (`font-medium`; en negrita si es `destacado`). */
export function DatoComprobante({ etiqueta, ancho = false, destacado = false, children }: DatoComprobanteProps) {
  return (
    <div className={cn('min-w-0', ancho && 'col-span-2')}>
      <dt className="text-texto-suave">{etiqueta}</dt>
      <dd className={cn('break-words tabular-nums', destacado ? 'font-bold' : 'font-medium')}>{children}</dd>
    </div>
  )
}
