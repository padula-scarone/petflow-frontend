import { DialogoConfirmarAccionVenta } from '@/features/ventas/components/dialogo-confirmar-accion-venta'
import { PieAnulacion } from '@/features/ventas/components/pie-anulacion'
import type { AnulacionVentaRegistrada } from '@/features/ventas/hooks/use-anulacion-venta-registrada'

/** El final del comprobante de una venta recien registrada: "Anular venta" mientras dura el plazo, y su confirmacion. */
export function PieVentaRegistrada({ anulacion }: { anulacion: AnulacionVentaRegistrada }) {
  return (
    <>
      {anulacion.fechaHoraLimite !== null && (
        <PieAnulacion
          fechaHoraLimite={anulacion.fechaHoraLimite}
          etiqueta="Anular venta"
          enVentana={false}
          onAnular={anulacion.onSolicitar}
        />
      )}
      <DialogoConfirmarAccionVenta
        confirmacion={anulacion.confirmacion}
        onAnularVenta={anulacion.onConfirmar}
        onCancelar={anulacion.onCancelar}
        onSeleccionarMotivo={anulacion.onSeleccionarMotivo}
        onCambiarDetalleMotivo={anulacion.onCambiarDetalleMotivo}
      />
    </>
  )
}
