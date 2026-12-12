import { HistorialVentas } from '@/features/ventas/components/historial-ventas'
import { ContenedorComprobanteCobro } from '@/features/ventas/deudores/components/contenedor-comprobante-cobro'
import { useHistorialVentas } from '@/features/ventas/hooks/use-historial-ventas'

/** Ruta de Ventas > Historial: conecta el hook con la vista. */
export function PaginaHistorialVentas() {
  const { propiedadesHistorial, comprobanteCobro } = useHistorialVentas()

  return (
    <>
      <HistorialVentas {...propiedadesHistorial} />
      {/* Despues del detalle de la venta: se abre encima de el */}
      <ContenedorComprobanteCobro cobro={comprobanteCobro} />
    </>
  )
}
