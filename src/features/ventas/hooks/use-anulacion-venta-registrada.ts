import { convertirDetalleApiAVentaDetalle } from '@/features/ventas/api/convertir-detalle-api-a-venta-detalle'
import { useAnularVenta } from '@/features/ventas/hooks/use-anular-venta'
import { useConsultaVenta } from '@/features/ventas/hooks/use-consulta-venta'
import { useMediosPago } from '@/features/ventas/hooks/use-medios-pago'
import { usePlazoModificacionVenta } from '@/features/ventas/hooks/use-plazo-modificacion-venta'
import { crearFilaHistorial } from '@/features/ventas/utils/calcular-plazo-modificacion'
import { seRevirtioLaCaja } from '@/features/ventas/utils/se-revirtio-la-caja'

/**
 * Anular la venta desde la pantalla que sigue a registrarla. Pide la venta al back: de ahi salen el plazo, lo pagado y
 * si ya esta anulada (tambien si se anulo desde otro lado y se vuelve a esta pantalla).
 * @param idVenta La venta que se esta mostrando; null mientras no hay ninguna.
 */
export function useAnulacionVentaRegistrada(idVenta: number | null) {
  const consulta = useConsultaVenta(idVenta)
  const mediosPago = useMediosPago()
  const consultado = consulta.estado?.fase === 'listo' ? consulta.estado.detalle : null
  const desfaseServidorMilisegundos = consultado?.desfaseServidorMilisegundos ?? 0
  const ahoraServidor = usePlazoModificacionVenta(
    [consultado?.venta.fechaHoraLimiteModificacion ?? null],
    desfaseServidorMilisegundos,
  )
  const venta = consultado && convertirDetalleApiAVentaDetalle(consultado.venta, mediosPago.datos ?? [])
  const fila = venta ? crearFilaHistorial(venta, ahoraServidor) : null

  const anulacion = useAnularVenta({
    buscarFila: () => fila ?? undefined,
    idVentaAbierta: idVenta,
    desfaseServidorMilisegundos,
    alCambiarVenta: consulta.recargar,
  })

  return {
    anulada: venta?.estado === 'ANULADA',
    /** true: ademas del stock se revirtio la caja. */
    conCobro: !!venta && seRevirtioLaCaja(venta),
    /** null si ya no se puede anular. */
    fechaHoraLimite: fila?.ventanaVigente ? fila.fechaHoraLimiteModificacion : null,
    confirmacion: anulacion.confirmacion,
    onSolicitar: () => {
      if (fila) anulacion.solicitarAnulacion(fila.idVenta)
    },
    onConfirmar: () => void anulacion.confirmarAnulacion(),
    onCancelar: anulacion.cancelarConfirmacion,
    onSeleccionarMotivo: anulacion.seleccionarMotivo,
    onCambiarDetalleMotivo: anulacion.cambiarDetalleMotivo,
  }
}

export type AnulacionVentaRegistrada = ReturnType<typeof useAnulacionVentaRegistrada>
