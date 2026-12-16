import { useState } from 'react'
import { Minus, Plus } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { cn } from '@/lib/utils'
import { CANTIDAD_MINIMA_GRANEL_GRAMOS } from '@/features/ventas/config/reglas-venta'
import { formatearCantidad } from '@/features/ventas/utils/formatear-cantidad'

/** Largo maximo del peso tipeado: 7 cifras son hasta 9.999 kg, mas que cualquier stock real. */
const CIFRAS_MAXIMAS_GRAMOS = 7

/** Props del campo donde se carga el peso de un producto a granel. */
interface CampoPesoGranelProps {
  /** Lugar del campo en su contenedor; en mobile el campo se estira a todo el ancho que le den. */
  className?: string
  nombreProducto: string
  /** Peso actual del carrito, en gramos enteros; nunca es menor al minimo. */
  gramos: number
  /** Se llama solo con un peso valido (entero y de al menos el minimo). */
  onCambiarGramos: (gramos: number) => void
  onAumentar: () => void
  onDisminuir: () => void
}

/**
 * Peso en gramos con botones de paso. El peso del carrito nunca queda vacio ni en cero: mientras se
 * tipea, el campo puede estar vacio un instante (para poder borrar y escribir otro numero), pero solo
 * se informa un peso valido y al salir del campo vuelve al ultimo peso valido.
 */
export function CampoPesoGranel({
  className,
  nombreProducto,
  gramos,
  onCambiarGramos,
  onAumentar,
  onDisminuir,
}: CampoPesoGranelProps) {
  // Solo estado de presentacion: lo que se esta tipeando; null cuando el campo muestra el peso del carrito
  const [borrador, setBorrador] = useState<string | null>(null)

  const cambiarTexto = (texto: string) => {
    // Solo digitos y sin ceros a la izquierda: un 0 solo no se puede escribir
    const digitos = texto.replace(/\D/g, '').slice(0, CIFRAS_MAXIMAS_GRAMOS).replace(/^0+/, '')
    setBorrador(digitos)
    const pesoTipeado = Number(digitos)
    if (digitos !== '' && pesoTipeado >= CANTIDAD_MINIMA_GRANEL_GRAMOS) onCambiarGramos(pesoTipeado)
  }

  return (
    <div className={cn('flex flex-col gap-1', className)}>
      <div className="flex items-center rounded-full border border-borde-control bg-fondo-control">
        <Button
          type="button"
          variant="ghost"
          size="icon"
          aria-label={`Disminuir cantidad de ${nombreProducto}`}
          className="size-control hover:bg-fondo-control-hover"
          disabled={gramos <= CANTIDAD_MINIMA_GRANEL_GRAMOS}
          onClick={() => {
            setBorrador(null)
            onDisminuir()
          }}
        >
          <Minus />
        </Button>
        {/* Peso y "g" juntos: con espacio de sobra (mobile) el grupo ocupa el centro entre los botones */}
        <div className="flex min-w-0 flex-1 items-center justify-center sm:flex-none">
          <Input
            type="text"
            inputMode="numeric"
            autoComplete="off"
            aria-label={`Peso en gramos de ${nombreProducto}`}
            className="w-14 rounded-none border-0 bg-transparent px-0 text-center font-medium tabular-nums focus-visible:bg-transparent focus-visible:ring-0 sm:w-20 sm:px-1"
            value={borrador ?? String(gramos)}
            // Con el peso seleccionado, tipear lo reemplaza en lugar de sumarse a el (un 1000 + un 5 daria 10005)
            onFocus={(evento) => evento.target.select()}
            onChange={(evento) => cambiarTexto(evento.target.value)}
            onBlur={() => setBorrador(null)}
          />
          <span aria-hidden="true" className="pr-1 text-cuerpo text-texto-suave">
            g
          </span>
        </div>
        <Button
          type="button"
          variant="ghost"
          size="icon"
          aria-label={`Aumentar cantidad de ${nombreProducto}`}
          className="size-control hover:bg-fondo-control-hover"
          onClick={() => {
            setBorrador(null)
            onAumentar()
          }}
        >
          <Plus />
        </Button>
      </div>
      {/* El peso en kilos, que es en lo que esta el precio. Es una aclaracion del numero de arriba: va a la derecha bajo el
          campo, metida lo justo para no quedar fuera de su curva */}
      <span aria-live="polite" className="pr-4 text-right text-auxiliar text-texto-suave tabular-nums">
        {formatearCantidad(gramos / 1000, 'granel')}
      </span>
    </div>
  )
}
