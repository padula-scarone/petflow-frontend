import type { TipoEnvio } from '@/features/ventas/types/venta'
import { describirTipoEnvio } from '@/features/ventas/utils/describir-estado-entrega'
import { describirTelefonoEnvio } from '@/features/ventas/utils/describir-telefono-envio'
import type { DatoEnvio } from '@/features/ventas/utils/listar-datos-envio'

/** Los datos internos de un envio, tal como llegan (con el telefono ya guardado o recien escrito). */
interface DatosInternosEnvio {
  tipoEnvio: TipoEnvio | null
  telefonoEnvio: string | null
  notasEnvio: string | null
}

/**
 * Los datos de un envio que sirven a quien lo prepara y no al cliente: quien lo lleva, el telefono de contacto y las
 * notas. Solo para las pantallas (el comprobante y la confirmacion): no entra en el texto que se manda al cliente por
 * WhatsApp o mail, que sale de `listarDatosEnvio`. Con Retiro devuelve vacio, y un dato sin valor no deja una fila vacia.
 * El telefono y las notas son datos personales: nunca van en un log ni en un mensaje de error.
 */
export function listarDatosInternosEnvio(esEnvio: boolean, datos: DatosInternosEnvio): DatoEnvio[] {
  if (!esEnvio) return []

  const telefono = datos.telefonoEnvio?.replace(/\D/g, '') ?? ''
  const notas = datos.notasEnvio?.trim() ?? ''

  return [
    ...(datos.tipoEnvio !== null ? [{ etiqueta: 'Tipo de envío', valor: describirTipoEnvio(datos.tipoEnvio) }] : []),
    ...(telefono !== '' ? [{ etiqueta: 'Teléfono del envío', valor: describirTelefonoEnvio(telefono) }] : []),
    ...(notas !== '' ? [{ etiqueta: 'Notas del envío', valor: notas }] : []),
  ]
}
