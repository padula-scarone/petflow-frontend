import { BarraFiltros } from '@/features/ventas/components/barra-filtros'
import { CampoFiltroComprobante } from '@/features/ventas/components/campo-filtro-comprobante'
import { CampoFiltroDeudor } from '@/features/ventas/components/campo-filtro-deudor'
import { FiltroEstado } from '@/features/ventas/components/filtro-estado'
import { FiltroProducto } from '@/features/ventas/components/filtro-producto'
import { FiltroRangoFechas } from '@/features/ventas/components/filtro-rango-fechas'
import { FiltrosAdicionalesHistorial } from '@/features/ventas/components/filtros-adicionales-historial'
import type { PropiedadesFiltrosHistorial } from '@/features/ventas/types/historial'

/** Props de la barra de filtros de escritorio. */
interface BarraFiltrosHistorialProps {
  propiedades: PropiedadesFiltrosHistorial
}

/**
 * N.º de comprobante, producto, fecha y estado (los del SSOT), el deudor cuando el estado es "Pendiente de pago", y
 * "Mas filtros". Arma los controles; la fila y el popover son de BarraFiltros.
 */
export function BarraFiltrosHistorial({ propiedades }: BarraFiltrosHistorialProps) {
  const {
    filtros,
    opciones,
    cantidadFiltrosAdicionales,
    periodoRapidoActivo,
    onCambiarFiltros,
    onSeleccionarPeriodoRapido,
    onBuscarProducto,
    onSeleccionarProducto,
  } = propiedades

  return (
    <BarraFiltros
      // Con el buscador de deudor son seis: desde xl van en una fila, con "Mas filtros" a su medida. Cada columna segun
      // lo que mide su texto, para que ninguno se corte a 1280 px
      className={
        filtros.estado === 'PENDIENTE_PAGO'
          ? 'xl:grid-cols-[minmax(0,1.1fr)_minmax(0,0.82fr)_minmax(0,1fr)_minmax(0,1.1fr)_minmax(0,1.04fr)_auto]'
          : undefined
      }
      cantidadFiltrosAdicionales={cantidadFiltrosAdicionales}
      contenidoAdicional={
        <FiltrosAdicionalesHistorial propiedades={propiedades} idPrefijo="barra-adicionales" />
      }
    >
      <CampoFiltroComprobante
        idCampo="barra-comprobante"
        numeroComprobante={filtros.numeroComprobante}
        onCambiarNumeroComprobante={(numeroComprobante) => onCambiarFiltros({ numeroComprobante })}
      />
      <FiltroProducto
        idCampo="barra-producto"
        variante="barra"
        productoSeleccionado={filtros.productoSeleccionado}
        textoBusqueda={opciones.textoBusquedaProducto}
        productosCoincidentes={opciones.productosCoincidentes}
        onBuscarProducto={onBuscarProducto}
        onSeleccionarProducto={onSeleccionarProducto}
      />
      <FiltroRangoFechas
        idCampo="barra-fecha"
        variante="barra"
        fechaDesde={filtros.fechaDesde}
        fechaHasta={filtros.fechaHasta}
        periodoRapidoActivo={periodoRapidoActivo}
        onCambiarFiltros={onCambiarFiltros}
        onSeleccionarPeriodoRapido={onSeleccionarPeriodoRapido}
      />
      <FiltroEstado
        idCampo="barra-estado"
        variante="barra"
        estado={filtros.estado}
        onCambiarEstado={(estado) => onCambiarFiltros({ estado })}
      />

      {/* --- DEUDOR: SOLO CON "PENDIENTE DE PAGO" --- */}
      {filtros.estado === 'PENDIENTE_PAGO' && (
        <CampoFiltroDeudor
          idCampo="barra-deudor"
          textoCliente={filtros.textoCliente}
          onCambiarTextoCliente={(textoCliente) => onCambiarFiltros({ textoCliente })}
        />
      )}
    </BarraFiltros>
  )
}
