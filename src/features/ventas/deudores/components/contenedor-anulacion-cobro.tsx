import { PieAnulacion } from '@/features/ventas/components/pie-anulacion'
import { DialogoConfirmarAnulacionCobro } from '@/features/ventas/deudores/components/dialogo-confirmar-anulacion-cobro'
import { useAnularCobro } from '@/features/ventas/deudores/hooks/use-anular-cobro'
import type { CobroAnulable } from '@/features/ventas/deudores/types/cobro-deudor'
import type { AnulacionCobro } from '@/features/ventas/deudores/types/cuenta-corriente'
import { usePlazoModificacionVenta } from '@/features/ventas/hooks/use-plazo-modificacion-venta'

/** Props de la anulacion de un cobro desde su comprobante. */
interface ContenedorAnulacionCobroProps {
  cobro: CobroAnulable
  /** ISO 8601; null si ya no se puede anular. */
  fechaHoraLimite: string | null
  desfaseServidorMilisegundos?: number
  enVentana: boolean
  onAnulado: (anulacion: AnulacionCobro) => void
}

/**
 * "Anular cobro" para cualquier lugar donde se vea el comprobante de un cobro: el boton mientras dura el plazo y su
 * confirmacion. El back es quien decide; la hora solo sirve para no ofrecer lo que ya vencio.
 */
export function ContenedorAnulacionCobro({
  cobro,
  fechaHoraLimite,
  desfaseServidorMilisegundos = 0,
  enVentana,
  onAnulado,
}: ContenedorAnulacionCobroProps) {
  const ahoraServidor = usePlazoModificacionVenta([fechaHoraLimite], desfaseServidorMilisegundos)
  const anulacion = useAnularCobro(onAnulado)
  // Sin fiados vigentes (se anularon sus ventas) no queda nada que revertir
  const vigente = fechaHoraLimite !== null && Date.parse(fechaHoraLimite) > ahoraServidor && cobro.fiados.length > 0

  return (
    <>
      {vigente && (
        <PieAnulacion
          fechaHoraLimite={fechaHoraLimite}
          etiqueta="Anular cobro"
          enVentana={enVentana}
          onAnular={() => anulacion.solicitarAnulacion(cobro)}
        />
      )}
      {/* Aparte del boton: si el plazo vence con la confirmacion abierta, la respuesta del back se ve igual */}
      <DialogoConfirmarAnulacionCobro
        confirmacion={anulacion.confirmacion}
        onConfirmar={() => void anulacion.confirmarAnulacion()}
        onCancelar={anulacion.cancelarConfirmacion}
        onSeleccionarMotivo={anulacion.seleccionarMotivo}
        onCambiarDetalleMotivo={anulacion.cambiarDetalleMotivo}
      />
    </>
  )
}
