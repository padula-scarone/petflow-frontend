import { ProductosEnvio } from '@/features/ventas/components/productos-envio'
import type { EnvioConsultado } from '@/features/ventas/types/envios'
import type { VentaHistorialConsultada } from '@/features/ventas/types/historial'
import { describirTipoEnvio } from '@/features/ventas/utils/describir-estado-entrega'

// Lo que se dibuja igual en una fila de la tabla y en una tarjeta de Envios.

/**
 * El medio de un envio en la tabla, solo como texto: "Propio", "Tercerizado" o "Sin definir". Hasta que el back permita
 * cambiar el medio despues de la venta no hay con que guardar una eleccion; cuando lo permita, vuelve el
 * `SelectorMedioEnvio` mientras el envio esta pendiente (ese componente se conserva).
 */
export function MedioEnvio({ fila }: { fila: VentaHistorialConsultada }) {
  return <p>{fila.tipoEnvio === null ? 'Sin definir' : describirTipoEnvio(fila.tipoEnvio)}</p>
}

/**
 * El medio como un dato mas, para la tarjeta de celular: "Propio", "Tercerizado" o "Sin definir". Cuando el back permita cambiar
 * el medio despues de la venta, la tarjeta necesita su propio control para elegirlo.
 */
export function TextoMedioEnvio({ fila }: { fila: VentaHistorialConsultada }) {
  return <p>Medio: {fila.tipoEnvio === null ? 'Sin definir' : describirTipoEnvio(fila.tipoEnvio)}</p>
}

/** Todo lo que lleva un envio, como lo trae el listado: sin "y N mas", porque quien lo lleva tiene que ver todo. */
export function ProductosFilaEnvio({ fila }: { fila: EnvioConsultado }) {
  return <ProductosEnvio productos={fila.productos} />
}
