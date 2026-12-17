import { useAltoBarraModulos } from '@/features/navegacion/hooks/use-alto-barra-modulos'
import { BotonBarraInferior } from '@/features/navegacion/components/boton-barra-inferior'
import { MenuMasModulos } from '@/features/navegacion/components/menu-mas-modulos'
import type { MenuDobleProps, ModuloMenu } from '@/features/navegacion/types/menu'
import { repartirModulosBarra } from '@/features/navegacion/utils/repartir-modulos-barra'

/** Props de la barra inferior de modulos (solo mobile). */
interface BarraInferiorModulosProps {
  modulos: ModuloMenu[]
  idModuloActivo: string
  onSeleccionarModulo: MenuDobleProps['onSeleccionarModulo']
}

export function BarraInferiorModulos({
  modulos,
  idModuloActivo,
  onSeleccionarModulo,
}: BarraInferiorModulosProps) {
  const { modulosALaVista, modulosEnMas } = repartirModulosBarra(modulos)
  const referencia = useAltoBarraModulos()

  return (
    // De borde a borde, abajo de todo, con las esquinas de arriba curvas como la cabecera. Siempre a la vista: si se
    // escondiera al desplazar, el contenido cambiaria de alto en plena marcha y rebotaria. Con un pie de accion (COBRAR,
    // REGISTRAR) queda debajo de el y forman un solo bloque (ver index.css)
    <div
      ref={referencia}
      data-barra-modulos
      className="absolute inset-x-0 bottom-0 z-40 lg:hidden"
    >
      <nav
        aria-label="Modulos"
        className="flex rounded-t-barra border-t bg-fondo-tarjeta px-1 pt-1 pb-[max(0.375rem,env(safe-area-inset-bottom))]"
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
