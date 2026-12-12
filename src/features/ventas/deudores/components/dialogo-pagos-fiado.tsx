import { Dialog, DialogBody, DialogContent, DialogDescription, DialogHeader, DialogTitle } from '@/components/ui/dialog'
import { formatearMoneda } from '@/lib/formatear-moneda'
import { DatoComprobante, DatosComprobante } from '@/features/ventas/components/datos-comprobante'
import { TablaPagosFiadoComprobante } from '@/features/ventas/deudores/components/tabla-pagos-fiado-comprobante'
import type { FiadoPendiente } from '@/features/ventas/deudores/types/cuenta-corriente'

/** Props de la ventana con los pagos de un fiado. */
interface DialogoPagosFiadoProps {
  /** null mientras la ventana esta cerrada. */
  fiado: FiadoPendiente | null
  onVerCobro: (idCobroDeudor: number) => void
  onCerrar: () => void
}

/** Todos los pagos de un fiado, uno debajo del otro; tocar uno abre el comprobante de ese cobro. */
export function DialogoPagosFiado({ fiado, onVerCobro, onCerrar }: DialogoPagosFiadoProps) {
  return (
    <Dialog open={fiado !== null} onOpenChange={(abierto) => !abierto && onCerrar()}>
      <DialogContent className="sm:max-w-lg">
        {fiado !== null && (
          <>
            <DialogHeader>
              <DialogTitle>Pagos del fiado {fiado.numeroComprobante}</DialogTitle>
              <DialogDescription>Tocá un pago para ver su comprobante.</DialogDescription>
            </DialogHeader>
            <DialogBody>
              <DatosComprobante>
                <DatoComprobante etiqueta="Pagado">{formatearMoneda(fiado.montoPagado)}</DatoComprobante>
                <DatoComprobante etiqueta="Falta" destacado>
                  {formatearMoneda(fiado.montoFaltante)}
                </DatoComprobante>
              </DatosComprobante>
              <TablaPagosFiadoComprobante pagos={fiado.pagos} onVerCobro={onVerCobro} />
            </DialogBody>
          </>
        )}
      </DialogContent>
    </Dialog>
  )
}
