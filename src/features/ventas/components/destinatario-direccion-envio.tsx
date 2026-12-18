import type { EnvioConsultado } from '@/features/ventas/types/envios'

/** Props de a quien y adonde va un envio. */
interface DestinatarioDireccionEnvioProps {
  envio: EnvioConsultado
  /** false si la nota se dibuja aparte, con `NotaEnvio` (en la tarjeta va despues del medio y la venta). */
  conNota?: boolean
}

/** La calle y numero (destacada), el destinatario y la nota de un envio. Son datos personales: no van en logs ni en mensajes. */
export function DestinatarioDireccionEnvio({ envio, conNota = true }: DestinatarioDireccionEnvioProps) {
  return (
    <div className="min-w-0">
      {/* La direccion primero y destacada: es lo que necesita quien lleva el envio. Despues, a quien se le entrega */}
      <DireccionEnvio envio={envio} />
      <DestinatarioEnvio envio={envio} />
      {conNota && envio.notasEnvio !== null && (
        <p className="mt-0.5 text-auxiliar text-texto-suave wrap-break-word">Nota: {envio.notasEnvio}</p>
      )}
    </div>
  )
}

/** La nota de un envio, cuando se dibuja separada de la direccion. Sin nota no dibuja nada. */
export function NotaEnvio({ envio }: { envio: EnvioConsultado }) {
  if (envio.notasEnvio === null) return null
  return <p className="wrap-break-word">Nota: {envio.notasEnvio}</p>
}

/** Solo la calle y numero de un envio, destacada. */
export function DireccionEnvio({ envio }: { envio: EnvioConsultado }) {
  return <p className="font-bold wrap-break-word">{envio.direccionEnvio ?? 'Sin dirección'}</p>
}

/** Solo a quien se le entrega un envio. */
export function DestinatarioEnvio({ envio }: { envio: EnvioConsultado }) {
  return <p className="wrap-break-word">{envio.destinatarioEnvio ?? 'Sin destinatario'}</p>
}
