import { ChevronDown, ChevronRight } from 'lucide-react'
import { Card } from '@/components/ui/card'
import { Skeleton } from '@/components/ui/skeleton'
import { formatearFecha } from '@/lib/formatear-fecha-hora'
import { formatearMoneda } from '@/lib/formatear-moneda'
import { cn } from '@/lib/utils'
import { EstadoErrorLista } from '@/features/ventas/components/estado-error-lista'
import { PaginacionLista } from '@/features/ventas/components/paginacion-lista'
import type { EstadoFiadosSaldados, FiadoSaldado } from '@/features/ventas/deudores/types/cuenta-corriente'

/** Props de la seccion plegada de fiados saldados. */
interface SeccionFiadosSaldadosProps {
  cantidad: number
  abierto: boolean
  estado: EstadoFiadosSaldados
  onAlternar: () => void
  onCambiarPagina: (pagina: number) => void
  onReintentar: () => void
  onVerVenta: (idVenta: number) => void
}

// Las mismas columnas en el encabezado y en cada fila. En celular, cuando se saldo va debajo del comprobante
const COLUMNAS =
  'grid grid-cols-[minmax(0,1fr)_7rem_1.25rem] items-center gap-x-interno px-contorno max-lg:px-3 sm:grid-cols-[minmax(0,1fr)_9rem_9rem_1.25rem]'

/** Una fila: se toca entera y abre el comprobante de la venta, donde estan sus pagos. */
function FilaFiadoSaldado({ fiado, onVerVenta }: { fiado: FiadoSaldado; onVerVenta: (idVenta: number) => void }) {
  const saldado = fiado.fechaHoraPago === null ? '—' : formatearFecha(fiado.fechaHoraPago)

  return (
    <li className="border-b last:border-b-0">
      <button
        type="button"
        aria-label={`Ver la venta del comprobante ${fiado.numeroComprobante}, saldado el ${saldado}, ${formatearMoneda(fiado.total)}`}
        className={cn(
          COLUMNAS,
          'w-full cursor-pointer py-interno text-left outline-none hover:bg-fondo-hover/60 focus-visible:bg-fondo-hover',
        )}
        onClick={() => onVerVenta(fiado.idVenta)}
      >
        <span className="min-w-0">
          <span className="block font-bold tabular-nums">{fiado.numeroComprobante}</span>
          <span className="block text-auxiliar text-texto-suave tabular-nums">
            <span className="sm:hidden">Saldado {saldado}</span>
            <span className="hidden sm:inline">{formatearFecha(fiado.fechaHora)}</span>
          </span>
        </span>
        <span className="hidden tabular-nums sm:block">{saldado}</span>
        <span className="text-right whitespace-nowrap tabular-nums">{formatearMoneda(fiado.total)}</span>
        <ChevronRight aria-hidden="true" className="size-5 text-texto-suave" />
      </button>
    </li>
  )
}

/** "Fiados saldados (N)", plegada debajo de los pendientes: lo que ya pago, sin competir con lo que debe. */
export function SeccionFiadosSaldados({
  cantidad,
  abierto,
  estado,
  onAlternar,
  onCambiarPagina,
  onReintentar,
  onVerVenta,
}: SeccionFiadosSaldadosProps) {
  return (
    <section aria-labelledby="titulo-saldados" className="flex min-w-0 flex-col gap-interno">
      <h2 id="titulo-saldados" className="text-titulo-seccion font-bold max-lg:px-1">
        <button
          type="button"
          aria-expanded={abierto}
          className="flex min-h-11 w-fit cursor-pointer items-center gap-2 rounded-chico outline-none focus-visible:ring-[3px] focus-visible:ring-foco/50"
          onClick={onAlternar}
        >
          <span>
            Fiados saldados <span className="font-normal text-texto-suave tabular-nums">({cantidad})</span>
          </span>
          <ChevronDown
            aria-hidden="true"
            className={cn('size-5 text-texto-suave transition-transform motion-reduce:transition-none', abierto && 'rotate-180')}
          />
        </button>
      </h2>

      {abierto && estado.tipo === 'cargando' && (
        <div role="status" aria-busy="true">
          <span className="sr-only">Cargando los fiados saldados</span>
          <Skeleton className="h-40 w-full" />
        </div>
      )}

      {abierto && estado.tipo === 'error' && (
        <EstadoErrorLista titulo="No se pudieron cargar" mensaje={estado.mensaje} onReintentar={onReintentar} />
      )}

      {abierto && estado.tipo === 'listo' && (
        <>
          <div className="secciones-planas secciones-compactas">
            <Card className="gap-0 overflow-clip p-0 text-cuerpo">
              <div aria-hidden="true" className={cn(COLUMNAS, 'min-h-control border-b font-medium text-texto-suave')}>
                <span>Comprobante</span>
                <span className="hidden sm:block">Saldado el</span>
                <span className="text-right">Total</span>
              </div>
              <ul>
                {estado.fiados.map((fiado) => (
                  <FilaFiadoSaldado key={fiado.idVenta} fiado={fiado} onVerVenta={onVerVenta} />
                ))}
              </ul>
            </Card>
          </div>
          {/* Sin subir al comienzo: la seccion esta al final de la ficha y se perderia de vista */}
          <PaginacionLista paginacion={estado.paginacion} onCambiarPagina={onCambiarPagina} subir={false} />
        </>
      )}
    </section>
  )
}
