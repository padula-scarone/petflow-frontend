import { CLASE_BUSCADOR } from '@/features/ventas/config/clases-control-filtro'
import { cn } from '@/lib/utils'
import { Search } from 'lucide-react'
import { Input } from '@/components/ui/input'

/** Props del buscador de fiados por nombre del deudor. */
interface CampoFiltroDeudorProps {
  idCampo: string
  textoCliente: string
  onCambiarTextoCliente: (textoCliente: string) => void
}

/** Como el de comprobante: filtra la lista mientras se escribe. Solo existe con el estado "Fiada". */
export function CampoFiltroDeudor({ idCampo, textoCliente, onCambiarTextoCliente }: CampoFiltroDeudorProps) {
  return (
    <div className="relative min-w-0">
      <Search
        aria-hidden="true"
        className="pointer-events-none absolute top-1/2 left-4 size-5 -translate-y-1/2 text-texto-suave"
      />
      <Input
        id={idCampo}
        type="text"
        autoComplete="off"
        aria-label="Deudor"
        placeholder="Buscar deudor"
        className={cn(CLASE_BUSCADOR, 'rounded-full pl-11')}
        value={textoCliente}
        onChange={(evento) => onCambiarTextoCliente(evento.target.value)}
        onKeyDown={(evento) => {
          if (evento.key === 'Escape' && textoCliente !== '') {
            evento.stopPropagation()
            onCambiarTextoCliente('')
          }
        }}
      />
    </div>
  )
}
