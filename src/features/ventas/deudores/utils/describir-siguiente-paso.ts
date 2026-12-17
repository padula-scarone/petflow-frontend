/** Que le falta elegir al vendedor en el cobro. */
interface EleccionesDelCobro {
  formaPago: boolean
  medioPago: boolean
  deudor: boolean
  fechaEstimada: boolean
  canal: boolean
  entrega: boolean
  destinatarioEnvio: boolean
  telefonoEnvio: boolean
  direccionEnvio: boolean
  fechaEntrega: boolean
}

// En el orden en que aparecen en el cobro: se pide de a uno, siempre el primero que falte
const PASOS: [keyof EleccionesDelCobro, string][] = [
  ['formaPago', 'Elegí Único o Mixto'],
  ['medioPago', 'Elegí el medio de pago'],
  ['deudor', 'Elegí el deudor'],
  ['fechaEstimada', 'Elegí la fecha estimada'],
  ['canal', 'Elegí el canal'],
  ['entrega', 'Elegí la entrega'],
  ['destinatarioEnvio', 'Ingresá el destinatario'],
  ['telefonoEnvio', 'Ingresá el teléfono'],
  ['direccionEnvio', 'Ingresá la calle y el número'],
  ['fechaEntrega', 'Elegí la fecha de entrega'],
]

/** Lo proximo que el vendedor tiene que elegir, por ejemplo "Elegí el canal"; undefined si no falta nada. */
export function describirSiguientePaso(faltan: EleccionesDelCobro): string | undefined {
  return PASOS.find(([clave]) => faltan[clave])?.[1]
}
