import { PackageCheck, Undo2 } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { SeccionComprobante } from '@/features/ventas/components/seccion-comprobante'
import type { PropiedadesMarcaEntrega, VentaDetalle } from '@/features/ventas/types/historial'
import { describirEstadoEntrega } from '@/features/ventas/utils/describir-estado-entrega'

/** Props de la seccion que sigue la entrega de un envio. */
interface SeccionEntregaEnvioProps {
  venta: VentaDetalle
  marcaEntrega: PropiedadesMarcaEntrega
}

/**
 * Seguimiento de la entrega de un envio, en el detalle de la venta: dice si esta pendiente o entregado y permite marcarlo
 * o quitar la marca. No se dibuja con Retiro ni en una venta anulada (su envio esta cancelado).
 */
export function SeccionEntregaEnvio({ venta, marcaEntrega }: SeccionEntregaEnvioProps) {
  const estado = describirEstadoEntrega(venta)
  if (estado === null) return null

  const guardando = marcaEntrega.idVentaEnviando === venta.idVenta
  const { error } = marcaEntrega

  return (
    <SeccionComprobante idTitulo="titulo-entrega-envio" titulo="Entrega del envío">
      <p className={estado.entregado ? 'tabular-nums' : 'font-medium'}>{estado.texto}</p>
      <Button
        type="button"
        variant="outline"
        className="w-full sm:w-auto sm:self-start"
        enCurso={guardando}
        onClick={() => marcaEntrega.onMarcarEntrega(venta.idVenta, !estado.entregado)}
      >
        {guardando ? (
          'Guardando…'
        ) : estado.entregado ? (
          <>
            <Undo2 aria-hidden="true" />
            Quitar la marca de entrega
          </>
        ) : (
          <>
            <PackageCheck aria-hidden="true" />
            Marcar como entregado
          </>
        )}
      </Button>
      {error !== null && (
        <p role="alert" className="text-auxiliar font-medium text-peligro">
          {error.mensaje}
        </p>
      )}
    </SeccionComprobante>
  )
}
