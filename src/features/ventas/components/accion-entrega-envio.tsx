import { CircleCheck, PackageCheck, Undo2 } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { InsigniaEstado } from '@/features/ventas/components/insignia-estado'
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

/**
 * Lo que se hace con un envio: pendiente, "Marcar entregado"; entregado, una insignia con cuando fue y "Deshacer". Si no
 * se pudo guardar, el motivo queda debajo, en la misma fila.
 */
export function AccionEntregaEnvio({ fila, guardando, error, onMarcarEntrega }: AccionEntregaEnvioProps) {
  const { fechaHoraEntregado } = fila

  return (
    <div className="flex flex-col items-stretch gap-1.5">
      {fechaHoraEntregado === null ? (
        <Button type="button" variant="outline" enCurso={guardando} onClick={() => onMarcarEntrega(true)}>
          {guardando ? (
            'Guardando…'
          ) : (
            <>
              <PackageCheck aria-hidden="true" />
              Marcar entregado
            </>
          )}
        </Button>
      ) : (
        <>
          <InsigniaEstado
            presentacion={{
              etiqueta: describirEntrega(fechaHoraEntregado),
              icono: CircleCheck,
              claseInsignia: 'bg-green-200',
            }}
          />
          <Button type="button" variant="outline" size="compacto" enCurso={guardando} onClick={() => onMarcarEntrega(false)}>
            {guardando ? (
              'Guardando…'
            ) : (
              <>
                <Undo2 aria-hidden="true" />
                Deshacer
              </>
            )}
          </Button>
        </>
      )}
      {error !== null && (
        <p role="alert" className="text-auxiliar font-medium text-peligro">
          {error.mensaje}
        </p>
      )}
    </div>
  )
}
