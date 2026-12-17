import { ID_MODULO_VENTAS } from '@/features/ventas/config/rutas-registrar-venta'

/** Id de Deudores en MODULOS_MENU; la ruta se deriva de el. */
export const ID_SECCION_DEUDORES = 'deudores'

/** Ruta absoluta de la lista de Deudores. */
export const RUTA_DEUDORES = `/${ID_MODULO_VENTAS}/${ID_SECCION_DEUDORES}`

/** `location.state` con el que se vuelve a la lista de Deudores para retomarla como estaba. */
export interface EstadoVolverADeudores {
  conservarFiltros: boolean
}

/** Nombre del parametro de la ficha que trae el fiado ya tildado ("Ver deuda" del Historial). */
export const PARAMETRO_FIADO_RESALTADO = 'fiado'

/** Ruta absoluta de la ficha de un deudor; con `idVentaFiado` abre con ese fiado ya tildado. */
export function construirRutaFichaDeudor(idDeudor: number, idVentaFiado?: number) {
  const ruta = `${RUTA_DEUDORES}/${idDeudor}`
  return idVentaFiado === undefined ? ruta : `${ruta}?${PARAMETRO_FIADO_RESALTADO}=${idVentaFiado}`
}

/** Pantalla desde la que se abrio la ficha de un deudor, y a la que vuelve "Volver". */
export type OrigenFicha = 'deudores' | 'historial'

/** `location.state` con el que "Ver deuda" abre la ficha. Entrando desde la lista de Deudores no hay estado. */
export interface EstadoOrigenFicha {
  origen: OrigenFicha
}

/** Lee el origen del `location.state` de la ficha; sin estado (o con uno desconocido) se vuelve a Deudores. */
export function leerOrigenFicha(estado: unknown): OrigenFicha {
  const origen = (estado as Partial<EstadoOrigenFicha> | null)?.origen
  return origen === 'historial' ? 'historial' : 'deudores'
}

/** Segmento de la pantalla de cobro, hija de la ficha: comparte con ella los fiados tildados. */
export const SEGMENTO_COBRO_DEUDOR = 'cobro'

/** Ruta absoluta de la pantalla de cobro de un deudor. */
export function construirRutaCobroDeudor(idDeudor: number) {
  return `${RUTA_DEUDORES}/${idDeudor}/${SEGMENTO_COBRO_DEUDOR}`
}

/** Clave de `location.state` con la que se guarda que cobro se esta viendo, para que "atras" vuelva a la venta. */
export const CLAVE_COBRO_ABIERTO = 'idCobroAbierto'

/** Lo mismo para un cobro abierto desde la lista de Cobros de la ficha, donde no hay una venta debajo. */
export const CLAVE_COBRO_DE_LA_LISTA_ABIERTO = 'idCobroDeLaListaAbierto'
