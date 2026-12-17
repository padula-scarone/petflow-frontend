import { Info } from 'lucide-react'

/**
 * Avisa, en una linea, que partes de la pantalla de Envios todavia no funcionan y por que. Se saca de la pantalla
 * (junto con este archivo) cuando el back permita buscar envios por destinatario o calle y cambiar el medio despues de
 * la venta.
 */
export function AvisoFuncionesPendientesEnvios() {
  return (
    <p role="note" className="flex items-start gap-1.5 text-auxiliar text-texto-suave max-lg:px-1">
      <Info aria-hidden="true" className="mt-0.5 size-3.5 shrink-0" />
      La búsqueda por destinatario o calle y el cambio de medio todavía no funcionan: faltan en el backend.
    </p>
  )
}
