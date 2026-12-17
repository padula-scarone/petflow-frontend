import { Button } from '@/components/ui/button'
import { Skeleton } from '@/components/ui/skeleton'
import type { EstadoDetalleEnvio } from '@/features/ventas/hooks/use-detalles-envios'

/** Props de a quien y adonde va un envio. */
interface DestinatarioDireccionEnvioProps {
  /** undefined mientras se esta pidiendo. */
  estado: EstadoDetalleEnvio | undefined
  onReintentar: () => void
}

/** El destinatario, la calle y numero y la nota de un envio. Son datos personales: no van en logs ni en mensajes. */
export function DestinatarioDireccionEnvio({ estado, onReintentar }: DestinatarioDireccionEnvioProps) {
  if (estado === undefined) {
    return (
      <div className="flex flex-col gap-1">
        <Skeleton className="h-5 w-36" />
        <Skeleton className="h-5 w-28" />
      </div>
    )
  }
  if (estado.tipo === 'error') {
    return (
      <div className="flex flex-col items-start gap-1">
        <p className="text-texto-suave">No se pudieron cargar los datos.</p>
        <Button type="button" variant="link" className="h-auto p-0" onClick={onReintentar}>
          Reintentar
        </Button>
      </div>
    )
  }
  const { destinatarioEnvio, direccionEnvio, notasEnvio } = estado.detalle

  return (
    <div className="min-w-0">
      <p className="wrap-break-word">{destinatarioEnvio ?? 'Sin destinatario'}</p>
      <p className="wrap-break-word">{direccionEnvio ?? 'Sin dirección'}</p>
      {notasEnvio !== null && <p className="mt-0.5 text-auxiliar text-texto-suave wrap-break-word">Nota: {notasEnvio}</p>}
    </div>
  )
}
