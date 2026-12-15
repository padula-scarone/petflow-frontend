import { Dialog, DialogContent } from '@/components/ui/dialog'
import { VistaComprobanteCobro } from '@/features/ventas/deudores/components/vista-comprobante-cobro'
import type { useComprobanteCobro } from '@/features/ventas/deudores/hooks/use-comprobante-cobro'

/** Props del comprobante de un cobro abierto desde la lista de Cobros de la ficha. */
interface ContenedorComprobanteCobroDeudorProps {
  comprobante: ReturnType<typeof useComprobanteCobro>
}

/**
 * El comprobante de un cobro, encima de la ficha, con lo mismo que dentro de una venta: se ve, se envia y, dentro del
 * plazo, se anula. Aca no hay una venta debajo, asi que no tiene "volver": se cierra con la X o con "atras".
 */
export function ContenedorComprobanteCobroDeudor({ comprobante }: ContenedorComprobanteCobroDeudorProps) {
  return (
    <Dialog open={comprobante.estado !== null} onOpenChange={(abierto) => !abierto && comprobante.cerrar()}>
      <DialogContent className="sm:max-w-2xl">
        {comprobante.estado !== null && (
          <VistaComprobanteCobro
            estado={comprobante.estado}
            onReintentar={comprobante.reintentar}
            desfaseServidorMilisegundos={comprobante.desfaseServidorMilisegundos}
            onAnulado={comprobante.alAnular}
          />
        )}
      </DialogContent>
    </Dialog>
  )
}
