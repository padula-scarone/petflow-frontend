import { formatearMoneda } from '@/lib/formatear-moneda'
import { DialogoConfirmarConMotivo } from '@/features/ventas/components/dialogo-confirmar-con-motivo'
import {
  MOTIVOS_ANULACION_COBRO,
  TITULOS_ERROR_ANULACION_COBRO,
} from '@/features/ventas/deudores/config/anulacion-cobro'
import type { ConfirmacionAnulacionCobro } from '@/features/ventas/deudores/types/cobro-deudor'

/** Props del dialogo que confirma anular un cobro y pide el motivo. */
interface DialogoConfirmarAnulacionCobroProps {
  /** null mientras no hay una confirmacion abierta. */
  confirmacion: ConfirmacionAnulacionCobro | null
  onConfirmar: () => void
  onCancelar: () => void
  onSeleccionarMotivo: (codigoMotivo: string) => void
  onCambiarDetalleMotivo: (detalleMotivo: string) => void
}

/** Dice cuanto sale de la caja y que fiados vuelven a deberse: un cobro se anula entero, aunque pagara varios. */
export function DialogoConfirmarAnulacionCobro({
  confirmacion,
  onConfirmar,
  onCancelar,
  onSeleccionarMotivo,
  onCambiarDetalleMotivo,
}: DialogoConfirmarAnulacionCobroProps) {
  const cobro = confirmacion?.cobro

  return (
    <DialogoConfirmarConMotivo
      abierto={confirmacion !== null}
      titulo={
        <>
          ¿Anular el cobro? <span className="whitespace-nowrap tabular-nums">{cobro?.numeroRecibo}</span>
        </>
      }
      descripcion={
        cobro && (
          // Spans y no una lista: la descripcion es un parrafo
          <>
            <span className="block">
              Se revierten {formatearMoneda(cobro.totalARevertir)} de la caja y vuelve a deberse:
            </span>
            {cobro.fiados.map((fiado) => (
              <span key={fiado.idVenta} className="flex justify-between gap-interno tabular-nums">
                <span>{fiado.numeroComprobante}</span>
                <span className="font-semibold text-texto-principal">{formatearMoneda(fiado.montoAbonado)}</span>
              </span>
            ))}
          </>
        )
      }
      esDestructiva
      etiquetaConfirmar="Sí, anular cobro"
      etiquetaEnviando="Anulando…"
      opcionesMotivo={MOTIVOS_ANULACION_COBRO}
      idPrefijoMotivo="motivo-cobro"
      codigoMotivo={confirmacion?.codigoMotivo ?? null}
      detalleMotivo={confirmacion?.detalleMotivo ?? ''}
      motivoValido={confirmacion?.motivoValido ?? false}
      enviando={confirmacion?.enviando ?? false}
      error={confirmacion?.error ?? null}
      titulosError={TITULOS_ERROR_ANULACION_COBRO}
      onConfirmar={onConfirmar}
      onCancelar={onCancelar}
      onSeleccionarMotivo={onSeleccionarMotivo}
      onCambiarDetalleMotivo={onCambiarDetalleMotivo}
    />
  )
}
