import type { ComponentProps, ReactNode } from 'react'
import { cn } from '@/lib/utils'

/**
 * Las tablas de un comprobante (productos, medios de pago, pagos de un fiado) no llevan lineas sueltas: la linea solida
 * y de ancho completo es solo de las secciones. Aca el encabezado se distingue con un fondo suave y los renglones se
 * separan con una linea mas clara y mas corta (no llega a los bordes), que se ve como parte de la tabla.
 */
const LINEA_ENTRE_RENGLONES =
  'not-first:before:absolute not-first:before:inset-x-3 not-first:before:top-0 not-first:before:border-t not-first:before:border-neutral-200'

/** Encabezado de columnas: etiquetas en gris sobre un fondo suave, sin subrayado. */
export function CabeceraTablaComprobante({ className, ...propiedades }: ComponentProps<'div'>) {
  return (
    <div className={cn('rounded-chico bg-fondo-suave px-3 py-2 text-cuerpo text-texto-suave', className)} {...propiedades} />
  )
}

/** Los renglones de una tabla, uno debajo del otro. */
export function RenglonesTablaComprobante({ children }: { children: ReactNode }) {
  return <div className="flex flex-col">{children}</div>
}

/** Un renglon: aire arriba y abajo y, entre un renglon y el siguiente, la linea suave y corta. */
export function RenglonTablaComprobante({ className, ...propiedades }: ComponentProps<'div'>) {
  return <div className={cn('relative px-3 py-interno', LINEA_ENTRE_RENGLONES, className)} {...propiedades} />
}

/**
 * Un renglon que se toca entero (por ejemplo, un pago que abre su comprobante). Se ve igual que los demas y, al pasar el
 * cursor, se marca; lo que lo hace tocable lo pone el contenido (la flecha `›`).
 */
export function RenglonTocableTablaComprobante({ className, ...propiedades }: ComponentProps<'button'>) {
  return (
    <button
      type="button"
      className={cn(
        'relative w-full cursor-pointer rounded-chico px-3 py-interno text-left outline-none hover:bg-fondo-hover/50 focus-visible:ring-[3px] focus-visible:ring-foco/50',
        LINEA_ENTRE_RENGLONES,
        className,
      )}
      {...propiedades}
    />
  )
}
