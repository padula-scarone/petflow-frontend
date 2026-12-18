import { MessageCircle } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Skeleton } from '@/components/ui/skeleton'
import type { EstadoDetalleEnvio } from '@/features/ventas/hooks/use-detalles-envios'
import {
  construirEnlaceWhatsAppTelefono,
  describirTelefonoEnvio,
} from '@/features/ventas/utils/describir-telefono-envio'

/** Props del telefono de un envio. */
interface TelefonoEnvioProps {
  /** undefined mientras se esta pidiendo. */
  estado: EstadoDetalleEnvio | undefined
}

/** El telefono del envio y un boton que abre la conversacion de WhatsApp con ese numero. */
export function TelefonoEnvio({ estado }: TelefonoEnvioProps) {
  if (estado === undefined) return <Skeleton className="h-5 w-32" />
  if (estado.tipo === 'error') return <span className="text-texto-suave">Sin datos</span>
  const { telefonoEnvio } = estado.detalle
  if (telefonoEnvio === null) return <span className="text-texto-suave">Sin teléfono</span>

  return (
    <div className="flex items-center gap-interno">
      <span className="tabular-nums">{describirTelefonoEnvio(telefonoEnvio)}</span>
      {/* -my-1.5: el area de toque sigue en 40 px, pero el renglon del telefono no queda mas alto que su texto */}
      <Button asChild variant="outline" size="icon" className="-my-1.5 shrink-0">
        <a
          href={construirEnlaceWhatsAppTelefono(telefonoEnvio)}
          target="_blank"
          rel="noopener noreferrer"
          aria-label="Escribir por WhatsApp (se abre en otra pestaña)"
        >
          <MessageCircle />
        </a>
      </Button>
    </div>
  )
}
