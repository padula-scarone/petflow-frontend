import { DotsThreeCircleIcon } from '@phosphor-icons/react'
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from '@/components/ui/dropdown-menu'
import { cn } from '@/lib/utils'
import { BotonBarraInferior } from '@/features/navegacion/components/boton-barra-inferior'
import { useMenuMas } from '@/features/navegacion/hooks/use-menu-mas'
import type { MenuDobleProps, ModuloMenu } from '@/features/navegacion/types/menu'

/** Props del boton "Mas" y su menu. */
interface MenuMasModulosProps {
  /** Los modulos que no entran en la barra. */
  modulos: ModuloMenu[]
  idModuloActivo: string
  onSeleccionarModulo: MenuDobleProps['onSeleccionarModulo']
}

/**
 * El ultimo lugar de la barra inferior: abre, encima suyo, un menu con los modulos que no entran, como el menu del
 * usuario. Queda marcado cuando se esta en uno de ellos.
 */
export function MenuMasModulos({ modulos, idModuloActivo, onSeleccionarModulo }: MenuMasModulosProps) {
  const { abierto, abrir, cerrar } = useMenuMas()
  const contieneActivo = modulos.some((modulo) => modulo.idModulo === idModuloActivo)

  const elegirModulo = (evento: Event, idModulo: string) => {
    // El modulo en el que ya se esta: el menu solo se cierra
    if (idModulo === idModuloActivo) return
    // Sin el cierre propio del menu, que volveria atras en el historial y desharia la navegacion
    evento.preventDefault()
    // Reemplaza la entrada del menu abierto: con eso se cierra, y "atras" desde el modulo vuelve a la pantalla anterior
    onSeleccionarModulo(idModulo, { reemplazarEntrada: true })
  }

  return (
    <DropdownMenu open={abierto} onOpenChange={(abrirlo) => (abrirlo ? abrir() : cerrar())}>
      <DropdownMenuTrigger asChild>
        <BotonBarraInferior
          icono={DotsThreeCircleIcon}
          etiqueta="Más"
          activo={contieneActivo}
          aria-current={contieneActivo ? 'true' : undefined}
        />
      </DropdownMenuTrigger>

      <DropdownMenuContent side="top" align="end" sideOffset={4} className="flex min-w-52 flex-col gap-1">
        {modulos.map((modulo) => {
          const Icono = modulo.icono
          const activo = modulo.idModulo === idModuloActivo
          return (
            <DropdownMenuItem
              key={modulo.idModulo}
              aria-current={activo ? 'page' : undefined}
              className={cn('min-h-accion font-medium', activo && 'degradado-elegido bg-fondo-seleccion data-highlighted:bg-fondo-seleccion')}
              onSelect={(evento) => elegirModulo(evento, modulo.idModulo)}
            >
              <Icono aria-hidden="true" weight={activo ? 'fill' : 'regular'} className="size-6" />
              {modulo.etiqueta}
            </DropdownMenuItem>
          )
        })}
      </DropdownMenuContent>
    </DropdownMenu>
  )
}
