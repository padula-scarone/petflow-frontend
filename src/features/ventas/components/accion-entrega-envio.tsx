import { CircleCheck, PackageCheck, Undo2 } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { InsigniaEstado } from '@/features/ventas/components/insignia-estado'
import { cn } from '@/lib/utils'
import { formatearFecha, formatearHora } from '@/lib/formatear-fecha-hora'
import type { ErrorAccionVenta, VentaHistorialConsultada } from '@/features/ventas/types/historial'

/** Props de la accion de entrega de un envio. */
export interface AccionEntregaEnvioProps {
  fila: VentaHistorialConsultada
  /** true mientras se guarda la marca de este envio. */
  guardando: boolean
  /** Por que no se pudo guardar la ultima marca de este envio; null si no hubo error. */
  error: ErrorAccionVenta | null
  /** `true` marca el envio como entregado y `false` quita la marca. */
  onMarcarEntrega: (entregado: boolean) => void
}

/** "Entregado 09:12" si fue hoy; si no, con su fecha. */
function describirEntrega(fechaHoraEntregado: string) {
  const fueHoy = formatearFecha(fechaHoraEntregado) === formatearFecha(new Date().toISOString())
  return `Entregado ${fueHoy ? formatearHora(fechaHoraEntregado) : formatearFecha(fechaHoraEntregado)}`
}

/** "Entregado 09:12" en verde, con cuando fue. Solo existe una vez entregado; pendiente no dibuja nada. */
export function InsigniaEntregaEnvio({ fila }: { fila: VentaHistorialConsultada }) {
  if (fila.fechaHoraEntregado === null) return null

  return (
    <InsigniaEstado
      presentacion={{
        etiqueta: describirEntrega(fila.fechaHoraEntregado),
        icono: CircleCheck,
        claseInsignia: 'bg-green-200',
      }}
    />
  )
}

/** Props del boton de entrega de un envio. */
interface BotonEntregaEnvioProps extends AccionEntregaEnvioProps {
  /** 32 px en la tabla de PC; el alto de siempre (40 px) en la tarjeta. */
  compacto?: boolean
  className?: string
}

/**
 * El boton de un envio: pendiente, "Marcar entregado"; entregado, "Deshacer". Si no se pudo guardar, el motivo queda
 * debajo.
 */
export function BotonEntregaEnvio({
  fila,
  guardando,
  error,
  onMarcarEntrega,
  compacto = false,
  className,
}: BotonEntregaEnvioProps) {
  const entregado = fila.fechaHoraEntregado !== null

  return (
    <div className={cn('flex flex-col items-stretch gap-1.5', className)}>
      <Button
        type="button"
        variant="outline"
        size={entregado && compacto ? 'compacto' : 'default'}
        enCurso={guardando}
        onClick={() => onMarcarEntrega(!entregado)}
      >
        {guardando ? (
          'Guardando…'
        ) : entregado ? (
          <>
            <Undo2 aria-hidden="true" />
            Deshacer
          </>
        ) : (
          <>
            <PackageCheck aria-hidden="true" />
            Marcar entregado
          </>
        )}
      </Button>
      {error !== null && (
        <p role="alert" className="text-auxiliar font-medium text-peligro">
          {error.mensaje}
        </p>
      )}
    </div>
  )
}

/**
 * Lo que se hace con un envio en la tabla de PC: pendiente, "Marcar entregado"; entregado, una insignia con cuando fue y
 * "Deshacer". En la tarjeta de celular la insignia va con las demas etiquetas y el boton al pie, por separado.
 */
export function AccionEntregaEnvio(propiedades: AccionEntregaEnvioProps) {
  return (
    <div className="flex flex-col items-stretch gap-1.5">
      <InsigniaEntregaEnvio fila={propiedades.fila} />
      <BotonEntregaEnvio {...propiedades} compacto />
    </div>
  )
}
