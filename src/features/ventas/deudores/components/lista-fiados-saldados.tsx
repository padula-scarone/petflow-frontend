import { ChevronRight } from 'lucide-react'
import { Card } from '@/components/ui/card'
import { Skeleton } from '@/components/ui/skeleton'
import { formatearFecha } from '@/lib/formatear-fecha-hora'
import { formatearMoneda } from '@/lib/formatear-moneda'
import { cn } from '@/lib/utils'
import { EstadoErrorLista } from '@/features/ventas/components/estado-error-lista'
import { PaginacionLista } from '@/features/ventas/components/paginacion-lista'
import { CLASE_ENCABEZADO_TABLA, CLASE_VACIO_SIN_MARCO } from '@/features/ventas/config/clases-lista-plana'
import type { EstadoFiadosSaldados, FiadoSaldado } from '@/features/ventas/deudores/types/cuenta-corriente'

/** Props de la lista de fiados saldados. */
interface ListaFiadosSaldadosProps {
  cantidad: number
  estado: EstadoFiadosSaldados
  onCambiarPagina: (pagina: number) => void
  onReintentar: () => void
  onVerVenta: (idVenta: number) => void
}

// Las mismas columnas en el encabezado y en cada fila. En celular no hay encabezado y la fila es como las demas listas:
// comprobante y total arriba, y cuando se saldo debajo del comprobante
const COLUMNAS =
  'grid grid-cols-[minmax(0,1fr)_auto_1.25rem] items-center gap-x-interno px-contorno max-lg:px-3 max-sm:items-start sm:grid-cols-[minmax(0,1fr)_9rem_9rem_9rem_1.25rem]'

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
          'w-full cursor-pointer py-interno text-left outline-none hover:bg-fondo-hover/50 focus-visible:bg-fondo-hover',
        )}
        onClick={() => onVerVenta(fiado.idVenta)}
      >
        <span className="min-w-0">
          <span className="block font-bold tabular-nums">{fiado.numeroComprobante}</span>
          <span className="mt-1 block tabular-nums sm:hidden">Saldado el {saldado}</span>
        </span>
        <span className="hidden tabular-nums sm:block">{formatearFecha(fiado.fechaHora)}</span>
        <span className="hidden tabular-nums sm:block">{saldado}</span>
        <span className="text-right font-bold whitespace-nowrap tabular-nums sm:font-normal">{formatearMoneda(fiado.total)}</span>
        <ChevronRight aria-hidden="true" className="size-5 text-texto-suave" />
      </button>
    </li>
  )
}

/** Lo que el deudor ya pago por completo, de lo mas reciente a lo mas viejo. */
export function ListaFiadosSaldados({ cantidad, estado, onCambiarPagina, onReintentar, onVerVenta }: ListaFiadosSaldadosProps) {
  if (cantidad === 0) {
    return (
      <div className={CLASE_VACIO_SIN_MARCO}>
        <Card className="items-center px-contorno py-10 text-center">
          <p className="font-medium">No tiene fiados saldados</p>
        </Card>
      </div>
    )
  }

  if (estado.tipo === 'cargando') {
    return (
      <div role="status" aria-busy="true">
        <span className="sr-only">Cargando los fiados saldados</span>
        <Skeleton className="h-40 w-full" />
      </div>
    )
  }

  if (estado.tipo === 'error') {
    return <EstadoErrorLista titulo="No se pudieron cargar" mensaje={estado.mensaje} onReintentar={onReintentar} />
  }

  return (
    <>
      <div className="secciones-planas secciones-compactas">
        <Card className="gap-0 overflow-clip p-0 text-cuerpo max-lg:p-0!">
          <div aria-hidden="true" className={cn(COLUMNAS, CLASE_ENCABEZADO_TABLA, 'min-h-control border-b font-medium text-texto-suave max-sm:hidden')}>
            <span>Comprobante</span>
            <span className="hidden sm:block">Fecha</span>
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
      {/* Sin subir al comienzo: arriba estan los datos del deudor y la lista quedaria fuera de la vista */}
      <PaginacionLista paginacion={estado.paginacion} onCambiarPagina={onCambiarPagina} subir={false} />
    </>
  )
}
