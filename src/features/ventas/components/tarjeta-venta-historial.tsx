import { ChevronRight } from 'lucide-react'
import { Card } from '@/components/ui/card'
import { cn } from '@/lib/utils'
import { formatearFechaHora } from '@/lib/formatear-fecha-hora'
import { formatearMoneda } from '@/lib/formatear-moneda'
import { AvisoFiadoSaldado } from '@/features/ventas/components/aviso-fiado-saldado'
import { BotonVerEnvio } from '@/features/ventas/components/boton-ver-envio'
import { InsigniaEntregaFila } from '@/features/ventas/components/insignia-entrega-fila'
import { ContenidoRegistroLista } from '@/features/ventas/components/contenido-registro-lista'
import { AvisoVentanaVenta } from '@/features/ventas/components/aviso-ventana-venta'
import { LineaClienteVenta } from '@/features/ventas/components/linea-cliente-venta'
import { CLASE_TARJETA_TOCABLE } from '@/features/ventas/config/clases-lista-plana'
import { InsigniaEstadoVenta } from '@/features/ventas/components/insignia-estado-venta'
import { ProductosVentaResumidos } from '@/features/ventas/components/productos-venta-resumidos'
import { AccionDeudaFiado } from '@/features/ventas/deudores/components/accion-deuda-fiado'
import { AvisoPagoFiado } from '@/features/ventas/deudores/components/aviso-pago-fiado'
import type { FilaHistorial, PropiedadesAccionesVenta } from '@/features/ventas/types/historial'
import { describirEntrega, describirOrigen } from '@/features/ventas/utils/describir-origen-entrega'

/** Props del resumen de una venta (hasta xl, donde empieza la tabla). */
interface TarjetaVentaHistorialProps {
  fila: FilaHistorial
  acciones: PropiedadesAccionesVenta
}

/**
 * Resumen compacto de una venta, con la forma de todos los registros de celular (`ContenidoRegistroLista`): comprobante y
 * total arriba, a la izquierda sus datos (fecha, origen, entrega y lo que solo algunas ventas tienen) y a la derecha sus
 * estados, los productos en un bloque propio y los botones al pie. Se toca entera para abrir el detalle, que es donde
 * esta Anular. Las unicas acciones propias son "Ver deuda", en un fiado, y "Ver envio", en una venta con envio: son cosas
 * que se quieren ver rapido.
 */
export function TarjetaVentaHistorial({ fila, acciones }: TarjetaVentaHistorialProps) {
  // Una anulada ya no cuenta: toda en gris y con el total tachado, para que no compita con las demas
  const anulada = fila.estado === 'ANULADA'
  const hayProductos = (fila.productos ?? []).length > 0

  return (
    // relative: el boton del comprobante estira su area de toque a toda la tarjeta, que es la que marca el toque y el foco
    <Card className={cn(CLASE_TARJETA_TOCABLE, anulada && 'text-texto-suave')}>
      <ContenidoRegistroLista
        titulo={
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
        }
        extremo={
          <>
            <span className={cn('font-bold tabular-nums', anulada && 'font-normal line-through')}>
              <span className="sr-only">Total: </span>
              {formatearMoneda(fila.montoTotal)}
            </span>
            <ChevronRight aria-hidden="true" className="size-5 shrink-0 text-texto-suave" />
          </>
        }
        etiquetas={
          <>
            <InsigniaEstadoVenta estado={fila.estado} className={cn(anulada && 'bg-neutral-200 text-texto-suave')} />
            <InsigniaEntregaFila fila={fila} />
          </>
        }
        datos={
          <>
            <p className="tabular-nums">{formatearFechaHora(fila.fechaHora)}</p>
            <p>Origen: {describirOrigen(fila.origen)}</p>
            <p>Entrega: {describirEntrega(fila.modalidadEntrega)}</p>
            <LineaClienteVenta venta={fila} />
            <AvisoFiadoSaldado venta={fila} className="text-cuerpo text-inherit" />
            <AvisoPagoFiado fila={fila} className="text-cuerpo text-inherit" />
            <AvisoVentanaVenta fila={fila} className="text-cuerpo text-inherit" />
          </>
        }
        elementos={
          hayProductos ? (
            <ProductosVentaResumidos productos={fila.productos ?? []} cantidadProductos={fila.cantidadProductos ?? 0} />
          ) : undefined
        }
        botones={
          <>
            <BotonVerEnvio fila={fila} className="min-w-0 flex-1" />
            <AccionDeudaFiado fila={fila} className="min-w-0 flex-1" />
          </>
        }
      />
    </Card>
  )
}
