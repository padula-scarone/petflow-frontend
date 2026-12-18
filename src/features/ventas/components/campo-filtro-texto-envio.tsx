import { CampoBuscador } from '@/features/ventas/components/campo-buscador'

/** Props del buscador de envios por destinatario o calle. */
interface CampoFiltroTextoEnvioProps {
  idCampo: string
  textoEnvio: string
  onCambiarTextoEnvio: (textoEnvio: string) => void
}

/** Busca un envio por destinatario o por calle: el back mira las dos cosas a la vez, sin distinguir mayusculas. */
export function CampoFiltroTextoEnvio({ idCampo, textoEnvio, onCambiarTextoEnvio }: CampoFiltroTextoEnvioProps) {
  return (
    <CampoBuscador
      idCampo={idCampo}
      valor={textoEnvio}
      onCambiar={onCambiarTextoEnvio}
      etiquetaAccesible="Destinatario o calle"
      marcador="Destinatario o calle"
    />
  )
}
