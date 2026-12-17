import type { DatosEnvioApi } from '@/features/ventas/types/api-ventas'
import type { DatosEnvioGuardados } from '@/features/ventas/types/venta'

const CAMPOS_DATOS_ENVIO_API: (keyof DatosEnvioApi)[] = [
  'direccionEnvio',
  'destinatarioEnvio',
  'telefonoEnvio',
  'notasEnvio',
  'fechaEntrega',
  'horaEntregaDesde',
  'horaEntregaHasta',
]

/** true si cada dato del envio que venga es un texto o null. Un back que todavia no manda alguno tambien sirve. */
export function tieneDatosEnvioValidos(venta: Record<string, unknown>) {
  return CAMPOS_DATOS_ENVIO_API.every((campo) => {
    const valor = venta[campo]
    return valor === undefined || valor === null || typeof valor === 'string'
  })
}

/** Los datos del envio de una respuesta del back. Lo que no viene equivale a "sin dato": la pantalla no dibuja la fila. */
export function convertirDatosEnvioApi(venta: DatosEnvioApi): DatosEnvioGuardados {
  return {
    direccionEnvio: venta.direccionEnvio ?? null,
    destinatarioEnvio: venta.destinatarioEnvio ?? null,
    fechaEntrega: venta.fechaEntrega ?? null,
    horaEntregaDesde: venta.horaEntregaDesde ?? null,
    horaEntregaHasta: venta.horaEntregaHasta ?? null,
  }
}
