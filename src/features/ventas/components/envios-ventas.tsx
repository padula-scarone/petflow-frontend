import { ToggleGroup, ToggleGroupItem } from '@/components/ui/toggle-group'
import { FranjaContadoresEnvios } from '@/features/ventas/components/franja-contadores-envios'
import { FiltroFechaEntregaEnvios } from '@/features/ventas/components/filtro-fecha-entrega-envios'
import { FiltroMedioEnvios } from '@/features/ventas/components/filtro-medio-envios'
import { FilaFiltrosMovilEnvios } from '@/features/ventas/components/filtros-movil-envios'
import { ResumenResultadosEnvios } from '@/features/ventas/components/resumen-resultados-envios'
import { CampoFiltroComprobante } from '@/features/ventas/components/campo-filtro-comprobante'
import { CampoFiltroTextoEnvio } from '@/features/ventas/components/campo-filtro-texto-envio'
import { ContenedorFiltrosFijos } from '@/features/ventas/components/contenedor-filtros-fijos'
import { ListaEnvios } from '@/features/ventas/components/lista-envios'
import { CLASE_GRUPO_SELECTOR, CLASE_OPCION_SELECTOR } from '@/features/ventas/config/clases-selector-opciones'
import type { EnviosVentasProps, VistaEnvios } from '@/features/ventas/types/envios'
import { calcularAtajoFechaEnvios, FILTRO_FECHA_ENVIOS_VACIO } from '@/features/ventas/utils/atajos-fecha-envios'
import { cn } from '@/lib/utils'

/** Las dos vistas, con el texto de cada una. */
const OPCIONES_VISTA: { valor: VistaEnvios; etiqueta: string }[] = [
  { valor: 'PENDIENTES', etiqueta: 'Pendientes' },
  { valor: 'ENTREGADOS', etiqueta: 'Entregados' },
]

/**
 * Pantalla de Envios: lo que hay que llevar, el proximo primero, y el boton para marcar cada envio como entregado. El
 * medio se ve solo como texto hasta que el back permita cambiarlo despues de la venta.
 */
export function EnviosVentas({
  vista,
  filtros,
  cantidadEnVista,
  contadores,
  textoEnvio,
  onCambiarTextoEnvio,
  numeroComprobante,
  onCambiarNumeroComprobante,
  estadoLista,
  marcaEntrega,
  onCambiarVista,
  onCambiarFiltros,
  onLimpiarFiltros,
  onVerDetalle,
  onCambiarPagina,
  onReintentar,
}: EnviosVentasProps) {
  return (
    <section className="pantalla-plana mx-auto flex w-full max-w-6xl flex-1 flex-col gap-bloque max-lg:[&>ul]:px-1">
      {/* Sin titulo visible: la pestana de la seccion ya dice donde estamos */}
      <h1 className="sr-only">Envíos</h1>

      {/* --- VISTA Y FILTROS (FIJOS AL HACER SCROLL) --- */}
      <ContenedorFiltrosFijos className="franja-fija max-lg:px-3">
        {/* --- ESCRITORIO: LA BARRA COMPLETA --- */}
        <div className="hidden lg:block">
          {/* Como la barra del Historial: columnas parejas (auto-fit) que bajan de renglon cuando no alcanzan. Desde 83 rem
              (1328 px) son los cinco controles en una fila, cada columna segun lo que mide su texto para que ninguno se corte */}
          <div className="grid grid-cols-[repeat(auto-fit,minmax(12.5rem,1fr))] items-center gap-interno min-[83rem]:grid-cols-[minmax(0,296fr)_minmax(0,168fr)_minmax(0,160fr)_minmax(0,204fr)_minmax(0,184fr)]">
            <ToggleGroup
              type="single"
              aria-label="Qué envíos ver"
              className={cn(CLASE_GRUPO_SELECTOR, 'col-span-2 min-[83rem]:col-span-1')}
              value={vista}
              // Radix emite '' al des-seleccionar: se ignora, siempre hay una vista elegida
              onValueChange={(valor) => {
                if (valor) onCambiarVista(valor as VistaEnvios)
              }}
            >
              {OPCIONES_VISTA.map((opcion) => (
                <ToggleGroupItem key={opcion.valor} value={opcion.valor} className={CLASE_OPCION_SELECTOR}>
                  {opcion.etiqueta}
                  {/* El total de cada vista, de las dos a la vez: es lo que cuenta el back, sin la fecha ni los buscadores */}
                  {contadores !== null && (
                    <span className="tabular-nums">
                      {' '}
                      {opcion.valor === 'PENDIENTES' ? contadores.total : contadores.entregados}
                    </span>
                  )}
                </ToggleGroupItem>
              ))}
            </ToggleGroup>

            <FiltroFechaEntregaEnvios
              vista={vista}
              filtro={filtros.fecha}
              className="md:w-full"
              onCambiarFiltro={(fecha) => onCambiarFiltros({ fecha })}
            />
            <FiltroMedioEnvios
              medio={filtros.medio}
              className="md:w-full"
              onCambiarMedio={(medio) => onCambiarFiltros({ medio })}
            />

            {/* Los dos buscadores que tiene el back: por destinatario o calle y por numero de comprobante */}
            <CampoFiltroTextoEnvio
              idCampo="envios-texto"
              textoEnvio={textoEnvio}
              onCambiarTextoEnvio={onCambiarTextoEnvio}
            />
            <CampoFiltroComprobante
              idCampo="envios-comprobante"
              numeroComprobante={numeroComprobante}
              onCambiarNumeroComprobante={onCambiarNumeroComprobante}
            />
          </div>
          {/* Cuantos hay atrasados, para hoy y para mañana; cada uno filtra por ese dia */}
          {contadores !== null && vista === 'PENDIENTES' && (
            <div className="mt-bloque">
              <FranjaContadoresEnvios
                contadores={contadores}
                atajoElegido={filtros.fecha.atajo}
                onElegirAtajo={(atajo) =>
                  onCambiarFiltros({ fecha: atajo === null ? FILTRO_FECHA_ENVIOS_VACIO : calcularAtajoFechaEnvios(atajo) })
                }
              />
            </div>
          )}
        </div>

        {/* --- CELULAR: UNA SOLA FILA --- */}
        <FilaFiltrosMovilEnvios
          vista={vista}
          filtros={filtros}
          cantidadEnVista={cantidadEnVista}
          contadores={contadores}
          textoEnvio={textoEnvio}
          numeroComprobante={numeroComprobante}
          onCambiarVista={onCambiarVista}
          onCambiarFiltros={onCambiarFiltros}
          onCambiarTextoEnvio={onCambiarTextoEnvio}
          onCambiarNumeroComprobante={onCambiarNumeroComprobante}
          onLimpiarFiltros={onLimpiarFiltros}
        />
      </ContenedorFiltrosFijos>

      <ResumenResultadosEnvios
        vista={vista}
        filtros={filtros}
        cantidadEnVista={cantidadEnVista}
        textoEnvio={textoEnvio}
        numeroComprobante={numeroComprobante}
        onCambiarFiltros={onCambiarFiltros}
        onCambiarTextoEnvio={onCambiarTextoEnvio}
        onCambiarNumeroComprobante={onCambiarNumeroComprobante}
        onLimpiarFiltros={onLimpiarFiltros}
      />

      <ListaEnvios
        vista={vista}
        estadoLista={estadoLista}
        marcaEntrega={marcaEntrega}
        onCambiarFiltros={onCambiarFiltros}
        onCambiarTextoEnvio={onCambiarTextoEnvio}
        onCambiarNumeroComprobante={onCambiarNumeroComprobante}
        onVerDetalle={onVerDetalle}
        onCambiarPagina={onCambiarPagina}
        onReintentar={onReintentar}
      />
    </section>
  )
}
