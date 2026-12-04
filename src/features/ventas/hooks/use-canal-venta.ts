import { useState } from 'react'
import type { CanalVenta, PropiedadesCanal } from '@/features/ventas/types/venta'

/**
 * Canal de la venta en curso. Arranca sin elegir: un valor marcado de antemano se pasa por alto y la venta queda
 * registrada con un canal que nadie confirmo. Se define en el cobro y vive en el contexto de Registrar Venta.
 */
export function useCanalVenta() {
  const [canalVenta, setCanalVenta] = useState<CanalVenta | null>(null)
  const propiedadesCanal: PropiedadesCanal = { canalVenta, onCambiarCanal: setCanalVenta }
  return { canalVenta, propiedadesCanal, reiniciar: () => setCanalVenta(null) }
}
