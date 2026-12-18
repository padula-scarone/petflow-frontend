import { ProductosEnvio } from '@/features/ventas/components/productos-envio'
import { SelectorMedioEnvio } from '@/features/ventas/components/selector-medio-envio'
import type { EnvioConsultado } from '@/features/ventas/types/envios'
import type { VentaHistorialConsultada } from '@/features/ventas/types/historial'
import { describirTipoEnvio } from '@/features/ventas/utils/describir-estado-entrega'

// Lo que se dibuja igual en una fila de la tabla y en una tarjeta de Envios.

/** El medio de un envio: un selector mientras esta pendiente y solo el texto una vez entregado. */
export function MedioEnvio({ fila }: { fila: VentaHistorialConsultada }) {
  if (fila.fechaHoraEntregado === null) return <SelectorMedioEnvio tipoEnvio={fila.tipoEnvio} />
  return (
    <p className="text-texto-suave">{fila.tipoEnvio === null ? 'Sin definir' : describirTipoEnvio(fila.tipoEnvio)}</p>
  )
}

/**
 * El medio como un dato mas, para la tarjeta de celular: "Propio", "Tercerizado" o "Sin definir". El selector de la tabla
 * esta apagado hasta que el back permita cambiar el medio despues de la venta; cuando lo permita, la tarjeta necesita su
 * propio control para elegirlo.
 */
export function TextoMedioEnvio({ fila }: { fila: VentaHistorialConsultada }) {
  return <p>Medio: {fila.tipoEnvio === null ? 'Sin definir' : describirTipoEnvio(fila.tipoEnvio)}</p>
}

/** Todo lo que lleva un envio, como lo trae el listado: sin "y N mas", porque quien lo lleva tiene que ver todo. */
export function ProductosFilaEnvio({ fila }: { fila: EnvioConsultado }) {
  return <ProductosEnvio productos={fila.productos} />
}
