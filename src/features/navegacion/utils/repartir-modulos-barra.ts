import type { ModuloMenu } from '@/features/navegacion/types/menu'

/** Lo habitual en una barra inferior: con mas lugares los nombres quedan pegados o hay que achicar la letra. */
const LUGARES_BARRA = 5

/**
 * Que modulos van a la vista en la barra inferior y cuales dentro de "Mas". Si entran todos no hay "Mas": quien por su
 * rol tenga pocos modulos los ve directamente. Si no entran, "Mas" ocupa el ultimo lugar.
 */
export function repartirModulosBarra(modulos: ModuloMenu[]) {
  const aLaVista = modulos.length > LUGARES_BARRA ? LUGARES_BARRA - 1 : modulos.length
  return { modulosALaVista: modulos.slice(0, aLaVista), modulosEnMas: modulos.slice(aLaVista) }
}
