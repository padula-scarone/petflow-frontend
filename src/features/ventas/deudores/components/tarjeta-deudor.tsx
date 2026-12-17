import { ChevronRight } from 'lucide-react'
import { Card } from '@/components/ui/card'
import { formatearFecha } from '@/lib/formatear-fecha-hora'
import { formatearMoneda } from '@/lib/formatear-moneda'
import { InsigniaEstado } from '@/features/ventas/components/insignia-estado'
import { CLASE_TARJETA_TOCABLE } from '@/features/ventas/config/clases-lista-plana'
import { DatosContactoDeudor } from '@/features/ventas/deudores/components/datos-contacto-deudor'
import { PRESENTACION_ESTADO_DEUDOR } from '@/features/ventas/deudores/config/estados-deudor'
import type { FilaDeudor } from '@/features/ventas/deudores/types/cuenta-corriente'
import { describirFechaEstimada } from '@/features/ventas/deudores/utils/fechas-estimadas'

/** Props del resumen de un deudor (hasta xl, donde empieza la tabla). */
interface TarjetaDeudorProps {
  fila: FilaDeudor
  onAbrirFicha: (idDeudor: number) => void
}

/**
 * Resumen compacto de un deudor, como el de una venta en el Historial: nombre y saldo, DNI y estado, y para cuando es
 * la deuda. Se toca entero para abrir la ficha. Quien no debe nada se queda en los dos primeros renglones.
 */
export function TarjetaDeudor({ fila, onAbrirFicha }: TarjetaDeudorProps) {
  const tieneSaldo = fila.saldo > 0

  return (
    <Card className={CLASE_TARJETA_TOCABLE}>
      {/* --- IDENTIFICACION --- */}
      {/* flex-wrap: en 320 px el saldo o el estado bajan a su propio renglon en vez de cortarse */}
      <div className="flex flex-col">
        <div className="flex flex-wrap items-center justify-between gap-x-2">
          <button
            type="button"
            aria-label={`Ver la ficha de ${fila.nombreCompleto}`}
            className="min-w-0 text-left font-bold wrap-break-word outline-none after:absolute after:inset-0"
            onClick={() => onAbrirFicha(fila.idDeudor)}
          >
            {fila.nombreCompleto}
          </button>
          <p className="ml-auto flex items-center gap-1">
            <span className="text-cifra-secundaria font-bold tabular-nums">
              <span className="sr-only">Saldo: </span>
              {formatearMoneda(fila.saldo)}
            </span>
            <ChevronRight aria-hidden="true" className="size-5 shrink-0 text-texto-suave" />
          </p>
        </div>
        <div className="flex flex-wrap items-center justify-between gap-x-2">
          <DatosContactoDeudor dni={fila.dni} />
          {!tieneSaldo && <InsigniaEstado presentacion={PRESENTACION_ESTADO_DEUDOR.SIN_DEUDA} className="ml-auto" />}
          {tieneSaldo && fila.proximoPagoVencido && (
            <InsigniaEstado presentacion={PRESENTACION_ESTADO_DEUDOR.ATRASADO} className="ml-auto" />
          )}
        </div>
      </div>

      {/* --- LA DEUDA: PARA CUANDO, CUANTOS FIADOS Y DESDE CUANDO --- */}
      {tieneSaldo && (
        <div className="flex flex-col">
          <p className="tabular-nums">Próximo pago: {describirFechaEstimada(fila.proximaFechaEstimadaPago)}</p>
          <p className="tabular-nums">
            {fila.cantidadFiadosPendientes}{' '}
            {fila.cantidadFiadosPendientes === 1 ? 'fiado pendiente' : 'fiados pendientes'}
          </p>
          {fila.fiadoDesde !== null && (
            <p className="tabular-nums">Debe desde {formatearFecha(fila.fiadoDesde)}</p>
          )}
        </div>
      )}
    </Card>
  )
}
