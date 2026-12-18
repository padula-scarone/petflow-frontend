import { ChevronRight } from 'lucide-react'
import { Card } from '@/components/ui/card'
import { Skeleton } from '@/components/ui/skeleton'
import { formatearFecha } from '@/lib/formatear-fecha-hora'
import { formatearMoneda } from '@/lib/formatear-moneda'
import { cn } from '@/lib/utils'
import { EstadoErrorLista } from '@/features/ventas/components/estado-error-lista'
import { InsigniaEstado } from '@/features/ventas/components/insignia-estado'
import { PaginacionLista } from '@/features/ventas/components/paginacion-lista'
import { CLASE_ENCABEZADO_TABLA, CLASE_VACIO_SIN_MARCO } from '@/features/ventas/config/clases-lista-plana'
import {
  CLASE_INSIGNIA_COBRO_ANULADO_EN_LISTA,
  PRESENTACION_COBRO_ANULADO,
  PRESENTACION_COBRO_COBRADO,
} from '@/features/ventas/deudores/config/estados-cobro'
import type { CobroDeDeudor, EstadoCobrosDeudor } from '@/features/ventas/deudores/types/cuenta-corriente'

/** Props de la lista de cobros de un deudor. */
interface ListaCobrosDeudorProps {
  estado: EstadoCobrosDeudor
  onCambiarPagina: (pagina: number) => void
  onReintentar: () => void
  onVerCobro: (idCobro: number) => void
}

// Las mismas columnas en el encabezado y en cada fila
const COLUMNAS =
  'grid grid-cols-[minmax(0,1fr)_auto_1.25rem] items-center gap-x-interno px-contorno max-lg:px-3 max-sm:items-start sm:grid-cols-[minmax(0,1fr)_11rem_8rem_9rem_1.25rem]'

/**
 * Una fila: se toca entera y abre el comprobante del cobro. El total es lo que el cliente pago de verdad: lo cobrado menos
 * lo que se devolvio por una venta anulada, que se avisa debajo de la fecha. Un cobro anulado entero no pago nada: como una
 * venta anulada en el Historial, va en gris, sin negrita, con su estado y el importe original tachado. Los vigentes dicen
 * "Cobrado". Solo la fecha, sin la hora: esta en el comprobante. En celular, la fecha va debajo del numero y el estado,
 * debajo del importe.
 */
function FilaCobro({ cobro, onVerCobro }: { cobro: CobroDeDeudor; onVerCobro: (idCobro: number) => void }) {
  const fecha = formatearFecha(cobro.fechaHora)
  const devuelto = !cobro.anulado && cobro.totalRevertido > 0 ? `Se devolvieron ${formatearMoneda(cobro.totalRevertido)}` : null
  // Centavos enteros: restar pesos con decimales puede dejar 0,30000000000000004
  const totalPagado = (Math.round(cobro.totalCobrado * 100) - Math.round(cobro.totalRevertido * 100)) / 100
  const presentacionEstado = cobro.anulado ? PRESENTACION_COBRO_ANULADO : PRESENTACION_COBRO_COBRADO
  const claseInsignia = cobro.anulado ? CLASE_INSIGNIA_COBRO_ANULADO_EN_LISTA : undefined
  const total = formatearMoneda(cobro.anulado ? cobro.totalCobrado : totalPagado)

  return (
    <li className="border-b last:border-b-0">
      <button
        type="button"
        aria-label={`Ver el comprobante del cobro ${cobro.numeroRecibo}, ${fecha}, ${cobro.anulado ? `anulado, eran ${total}` : `pagó ${total}`}${devuelto === null ? '' : `, ${devuelto.toLowerCase()}`}`}
        className={cn(
          COLUMNAS,
          'w-full cursor-pointer py-interno text-left outline-none hover:bg-fondo-hover/50 focus-visible:bg-fondo-hover',
          cobro.anulado && 'text-texto-suave',
        )}
        onClick={() => onVerCobro(cobro.idCobro)}
      >
        <span className="min-w-0">
          <span className={cn('block font-bold tabular-nums', cobro.anulado && 'font-normal')}>{cobro.numeroRecibo}</span>
          <span className="mt-1 block tabular-nums sm:hidden">{fecha}</span>
          {devuelto !== null && <span className="mt-1 block sm:hidden">{devuelto}</span>}
        </span>
        <span className="hidden sm:block">
          <span className="block tabular-nums">{fecha}</span>
          {devuelto !== null && <span className="block text-auxiliar text-texto-suave">{devuelto}</span>}
        </span>
        <span className="hidden sm:block">
          <InsigniaEstado presentacion={presentacionEstado} className={claseInsignia} />
        </span>
        <span className="flex flex-col items-end gap-1">
          <span className={cn('whitespace-nowrap tabular-nums', cobro.anulado ? 'line-through' : 'max-sm:font-bold')}>{total}</span>
          {/* En celular no hay columna de estado: va debajo del total */}
          <InsigniaEstado presentacion={presentacionEstado} className={cn(claseInsignia, 'sm:hidden')} />
        </span>
        <ChevronRight aria-hidden="true" className="size-5 text-texto-suave" />
      </button>
    </li>
  )
}

/** Todos los pagos del deudor, de lo mas reciente a lo mas viejo. */
export function ListaCobrosDeudor({ estado, onCambiarPagina, onReintentar, onVerCobro }: ListaCobrosDeudorProps) {
  if (estado.tipo === 'cargando') {
    return (
      <div role="status" aria-busy="true">
        <span className="sr-only">Cargando los pagos</span>
        <Skeleton className="h-40 w-full" />
      </div>
    )
  }

  if (estado.tipo === 'error') {
    return <EstadoErrorLista titulo="No se pudieron cargar" mensaje={estado.mensaje} onReintentar={onReintentar} />
  }

  if (estado.cobros.length === 0 && estado.paginacion.totalRegistros === 0) {
    return (
      <div className={CLASE_VACIO_SIN_MARCO}>
        <Card className="items-center px-contorno py-10 text-center">
          <p className="font-medium">Todavía no tiene pagos</p>
        </Card>
      </div>
    )
  }

  return (
    <>
      <div className="secciones-planas secciones-compactas">
        <Card className="gap-0 overflow-clip p-0 text-cuerpo max-lg:p-0!">
          <div aria-hidden="true" className={cn(COLUMNAS, CLASE_ENCABEZADO_TABLA, 'min-h-control border-b font-medium text-texto-suave max-sm:hidden')}>
            <span>Comprobante</span>
            <span className="hidden sm:block">Fecha</span>
            <span className="hidden sm:block">Estado</span>
            <span className="text-right">Pagado</span>
          </div>
          <ul>
            {estado.cobros.map((cobro) => (
              <FilaCobro key={cobro.idCobro} cobro={cobro} onVerCobro={onVerCobro} />
            ))}
          </ul>
        </Card>
      </div>
      {/* Sin subir al comienzo: arriba estan los datos del deudor y la lista quedaria fuera de la vista */}
      <PaginacionLista paginacion={estado.paginacion} onCambiarPagina={onCambiarPagina} subir={false} />
    </>
  )
}
