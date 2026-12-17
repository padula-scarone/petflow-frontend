import { DetalleVentaHistorial } from '@/features/ventas/components/detalle-venta-historial'
import { DialogoConfirmarAccionVenta } from '@/features/ventas/components/dialogo-confirmar-accion-venta'
import { useAnularVenta } from '@/features/ventas/hooks/use-anular-venta'
import { useComprobanteCobro } from '@/features/ventas/deudores/hooks/use-comprobante-cobro'
import type { useDetalleVenta } from '@/features/ventas/hooks/use-detalle-venta'
import { useMediosPago } from '@/features/ventas/hooks/use-medios-pago'
import { usePlazoModificacionVenta } from '@/features/ventas/hooks/use-plazo-modificacion-venta'
import type { MedioPago } from '@/features/ventas/types/cobro'
import { calcularEstadoDetalleVenta } from '@/features/ventas/utils/calcular-estado-detalle-venta'

// Lista vacia estable: un recurso todavia sin cargar no cambia de identidad en cada render
const SIN_MEDIOS: MedioPago[] = []

/** Props del comprobante de un fiado abierto desde la ficha. */
interface ContenedorDetalleVentaDeudorProps {
  detalle: ReturnType<typeof useDetalleVenta>
  /** Se anulo la venta o uno de sus cobros: la cuenta del deudor quedo vieja. */
  alCambiarLaCuenta: () => void
}

/**
 * El comprobante de un fiado, encima de la ficha, con lo mismo que en el Historial: la venta y sus cobros se anulan desde
 * aca. Al no salir de la pantalla, lo que estaba elegido para cobrar se conserva.
 */
export function ContenedorDetalleVentaDeudor({ detalle, alCambiarLaCuenta }: ContenedorDetalleVentaDeudorProps) {
  const mediosPago = useMediosPago()
  const consultado = detalle.estadoConsulta?.fase === 'listo' ? detalle.estadoConsulta.detalle : null
  const comprobanteCobro = useComprobanteCobro({
    desfaseServidorMilisegundos: consultado?.desfaseServidorMilisegundos ?? 0,
    alAnular: () => {
      detalle.recargar()
      alCambiarLaCuenta()
    },
  })
  const ahoraServidor = usePlazoModificacionVenta(
    [consultado?.venta.fechaHoraLimiteModificacion ?? null],
    consultado?.desfaseServidorMilisegundos ?? 0,
  )
  const estadoDetalle = calcularEstadoDetalleVenta(detalle, mediosPago.datos ?? SIN_MEDIOS, ahoraServidor)
  const anulacion = useAnularVenta({
    buscarFila: () => (estadoDetalle?.tipo === 'listo' ? estadoDetalle.fila : undefined),
    idVentaAbierta: detalle.idVentaAbierta,
    desfaseServidorMilisegundos: consultado?.desfaseServidorMilisegundos ?? 0,
    alCambiarVenta: () => {
      detalle.recargar()
      alCambiarLaCuenta()
    },
  })

  return (
    <>
      <DetalleVentaHistorial
        detalle={estadoDetalle}
        acciones={{ onVerDetalle: detalle.abrir, onSolicitarAnulacion: anulacion.solicitarAnulacion }}
        conAccionDeuda={false}
        onCerrar={detalle.cerrar}
        onCerrarConCobro={detalle.cerrarConCobro}
        onReintentar={detalle.recargar}
        cobro={comprobanteCobro}
      />
      <DialogoConfirmarAccionVenta
        confirmacion={anulacion.confirmacion}
        onAnularVenta={() => void anulacion.confirmarAnulacion()}
        onCancelar={anulacion.cancelarConfirmacion}
        onSeleccionarMotivo={anulacion.seleccionarMotivo}
        onCambiarDetalleMotivo={anulacion.cambiarDetalleMotivo}
      />
    </>
  )
}
