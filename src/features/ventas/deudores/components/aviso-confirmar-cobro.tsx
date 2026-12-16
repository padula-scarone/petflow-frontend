import { Info, TriangleAlert } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { cn } from '@/lib/utils'
import { formatearMoneda } from '@/lib/formatear-moneda'
import {
  MOTIVO_CARGANDO_MEDIOS,
  MOTIVO_COMPLETAR_MEDIOS,
  MOTIVO_ELEGIR_FORMA_PAGO,
  MOTIVO_ELEGIR_MEDIO_PAGO,
  MOTIVO_INGRESAR_PAGA_CON,
} from '@/features/ventas/config/mensajes-error-venta'
import type { EstadoPagoConDeuda } from '@/features/ventas/deudores/types/pago-con-deuda'

// Bloquean la confirmacion, pero son un dato que todavia no se cargo: no se muestran como error
const MOTIVOS_DE_DATO_PENDIENTE = [
  MOTIVO_ELEGIR_FORMA_PAGO,
  MOTIVO_ELEGIR_MEDIO_PAGO,
  MOTIVO_CARGANDO_MEDIOS,
  MOTIVO_INGRESAR_PAGA_CON,
  MOTIVO_COMPLETAR_MEDIOS,
]

/** Props del aviso que explica por que el boton de confirmar esta apagado. */
interface AvisoConfirmarCobroProps {
  /** Lo que necesita del estado del pago: sirve tanto el de una venta con deuda como el de un cobro de fiados. */
  estadoPago: Pick<EstadoPagoConDeuda, 'excedido' | 'puedeConfirmar' | 'motivoNoConfirmable' | 'siguientePaso'>
  onAjustarAutomaticamente: () => void
}

/**
 * Va arriba del boton de confirmar, en Registrar Venta con deuda y al cobrar fiados, y se ve igual en todos los tamanos. Muestra un solo problema: el excedente, con el
 * boton para corregirlo, tapa a los demas porque suelen ser su consecuencia; despues el motivo del bloqueo y, sin
 * error, lo proximo que hay que elegir. Sin nada que avisar no ocupa lugar.
 */
export function AvisoConfirmarCobro({ estadoPago, onAjustarAutomaticamente }: AvisoConfirmarCobroProps) {
  const { excedido, puedeConfirmar, siguientePaso } = estadoPago
  const motivo = puedeConfirmar ? undefined : estadoPago.motivoNoConfirmable

  if (excedido !== null) {
    return (
      <div className="flex flex-col items-center gap-1.5">
        <Mensaje texto={`Excedido por ${formatearMoneda(excedido.monto)}`} esError />
        <Button type="button" variant="outline" className="bg-fondo-tarjeta" onClick={onAjustarAutomaticamente}>
          Ajustar automáticamente
        </Button>
      </div>
    )
  }

  const texto = motivo ?? siguientePaso
  if (!texto) return null
  return <Mensaje texto={texto} esError={motivo !== undefined && !MOTIVOS_DE_DATO_PENDIENTE.includes(motivo)} />
}

/** El renglon del aviso: oscuro si falta un dato, rojo si hay un error. */
function Mensaje({ texto, esError }: { texto: string; esError: boolean }) {
  const Icono = esError ? TriangleAlert : Info

  return (
    <p
      role="status"
      className={cn(
        'text-center text-cuerpo font-medium tabular-nums',
        esError ? 'text-peligro' : 'text-texto-principal',
      )}
    >
      {/* El icono va en la linea del texto: si el aviso ocupa dos renglones, queda junto a la primera palabra */}
      <Icono aria-hidden="true" className="mr-1 inline size-4 align-text-bottom" />
      {texto}
    </p>
  )
}
