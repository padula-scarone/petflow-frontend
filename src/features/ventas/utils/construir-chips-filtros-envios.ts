import type { ChipFiltro } from '@/features/ventas/types/compartidos'
import type { FiltrosEnvios, MedioFiltroEnvios, VistaEnvios } from '@/features/ventas/types/envios'
import { describirFiltroFechaEnvios } from '@/features/ventas/utils/atajos-fecha-envios'

const ETIQUETAS_MEDIO: Record<Exclude<MedioFiltroEnvios, 'TODOS'>, string> = {
  PROPIO: 'Medio: Propio',
  TERCERIZADO: 'Medio: Tercerizado',
  SIN_DEFINIR: 'Medio: sin definir',
}

/** true si la fecha elegida ya se ve en la fila fija de celular: solo Atrasados, Hoy y Mañana de los pendientes. */
function fechaVisibleEnFila(vista: VistaEnvios, atajo: FiltrosEnvios['fecha']['atajo']) {
  return vista === 'PENDIENTES' && (atajo === 'ATRASADOS' || atajo === 'HOY' || atajo === 'MANANA')
}

/**
 * Los chips de lo aplicado desde la hoja de filtros de celular, que esta cerrada: la fecha (salvo la que ya muestra la
 * fila fija), el medio, el destinatario o calle y el numero de comprobante.
 */
export function construirChipsFiltrosEnvios(
  vista: VistaEnvios,
  filtros: FiltrosEnvios,
  textoEnvio: string,
  numeroComprobante: string,
  onCambiarFiltros: (cambios: Partial<FiltrosEnvios>) => void,
  onCambiarTextoEnvio: (textoEnvio: string) => void,
  onCambiarNumeroComprobante: (numeroComprobante: string) => void,
): ChipFiltro[] {
  const { fecha, medio } = filtros
  return [
    ...(fecha.atajo !== null && !fechaVisibleEnFila(vista, fecha.atajo)
      ? [
          {
            clave: 'fecha',
            etiqueta: describirFiltroFechaEnvios(fecha),
            descripcion: 'la fecha de entrega',
            onQuitar: () => onCambiarFiltros({ fecha: { atajo: null, fechaDesde: null, fechaHasta: null } }),
          },
        ]
      : []),
    ...(medio !== 'TODOS'
      ? [
          {
            clave: 'medio',
            etiqueta: ETIQUETAS_MEDIO[medio],
            descripcion: 'el medio',
            onQuitar: () => onCambiarFiltros({ medio: 'TODOS' }),
          },
        ]
      : []),
    ...(textoEnvio.trim() !== ''
      ? [
          {
            clave: 'texto',
            etiqueta: `Busca: ${textoEnvio.trim()}`,
            descripcion: 'la busqueda por destinatario o calle',
            onQuitar: () => onCambiarTextoEnvio(''),
          },
        ]
      : []),
    ...(numeroComprobante.trim() !== ''
      ? [
          {
            clave: 'comprobante',
            etiqueta: `Comprobante ${numeroComprobante.trim()}`,
            descripcion: 'el comprobante',
            onQuitar: () => onCambiarNumeroComprobante(''),
          },
        ]
      : []),
  ]
}
