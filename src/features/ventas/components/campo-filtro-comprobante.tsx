import { CampoBuscador } from '@/features/ventas/components/campo-buscador'

/** Props del buscador por numero de comprobante. */
interface CampoFiltroComprobanteProps {
  idCampo: string
  numeroComprobante: string
  onCambiarNumeroComprobante: (numeroComprobante: string) => void
}

/** Buscador del Historial y de Envios por numero de comprobante: siempre a la vista, sin etiqueta. */
export function CampoFiltroComprobante({
  idCampo,
  numeroComprobante,
  onCambiarNumeroComprobante,
}: CampoFiltroComprobanteProps) {
  return (
    <CampoBuscador
      idCampo={idCampo}
      valor={numeroComprobante}
      onCambiar={onCambiarNumeroComprobante}
      etiquetaAccesible="N.º de comprobante"
      marcador="N.º comprobante"
      cifrasFijas
    />
  )
}
