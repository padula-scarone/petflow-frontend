import { cn } from '@/lib/utils'
import type { FilaHistorial } from '@/features/ventas/types/historial'
import { describirEstadoEntrega, describirTipoEnvio } from '@/features/ventas/utils/describir-estado-entrega'

/** Props de los datos de entrega de una fila del Historial. */
interface DatosEntregaFilaProps {
  fila: FilaHistorial
  className?: string
}

/**
 * Lo que se sabe del seguimiento de un envio, un dato por renglon: quien lo lleva y si ya se entrego o esta pendiente.
 * Con Retiro no dibuja nada, y en una venta anulada solo queda quien lo llevaria (la entrega ya no cuenta).
 * La entrega pendiente va con mas peso que la hecha: es lo que hay que resolver.
 */
export function DatosEntregaFila({ fila, className }: DatosEntregaFilaProps) {
  if (fila.modalidadEntrega !== 'ENVIO') return null
  const estado = describirEstadoEntrega(fila)

  return (
    <div className={cn('flex flex-col text-auxiliar text-texto-suave', className)}>
      {fila.tipoEnvio !== null && <p>{describirTipoEnvio(fila.tipoEnvio)}</p>}
      {estado !== null && (
        <p className={cn('tabular-nums', !estado.entregado && 'font-medium text-texto-principal')}>{estado.texto}</p>
      )}
    </div>
  )
}
