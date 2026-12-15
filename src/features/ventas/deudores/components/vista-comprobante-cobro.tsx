import { ArrowLeft, TriangleAlert } from 'lucide-react'
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert'
import { Button } from '@/components/ui/button'
import { DialogBody, DialogDescription, DialogTitle } from '@/components/ui/dialog'
import { Separator } from '@/components/ui/separator'
import { Skeleton } from '@/components/ui/skeleton'
import { BotonesEnvioComprobante } from '@/features/ventas/components/botones-envio-comprobante'
import { SeccionComprobante } from '@/features/ventas/components/seccion-comprobante'
import { ContenedorAnulacionCobro } from '@/features/ventas/deudores/components/contenedor-anulacion-cobro'
import { ContenidoReciboCobro } from '@/features/ventas/deudores/components/recibo-cobro-deudor'
import type { EstadoComprobanteCobro } from '@/features/ventas/deudores/types/cobro-deudor'

/** Props del comprobante de un cobro, visto dentro de la ventana de una venta. */
interface VistaComprobanteCobroProps {
  estado: EstadoComprobanteCobro
  /** El comprobante de la venta a la que se vuelve; sin el, no hay venta debajo y no hay a donde volver. */
  numeroComprobanteVenta?: string
  onVolver?: () => void
  onReintentar: () => void
  desfaseServidorMilisegundos: number
  onAnulado: () => void
}

/**
 * El comprobante de un cobro ya guardado: se ve, se envia y, dentro del plazo, se anula. No abre otra ventana: ocupa el
 * lugar de la venta en la misma, con una flecha para volver.
 */
export function VistaComprobanteCobro({
  estado,
  numeroComprobanteVenta,
  onVolver,
  onReintentar,
  desfaseServidorMilisegundos,
  onAnulado,
}: VistaComprobanteCobroProps) {
  const recibo = estado.tipo === 'listo' ? estado.recibo : null

  return (
    <>
    {/* Otra key al anularse: se vuelve arriba, donde queda dicho que esta anulado */}
    <DialogBody key={recibo?.anulacion ? 'anulado' : 'vigente'}>
      {/* pr-14: no pisa la X. Con el foco aca, quien usa el teclado sabe que cambio el contenido */}
      {numeroComprobanteVenta !== undefined && onVolver !== undefined && (
        <Button type="button" variant="ghost" autoFocus className="-mt-1 -ml-3 self-start pr-3" onClick={onVolver}>
          <ArrowLeft aria-hidden="true" />
          Volver a {numeroComprobanteVenta}
        </Button>
      )}

      {estado.tipo === 'cargando' && (
        <div role="status" aria-busy="true" className="flex flex-col gap-bloque">
          <div className="flex flex-col gap-1">
            <DialogDescription>Comprobante</DialogDescription>
            <DialogTitle className="sr-only">Cargando el comprobante</DialogTitle>
            <Skeleton className="h-7 w-44" />
          </div>
          <Skeleton className="h-24 w-full" />
          <Skeleton className="h-32 w-full" />
        </div>
      )}

      {estado.tipo === 'error' && (
        <>
          <DialogTitle>Comprobante</DialogTitle>
          <DialogDescription>No se pudo mostrar el cobro.</DialogDescription>
          <Alert variant="destructive" className="items-center">
            <TriangleAlert aria-hidden="true" />
            <AlertTitle>No se pudo cargar el comprobante</AlertTitle>
            <AlertDescription>
              <p>{estado.mensaje}</p>
              <Button type="button" variant="outline" className="mt-2 bg-fondo-tarjeta text-texto-principal" onClick={onReintentar}>
                Reintentar
              </Button>
            </AlertDescription>
          </Alert>
        </>
      )}

      {estado.tipo === 'listo' && (
        <>
          <ContenidoReciboCobro enVentana recibo={estado.recibo} />
          {/* Como en una venta anulada, un cobro anulado no se envia */}
          {!estado.recibo.anulacion && (
            <>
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
            </>
          )}
        </>
      )}
    </DialogBody>

    {recibo !== null && !recibo.anulacion && (
      <ContenedorAnulacionCobro
        key={recibo.idCobro}
        cobro={{
          idCobro: recibo.idCobro,
          numeroRecibo: recibo.numeroRecibo,
          totalARevertir: recibo.montoTotalCobrado - (recibo.montoRevertido ?? 0),
          fiados: recibo.fiadosAbonados.filter((fiado) => !fiado.anulado),
        }}
        fechaHoraLimite={recibo.fechaHoraLimiteAnulacion}
        desfaseServidorMilisegundos={desfaseServidorMilisegundos}
        enVentana
        onAnulado={onAnulado}
      />
    )}
    </>
  )
}
