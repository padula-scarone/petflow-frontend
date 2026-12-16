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
  /** false mientras se desplaza el contenido hacia abajo: la barra se esconde. */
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
    // Flota sobre el contenido, que pasa por detras y se adivina desenfocado. Al bajar se esconde corriendose hacia
    // abajo. Con un pie de accion a la vista (COBRAR, REGISTRAR) no se muestra: queda una sola isla (ver index.css).
    // El contenedor no atrapa los toques de los costados. inert: escondida no recibe foco ni la lee un lector de pantalla
    <div
      data-barra-modulos
      inert={!visible}
      className={cn(
        'pointer-events-none absolute inset-x-0 bottom-0 z-40 px-3 pb-[max(0.625rem,env(safe-area-inset-bottom))] transition-transform duration-200 motion-reduce:transition-none lg:hidden',
        !visible && 'translate-y-full',
      )}
    >
      <nav
        aria-label="Modulos"
        className="pointer-events-auto flex rounded-full border bg-fondo-tarjeta/45 px-1 shadow-[0_8px_24px_rgba(0,0,0,0.16)] backdrop-blur-[16px] backdrop-saturate-150"
      >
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
  )
}
