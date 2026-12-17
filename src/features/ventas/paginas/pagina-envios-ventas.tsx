import { ContenedorDetalleVentaEnvios } from '@/features/ventas/components/contenedor-detalle-venta-envios'
import { EnviosVentas } from '@/features/ventas/components/envios-ventas'
import { useEnviosVentas } from '@/features/ventas/hooks/use-envios-ventas'

/** Ruta de Ventas > Envios: conecta el hook con la lista y con el detalle de la venta que se abre encima. */
export function PaginaEnviosVentas() {
  const { propiedadesEnvios, detalle, marcaEntregaDetalle, refrescar } = useEnviosVentas()

  return (
    <>
      <EnviosVentas {...propiedadesEnvios} />
      <ContenedorDetalleVentaEnvios detalle={detalle} marcaEntrega={marcaEntregaDetalle} alCambiarLaVenta={refrescar} />
    </>
  )
}
