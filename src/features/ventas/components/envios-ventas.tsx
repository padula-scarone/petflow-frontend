import { ToggleGroup, ToggleGroupItem } from '@/components/ui/toggle-group'
import { AvisoFuncionesPendientesEnvios } from '@/features/ventas/components/aviso-funciones-pendientes-envios'
import { FranjaContadoresEnvios } from '@/features/ventas/components/franja-contadores-envios'
import { FiltroFechaEntregaEnvios } from '@/features/ventas/components/filtro-fecha-entrega-envios'
import { FiltroMedioEnvios } from '@/features/ventas/components/filtro-medio-envios'
import { FilaFiltrosMovilEnvios } from '@/features/ventas/components/filtros-movil-envios'
import { ResumenResultadosEnvios } from '@/features/ventas/components/resumen-resultados-envios'
import { CampoFiltroComprobante } from '@/features/ventas/components/campo-filtro-comprobante'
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
 * Pantalla de Envios: lo que hay que llevar, el proximo primero, y el boton para marcar cada envio como entregado. La
 * busqueda por destinatario o calle y el cambio de medio estan apagados hasta que el back los permita (ver `AvisoFuncionesPendientesEnvios`).
 */
export function EnviosVentas({
  vista,
  filtros,
  cantidadEnVista,
  contadores,
  numeroComprobante,
  onCambiarNumeroComprobante,
  estadoLista,
  marcaEntrega,
  detalles,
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
          <div className="flex flex-col gap-interno md:flex-row md:flex-wrap md:items-center">
            <ToggleGroup
              type="single"
              aria-label="Qué envíos ver"
              className={cn(CLASE_GRUPO_SELECTOR, 'md:w-90 md:shrink-0')}
              value={vista}
              // Radix emite '' al des-seleccionar: se ignora, siempre hay una vista elegida
              onValueChange={(valor) => {
                if (valor) onCambiarVista(valor as VistaEnvios)
              }}
            >
              {OPCIONES_VISTA.map((opcion) => (
                <ToggleGroupItem key={opcion.valor} value={opcion.valor} className={CLASE_OPCION_SELECTOR}>
                  {opcion.etiqueta}
                  {opcion.valor === vista && cantidadEnVista !== null && (
                    <span className="tabular-nums"> {cantidadEnVista}</span>
                  )}
                </ToggleGroupItem>
              ))}
            </ToggleGroup>

            <FiltroFechaEntregaEnvios
              vista={vista}
              filtro={filtros.fecha}
              onCambiarFiltro={(fecha) => onCambiarFiltros({ fecha })}
            />
            <FiltroMedioEnvios medio={filtros.medio} onCambiarMedio={(medio) => onCambiarFiltros({ medio })} />

            {/* Por numero de comprobante, que es lo que el back filtra hoy. Buscar por destinatario o calle falta en el back */}
            <div className="md:min-w-48 md:flex-1">
              <CampoFiltroComprobante
                idCampo="envios-comprobante"
                numeroComprobante={numeroComprobante}
                onCambiarNumeroComprobante={onCambiarNumeroComprobante}
              />
            </div>
          </div>
          {/* Cuantos hay atrasados, para hoy y para mañana; cada uno filtra por ese dia */}
          {contadores !== null && (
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
          numeroComprobante={numeroComprobante}
          onCambiarVista={onCambiarVista}
          onCambiarFiltros={onCambiarFiltros}
          onCambiarNumeroComprobante={onCambiarNumeroComprobante}
          onLimpiarFiltros={onLimpiarFiltros}
        />
      </ContenedorFiltrosFijos>

      <ResumenResultadosEnvios
        vista={vista}
        filtros={filtros}
        cantidadEnVista={cantidadEnVista}
        numeroComprobante={numeroComprobante}
        onCambiarFiltros={onCambiarFiltros}
        onCambiarNumeroComprobante={onCambiarNumeroComprobante}
        onLimpiarFiltros={onLimpiarFiltros}
      />

      <AvisoFuncionesPendientesEnvios />

      <ListaEnvios
        vista={vista}
        estadoLista={estadoLista}
        marcaEntrega={marcaEntrega}
        detalles={detalles}
        onCambiarFiltros={onCambiarFiltros}
        onCambiarNumeroComprobante={onCambiarNumeroComprobante}
        onVerDetalle={onVerDetalle}
        onCambiarPagina={onCambiarPagina}
        onReintentar={onReintentar}
      />
    </section>
  )
}
