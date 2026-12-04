import {
  TarjetaSelectorOpciones,
  type OpcionSelector,
} from '@/features/ventas/components/tarjeta-selector-opciones'
import type { CanalVenta, PropiedadesCanal } from '@/features/ventas/types/venta'

const OPCIONES_CANAL: OpcionSelector<CanalVenta>[] = [
  { valor: 'mostrador', etiqueta: 'Mostrador' },
  { valor: 'digital', etiqueta: 'Digital' },
]

/** Props del selector de canal de venta. */
interface SelectorCanalVentaProps {
  propiedades: PropiedadesCanal
  /** Verdadero mientras la venta viaja al back: no se cambia nada. */
  deshabilitado: boolean
}

/** Canal por el que se origino la venta, con el mismo formato que la seccion Entrega. */
export function SelectorCanalVenta({ propiedades, deshabilitado }: SelectorCanalVentaProps) {
  return (
    <TarjetaSelectorOpciones
      idTitulo="titulo-canal"
      titulo="Canal"
      opciones={OPCIONES_CANAL}
      valor={propiedades.canalVenta}
      onCambiar={propiedades.onCambiarCanal}
      deshabilitado={deshabilitado}
    />
  )
}
