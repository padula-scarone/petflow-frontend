import type { DeudorFilaHistorial, EstadoVentaHistorial } from '@/features/ventas/types/historial'
import { obtenerNombreDeudor } from '@/features/ventas/utils/obtener-nombre-deudor'

/** Lo que hace falta de una venta para saber si es o fue un fiado. */
export interface DatosFiadoVenta {
  estado: EstadoVentaHistorial
  deudor: DeudorFilaHistorial | null
  clienteReferencia: string | null
}

/**
 * Si la venta es o fue un fiado, este o no pendiente. Una venta de contado no guarda cliente ni deudor, asi que alcanza
 * con mirar si los tiene: es la misma definicion que usa el back (`esFiada` en cambios y devoluciones). Cuando el back
 * mande un indicador propio, se reemplaza aca.
 */
export function esVentaFiada({ deudor, clienteReferencia }: Pick<DatosFiadoVenta, 'deudor' | 'clienteReferencia'>) {
  return deudor !== null || clienteReferencia !== null
}

/** Como se nombra a la persona de un fiado. */
export interface ClienteVenta {
  /** "Deudor" si todavia debe; "Fiada a" si ya saldo o la venta se anulo. */
  etiqueta: 'Deudor' | 'Fiada a'
  nombre: string
  /** Para las listas: "Deudor: Colapinto" o "Fiada a Colapinto". */
  texto: string
}

/**
 * Quien es la persona del fiado. Solo se la llama "deudor" mientras debe algo: una venta saldada o anulada conserva quien
 * fue ("Fiada a Colapinto") sin sugerir que debe. Null si la venta no tiene a nadie (contado).
 */
export function describirClienteVenta(venta: DatosFiadoVenta): ClienteVenta | null {
  const nombre = obtenerNombreDeudor(venta)
  if (nombre === null) return null
  return venta.estado === 'PENDIENTE_PAGO'
    ? { etiqueta: 'Deudor', nombre, texto: `Deudor: ${nombre}` }
    : { etiqueta: 'Fiada a', nombre, texto: `Fiada a ${nombre}` }
}
