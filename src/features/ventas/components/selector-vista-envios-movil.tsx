import {
  Select,
  SelectContent,
  SelectGroup,
  SelectItem,
  SelectLabel,
  SelectSeparator,
  SelectTrigger,
} from '@/components/ui/select'
import { CLASE_CONTROL_FILTRO } from '@/features/ventas/config/clases-control-filtro'
import type { ContadoresEnvios, FiltroFechaEnvios, VistaEnvios } from '@/features/ventas/types/envios'
import {
  calcularAtajoFechaEnvios,
  describirFiltroFechaEnvios,
  FILTRO_FECHA_ENVIOS_VACIO,
} from '@/features/ventas/utils/atajos-fecha-envios'

/** Lo que se puede elegir: los pendientes (todos o de un dia) o los entregados. */
type OpcionVista = 'PENDIENTES' | 'ATRASADOS' | 'HOY' | 'MANANA' | 'ENTREGADOS'

/** Atajos de los pendientes que tienen opcion propia; cualquier otra fecha se elige en la hoja de filtros. */
const ATAJOS_EN_FILA = ['ATRASADOS', 'HOY', 'MANANA'] as const

/** Props del selector de que envios ver, en celular. */
interface SelectorVistaEnviosMovilProps {
  vista: VistaEnvios
  fecha: FiltroFechaEnvios
  /** Cuantos pendientes hay en total, atrasados, de hoy y de mañana, y cuantos entregados; null mientras no se sabe. */
  contadores: ContadoresEnvios | null
  onCambiarVista: (vista: VistaEnvios) => void
  onCambiarFecha: (fecha: FiltroFechaEnvios) => void
}

/** El numero que acompana a una opcion, si se sabe. */
function buscarCantidad(opcion: OpcionVista, contadores: ContadoresEnvios | null) {
  if (contadores === null) return null
  if (opcion === 'PENDIENTES') return contadores.total
  if (opcion === 'ATRASADOS') return contadores.atrasados
  if (opcion === 'HOY') return contadores.hoy
  if (opcion === 'MANANA') return contadores.manana
  return contadores.entregados
}

/** Las opciones de los pendientes, con su texto dentro del grupo "Pendientes" del menu. */
const OPCIONES_PENDIENTES: { valor: Exclude<OpcionVista, 'ENTREGADOS'>; etiqueta: string }[] = [
  { valor: 'PENDIENTES', etiqueta: 'Todos' },
  { valor: 'ATRASADOS', etiqueta: 'Atrasados' },
  { valor: 'HOY', etiqueta: 'Hoy' },
  { valor: 'MANANA', etiqueta: 'Mañana' },
]

/** Lo que dice la fila cerrada de cada opcion: no lleva el grupo del menu, asi que se escribe completa. */
const ETIQUETA_EN_FILA: Record<OpcionVista, string> = {
  PENDIENTES: 'Todos los pendientes',
  ATRASADOS: 'Pendientes: atrasados',
  HOY: 'Pendientes: hoy',
  MANANA: 'Pendientes: mañana',
  ENTREGADOS: 'Entregados',
}

/**
 * Celular: que envios ver, en un solo selector para que entre en la fila fija junto al boton de filtros. El menu agrupa
 * los pendientes (todos, atrasados, de hoy y de mañana, con su cantidad) y deja aparte los entregados; la fila cerrada
 * dice la opcion completa: "Pendientes: hoy". Cualquier otra fecha (Próximos 7 días, un dia
 * del calendario) se elige en la hoja de filtros y el selector dice cual es.
 */
export function SelectorVistaEnviosMovil({
  vista,
  fecha,
  contadores,
  onCambiarVista,
  onCambiarFecha,
}: SelectorVistaEnviosMovilProps) {
  const atajoEnFila = ATAJOS_EN_FILA.find((atajo) => atajo === fecha.atajo)
  const hayOtraFecha = vista === 'PENDIENTES' && fecha.atajo !== null && atajoEnFila === undefined
  // Con otra fecha no hay opcion marcada: se muestra la fecha
  const valor: OpcionVista | '' = vista === 'ENTREGADOS' ? 'ENTREGADOS' : hayOtraFecha ? '' : (atajoEnFila ?? 'PENDIENTES')

  const elegir = (opcion: OpcionVista) => {
    if (opcion === 'ENTREGADOS') {
      onCambiarVista('ENTREGADOS')
      return
    }
    if (vista === 'ENTREGADOS') onCambiarVista('PENDIENTES')
    onCambiarFecha(opcion === 'PENDIENTES' ? FILTRO_FECHA_ENVIOS_VACIO : calcularAtajoFechaEnvios(opcion))
  }

  // La fila cerrada dice siempre que se esta viendo; con otra fecha (la hoja), se dice cual
  const etiquetaEnFila =
    valor === '' ? `Pendientes: ${describirFiltroFechaEnvios(fecha).toLowerCase()}` : ETIQUETA_EN_FILA[valor]
  const cantidadEnFila = valor === '' ? null : buscarCantidad(valor, contadores)

  return (
    <Select value={valor} onValueChange={(nuevo) => elegir(nuevo as OpcionVista)}>
      <SelectTrigger aria-label="Qué envíos ver" // text-cuerpo: a 16 px de celular "Todos los pendientes 4" no entra en 320 px
      className={`${CLASE_CONTROL_FILTRO} w-full min-w-0 text-cuerpo`}>
        {/* Sin SelectValue: mostraria el texto corto del menu ("Hoy") y la fila tiene que decir "Pendientes: hoy" */}
        <span className="truncate">
          {etiquetaEnFila}
          {cantidadEnFila !== null && <span className="tabular-nums text-texto-suave"> {cantidadEnFila}</span>}
        </span>
      </SelectTrigger>
      <SelectContent>
        <SelectGroup>
          <SelectLabel>Pendientes</SelectLabel>
          {OPCIONES_PENDIENTES.map((opcion) => {
            const cantidad = buscarCantidad(opcion.valor, contadores)
            return (
              <SelectItem key={opcion.valor} value={opcion.valor}>
                {opcion.etiqueta}
                {cantidad !== null && <span className="tabular-nums text-texto-suave"> {cantidad}</span>}
              </SelectItem>
            )
          })}
        </SelectGroup>
        <SelectSeparator />
        <SelectItem value="ENTREGADOS">
          Entregados
          {contadores !== null && <span className="tabular-nums text-texto-suave"> {contadores.entregados}</span>}
        </SelectItem>
      </SelectContent>
    </Select>
  )
}
