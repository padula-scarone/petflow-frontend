import { cn } from '@/lib/utils'
import { ContenedorFiltrosFijos } from '@/features/ventas/components/contenedor-filtros-fijos'

/** Las etapas de Registrar Venta, en el orden en que se recorren. */
export type EtapaVenta = 'carrito' | 'cobro' | 'comprobante'

const ETAPAS: { id: EtapaVenta; etiqueta: string }[] = [
  { id: 'carrito', etiqueta: 'Carrito' },
  { id: 'cobro', etiqueta: 'Cobro' },
  { id: 'comprobante', etiqueta: 'Comprobante' },
]

/**
 * Top de los paneles fijos de la columna derecha (desde xl), para que queden debajo de la franja de etapas y no se
 * metan por debajo de ella. La franja mide, desde el borde del area con scroll: un contorno de relleno arriba, 2.625rem de
 * contenido (barra de 8 px + 6 px de aire + 28 px de texto) y un interno abajo. El top de un sticky se mide
 * desde el borde interno (despues de un contorno), asi que alcanza con 2.625rem + un interno, mas otro interno de
 * separacion. Si cambia el alto de la barra o del texto, hay que actualizar esta cuenta.
 */
export const CLASE_TOP_BAJO_ETAPAS = 'xl:top-[calc(2.625rem+var(--spacing-interno)*2)]'

/** Alto del contenido de la franja de etapas en cada tamano (barra + aire + texto), para fijar algo debajo de ella. */
export const CLASE_ALTO_ETAPAS = '[--alto-etapas:2rem] sm:[--alto-etapas:2.375rem] lg:[--alto-etapas:2.625rem]'

/**
 * Top de algo que queda fijo pegado debajo de la franja de etapas, tambien en celular, donde la franja baja y sube con
 * la cabecera: es el mismo top de la franja mas su alto. Necesita CLASE_ALTO_ETAPAS en un contenedor.
 */
export const CLASE_TOP_PEGADO_A_ETAPAS =
  'top-[calc(max(calc(var(--spacing-contorno)*-1),calc(var(--alto-cabecera,0px)-var(--spacing-contorno)*2))+var(--spacing-contorno)+var(--alto-etapas)+var(--spacing-interno))]'

/** Props del indicador de etapas. */
interface IndicadorEtapasVentaProps {
  etapaActual: EtapaVenta
  /** Ubicacion en la grilla de la pantalla que lo usa. */
  className?: string
}

/**
 * Las tres etapas de la venta como una barra segmentada: tres tramos del mismo largo a todo el ancho, con el nombre
 * de cada etapa debajo, sin numerar. Los tramos hasta la etapa actual van llenos, asi se lee como un progreso; la
 * actual va en negrita, las completadas en peso medio y las que faltan apagadas. Es igual en celular y en PC (solo cambia el tamano)
 * y queda fija arriba al hacer scroll. Es solo informativa: no se navega desde aca, porque volver atras tiene sus
 * propios botones y desde el comprobante la venta ya esta registrada.
 */
export function IndicadorEtapasVenta({ etapaActual, className }: IndicadorEtapasVentaProps) {
  const indiceActual = ETAPAS.findIndex((etapa) => etapa.id === etapaActual)

  return (
    <ContenedorFiltrosFijos className={className}>
      <nav aria-label="Etapas de la venta">
        <ol className="grid grid-cols-3 gap-1.5 sm:gap-3">
          {ETAPAS.map((etapa, indice) => {
            const completada = indice < indiceActual
            const actual = indice === indiceActual

            return (
              <li key={etapa.id} aria-current={actual ? 'step' : undefined} className="flex min-w-0 flex-col gap-1.5">
                <span
                  aria-hidden="true"
                  className={cn('h-1.5 rounded-full sm:h-2', indice <= indiceActual ? 'bg-primario' : 'bg-slate-200')}
                />
                {/* En celular 14 px: "Comprobante" en negrita entra en un tercio de 320 px */}
                <span
                  className={cn(
                    'text-cuerpo whitespace-nowrap sm:text-titulo-seccion',
                    actual && 'font-bold text-texto-principal',
                    completada && 'font-medium text-texto-principal',
                    !actual && !completada && 'text-texto-suave',
                  )}
                >
                  {etapa.etiqueta}
                  {completada && <span className="sr-only"> (completada)</span>}
                </span>
              </li>
            )
          })}
        </ol>
      </nav>
    </ContenedorFiltrosFijos>
  )
}
