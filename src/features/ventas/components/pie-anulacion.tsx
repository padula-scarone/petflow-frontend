import { Trash2 } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { DialogFooter } from '@/components/ui/dialog'
import { Separator } from '@/components/ui/separator'
import { AvisoVentanaModificacion } from '@/features/ventas/components/aviso-ventana-modificacion'

/** Props del pie de un comprobante que todavia se puede anular. */
interface PieAnulacionProps {
  /** ISO 8601. */
  fechaHoraLimite: string
  /** "Anular venta" o "Anular cobro". */
  etiqueta: string
  /** true: es el pie fijo de la ventana; false: va al final de la tarjeta. */
  enVentana: boolean
  onAnular: () => void
}

/** "Se puede anular hasta las 15:32" y el boton, para un comprobante de venta o de cobro. */
export function PieAnulacion({ fechaHoraLimite, etiqueta, enVentana, onAnular }: PieAnulacionProps) {
  const contenido = (
    <>
      <AvisoVentanaModificacion ventanaVigente fechaHoraLimiteModificacion={fechaHoraLimite} acciones="anular" />
      <Button
        type="button"
        variant="outline"
        className="bg-fondo-tarjeta text-peligro hover:text-peligro sm:ml-auto"
        onClick={onAnular}
      >
        <Trash2 aria-hidden="true" />
        {etiqueta}
      </Button>
    </>
  )

  if (enVentana) {
    return <DialogFooter className="flex-col sm:flex-row sm:items-center sm:justify-between">{contenido}</DialogFooter>
  }
  return (
    <>
      <Separator />
      <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">{contenido}</div>
    </>
  )
}
