import { PRESENTACION_ESTADO_VENTA } from '@/features/ventas/config/estados-venta'
import type { PresentacionEstado } from '@/features/ventas/types/compartidos'

/** Como se presenta el estado de un cobro de fiados: el mismo estilo que el de una venta, con sus palabras. */
export const PRESENTACION_COBRO_COBRADO: PresentacionEstado = { ...PRESENTACION_ESTADO_VENTA.COMPLETADA, etiqueta: 'Cobrado' }

/** Rojo donde se mira ese cobro en particular (su comprobante); en las listas va en gris, como una venta anulada. */
export const PRESENTACION_COBRO_ANULADO: PresentacionEstado = { ...PRESENTACION_ESTADO_VENTA.ANULADA, etiqueta: 'Anulado' }

/** Lo que se le agrega a la insignia de un cobro anulado en una lista: gris, para que no compita con los demas. */
export const CLASE_INSIGNIA_COBRO_ANULADO_EN_LISTA = 'bg-neutral-200 text-texto-suave'
