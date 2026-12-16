import { Button } from '@/components/ui/button'
import { cn } from '@/lib/utils'
import type { ModuloMenu } from '@/features/navegacion/types/menu'

/** Props de la barra lateral de modulos (solo escritorio). */
interface BarraLateralModulosProps {
  modulos: ModuloMenu[]
  idModuloActivo: string
  onSeleccionarModulo: (idModulo: string) => void
}

export function BarraLateralModulos({
  modulos,
  idModuloActivo,
  onSeleccionarModulo,
}: BarraLateralModulosProps) {
  return (
    // Isla que termina donde termina el menu; abajo, en la misma columna, va la isla de la cuenta (ver MenuDoble), y la
    // altura maxima le deja su lugar. El logo ocupa un renglon del alto de las secciones: "PetFlow" queda a su misma altura
    <aside className="fixed top-contorno left-contorno z-40 hidden max-h-[calc(100dvh-8.5rem)] w-57 flex-col gap-bloque rounded-[2rem] border bg-fondo-tarjeta p-3 shadow-[0_1px_8px_rgba(0,0,0,0.05)] lg:flex">
      {/* --- LOGO --- */}
      <p className="flex h-10 shrink-0 items-center justify-center text-logo font-bold">PetFlow</p>

      {/* --- MODULOS --- */}
      <nav aria-label="Modulos" className="flex min-h-0 flex-col gap-interno overflow-y-auto">
        {modulos.map((modulo) => {
          const Icono = modulo.icono
          const activo = modulo.idModulo === idModuloActivo
          return (
            <Button
              key={modulo.idModulo}
              type="button"
              variant="ghost"
              aria-current={activo ? 'page' : undefined}
              className={cn(
                'justify-start gap-interno rounded-full has-[>svg]:px-4',
                activo && 'degradado-elegido bg-fondo-seleccion text-texto-principal hover:bg-fondo-seleccion',
              )}
              onClick={() => onSeleccionarModulo(modulo.idModulo)}
            >
              <Icono aria-hidden="true" weight={activo ? 'fill' : 'regular'} className="size-5.5" />
              {modulo.etiqueta}
            </Button>
          )
        })}
      </nav>
    </aside>
  )
}
