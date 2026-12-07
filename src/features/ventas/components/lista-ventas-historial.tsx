import { FilterX, ReceiptText } from 'lucide-react'
import { Link } from 'react-router'
import { Button } from '@/components/ui/button'
import { EstadoCargandoLista } from '@/features/ventas/components/estado-cargando-lista'
import { EstadoErrorLista } from '@/features/ventas/components/estado-error-lista'
import { EstadoVacioLista } from '@/features/ventas/components/estado-vacio-lista'
import { PaginacionLista } from '@/features/ventas/components/paginacion-lista'
import { TablaVentasHistorial } from '@/features/ventas/components/tabla-ventas-historial'
import { TarjetaVentaHistorial } from '@/features/ventas/components/tarjeta-venta-historial'
import { RUTAS_REGISTRAR_VENTA } from '@/features/ventas/config/rutas-registrar-venta'
import type {
  EstadoListaHistorial,
  PropiedadesAccionesVenta,
} from '@/features/ventas/types/historial'

// En celular y tablet un vacio va sin marco ni lineas: no hay nada que separar
const CLASE_VACIO_SIN_MARCO =
  'max-lg:[&>[data-slot=card]]:border-0 max-lg:[&>[data-slot=card]]:bg-transparent max-lg:[&>[data-slot=card]]:px-1'

/** Props de la lista de ventas: muestra el estado que corresponda (cargando, vacio, error o datos). */
interface ListaVentasHistorialProps {
  estadoLista: EstadoListaHistorial
  acciones: PropiedadesAccionesVenta
  onCambiarPagina: (pagina: number) => void
  onReintentar: () => void
  onLimpiarFiltros: () => void
}

export function ListaVentasHistorial({
  estadoLista,
  acciones,
  onCambiarPagina,
  onReintentar,
  onLimpiarFiltros,
}: ListaVentasHistorialProps) {
  if (estadoLista.tipo === 'cargando') {
    return <EstadoCargandoLista textoAccesible="Cargando ventas" filasCompactas />
  }
  if (estadoLista.tipo === 'error') {
    return (
      <EstadoErrorLista
        titulo="No se pudo cargar el historial"
        mensaje={estadoLista.mensaje}
        onReintentar={onReintentar}
      />
    )
  }
  // sin-ventas: todavia no hay ninguna. sin-resultados: hay ventas, pero los filtros no devuelven ninguna
  if (estadoLista.tipo === 'sin-ventas') {
    return (
      <div className={CLASE_VACIO_SIN_MARCO}>
        <EstadoVacioLista
          icono={ReceiptText}
          titulo="Todavía no hay ventas registradas"
          descripcion="Cuando registres una venta, la vas a ver acá."
          accion={
            <Button asChild>
              <Link to={RUTAS_REGISTRAR_VENTA.carrito}>Registrar venta</Link>
            </Button>
          }
        />
      </div>
    )
  }
  if (estadoLista.tipo === 'sin-resultados') {
    return (
      <div className={CLASE_VACIO_SIN_MARCO}>
        <EstadoVacioLista
          icono={FilterX}
          titulo="No encontramos ventas con estos filtros"
          descripcion="Probá con otro rango de fechas o quitá algún filtro."
          // En PC "Limpiar filtros" ya esta arriba de la lista
          accionSoloEnCelular
          accion={
            <Button type="button" variant="outline" className="bg-fondo-tarjeta" onClick={onLimpiarFiltros}>
              Limpiar filtros
            </Button>
          }
        />
      </div>
    )
  }

  const { filas, paginacion } = estadoLista

  return (
    <div className="flex flex-col gap-bloque">
      {/* --- SECCIONES (HASTA LG) Y TARJETAS (DE LG A XL) --- */}
      {/* grid-cols-1 = minmax(0, 1fr): sin esto la columna crece al ancho del contenido y la tarjeta se corta */}
      <ul className="grid grid-cols-1 gap-interno max-lg:gap-0 lg:grid-cols-2 xl:hidden">
        {filas.map((fila) => (
          <li key={fila.idVenta} className="secciones-planas secciones-compactas min-w-0">
            <TarjetaVentaHistorial fila={fila} acciones={acciones} />
          </li>
        ))}
      </ul>

      {/* --- TABLA (DESDE XL) --- */}
      <div className="hidden xl:block">
        <TablaVentasHistorial filas={filas} acciones={acciones} />
      </div>

      <div className="empty:hidden max-lg:px-1">
        <PaginacionLista paginacion={paginacion} onCambiarPagina={onCambiarPagina} />
      </div>
    </div>
  )
}
