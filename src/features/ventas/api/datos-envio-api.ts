import { convertirTipoApiATipoEnvio } from '@/features/ventas/api/conversores-enums'
import type { DatosEnvioApi, VentaDetalleApi } from '@/features/ventas/types/api-ventas'
import type { DatosEnvioGuardados, TipoEnvio } from '@/features/ventas/types/venta'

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

/**
 * Quien lleva el envio, su telefono y sus notas, de una respuesta del back. Son datos internos: se muestran en pantalla y
 * no entran en el texto que se manda al cliente. Lo que no viene equivale a "sin dato".
 */
export function convertirDatosInternosEnvioApi(venta: Pick<VentaDetalleApi, 'tipoEnvio' | 'telefonoEnvio' | 'notasEnvio'>): {
  tipoEnvio: TipoEnvio | null
  telefonoEnvio: string | null
  notasEnvio: string | null
} {
  return {
    tipoEnvio: venta.tipoEnvio == null ? null : convertirTipoApiATipoEnvio(venta.tipoEnvio),
    telefonoEnvio: venta.telefonoEnvio ?? null,
    notasEnvio: venta.notasEnvio ?? null,
  }
}
