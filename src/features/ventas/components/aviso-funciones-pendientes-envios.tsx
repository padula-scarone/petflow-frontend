import { Info } from 'lucide-react'

/**
 * Avisa, en una linea, que el medio de un envio todavia no se puede cambiar y por que. Se saca de la pantalla (junto con
 * este archivo) cuando el back permita cambiar el medio despues de la venta.
 */
export function AvisoFuncionesPendientesEnvios() {
  return (
    <p role="note" className="flex items-start gap-1.5 text-auxiliar text-texto-suave max-lg:px-1">
      <Info aria-hidden="true" className="mt-0.5 size-3.5 shrink-0" />
      El cambio de medio todavía no funciona: falta en el backend.
    </p>
  )
}
