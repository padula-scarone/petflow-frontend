import { ChevronRight } from 'lucide-react'
import { Card } from '@/components/ui/card'
import { cn } from '@/lib/utils'
import { formatearFechaHora } from '@/lib/formatear-fecha-hora'
import { formatearMoneda } from '@/lib/formatear-moneda'
import { AvisoVentanaVenta } from '@/features/ventas/components/aviso-ventana-venta'
import { InsigniaEstadoVenta } from '@/features/ventas/components/insignia-estado-venta'
import { AvisoFaltanteFiado } from '@/features/ventas/deudores/components/aviso-faltante-fiado'
import type { FilaHistorial, PropiedadesAccionesVenta } from '@/features/ventas/types/historial'
import { describirEntrega, describirOrigen } from '@/features/ventas/utils/describir-origen-entrega'
import { obtenerNombreDeudor } from '@/features/ventas/utils/obtener-nombre-deudor'

/** Props del resumen de una venta (hasta xl, donde empieza la tabla). */
interface TarjetaVentaHistorialProps {
  fila: FilaHistorial
  acciones: PropiedadesAccionesVenta
}

/**
 * Resumen compacto de una venta, en tres bloques: identificacion (comprobante, total, fecha y estado), productos y
 * contexto (origen, entrega y lo que solo algunas ventas tienen). Se toca entero para abrir el detalle, que es donde
 * estan Anular y Ver deuda.
 */
export function TarjetaVentaHistorial({ fila, acciones }: TarjetaVentaHistorialProps) {
  const nombreDeudor = obtenerNombreDeudor(fila)
  // Una anulada ya no cuenta: toda en gris y con el total tachado, para que no compita con las demas
  const anulada = fila.estado === 'ANULADA'

  return (
    // relative: el boton del comprobante estira su area de toque a toda la tarjeta, que es la que marca el toque y el foco
    <Card
      className={cn(
        'relative h-full min-w-0 gap-1 p-contorno has-[button:active]:bg-fondo-hover has-[button:focus-visible]:ring-[3px] has-[button:focus-visible]:ring-foco/50 has-[button:focus-visible]:ring-inset [@media(hover:hover)]:has-[button:hover]:bg-fondo-hover',
        anulada && 'text-texto-suave',
      )}
    >
      {/* --- IDENTIFICACION --- */}
      {/* flex-wrap: en 320 px el total o el estado bajan a su propio renglon en vez de cortarse */}
      <div className="flex flex-col">
        <div className="flex flex-wrap items-center justify-between gap-x-2">
          <button
            type="button"
            aria-label={`Ver detalle del comprobante ${fila.numeroComprobante}`}
            className="text-left font-bold tabular-nums outline-none after:absolute after:inset-0"
            onClick={() => acciones.onVerDetalle(fila.idVenta)}
          >
            {fila.numeroComprobante}
          </button>
          <p className="ml-auto flex items-center gap-1">
            <span className={cn('text-cifra-secundaria font-bold tabular-nums', anulada && 'font-normal line-through')}>
              <span className="sr-only">Total: </span>
              {formatearMoneda(fila.montoTotal)}
            </span>
            <ChevronRight aria-hidden="true" className="size-5 shrink-0 text-texto-suave" />
          </p>
        </div>
        <div className="flex flex-wrap items-center justify-between gap-x-2">
          <p className="tabular-nums">{formatearFechaHora(fila.fechaHora)}</p>
          <InsigniaEstadoVenta estado={fila.estado} className={cn('ml-auto', anulada && 'text-texto-suave')} />
        </div>
      </div>

      {/* --- PRODUCTOS --- */}
      {/* Aca van los primeros productos de la venta cuando el listado del back los mande */}

      {/* --- CONTEXTO --- */}
      <div className="flex flex-col">
        <p className="text-texto-suave">
          {describirOrigen(fila.origen)} · {describirEntrega(fila.modalidadEntrega)}
        </p>
        {nombreDeudor !== null && <p>Deudor: {nombreDeudor}</p>}
        <AvisoFaltanteFiado fila={fila} />
        <AvisoVentanaVenta fila={fila} />
      </div>
    </Card>
  )
}
