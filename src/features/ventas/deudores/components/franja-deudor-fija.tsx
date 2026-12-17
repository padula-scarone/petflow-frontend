import { formatearMoneda } from '@/lib/formatear-moneda'

/** Props de la franja que repite de quien es la ficha. */
interface FranjaDeudorFijaProps {
  nombre: string
  saldo: number
  /** Verdadero cuando la deuda total ya no se ve en la ficha. */
  visible: boolean
}

/**
 * En celular, al bajar en la ficha, quien es y cuanto debe quedan fijos arriba, unidos a la cabecera como los buscadores
 * (`franja-fija`). El ancla no ocupa lugar: es la que se pega, y la franja cuelga de ella solo cuando hace falta. Va
 * primera en la ficha y con el margen negativo anula el espacio que sumaria.
 */
export function FranjaDeudorFija({ nombre, saldo, visible }: FranjaDeudorFijaProps) {
  return (
    <div className="sticky top-[max(calc(var(--spacing-contorno)*-1),calc(var(--alto-cabecera,0px)-var(--spacing-contorno)*2))] z-20 -mb-bloque h-0 lg:hidden">
      {visible && (
        // Lo que dice ya esta en la ficha: un lector de pantalla no lo necesita dos veces
        <div
          aria-hidden="true"
          className="franja-fija absolute inset-x-0 top-0 -mx-contorno flex items-center justify-between gap-interno bg-fondo-pagina px-4 pt-contorno pb-3"
        >
          <span className="min-w-0 text-titulo-seccion font-bold wrap-break-word">{nombre}</span>
          <span className="shrink-0 text-cuerpo whitespace-nowrap">
            {saldo === 0 ? (
              'Sin deuda'
            ) : (
              <>
                Debe <b className="text-titulo-seccion tabular-nums">{formatearMoneda(saldo)}</b>
              </>
            )}
          </span>
        </div>
      )}
    </div>
  )
}
