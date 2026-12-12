import type { ReactNode } from 'react'

/** Props de una seccion de un comprobante. */
interface SeccionComprobanteProps {
  /** Unico dentro de la pantalla: une el titulo con la seccion para el lector de pantalla. */
  idTitulo: string
  titulo: string
  children: ReactNode
}

/**
 * Una seccion de un comprobante: su titulo y su contenido. Todas las secciones de todos los comprobantes se arman asi,
 * con el mismo titulo (`titulo-seccion`, negrita) y la misma separacion; entre una seccion y otra va un `Separator`.
 */
export function SeccionComprobante({ idTitulo, titulo, children }: SeccionComprobanteProps) {
  return (
    <section aria-labelledby={idTitulo} className="flex flex-col gap-interno">
      <h2 id={idTitulo} className="text-titulo-seccion font-bold">
        {titulo}
      </h2>
      {children}
    </section>
  )
}
