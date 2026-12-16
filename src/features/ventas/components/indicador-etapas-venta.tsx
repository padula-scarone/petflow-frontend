import { cn } from '@/lib/utils'
import { ContenedorFiltrosFijos } from '@/features/ventas/components/contenedor-filtros-fijos'

/** Las etapas de Registrar Venta, en el orden en que se recorren. */
export type EtapaVenta = 'carrito' | 'cobro' | 'comprobante'

const ETAPAS: { id: EtapaVenta; etiqueta: string }[] = [
  { id: 'carrito', etiqueta: 'Carrito' },
  { id: 'cobro', etiqueta: 'Cobro' },
  { id: 'comprobante', etiqueta: 'Comprobante' },
]

// La franja de etapas lleva un bloque de aire arriba y otro abajo. La fila es la barra (0.375rem), su separacion del
// nombre (0.5rem) y el nombre: desde lg mide 2.625rem. El mb negativo anula el espacio de la columna: lo que sigue queda a un bloque de las etapas, igual
// quieto que al hacer scroll. En celular y tablet (antes de lg) la franja no queda fija: se va con el scroll y deja el
// alto libre. Las cuentas de abajo parten de estas medidas: si cambian, hay que actualizarlas.
const CLASE_FRANJA_ETAPAS = 'pt-bloque pb-bloque mb-[calc(var(--spacing-bloque)*-1)] max-lg:static lg:mb-[calc(var(--spacing-bloque)*-1)]'

/**
 * Top de los paneles fijos de la columna derecha (desde xl), para que queden justo donde termina la franja de etapas y
 * no se metan por debajo de ella: la fila mas el bloque de abajo (ahi el relleno de arriba y el del area con scroll se
 * compensan, porque miden lo mismo).
 */
export const CLASE_TOP_BAJO_ETAPAS = 'xl:top-[calc(2.625rem+var(--spacing-bloque))]'

/**
 * Un buscador que queda fijo arriba, despues de las etapas. En celular y tablet, donde las etapas se van con el scroll,
 * queda pegado arriba (debajo de la cabecera mientras esta visible) con 12 px de aire propio, que el margen negativo
 * descuenta cuando esta quieto. Desde lg queda debajo de la franja de etapas.
 */
export const CLASE_BUSCADOR_FIJO =
  'sticky z-20 -mt-3 pt-3 top-[max(calc(var(--spacing-contorno)*-1),calc(var(--alto-cabecera,0px)-var(--spacing-contorno)*2))] lg:mt-0 lg:pt-0 lg:top-[calc(2.625rem+var(--spacing-bloque))]'

/** Una etapa de un proceso de varios pasos. */
export interface Etapa {
  id: string
  etiqueta: string
}

/** Props de la barra de etapas. */
interface IndicadorEtapasProps {
  /** En el orden en que se recorren. */
  etapas: Etapa[]
  etapaActual: string
  /** Nombre de la barra para el lector de pantalla. */
  etiquetaAccesible: string
  /** Ubicacion en la grilla de la pantalla que lo usa. */
  className?: string
}

/**
 * Las etapas en una sola fila, cada una con su barra arriba y su nombre abajo. La barra de la actual va en lila y su
 * nombre en negrita; la de las etapas por las que ya se paso, en lila claro; las que faltan, en gris. No hay tildes: el
 * comprobante no es algo que se complete, es adonde se llega. Son barras finas y no capsulas, para que no parezcan
 * botones: es solo informativa, no se navega desde aca, porque volver atras tiene sus propios controles y desde el
 * comprobante la operacion ya esta registrada. Desde lg queda fija arriba al hacer scroll.
 */
export function IndicadorEtapas({ etapas, etapaActual, etiquetaAccesible, className }: IndicadorEtapasProps) {
  const indiceActual = etapas.findIndex((etapa) => etapa.id === etapaActual)

  return (
    <ContenedorFiltrosFijos className={cn(CLASE_FRANJA_ETAPAS, className)}>
      <nav aria-label={etiquetaAccesible}>
        {/* auto-cols-fr: las etapas se reparten el ancho en partes iguales */}
        <ol className="grid w-full auto-cols-fr grid-flow-col gap-interno">
          {etapas.map((etapa, indice) => {
            const completada = indice < indiceActual
            const actual = indice === indiceActual

            return (
              <li key={etapa.id} aria-current={actual ? 'step' : undefined} className="flex flex-col items-center gap-2">
                <span
                  aria-hidden="true"
                  className={cn(
                    'h-1.5 w-full rounded-full',
                    actual ? 'bg-primario' : completada ? 'bg-primario-suave' : 'bg-borde-control',
                  )}
                />
                <span
                  className={cn(
                    'text-cuerpo whitespace-nowrap sm:text-titulo-seccion',
                    actual && 'font-bold text-texto-principal',
                    completada && 'text-texto-principal',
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

/** Props de las etapas de Registrar Venta. */
interface IndicadorEtapasVentaProps {
  etapaActual: EtapaVenta
  /** Ubicacion en la grilla de la pantalla que lo usa. */
  className?: string
}

/** Las tres etapas de la venta. */
export function IndicadorEtapasVenta({ etapaActual, className }: IndicadorEtapasVentaProps) {
  return (
    <IndicadorEtapas
      etapas={ETAPAS}
      etapaActual={etapaActual}
      etiquetaAccesible="Etapas de la venta"
      className={className}
    />
  )
}
