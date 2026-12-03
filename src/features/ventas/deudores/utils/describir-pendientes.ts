/** Que le falta elegir al vendedor, en el orden en que aparece en el cobro. */
interface EleccionesDelCobro {
  medioPago: boolean
  deudor: boolean
  fechaEstimada: boolean
  canal: boolean
  entrega: boolean
}

const NOMBRES: [keyof EleccionesDelCobro, string][] = [
  ['medioPago', 'el medio de pago'],
  ['deudor', 'el deudor'],
  ['fechaEstimada', 'la fecha estimada'],
  ['canal', 'el canal'],
  ['entrega', 'la entrega'],
]

/** "Falta elegir el medio de pago, el canal y la entrega"; undefined si no falta nada. */
export function describirPendientes(faltan: EleccionesDelCobro): string | undefined {
  const nombres = NOMBRES.filter(([clave]) => faltan[clave]).map(([, nombre]) => nombre)
  if (nombres.length === 0) return undefined
  const lista = nombres.length === 1 ? nombres[0] : `${nombres.slice(0, -1).join(', ')} y ${nombres.at(-1)}`
  return `Falta elegir ${lista}`
}
