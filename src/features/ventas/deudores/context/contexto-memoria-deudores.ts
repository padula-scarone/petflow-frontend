import { createContext } from 'react'
import type { FiltrosDeudores } from '@/features/ventas/deudores/types/cuenta-corriente'

/** Como estaba la lista de Deudores al salir de ella. */
export interface ListaDeudoresGuardada {
  filtros: FiltrosDeudores
  pagina: number
}

/** Memoria de Deudores, por encima de las pantallas para que sobreviva al entrar en una ficha. */
export interface MemoriaDeudores {
  leer: () => ListaDeudoresGuardada | null
  guardar: (lista: ListaDeudoresGuardada) => void
}

export const ContextoMemoriaDeudores = createContext<MemoriaDeudores | null>(null)
