import { ArrowRight, Check, NotebookPen } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { cn } from '@/lib/utils'
import type { FormaPago } from '@/features/ventas/types/cobro'

/** Props del boton principal de la Seccion 2. */
interface BotonConfirmarCobroProps {
  formaPago: FormaPago
  /** Reemplaza el texto de siempre: "CONFIRMAR" en un cobro y "REGISTRAR FIADO" en un fiado. */
  etiqueta?: string
  habilitado: boolean
  /** true si la venta deja algo sin pagar, sea una parte o todo. */
  dejaDeuda?: boolean
  /** true mientras la venta viaja al back: el boton queda ocupado, con la franja de carga. */
  enviando?: boolean
  onConfirmarCobro: () => void
  /** true cuando el boton lleva al paso siguiente de la venta: muestra la misma flecha que "COBRAR" en el carrito. */
  avanzaDePaso?: boolean
  className?: string
}

export function BotonConfirmarCobro({
  formaPago,
  etiqueta,
  habilitado,
  dejaDeuda = false,
  enviando = false,
  onConfirmarCobro,
  avanzaDePaso = false,
  className,
}: BotonConfirmarCobroProps) {
  const esFiado = formaPago === 'fiado'

  return (
    // Verde si la venta se paga entera; morado siempre que quede deuda
    <Button
      type="button"
      variant={esFiado || dejaDeuda ? 'default' : 'exito'}
      size="lg"
      className={cn('min-w-0 px-4 tracking-wide', className)}
      disabled={!habilitado}
      enCurso={enviando}
      onClick={onConfirmarCobro}
    >
      {enviando ? (
        'REGISTRANDO…'
      ) : (
        <>
          {etiqueta ?? (esFiado ? 'REGISTRAR FIADO' : 'CONFIRMAR')}
          {/* En pantallas muy angostas el icono se oculta para que el texto entre completo */}
          {avanzaDePaso ? (
            <ArrowRight aria-hidden="true" className="size-5 lg:size-6" />
          ) : esFiado ? (
            <NotebookPen className="size-5 max-sm:hidden lg:size-6" />
          ) : (
            <Check className="size-5 lg:size-6" />
          )}
        </>
      )}
    </Button>
  )
}
