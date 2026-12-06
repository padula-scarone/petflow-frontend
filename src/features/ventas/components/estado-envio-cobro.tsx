import { TriangleAlert } from 'lucide-react'
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert'
import type { EstadoEnvioVenta } from '@/features/ventas/types/envio-venta'

/** Props del estado del envio de la venta que se muestra junto al boton de confirmar. */
interface EstadoEnvioCobroProps {
  estadoEnvio: EstadoEnvioVenta
  className?: string
}

/**
 * Si el back rechaza la venta o no responde, el motivo. En cualquier otro estado no muestra nada: mientras la venta
 * viaja, lo muestra el boton de confirmar con su franja de carga.
 */
export function EstadoEnvioCobro({ estadoEnvio, className }: EstadoEnvioCobroProps) {
  if (estadoEnvio.fase === 'rechazado' || estadoEnvio.fase === 'resultado-incierto') {
    return (
      <Alert variant="destructive" className={className}>
        <TriangleAlert aria-hidden="true" />
        {estadoEnvio.fase === 'resultado-incierto' && (
          <AlertTitle>No pudimos confirmar la venta</AlertTitle>
        )}
        <AlertDescription>{estadoEnvio.mensaje}</AlertDescription>
      </Alert>
    )
  }

  return null
}
