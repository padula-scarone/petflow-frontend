import { createContext } from 'react'
import type { FiltrosHistorial } from '@/features/ventas/types/historial'

/** Como estaba la lista del Historial al salir de el. */
export interface ListaHistorialGuardada {
  filtros: FiltrosHistorial
  pagina: number
}

/** Memoria del Historial, por encima de las pantallas para que sobreviva al salir de el. */
export interface MemoriaHistorial {
  leer: () => ListaHistorialGuardada | null
  guardar: (lista: ListaHistorialGuardada) => void
}

export const ContextoMemoriaHistorial = createContext<MemoriaHistorial | null>(null)
