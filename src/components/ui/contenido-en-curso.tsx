import type { ReactNode } from 'react'
import { LoaderCircle } from 'lucide-react'
import { SEGUNDOS_ENVIO_LENTO, useSegundosEnCurso } from '@/lib/envios-en-curso'

/**
 * Clases de un boton ocupado: la franja de carga de toda la app (la misma de los esqueletos) corre por detras del texto
 * y el boton no se apaga (un boton deshabilitado normal se ve a medias; ocupado tiene que verse entero). El `!` gana
 * aunque las clases del boton lleguen por otro lado.
 */
export const CLASES_BOTON_EN_CURSO = 'franja-carga disabled:opacity-100!'

/**
 * Lo que lleva por dentro un boton ocupado: el spinner, el texto de lo que esta pasando y, cuando ya tarda, los segundos
 * (la franja la pone CLASES_BOTON_EN_CURSO en el boton). Todos los botones que registran algo lo usan igual, asi que se ven y funcionan igual.
 * Aparece solo mientras hay algo en curso: eso es lo que cuenta el tiempo y avisa de la espera larga.
 * Siempre se mueve, tambien con la preferencia "reducir movimiento" del sistema: es lo unico que dice que el pedido sigue
 * en camino, y una franja quieta se confunde con un boton colgado. Es un desplazamiento lento y de poca amplitud.
 */
export function ContenidoEnCurso({ children }: { children: ReactNode }) {
  const segundos = useSegundosEnCurso()

  return (
    <>
      <LoaderCircle aria-hidden="true" className="size-5 animate-spin" />
      {children}
      {segundos >= SEGUNDOS_ENVIO_LENTO && <span className="tabular-nums">{segundos} s</span>}
    </>
  )
}
