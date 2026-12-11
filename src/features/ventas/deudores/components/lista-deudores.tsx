import { SearchX, UsersRound } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { EstadoCargandoLista } from '@/features/ventas/components/estado-cargando-lista'
import { EstadoErrorLista } from '@/features/ventas/components/estado-error-lista'
import { EstadoVacioLista } from '@/features/ventas/components/estado-vacio-lista'
import { PaginacionLista } from '@/features/ventas/components/paginacion-lista'
import { CLASE_VACIO_SIN_MARCO } from '@/features/ventas/config/clases-lista-plana'
import { TablaDeudores } from '@/features/ventas/deudores/components/tabla-deudores'
import { TarjetaDeudor } from '@/features/ventas/deudores/components/tarjeta-deudor'
import type { EstadoListaDeudores } from '@/features/ventas/deudores/types/cuenta-corriente'

/** Props de la lista de deudores: muestra el estado que corresponda (cargando, vacio, error o datos). */
interface ListaDeudoresEstadosProps {
  estadoLista: EstadoListaDeudores
  onAbrirFicha: (idDeudor: number) => void
  onCambiarPagina: (pagina: number) => void
  onReintentar: () => void
  onLimpiarFiltros: () => void
}

/** Cada estado de la lista con su salida; con datos, secciones o tarjetas hasta xl y tabla desde xl. */
export function ListaDeudoresEstados({
  estadoLista,
  onAbrirFicha,
  onCambiarPagina,
  onReintentar,
  onLimpiarFiltros,
}: ListaDeudoresEstadosProps) {
  if (estadoLista.tipo === 'cargando') return <EstadoCargandoLista textoAccesible="Cargando deudores" filasCompactas />
  if (estadoLista.tipo === 'error') {
    return (
      <EstadoErrorLista
        titulo="No se pudieron cargar los deudores"
        mensaje={estadoLista.mensaje}
        onReintentar={onReintentar}
      />
    )
  }
  // sin-deudores: nadie debe. sin-resultados: la busqueda o el filtro no devuelven a nadie
  if (estadoLista.tipo === 'sin-deudores') {
    return (
      <div className={CLASE_VACIO_SIN_MARCO}>
        <EstadoVacioLista
          icono={UsersRound}
          titulo="No hay deudores con saldo pendiente"
          descripcion="Cuando fíes una venta en Registrar Venta, vas a ver acá a quién se le fió."
          // Sin accion: los deudores nacen al fiar una venta, no desde aca
        />
      </div>
    )
  }
  if (estadoLista.tipo === 'sin-resultados') {
    return (
      <div className={CLASE_VACIO_SIN_MARCO}>
        <EstadoVacioLista
          icono={SearchX}
          titulo="No encontramos deudores"
          descripcion="Revisá el nombre o el DNI, o cambiá el filtro de próximo pago."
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
          <li key={fila.idDeudor} className="secciones-planas secciones-compactas min-w-0">
            <TarjetaDeudor fila={fila} onAbrirFicha={onAbrirFicha} />
          </li>
        ))}
      </ul>

      {/* --- TABLA (DESDE XL) --- */}
      <div className="hidden xl:block">
        <TablaDeudores filas={filas} onAbrirFicha={onAbrirFicha} />
      </div>

      <div className="empty:hidden max-lg:px-1">
        <PaginacionLista paginacion={paginacion} onCambiarPagina={onCambiarPagina} />
      </div>
    </div>
  )
}
