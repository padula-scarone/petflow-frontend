import { ResumenResultados } from '@/features/ventas/components/resumen-resultados'
import type { EnviosVentasProps } from '@/features/ventas/types/envios'
import { construirChipsFiltrosEnvios } from '@/features/ventas/utils/construir-chips-filtros-envios'
import { contarFiltrosAplicadosEnvios, describirCantidadEnvios } from '@/features/ventas/utils/contar-filtros-envios'

/** Props del resumen que va entre los filtros y la lista de Envios. */
type ResumenResultadosEnviosProps = Pick<
  EnviosVentasProps,
  | 'vista'
  | 'filtros'
  | 'cantidadEnVista'
  | 'textoEnvio'
  | 'numeroComprobante'
  | 'onCambiarFiltros'
  | 'onCambiarTextoEnvio'
  | 'onCambiarNumeroComprobante'
  | 'onLimpiarFiltros'
>

/**
 * Resumen de Envios, igual al del Historial y visible en PC y en celular: cuantos envios hay ("4 envíos pendientes" o,
 * con filtros, "3 envíos encontrados"), "Limpiar filtros" en PC y, en celular, los chips de lo aplicado desde la hoja.
 * En PC los filtros se ven todos en la barra, por eso no hay chips.
 */
export function ResumenResultadosEnvios({
  vista,
  filtros,
  cantidadEnVista,
  textoEnvio,
  numeroComprobante,
  onCambiarFiltros,
  onCambiarTextoEnvio,
  onCambiarNumeroComprobante,
  onLimpiarFiltros,
}: ResumenResultadosEnviosProps) {
  const cantidadFiltrosActivos = contarFiltrosAplicadosEnvios(filtros, textoEnvio, numeroComprobante)

  return (
    <ResumenResultados
      // Sin envios tampoco dice nada: ya lo dice el aviso que ocupa el lugar de la lista
      textoResultados={
        cantidadEnVista === null || cantidadEnVista === 0
          ? ''
          : describirCantidadEnvios(vista, cantidadEnVista, cantidadFiltrosActivos > 0)
      }
      cantidadFiltrosActivos={cantidadFiltrosActivos}
      chipsAdicionales={[]}
      chipsTodos={construirChipsFiltrosEnvios(
        vista,
        filtros,
        textoEnvio,
        numeroComprobante,
        onCambiarFiltros,
        onCambiarTextoEnvio,
        onCambiarNumeroComprobante,
      )}
      onLimpiarFiltros={onLimpiarFiltros}
      conteoEnCelular
    />
  )
}
