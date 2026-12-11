import { Button } from '@/components/ui/button'
import {
  Dialog,
  DialogBody,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog'
import { formatearMoneda } from '@/lib/formatear-moneda'
import { FilaDetalleConfirmacion } from '@/features/ventas/components/fila-detalle-confirmacion'
import { PagosConfirmacion } from '@/features/ventas/components/pagos-confirmacion'
import type { FilaFiadoSeleccionable } from '@/features/ventas/deudores/types/cobro-deudor'
import { calcularRestoFiado } from '@/features/ventas/deudores/utils/calcular-resto-fiado'
import type { PagoResumenVenta } from '@/features/ventas/types/resumen-confirmacion-venta'

/** Props de la confirmacion de un cobro de fiados. */
interface DialogoConfirmarCobroDeudorProps {
  nombreDeudor: string
  filasACobrar: FilaFiadoSeleccionable[]
  pagos: PagoResumenVenta[]
  /** Lo que paga el cliente, con los recargos y descuentos de los medios. */
  total: number
  /** true mientras el cobro viaja: no se puede cerrar ni volver. */
  enviando: boolean
  onCerrar: () => void
  onConfirmar: () => void
}

/**
 * La confirmacion antes de registrar un cobro, con la misma forma que la de una venta. Es necesaria porque un cobro no
 * se puede anular.
 */
export function DialogoConfirmarCobroDeudor({
  nombreDeudor,
  filasACobrar,
  pagos,
  total,
  enviando,
  onCerrar,
  onConfirmar,
}: DialogoConfirmarCobroDeudorProps) {
  return (
    <Dialog open onOpenChange={(abierto) => !abierto && !enviando && onCerrar()}>
      <DialogContent aria-describedby="descripcion-confirmar-cobro">
        <DialogHeader>
          <DialogTitle>Confirmar cobro</DialogTitle>
          <DialogDescription id="descripcion-confirmar-cobro">
            Revisá los datos. Un cobro registrado no se puede anular.
          </DialogDescription>
        </DialogHeader>

        <DialogBody className="sombras-de-scroll">
          <dl className="flex flex-col gap-1.5 text-cuerpo">
            <FilaDetalleConfirmacion etiqueta="Deudor" dato={nombreDeudor} />
            <div className="mt-interno flex flex-col gap-1.5">
              {filasACobrar.map((fila) => (
                <div key={fila.fiado.idVenta} className="flex flex-col gap-1.5">
                  <FilaDetalleConfirmacion
                    etiqueta={fila.fiado.numeroComprobante}
                    dato={formatearMoneda(fila.montoACobrar ?? 0)}
                  />
                  {calcularRestoFiado(fila) > 0 && (
                    <FilaDetalleConfirmacion
                      etiqueta="Quedan"
                      dato={formatearMoneda(calcularRestoFiado(fila))}
                      sangria
                    />
                  )}
                </div>
              ))}
            </div>
            <div className="mt-interno flex flex-col gap-1.5">
              <PagosConfirmacion pagos={pagos} />
            </div>
            <div className="mt-interno border-t pt-interno">
              <FilaDetalleConfirmacion etiqueta="Total a cobrar" dato={formatearMoneda(total)} destacada />
            </div>
          </dl>
        </DialogBody>

        <DialogFooter>
          <Button type="button" variant="outline" className="bg-fondo-tarjeta" disabled={enviando} onClick={onCerrar}>
            Volver y corregir
          </Button>
          <Button type="button" variant="exito" enCurso={enviando} onClick={onConfirmar}>
            {enviando ? 'Registrando…' : `Confirmar · ${formatearMoneda(total)}`}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  )
}
