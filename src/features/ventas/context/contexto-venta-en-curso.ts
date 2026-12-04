import { createContext } from 'react'
import type { ContextoRegistrarVenta } from '@/features/ventas/types/contexto-registrar-venta'

/** La venta en curso, disponible aunque se este en otra pantalla. La provee ProveedorVentaEnCurso. */
export const ContextoVentaEnCurso = createContext<ContextoRegistrarVenta | null>(null)
