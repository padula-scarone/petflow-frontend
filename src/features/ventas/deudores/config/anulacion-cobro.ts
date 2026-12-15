import type { OpcionSelectorMotivo } from '@/features/ventas/components/selector-motivo'

// Como los de anular una venta: fijos en el codigo y sin validar todavia con el negocio. El back guarda el texto

/** Motivos para anular un cobro cargado por error. */
export const MOTIVOS_ANULACION_COBRO: OpcionSelectorMotivo[] = [
  { codigo: 'MONTO_EQUIVOCADO', etiqueta: 'Monto equivocado' },
  { codigo: 'MEDIO_EQUIVOCADO', etiqueta: 'Medio de pago equivocado' },
  { codigo: 'CLIENTE_EQUIVOCADO', etiqueta: 'Cliente equivocado' },
  { codigo: 'OTRO', etiqueta: 'Otro' },
]

export const ETIQUETA_POR_MOTIVO_COBRO: Record<string, string> = Object.fromEntries(
  MOTIVOS_ANULACION_COBRO.map(({ codigo, etiqueta }) => [codigo, etiqueta]),
)

/** Titulo del aviso segun el codigo HTTP del rechazo; la clave 0 es la de "sin respuesta del servidor". */
export const TITULOS_ERROR_ANULACION_COBRO: Record<number, string> = {
  0: 'No pudimos confirmar el resultado',
  400: 'El motivo no es válido',
  403: 'No se puede anular',
  404: 'El cobro no existe',
  409: 'No se pudo anular',
}

export const MENSAJE_COBRO_PLAZO_VENCIDO = 'Pasaron más de 15 minutos: ya no se puede anular este cobro.'
export const MENSAJE_COBRO_SIN_PERMISO = 'No tenés permiso para anular cobros.'
export const MENSAJE_COBRO_INEXISTENTE = 'El cobro ya no existe. Actualizá la pantalla.'
export const MENSAJE_COBRO_CAJA_CERRADA =
  'La caja en la que se registró este cobro ya está cerrada: no se puede anular.'
export const MENSAJE_COBRO_CON_DEVOLUCION =
  'Una de las ventas que este cobro había saldado tiene una devolución, así que no se puede anular.'
export const MENSAJE_COBRO_OCUPADO = 'Otra operación estaba usando esta cuenta. Intentá de nuevo en unos segundos.'
export const MENSAJE_ANULACION_COBRO_FALLIDA = 'No se pudo anular el cobro. Intentá de nuevo.'
export const MENSAJE_ANULACION_COBRO_NO_APLICADA = 'El cobro no se anuló. Podés intentar de nuevo.'
export const MENSAJE_ANULACION_COBRO_INCIERTA =
  'No pudimos confirmar si el cobro se anuló. Volvé a abrir su comprobante para ver cómo quedó. Si sigue vigente, podés intentar de nuevo: no se anulará dos veces.'
