import { Ban, CircleCheck, NotebookPen } from 'lucide-react'
import { cn } from '@/lib/utils'
import type { Comprobante } from '@/features/ventas/types/comprobante'

/** Props del encabezado que confirma que la venta quedo registrada. */
interface EncabezadoExitoVentaProps {
  estado: Comprobante['estado']
  /** Reemplaza el titulo por defecto, por ejemplo "Fiado cobrado". */
  titulo?: string
  /** Con texto, lo recien registrado esta anulado y esto dice que se deshizo. */
  detalleAnulado?: string
}

export function EncabezadoExitoVenta({ estado, titulo, detalleAnulado }: EncabezadoExitoVentaProps) {
  const anulado = detalleAnulado !== undefined
  const cobrada = estado !== 'pendiente-pago'
  const Icono = anulado ? Ban : cobrada ? CircleCheck : NotebookPen

  return (
    <header className="flex items-center gap-bloque">
      {/* Verde cuando entra dinero; morado en el fiado, igual que el boton de la Seccion 2 */}
      <span
        className={cn(
          'flex size-14 shrink-0 items-center justify-center rounded-full',
          anulado
            ? 'bg-fondo-suave text-texto-suave'
            : cobrada
              ? 'bg-exito text-texto-sobre-exito'
              : 'bg-primario text-texto-sobre-primario',
        )}
      >
        <Icono aria-hidden="true" className="size-8" />
      </span>
      <div className="min-w-0">
        <h1 className="text-titulo-pagina font-bold">{titulo ?? (cobrada ? 'Venta confirmada' : 'Fiado registrado')}</h1>
        <p className="text-texto-suave">{detalleAnulado ?? 'Comprobante emitido'}</p>
      </div>
    </header>
  )
}
