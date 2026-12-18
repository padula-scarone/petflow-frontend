import { Truck } from 'lucide-react'
import { Link } from 'react-router'
import { Button } from '@/components/ui/button'
import { RUTA_ENVIOS, type EstadoAbrirEnvios } from '@/features/ventas/config/rutas-envios'
import type { FilaHistorial } from '@/features/ventas/types/historial'
import { tieneEnvioParaVer } from '@/features/ventas/utils/tiene-envio-para-ver'

/** Props del boton que lleva al envio de una venta. */
interface BotonVerEnvioProps {
  fila: FilaHistorial
  className?: string
}

/**
 * Lleva a Envios con esta venta a la vista: es el equivalente de "Ver deuda" para un envio. Existe solo en una venta con
 * envio que no esta anulada (el envio de una anulada esta cancelado). Deja escrito su numero de comprobante en el buscador
 * de Envios, que es lo que el back filtra hoy; cuando permita buscar por destinatario se podra llevar ese dato.
 */
export function BotonVerEnvio({ fila, className }: BotonVerEnvioProps) {
  if (!tieneEnvioParaVer(fila)) return null

  return (
    <Button asChild variant="outline" className={className}>
      <Link
        to={RUTA_ENVIOS}
        state={
          {
            numeroComprobante: fila.numeroComprobante,
            vista: fila.fechaHoraEntregado === null ? 'PENDIENTES' : 'ENTREGADOS',
          } satisfies EstadoAbrirEnvios
        }
        aria-label={`Ver el envío del comprobante ${fila.numeroComprobante}`}
      >
        <Truck aria-hidden="true" />
        Ver envío
      </Link>
    </Button>
  )
}
