import type { ReactNode } from 'react'
import { cn } from '@/lib/utils'
import { useAltoFranjaFija } from '@/features/ventas/hooks/use-alto-franja-fija'

/** Props del contenedor de la fila de filtros que queda fija arriba. */
interface ContenedorFiltrosFijosProps {
  children: ReactNode
  /** Solo ubicacion en la grilla de quien lo usa (por ejemplo, ocupar todas las columnas). */
  className?: string
}

/**
 * La fila de filtros de Historial, Devoluciones y Deudores, y las etapas de Registrar Venta: queda fija arriba al
 * hacer scroll. Tiene que ser hija directa de la seccion de la pantalla: dentro de otra caja solo quedaria fija
 * mientras esa caja se vea. Los margenes negativos
 * cubren el padding del area con scroll, asi la lista no se ve pasar por encima. El top negativo compensa ese mismo
 * padding: sticky se mide desde el borde interno, no desde el borde real.
 * En mobile el top suma el alto de la cabecera mientras esta visible (--alto-cabecera, que define el layout), asi la
 * barra queda debajo de ella cuando reaparece y sube a 0 cuando se oculta. Queda metida bajo el aire inferior de la
 * cabecera (su margen negativo), asi la separacion con las pestanas sigue siendo un contorno: por eso el top resta un
 * contorno mas, sin pasar de 0 cuando la cabecera se oculta, ahi la barra pega al borde con su propio relleno.
 * Los filtros le suman `franja-translucida`. Solo puede llevarla si queda fija en celular: su desenfoque se posiciona
 * respecto de la franja, y en una estatica (como las etapas) se extenderia sobre toda la pantalla.
 */
export function ContenedorFiltrosFijos({ children, className }: ContenedorFiltrosFijosProps) {
  const referencia = useAltoFranjaFija()

  return (
    <div
      ref={referencia}
      className={cn(
        'sticky top-[max(calc(var(--spacing-contorno)*-1),calc(var(--alto-cabecera,0px)-var(--spacing-contorno)*2))] z-20 -mx-contorno -mt-contorno bg-fondo-pagina px-contorno pt-contorno pb-interno transition-[top] lg:-mb-interno lg:pb-bloque duration-200 motion-reduce:transition-none has-[[data-busqueda-completa]]:z-50',
        className,
      )}
    >
      {children}
    </div>
  )
}
