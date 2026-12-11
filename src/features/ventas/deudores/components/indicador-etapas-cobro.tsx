import { IndicadorEtapas, type Etapa } from '@/features/ventas/components/indicador-etapas-venta'

const ETAPAS: Etapa[] = [
  { id: 'fiados', etiqueta: 'Fiados' },
  { id: 'cobro', etiqueta: 'Cobro' },
  { id: 'comprobante', etiqueta: 'Comprobante' },
]

/** Props de las etapas del cobro de fiados. */
interface IndicadorEtapasCobroProps {
  etapaActual: 'fiados' | 'cobro' | 'comprobante'
  /** Ubicacion en la grilla de la pantalla que lo usa. */
  className?: string
}

/** Las etapas del cobro de fiados, con la misma barra que Registrar Venta. */
export function IndicadorEtapasCobro({ etapaActual, className }: IndicadorEtapasCobroProps) {
  return (
    <IndicadorEtapas
      etapas={ETAPAS}
      etapaActual={etapaActual}
      etiquetaAccesible="Etapas del cobro"
      className={className}
    />
  )
}
