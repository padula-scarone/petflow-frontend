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

/** Solo el numero de telefono de un envio, como un dato mas. Sin detalle o sin telefono dice por que, en el mismo estilo. */
export function TextoTelefonoEnvio({ estado }: TelefonoEnvioProps) {
  if (estado === undefined) return <Skeleton className="h-5 w-32" />
  if (estado.tipo === 'error') return <p>Sin datos</p>
  const { telefonoEnvio } = estado.detalle
  if (telefonoEnvio === null) return <p>Sin teléfono</p>
  return <p className="tabular-nums">{describirTelefonoEnvio(telefonoEnvio)}</p>
}

/**
 * "WhatsApp", boton con su nombre para el pie de una tarjeta. Sin detalle cargado o sin telefono no dibuja nada, como
 * cualquier boton que no se puede usar.
 */
export function BotonWhatsAppEnvio({ estado, className }: TelefonoEnvioProps & { className?: string }) {
  if (estado?.tipo !== 'listo' || estado.detalle.telefonoEnvio === null) return null

  return (
    <Button asChild variant="outline" className={className}>
      <a
        href={construirEnlaceWhatsAppTelefono(estado.detalle.telefonoEnvio)}
        target="_blank"
        rel="noopener noreferrer"
        aria-label="Escribir por WhatsApp (se abre en otra pestaña)"
      >
        <MessageCircle aria-hidden="true" />
        WhatsApp
      </a>
    </Button>
  )
}
