import { ChevronRight } from 'lucide-react'
import { Card } from '@/components/ui/card'
import { cn } from '@/lib/utils'
import { formatearFechaHora } from '@/lib/formatear-fecha-hora'
import { formatearMoneda } from '@/lib/formatear-moneda'
import { AvisoFiadoSaldado } from '@/features/ventas/components/aviso-fiado-saldado'
import { BotonVerEnvio } from '@/features/ventas/components/boton-ver-envio'
import { InsigniaEntregaFila } from '@/features/ventas/components/insignia-entrega-fila'
import { AvisoVentanaVenta } from '@/features/ventas/components/aviso-ventana-venta'
import { LineaClienteVenta } from '@/features/ventas/components/linea-cliente-venta'
import { CLASE_TARJETA_TOCABLE } from '@/features/ventas/config/clases-lista-plana'
import { InsigniaEstadoVenta } from '@/features/ventas/components/insignia-estado-venta'
import { ProductosVentaResumidos } from '@/features/ventas/components/productos-venta-resumidos'
import { AccionDeudaFiado } from '@/features/ventas/deudores/components/accion-deuda-fiado'
import { AvisoPagoFiado } from '@/features/ventas/deudores/components/aviso-pago-fiado'
import type { FilaHistorial, PropiedadesAccionesVenta } from '@/features/ventas/types/historial'
import { describirEntrega, describirOrigen } from '@/features/ventas/utils/describir-origen-entrega'
import { tieneEnvioParaVer } from '@/features/ventas/utils/tiene-envio-para-ver'

/** Props del resumen de una venta (hasta xl, donde empieza la tabla). */
interface TarjetaVentaHistorialProps {
  fila: FilaHistorial
  acciones: PropiedadesAccionesVenta
}

/**
 * Resumen compacto de una venta, en tres bloques: identificacion (comprobante, total, fecha y estado), productos y
 * contexto (origen, entrega y lo que solo algunas ventas tienen). Se toca entero para abrir el detalle, que es donde
 * esta Anular. Las unicas acciones propias son "Ver deuda", en un fiado, y "Ver envio", en una venta con envio: son cosas
 * que se quieren ver rapido.
 */
export function TarjetaVentaHistorial({ fila, acciones }: TarjetaVentaHistorialProps) {
  // Una anulada ya no cuenta: toda en gris y con el total tachado, para que no compita con las demas
  const anulada = fila.estado === 'ANULADA'
  // Un fiado con envio tiene dos botones: "Ver envio" y "Ver deuda"
  const conAmbosBotones = tieneEnvioParaVer(fila) && fila.estado === 'PENDIENTE_PAGO' && fila.deudor !== null

  return (
    // relative: el boton del comprobante estira su area de toque a toda la tarjeta, que es la que marca el toque y el foco
    <Card
      className={cn(CLASE_TARJETA_TOCABLE, anulada && 'text-texto-suave')}
    >
      {/* --- IDENTIFICACION --- */}
      {/* flex-wrap: en 320 px el total o el estado bajan a su propio renglon en vez de cortarse */}
      <div className="flex flex-col">
        <div className="flex flex-wrap items-center justify-between gap-x-2">
          <button
            type="button"
            aria-label={`Ver detalle del comprobante ${fila.numeroComprobante}`}
            className={cn(
              'text-left font-bold tabular-nums outline-none after:absolute after:inset-0',
              anulada && 'font-normal',
            )}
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
          <div className="ml-auto flex flex-col items-end">
            <InsigniaEstadoVenta estado={fila.estado} className={cn(anulada && 'bg-neutral-200 text-texto-suave')} />
            <AvisoFiadoSaldado venta={fila} />
            <AvisoPagoFiado fila={fila} className="items-end" />
            <InsigniaEntregaFila fila={fila} className="mt-1" />
          </div>
        </div>
      </div>

      {/* --- PRODUCTOS --- */}
      <ProductosVentaResumidos productos={fila.productos ?? []} cantidadProductos={fila.cantidadProductos ?? 0} />

      {/* --- CONTEXTO, Y AL LADO "VER DEUDA" SOLO EN UN FIADO --- */}
      <div className="flex items-end justify-between gap-interno">
        <div className="flex min-w-0 flex-col">
          <p className="text-texto-suave">
            {describirOrigen(fila.origen)} · {describirEntrega(fila.modalidadEntrega)}
          </p>
          <LineaClienteVenta venta={fila} />
          <AvisoVentanaVenta fila={fila} />
        </div>
        {/* z-10: por encima del area de toque de la tarjeta. Con un solo boton va al lado; con los dos va abajo, en su fila */}
        {!conAmbosBotones && (
          <div className="relative z-10 flex shrink-0 empty:hidden">
            <BotonVerEnvio fila={fila} />
            <AccionDeudaFiado fila={fila} />
          </div>
        )}
      </div>

      {/* --- UN FIADO CON ENVIO: LOS DOS BOTONES EN UNA FILA, DEL MISMO TAMANO --- */}
      {conAmbosBotones && (
        <div className="relative z-10 mt-interno flex gap-2">
          <BotonVerEnvio fila={fila} className="min-w-0 flex-1" />
          <AccionDeudaFiado fila={fila} className="min-w-0 flex-1" />
        </div>
      )}
    </Card>
  )
}
