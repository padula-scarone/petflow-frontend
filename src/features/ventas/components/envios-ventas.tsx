import { Search } from 'lucide-react'
import { Input } from '@/components/ui/input'
import { ToggleGroup, ToggleGroupItem } from '@/components/ui/toggle-group'
import { AvisoFuncionesPendientesEnvios } from '@/features/ventas/components/aviso-funciones-pendientes-envios'
import { FranjaContadoresEnvios } from '@/features/ventas/components/franja-contadores-envios'
import { FiltroFechaEntregaEnvios } from '@/features/ventas/components/filtro-fecha-entrega-envios'
import { FiltroMedioEnvios } from '@/features/ventas/components/filtro-medio-envios'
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
 * busqueda y el cambio de medio estan apagados hasta que el back los permita (ver `AvisoFuncionesPendientesEnvios`).
 */
export function EnviosVentas({
  vista,
  filtros,
  cantidadEnVista,
  contadores,
  estadoLista,
  marcaEntrega,
  detalles,
  onCambiarVista,
  onCambiarFiltros,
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

          {/* Apagada: el back todavia no permite buscar envios por destinatario ni por calle. En celular no se dibuja: no
              hay nada que buscar y la barra fija ocupa lugar */}
          <div className="relative hidden md:block md:min-w-48 md:flex-1">
            <Search
              aria-hidden="true"
              className="pointer-events-none absolute top-1/2 left-4 size-4 -translate-y-1/2 text-texto-suave"
            />
            <Input
              type="search"
              disabled
              aria-label="Buscar por destinatario o calle (todavía no disponible)"
              placeholder="Destinatario o calle"
              className="pl-10"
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
      </ContenedorFiltrosFijos>

      <AvisoFuncionesPendientesEnvios />

      <ListaEnvios
        vista={vista}
        estadoLista={estadoLista}
        marcaEntrega={marcaEntrega}
        detalles={detalles}
        onCambiarFiltros={onCambiarFiltros}
        onVerDetalle={onVerDetalle}
        onCambiarPagina={onCambiarPagina}
        onReintentar={onReintentar}
      />
    </section>
  )
}
