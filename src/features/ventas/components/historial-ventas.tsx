import { AvisoHistorial } from '@/features/ventas/components/aviso-historial'
import { ContenedorFiltrosFijos } from '@/features/ventas/components/contenedor-filtros-fijos'
import { DetalleVentaHistorial } from '@/features/ventas/components/detalle-venta-historial'
import { DialogoConfirmarAccionVenta } from '@/features/ventas/components/dialogo-confirmar-accion-venta'
import { ListaVentasHistorial } from '@/features/ventas/components/lista-ventas-historial'
import { PanelFiltrosHistorial } from '@/features/ventas/components/panel-filtros-historial'
import { ResumenResultadosHistorial } from '@/features/ventas/components/resumen-resultados-historial'
import type { HistorialVentasProps } from '@/features/ventas/types/historial'

export function HistorialVentas({
  estadoLista,
  propiedadesFiltros,
  acciones,
  aviso,
  detalle,
  confirmacion,
  onCambiarPagina,
  onReintentar,
  onCerrarAviso,
  onCerrarDetalle,
  onCerrarDetalleConCobro,
  onReintentarDetalle,
  onReintentarDeudaFiado,
  comprobanteCobro,
  onAnularVenta,
  onCancelarConfirmacion,
  onSeleccionarMotivo,
  onCambiarDetalleMotivo,
}: HistorialVentasProps) {
  return (
    // En celular y tablet va plana, como Registrar Venta: sobre blanco, las ventas como secciones y un margen de 12 px
    <section className="pantalla-plana mx-auto flex w-full max-w-6xl flex-1 flex-col gap-bloque max-lg:[&>ul]:px-1">
      {/* Sin titulo visible: la pestana de la seccion ya dice donde estamos */}
      <h1 className="sr-only">Historial de ventas</h1>

      {/* --- FILTROS (FIJOS AL HACER SCROLL) --- */}
      <ContenedorFiltrosFijos className="max-lg:px-3">
        <PanelFiltrosHistorial propiedades={propiedadesFiltros} />
      </ContenedorFiltrosFijos>

      {/* --- RESUMEN: CUANTAS VENTAS, FILTROS APLICADOS Y LIMPIAR --- */}
      <ResumenResultadosHistorial estadoLista={estadoLista} propiedadesFiltros={propiedadesFiltros} />

      {aviso && (
        <div className="max-lg:px-1">
          <AvisoHistorial aviso={aviso} onCerrar={onCerrarAviso} />
        </div>
      )}

      {/* --- LISTA --- */}
      <ListaVentasHistorial
        estadoLista={estadoLista}
        acciones={acciones}
        onCambiarPagina={onCambiarPagina}
        onReintentar={onReintentar}
        onLimpiarFiltros={propiedadesFiltros.onLimpiarFiltros}
      />

      {/* --- PANELES SUPERPUESTOS --- */}
      <DetalleVentaHistorial
        detalle={detalle}
        acciones={acciones}
        onCerrar={onCerrarDetalle}
        onCerrarConCobro={onCerrarDetalleConCobro}
        onReintentar={onReintentarDetalle}
        onReintentarDeudaFiado={onReintentarDeudaFiado}
        cobro={comprobanteCobro}
      />
      <DialogoConfirmarAccionVenta
        confirmacion={confirmacion}
        onAnularVenta={onAnularVenta}
        onCancelar={onCancelarConfirmacion}
        onSeleccionarMotivo={onSeleccionarMotivo}
        onCambiarDetalleMotivo={onCambiarDetalleMotivo}
      />
    </section>
  )
}
