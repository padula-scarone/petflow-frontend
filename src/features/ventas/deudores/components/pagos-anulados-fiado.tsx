import { ChevronDown } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { cn } from '@/lib/utils'
import { TablaPagosFiadoComprobante } from '@/features/ventas/deudores/components/tabla-pagos-fiado-comprobante'
import type { PagoFiado } from '@/features/ventas/deudores/types/cuenta-corriente'

/** Si los pagos anulados estan desplegados; lo guarda la ventana, para que siga igual al volver de un comprobante. */
export interface DespliegueAnulados {
  abierto: boolean
  onAlternar: () => void
}

/** Props de los pagos anulados de un fiado. */
interface PagosAnuladosFiadoProps {
  /** Solo los anulados. */
  pagos: PagoFiado[]
  despliegue: DespliegueAnulados
  onVerCobro: (idCobroDeudor: number) => void
}

/** "Pagos anulados (N)", plegado: no confunden con los que valen y quedan a mano, porque nada se borra. */
export function PagosAnuladosFiado({ pagos, despliegue, onVerCobro }: PagosAnuladosFiadoProps) {
  if (pagos.length === 0) return null

  return (
    <div className="flex flex-col gap-interno">
      <Button
        type="button"
        variant="ghost"
        aria-expanded={despliegue.abierto}
        className="-ml-3 self-start px-3 font-normal text-texto-suave"
        onClick={despliegue.onAlternar}
      >
        Pagos anulados ({pagos.length})
        <ChevronDown
          aria-hidden="true"
          className={cn('size-4 transition-transform motion-reduce:transition-none', despliegue.abierto && 'rotate-180')}
        />
      </Button>
      {despliegue.abierto && <TablaPagosFiadoComprobante pagos={pagos} onVerCobro={onVerCobro} />}
    </div>
  )
}
