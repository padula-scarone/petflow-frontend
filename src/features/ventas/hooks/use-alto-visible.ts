import { useSyncExternalStore } from 'react'

function suscribirse(alCambiar: () => void) {
  window.visualViewport?.addEventListener('resize', alCambiar)
  return () => window.visualViewport?.removeEventListener('resize', alCambiar)
}

function leerAlto() {
  return window.visualViewport?.height ?? null
}

/**
 * Alto de la parte de la pantalla que se ve de verdad, en px: con el teclado del telefono abierto es menor que el de la
 * ventana (en iOS ninguna unidad de CSS lo descuenta). null si el navegador no lo informa.
 */
export function useAltoVisible() {
  return useSyncExternalStore(suscribirse, leerAlto, () => null)
}
