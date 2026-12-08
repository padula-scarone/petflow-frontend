import type { MouseEvent } from 'react'
import { ChevronRight } from 'lucide-react'
import { Card } from '@/components/ui/card'
import { cn } from '@/lib/utils'
import { formatearFecha, formatearHora } from '@/lib/formatear-fecha-hora'
import { formatearMoneda } from '@/lib/formatear-moneda'
import { AvisoVentanaVenta } from '@/features/ventas/components/aviso-ventana-venta'
import { InsigniaEstadoVenta } from '@/features/ventas/components/insignia-estado-venta'
import { ProductosVentaResumidos } from '@/features/ventas/components/productos-venta-resumidos'
import { AccionDeudaFiado } from '@/features/ventas/deudores/components/accion-deuda-fiado'
import { AvisoFaltanteFiado } from '@/features/ventas/deudores/components/aviso-faltante-fiado'
import type { FilaHistorial, PropiedadesAccionesVenta } from '@/features/ventas/types/historial'
import { describirEntrega, describirOrigen } from '@/features/ventas/utils/describir-origen-entrega'
import { obtenerNombreDeudor } from '@/features/ventas/utils/obtener-nombre-deudor'

/** Props de la tabla de ventas (desde xl). */
interface TablaVentasHistorialProps {
  filas: FilaHistorial[]
  acciones: PropiedadesAccionesVenta
}

// --- DISTRIBUCION ---
// Grilla y no <table>: cada columna mide lo que su contenido y el espacio sobrante se reparte en
// separaciones iguales (justify-between). Una <table> a todo el ancho mete ese sobrante dentro de las
// columnas y deja huecos desparejos, sobre todo entre una columna alineada a la izquierda y otra a la derecha.
// Si no entra todo, los nombres de productos y del deudor bajan de renglon (gap-x-4 es la separacion minima).
// Las filas usan subgrid para compartir las mismas columnas.
// pl-contorno / pr-interno: la flecha ya trae aire propio dentro de su boton, asi queda a un contorno del borde,
// igual que el numero de comprobante del otro lado.
const CLASE_FILA = 'col-span-full grid grid-cols-subgrid items-center border-b pr-interno pl-contorno'

export function TablaVentasHistorial({ filas, acciones }: TablaVentasHistorialProps) {
  // Toda la fila abre el detalle, como en celular. No abre si se toco "Ver deuda" ni si se esta seleccionando texto
  // para copiarlo (detail es 0 cuando el clic viene del teclado)
  const abrirDetalle = (evento: MouseEvent, idVenta: number) => {
    if (evento.target instanceof Element && evento.target.closest('a')) return
    if (evento.detail > 0 && window.getSelection()?.toString()) return
    acciones.onVerDetalle(idVenta)
  }

  return (
    <Card className="gap-0 overflow-hidden p-0">
      <div
        role="table"
        aria-label="Ventas registradas, de la más nueva a la más vieja"
        className="grid grid-cols-[repeat(8,auto)] justify-between gap-x-4 text-cuerpo"
      >
        {/* --- ENCABEZADO --- */}
        <div role="row" className={cn(CLASE_FILA, 'min-h-control font-medium text-texto-suave')}>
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
              CLASE_FILA,
              'min-h-[5.25rem] cursor-pointer py-2 transition-colors last:border-b-0 hover:bg-fondo-hover/60 has-[button:focus-visible]:ring-[3px] has-[button:focus-visible]:ring-foco/50 has-[button:focus-visible]:ring-inset',
              // Una anulada ya no cuenta: toda en gris y con el total tachado
              fila.estado === 'ANULADA' && 'text-texto-suave',
            )}
          >
            {/* --- COMPROBANTE Y, SI HAY DEUDA, DEUDOR --- */}
            <div role="cell">
              <p className="font-bold whitespace-nowrap tabular-nums">{fila.numeroComprobante}</p>
              {obtenerNombreDeudor(fila) !== null && (
                <p className="max-w-56 text-auxiliar text-texto-suave">
                  Deudor: {obtenerNombreDeudor(fila)}
                </p>
              )}
            </div>
            <div role="cell" className="whitespace-nowrap tabular-nums">
              <p>{formatearFecha(fila.fechaHora)}</p>
              <p className="text-auxiliar text-texto-suave">{formatearHora(fila.fechaHora)}</p>
            </div>
            <div role="cell">
              <ProductosVentaResumidos productos={fila.productos ?? []} cantidadProductos={fila.cantidadProductos ?? 0} />
            </div>
            <div role="cell">{describirOrigen(fila.origen)}</div>
            <div role="cell">{describirEntrega(fila.modalidadEntrega)}</div>
            <div role="cell" className="flex flex-col items-start gap-1">
              <InsigniaEstadoVenta estado={fila.estado} className={cn(fila.estado === 'ANULADA' && 'text-texto-suave')} />
              <AvisoVentanaVenta fila={fila} className="max-w-40" />
            </div>

            {/* --- TOTAL, Y DEBAJO LO QUE FALTA Y "VER DEUDA" SOLO EN UN FIADO --- */}
            <div role="cell" className="flex flex-col items-end gap-1 justify-self-end">
              <span
                className={cn(
                  'font-bold whitespace-nowrap tabular-nums',
                  fila.estado === 'ANULADA' && 'font-normal line-through',
                )}
              >
                {formatearMoneda(fila.montoTotal)}
              </span>
              <AvisoFaltanteFiado fila={fila} />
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
