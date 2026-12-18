const MESES_ABREVIADOS = ['ene', 'feb', 'mar', 'abr', 'may', 'jun', 'jul', 'ago', 'sep', 'oct', 'nov', 'dic']

/**
 * Pasa AAAA-MM-DD a una forma corta, por ejemplo "20 dic", sin pasar por Date (evita corrimientos de zona horaria). Sirve
 * donde la fecha no entra completa, como en un segmento de un selector. No lleva el ejercicio: se usa para fechas
 * proximas, donde no hay duda de a cual se refiere.
 */
export function formatearFechaCalendarioCorta(fecha: string) {
  const [, mes, dia] = fecha.split('-')
  return `${Number(dia)} ${MESES_ABREVIADOS[Number(mes) - 1]}`
}
