import type { ReactNode } from 'react'
import { cn } from '@/lib/utils'

/** Props de lo que lleva un registro de una lista de celular. */
interface ContenidoRegistroListaProps {
  /** Primer renglon, a la izquierda: el comprobante, el nombre o el dia. En negrita. */
  titulo: ReactNode
  /** Primer renglon, a la derecha: el importe (en negrita) y, si el registro se abre, la flecha. */
  extremo?: ReactNode
  /** Debajo del extremo: las insignias de estado, una sobre otra. */
  etiquetas?: ReactNode
  /** A la izquierda, debajo del titulo: un dato por renglon, todos con el mismo estilo. */
  datos?: ReactNode
  /** Lo que lleva o contiene el registro (varios productos): un bloque propio, con un renglon de aire arriba. */
  elementos?: ReactNode
  /** Al pie, a todo el ancho: uno solo o varios repartidos en partes iguales. */
  botones?: ReactNode
  /** Cuanto se corre a la derecha todo menos el titulo, para quedar alineado con el texto de una casilla. */
  className?: string
}

/**
 * La misma forma para todo registro de una lista en celular: titulo y extremo arriba, los datos a la izquierda con las
 * etiquetas a la derecha, los elementos en su propio bloque y los botones al pie. Un solo tamano de letra y un solo
 * color; la negrita es solo del titulo y del importe. Va dentro de una tarjeta con `gap-1`.
 */
export function ContenidoRegistroLista({
  titulo,
  extremo,
  etiquetas,
  datos,
  elementos,
  botones,
  className,
}: ContenidoRegistroListaProps) {
  return (
    <>
      {/* flex-wrap: en 320 px el importe baja a su propio renglon en vez de cortarse */}
      <div className="flex flex-wrap items-center justify-between gap-x-2">
        {titulo}
        {extremo !== undefined && <div className="ml-auto flex items-center gap-1">{extremo}</div>}
      </div>

      {(datos !== undefined || etiquetas !== undefined) && (
        <div className={cn('flex items-start justify-between gap-x-2', className)}>
          <div className="flex min-w-0 flex-1 flex-col gap-1">{datos}</div>
          {etiquetas !== undefined && <div className="flex shrink-0 flex-col items-end gap-1 empty:hidden">{etiquetas}</div>}
        </div>
      )}

      {/* mt-4 sobre el gap de 4 px de la tarjeta: un renglon entero de aire */}
      {elementos !== undefined && <div className={cn('mt-4 flex flex-col gap-1 empty:hidden', className)}>{elementos}</div>}

      {/* Columnas iguales (y no flex-1): un boton con borde y relleno junto a un contenedor sin ellos no se repartiria por
          igual. Con dos botones, si el renglon mide menos de 19,75 rem (el texto mas largo, "Marcar entregado", necesita
          154 px con su icono) los dos pierden el icono, para que ninguno se salga de la pantalla. Un contenedor de
          consulta no se puede consultar a si mismo: por eso la grilla va dentro de el */}
      {botones !== undefined && (
        <div className={cn('@container mt-interno has-[>div:empty]:hidden', className)}>
          {/* relative z-10: por encima del area de toque de la tarjeta */}
          <div className="relative z-10 grid auto-cols-fr grid-flow-col gap-2 empty:hidden @max-[19.75rem]:[&:has(>:nth-child(2))_svg]:hidden">
            {botones}
          </div>
        </div>
      )}
    </>
  )
}
