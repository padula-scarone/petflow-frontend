import { TriangleAlert } from 'lucide-react'
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert'
import { Button } from '@/components/ui/button'
import {
  Dialog,
  DialogBody,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog'
import { Separator } from '@/components/ui/separator'
import { Skeleton } from '@/components/ui/skeleton'
import { BotonesEnvioComprobante } from '@/features/ventas/components/botones-envio-comprobante'
import { SeccionComprobante } from '@/features/ventas/components/seccion-comprobante'
import { ContenidoReciboCobro } from '@/features/ventas/deudores/components/recibo-cobro-deudor'
import type { EstadoComprobanteCobro } from '@/features/ventas/deudores/types/cobro-deudor'

/** Props de la ventana con el comprobante de un cobro ya guardado. */
interface DialogoComprobanteCobroProps {
  /** null mientras la ventana esta cerrada. */
  estado: EstadoComprobanteCobro | null
  onCerrar: () => void
  onReintentar: () => void
}

/** El comprobante de un cobro ya guardado, encima de lo que se esta viendo y solo para ver y enviar. */
export function DialogoComprobanteCobro({ estado, onCerrar, onReintentar }: DialogoComprobanteCobroProps) {
  return (
    <Dialog open={estado !== null} onOpenChange={(abierto) => !abierto && onCerrar()}>
      <DialogContent className="sm:max-w-2xl">
        {estado?.tipo === 'cargando' && (
          <DialogBody role="status" aria-busy="true">
            <div className="flex flex-col gap-1 pr-14">
              <DialogDescription>Comprobante</DialogDescription>
              <DialogTitle className="sr-only">Cargando el comprobante</DialogTitle>
              <Skeleton className="h-7 w-44" />
            </div>
            <Skeleton className="h-24 w-full" />
            <Skeleton className="h-32 w-full" />
          </DialogBody>
        )}

        {estado?.tipo === 'error' && (
          <>
            <DialogHeader>
              <DialogTitle>Comprobante</DialogTitle>
              <DialogDescription>No se pudo mostrar el cobro.</DialogDescription>
            </DialogHeader>
            <DialogBody>
              <Alert variant="destructive" className="items-center">
                <TriangleAlert aria-hidden="true" />
                <AlertTitle>No se pudo cargar el comprobante</AlertTitle>
                <AlertDescription>
                  <p>{estado.mensaje}</p>
                  <Button
                    type="button"
                    variant="outline"
                    className="mt-2 bg-fondo-tarjeta text-texto-principal"
                    onClick={onReintentar}
                  >
                    Reintentar
                  </Button>
                </AlertDescription>
              </Alert>
            </DialogBody>
          </>
        )}

        {estado?.tipo === 'listo' && (
          <DialogBody>
            <ContenidoReciboCobro enVentana recibo={estado.recibo} />
            <Separator />
            <SeccionComprobante idTitulo="titulo-envio-cobro" titulo="Enviar comprobante">
              <div className="flex gap-2">
                <BotonesEnvioComprobante
                  enlaceWhatsApp={estado.recibo.enlaceWhatsApp}
                  enlaceMail={estado.recibo.enlaceMail}
                  variante="compacta"
                />
              </div>
            </SeccionComprobante>
          </DialogBody>
        )}
      </DialogContent>
    </Dialog>
  )
}
