import type { ReactNode } from 'react'
import { DialogDescription, DialogTitle } from '@/components/ui/dialog'

/** Props del encabezado de un comprobante. */
interface EncabezadoComprobanteProps {
  numeroComprobante: string
  /** true: dentro de una ventana, donde el numero es su titulo y la etiqueta su descripcion. */
  enVentana?: boolean
  /** Debajo del numero: el estado y lo que lo aclara. */
  children?: ReactNode
}

/** "Comprobante" y su numero, y debajo el estado: igual en todos los comprobantes. */
export function EncabezadoComprobante({ numeroComprobante, enVentana = false, children }: EncabezadoComprobanteProps) {
  return (
    // pr-14: en una ventana no pisa la X, que es fija
    <div className={enVentana ? 'flex min-w-0 flex-col gap-1 pr-14' : 'flex min-w-0 flex-col gap-1'}>
      {enVentana ? (
        <>
          <DialogDescription>Comprobante</DialogDescription>
          <DialogTitle className="text-titulo-pagina tabular-nums">{numeroComprobante}</DialogTitle>
        </>
      ) : (
        <>
          <p className="text-cuerpo text-texto-suave">Comprobante</p>
          <p className="text-titulo-pagina font-bold tabular-nums">{numeroComprobante}</p>
        </>
      )}
      {children !== undefined && <div className="flex flex-col items-start pt-1">{children}</div>}
    </div>
  )
}
