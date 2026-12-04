import { cn } from '@/lib/utils'
import { BotonBarraInferior } from '@/features/navegacion/components/boton-barra-inferior'
import { MenuMasModulos } from '@/features/navegacion/components/menu-mas-modulos'
import type { MenuDobleProps, ModuloMenu } from '@/features/navegacion/types/menu'
import { repartirModulosBarra } from '@/features/navegacion/utils/repartir-modulos-barra'

/** Props de la barra inferior de modulos (solo mobile). */
interface BarraInferiorModulosProps {
  modulos: ModuloMenu[]
  idModuloActivo: string
  onSeleccionarModulo: MenuDobleProps['onSeleccionarModulo']
  /** false mientras se desplaza el contenido hacia abajo: la barra se esconde y libera su lugar. */
  visible: boolean
}

export function BarraInferiorModulos({
  modulos,
  idModuloActivo,
  onSeleccionarModulo,
  visible,
}: BarraInferiorModulosProps) {
  const { modulosALaVista, modulosEnMas } = repartirModulosBarra(modulos)

  return (
    // La barra se esconde achicando su alto hasta 0 (y no solo desplazandola): asi el area de contenido y los pies
    // fijos de Ventas ocupan el lugar que queda libre, pegados al borde de la pantalla. El alto se anima con la fila
    // de la grilla (1fr a 0fr); el relleno va en la barra y no en este contenedor, que tiene que poder llegar a 0.
    // inert: oculta no recibe foco ni la lee un lector de pantalla
    <div
      inert={!visible}
      className={cn(
        'grid shrink-0 transition-[grid-template-rows] duration-200 motion-reduce:transition-none lg:hidden',
        visible ? 'grid-rows-[1fr]' : 'grid-rows-[0fr]',
      )}
    >
      <div className="min-h-0 overflow-hidden">
        <nav aria-label="Modulos" className="flex border-t bg-fondo-tarjeta">
          {modulosALaVista.map((modulo) => {
            const activo = modulo.idModulo === idModuloActivo
            return (
              <BotonBarraInferior
                key={modulo.idModulo}
                icono={modulo.icono}
                etiqueta={modulo.etiqueta}
                activo={activo}
                aria-current={activo ? 'page' : undefined}
                onClick={() => onSeleccionarModulo(modulo.idModulo)}
              />
            )
          })}
          {modulosEnMas.length > 0 && (
            <MenuMasModulos
              modulos={modulosEnMas}
              idModuloActivo={idModuloActivo}
              onSeleccionarModulo={onSeleccionarModulo}
            />
          )}
        </nav>
      </div>
    </div>
  )
}
