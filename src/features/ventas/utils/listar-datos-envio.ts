import type { DatosEnvioGuardados } from '@/features/ventas/types/venta'
import { describirHorarioEntrega } from '@/features/ventas/utils/describir-horario-entrega'
import { formatearFechaCalendarioLegible } from '@/features/ventas/utils/formatear-fecha-calendario-legible'

/** Un dato del envio listo para mostrar: su etiqueta y su valor. */
export interface DatoEnvio {
  etiqueta: string
  valor: string
}

/**
 * Los datos del envio que corresponde mostrar de una venta: solo si es de Envio, y solo los que tienen valor (un dato
 * null no deja una fila vacia). Con Retiro devuelve vacio aunque llegue algun valor. Es la unica regla para las
 * pantallas y para el texto del comprobante. La direccion y el destinatario son datos personales: nunca van en un log.
 */
export function listarDatosEnvio(esEnvio: boolean, datos: DatosEnvioGuardados): DatoEnvio[] {
  if (!esEnvio) return []

  const { direccionEnvio, destinatarioEnvio, fechaEntrega } = datos
  const horario = describirHorarioEntrega(datos.horaEntregaDesde, datos.horaEntregaHasta)

  return [
    ...(direccionEnvio !== null ? [{ etiqueta: 'Dirección de envío', valor: direccionEnvio }] : []),
    ...(destinatarioEnvio !== null ? [{ etiqueta: 'Destinatario', valor: destinatarioEnvio }] : []),
    ...(fechaEntrega !== null
      ? [{ etiqueta: 'Fecha de entrega', valor: formatearFechaCalendarioLegible(fechaEntrega) }]
      : []),
    ...(horario !== null ? [{ etiqueta: 'Horario de entrega', valor: horario }] : []),
  ]
}
