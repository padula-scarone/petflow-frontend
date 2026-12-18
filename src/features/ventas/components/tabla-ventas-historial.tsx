import type { MouseEvent } from 'react'
import { ChevronRight } from 'lucide-react'
import { Card } from '@/components/ui/card'
import { cn } from '@/lib/utils'
import { formatearFecha, formatearHora } from '@/lib/formatear-fecha-hora'
import { formatearMoneda } from '@/lib/formatear-moneda'
import { AvisoFiadoSaldado } from '@/features/ventas/components/aviso-fiado-saldado'
import { BotonVerEnvio } from '@/features/ventas/components/boton-ver-envio'
import { InsigniaEntregaFila } from '@/features/ventas/components/insignia-entrega-fila'
import { LineaClienteVenta } from '@/features/ventas/components/linea-cliente-venta'
import { AvisoVentanaVenta } from '@/features/ventas/components/aviso-ventana-venta'
import {
  CLASE_ENCABEZADO_TABLA,
  CLASE_FILA_TABLA,
  CLASE_FILA_TABLA_TOCABLE,
} from '@/features/ventas/config/clases-lista-plana'
import { InsigniaEstadoVenta } from '@/features/ventas/components/insignia-estado-venta'
import { ProductosVentaResumidos } from '@/features/ventas/components/productos-venta-resumidos'
import { AccionDeudaFiado } from '@/features/ventas/deudores/components/accion-deuda-fiado'
import { AvisoPagoFiado } from '@/features/ventas/deudores/components/aviso-pago-fiado'
import type { FilaHistorial, PropiedadesAccionesVenta } from '@/features/ventas/types/historial'
import { describirEntrega, describirOrigen } from '@/features/ventas/utils/describir-origen-entrega'

/** Props de la tabla de ventas (desde xl). */
interface TablaVentasHistorialProps {
  filas: FilaHistorial[]
  acciones: PropiedadesAccionesVenta
}

// Si no entra todo, los nombres de productos y del deudor bajan de renglon (gap-x-4 es la separacion minima)
export function TablaVentasHistorial({ filas, acciones }: TablaVentasHistorialProps) {
  // Toda la fila abre el detalle, como en celular. No abre si se toco "Ver deuda" ni si se esta seleccionando texto
  // para copiarlo (detail es 0 cuando el clic viene del teclado)
  const abrirDetalle = (evento: MouseEvent, idVenta: number) => {
    if (evento.target instanceof Element && evento.target.closest('a')) return
    if (evento.detail > 0 && window.getSelection()?.toString()) return
    acciones.onVerDetalle(idVenta)
  }

  return (
    <Card className="gap-0 overflow-clip p-0">
      <div
        role="table"
        aria-label="Ventas registradas, de la más nueva a la más vieja"
        className="grid grid-cols-[repeat(8,auto)] justify-between gap-x-4 text-cuerpo"
      >
        {/* --- ENCABEZADO --- */}
        <div role="row" className={cn(CLASE_FILA_TABLA, CLASE_ENCABEZADO_TABLA, 'min-h-control font-medium text-texto-suave')}>
          <span role="columnheader">N.º de comprobante</span>
          <span role="columnheader">Fecha y hora</span>
          <span role="columnheader">Productos</span>
          <span role="columnheader">Origen</span>
          <span role="columnheader">Entrega</span>
          <span role="columnheader">Estado</span>
          <span role="columnheader" className="justify-self-end">
            Total
          </span>
          <span role="columnheader">
            <span className="sr-only">Detalle</span>
          </span>
        </div>

        {/* --- FILAS --- */}
        {/* Alto minimo parejo: el de la fila mas alta (un fiado, con total y "Ver deuda") */}
        {filas.map((fila) => (
          <div
            key={fila.idVenta}
            role="row"
            onClick={(evento) => abrirDetalle(evento, fila.idVenta)}
            className={cn(
              CLASE_FILA_TABLA,
              CLASE_FILA_TABLA_TOCABLE,
              // Una anulada ya no cuenta: toda en gris y con el total tachado
              fila.estado === 'ANULADA' && 'text-texto-suave',
            )}
          >
            {/* --- COMPROBANTE Y, SI HAY DEUDA, DEUDOR --- */}
            <div role="cell">
              <p className={cn('font-bold whitespace-nowrap tabular-nums', fila.estado === 'ANULADA' && 'font-normal')}>
                {fila.numeroComprobante}
              </p>
              <LineaClienteVenta venta={fila} className="max-w-56 text-auxiliar text-texto-suave" />
            </div>
            <div role="cell" className="whitespace-nowrap tabular-nums">
              <p>{formatearFecha(fila.fechaHora)}</p>
              <p className="text-auxiliar text-texto-suave">{formatearHora(fila.fechaHora)}</p>
            </div>
            <div role="cell">
              <ProductosVentaResumidos productos={fila.productos ?? []} cantidadProductos={fila.cantidadProductos ?? 0} />
            </div>
            <div role="cell">{describirOrigen(fila.origen)}</div>
            <div role="cell" className="flex flex-col items-start gap-2">
              <p>{describirEntrega(fila.modalidadEntrega)}</p>
              <InsigniaEntregaFila fila={fila} />
              <BotonVerEnvio fila={fila} />
            </div>
            <div role="cell" className="flex flex-col items-start gap-1">
              <InsigniaEstadoVenta estado={fila.estado} className={cn(fila.estado === 'ANULADA' && 'bg-neutral-200 text-texto-suave')} />
              <AvisoFiadoSaldado venta={fila} />
              <AvisoPagoFiado fila={fila} />
              <AvisoVentanaVenta fila={fila} className="max-w-40" />
            </div>

            {/* --- TOTAL, Y DEBAJO "VER DEUDA" SOLO EN UN FIADO --- */}
            <div role="cell" className="flex flex-col items-end gap-1 justify-self-end">
              <span
                className={cn(
                  'font-bold whitespace-nowrap tabular-nums',
                  fila.estado === 'ANULADA' && 'font-normal line-through',
                )}
              >
                {formatearMoneda(fila.montoTotal)}
              </span>
              <AccionDeudaFiado fila={fila} />
            </div>
            {/* La flecha es el boton para el teclado y el lector de pantalla; su clic lo atiende la fila */}
            <div role="cell">
              <button
                type="button"
                aria-label={`Ver detalle del comprobante ${fila.numeroComprobante}`}
                className="flex size-control items-center justify-center rounded-full outline-none"
              >
                <ChevronRight aria-hidden="true" className="size-5 text-texto-suave" />
              </button>
            </div>
          </div>
        ))}
      </div>
    </Card>
  )
}
