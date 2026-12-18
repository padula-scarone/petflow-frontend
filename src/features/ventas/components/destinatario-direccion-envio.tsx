import { Button } from '@/components/ui/button'
import { Skeleton } from '@/components/ui/skeleton'
import type { EstadoDetalleEnvio } from '@/features/ventas/hooks/use-detalles-envios'

/** Props de a quien y adonde va un envio. */
interface DestinatarioDireccionEnvioProps {
  /** undefined mientras se esta pidiendo. */
  estado: EstadoDetalleEnvio | undefined
  onReintentar: () => void
  /** false si la nota se dibuja aparte, con `NotaEnvio` (en la tarjeta va despues del telefono). */
  conNota?: boolean
}

/** La calle y numero (destacada), el destinatario y la nota de un envio. Son datos personales: no van en logs ni en mensajes. */
export function DestinatarioDireccionEnvio({ estado, onReintentar, conNota = true }: DestinatarioDireccionEnvioProps) {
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
      {/* La direccion primero y destacada: es lo que necesita quien lleva el envio. Despues, a quien se le entrega */}
      <p className="font-bold wrap-break-word">{direccionEnvio ?? 'Sin dirección'}</p>
      <p className="wrap-break-word">{destinatarioEnvio ?? 'Sin destinatario'}</p>
      {conNota && notasEnvio !== null && (
        <p className="mt-0.5 text-auxiliar text-texto-suave wrap-break-word">Nota: {notasEnvio}</p>
      )}
    </div>
  )
}

/** La nota de un envio, cuando se dibuja separada de la direccion. Sin detalle cargado o sin nota no dibuja nada. */
export function NotaEnvio({ estado }: { estado: EstadoDetalleEnvio | undefined }) {
  if (estado?.tipo !== 'listo' || estado.detalle.notasEnvio === null) return null
  return <p className="text-auxiliar text-texto-suave wrap-break-word">Nota: {estado.detalle.notasEnvio}</p>
}

/**
 * Solo la calle y numero de un envio, destacada. Lleva el aviso de que no se pudieron cargar los datos y su "Reintentar":
 * es el lugar donde se avisa, para no repetirlo en cada dato.
 */
export function DireccionEnvio({ estado, onReintentar }: { estado: EstadoDetalleEnvio | undefined; onReintentar: () => void }) {
  if (estado === undefined) return <Skeleton className="h-5 w-40" />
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
  return <p className="font-bold wrap-break-word">{estado.detalle.direccionEnvio ?? 'Sin dirección'}</p>
}

/** Solo a quien se le entrega un envio. Si los datos no cargaron no dibuja nada: ya lo avisa `DireccionEnvio`. */
export function DestinatarioEnvio({ estado }: { estado: EstadoDetalleEnvio | undefined }) {
  if (estado === undefined) return <Skeleton className="h-5 w-28" />
  if (estado.tipo === 'error') return null
  return <p className="wrap-break-word">{estado.detalle.destinatarioEnvio ?? 'Sin destinatario'}</p>
}

