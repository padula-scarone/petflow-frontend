import { LogoPetflow } from '@/components/logo-petflow'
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
    // Columna sin borde ni fondo, suelta sobre la pagina y a 16 px de los bordes (p-4); abajo, en la misma columna, va la
    // cuenta (ver MenuDoble), y la altura maxima le deja su lugar. El logo ocupa un renglon del alto de las secciones y
    // la cabecera tambien deja 16 px arriba: el logo queda a su misma altura
    <aside className="fixed top-0 left-0 z-40 hidden max-h-[calc(100dvh-5.5rem)] w-58 flex-col gap-bloque p-4 lg:flex">
      {/* --- LOGO --- */}
      {/* Alineado con los iconos de los modulos (los botones llevan 16 px de relleno a los lados) */}
      <div className="flex h-10 shrink-0 items-center px-4">
        <LogoPetflow forma="horizontal-barra" className="h-8 w-auto" />
      </div>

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
