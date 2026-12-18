import { FilterX, PackageCheck } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { EstadoCargandoLista } from '@/features/ventas/components/estado-cargando-lista'
import { EstadoErrorLista } from '@/features/ventas/components/estado-error-lista'
import { EstadoVacioLista } from '@/features/ventas/components/estado-vacio-lista'
import { PaginacionLista } from '@/features/ventas/components/paginacion-lista'
import { TablaEnvios } from '@/features/ventas/components/tabla-envios'
import { TarjetasEnvios } from '@/features/ventas/components/tarjetas-envios'
import { CLASE_VACIO_SIN_MARCO } from '@/features/ventas/config/clases-lista-plana'
import { obtenerFechaHoy } from '@/features/ventas/deudores/utils/fechas-estimadas'
import type { EnviosVentasProps } from '@/features/ventas/types/envios'

/** Props de la lista de envios. */
type ListaEnviosProps = Pick<
  EnviosVentasProps,
  | 'vista'
  | 'estadoLista'
  | 'marcaEntrega'
  | 'onCambiarFiltros'
  | 'onCambiarTextoEnvio'
  | 'onCambiarNumeroComprobante'
  | 'onVerDetalle'
  | 'onCambiarPagina'
  | 'onReintentar'
>

/** La lista de envios, con el dia de entrega en cada uno: muestra el estado que corresponda (cargando, error, vacio o datos). */
export function ListaEnvios({
  vista,
  estadoLista,
  marcaEntrega,
  onCambiarFiltros,
  onCambiarTextoEnvio,
  onCambiarNumeroComprobante,
  onVerDetalle,
  onCambiarPagina,
  onReintentar,
}: ListaEnviosProps) {
  if (estadoLista.tipo === 'cargando') {
    return <EstadoCargandoLista textoAccesible="Cargando envíos" filasCompactas />
  }
  if (estadoLista.tipo === 'error') {
    return (
      <EstadoErrorLista titulo="No se pudieron cargar los envíos" mensaje={estadoLista.mensaje} onReintentar={onReintentar} />
    )
  }
  if (estadoLista.tipo === 'sin-envios') {
    return (
      <div className={CLASE_VACIO_SIN_MARCO}>
        {estadoLista.hayFiltros ? (
          <EstadoVacioLista
            icono={FilterX}
            titulo="No hay envíos con estos filtros"
            descripcion="Probá con otra fecha, con otro medio, con otro destinatario o calle o con otro número de comprobante."
            accion={
              <Button
                type="button"
                variant="outline"
                onClick={() => {
                  onCambiarFiltros({ fecha: { atajo: null, fechaDesde: null, fechaHasta: null }, medio: 'TODOS' })
                  onCambiarTextoEnvio('')
                  onCambiarNumeroComprobante('')
                }}
              >
                Limpiar filtros
              </Button>
            }
          />
        ) : (
          <EstadoVacioLista
            icono={PackageCheck}
            titulo={vista === 'PENDIENTES' ? 'No hay envíos pendientes' : 'Todavía no hay envíos entregados'}
            descripcion={
              vista === 'PENDIENTES'
                ? 'Cuando registres una venta con envío, la vas a ver acá.'
                : 'Los envíos que marques como entregados se ven acá.'
            }
          />
        )}
      </div>
    )
  }

  const { filas, paginacion } = estadoLista
  const hoy = obtenerFechaHoy()

  return (
    <div className="flex flex-col gap-bloque">

      {/* --- TARJETAS (HASTA XL) --- */}
      <div className="xl:hidden">
        <TarjetasEnvios filas={filas} marcaEntrega={marcaEntrega} hoy={hoy} onVerDetalle={onVerDetalle} />
      </div>

      {/* --- TABLA (DESDE XL) --- */}
      <div className="hidden xl:block">
        <TablaEnvios filas={filas} marcaEntrega={marcaEntrega} hoy={hoy} onVerDetalle={onVerDetalle} />
      </div>

      <div className="empty:hidden max-lg:px-1">
        <PaginacionLista paginacion={paginacion} onCambiarPagina={onCambiarPagina} />
      </div>
    </div>
  )
}
