import { ChevronRight } from 'lucide-react'
import { Card } from '@/components/ui/card'
import { formatearFecha } from '@/lib/formatear-fecha-hora'
import { formatearMoneda } from '@/lib/formatear-moneda'
import { ContenidoRegistroLista } from '@/features/ventas/components/contenido-registro-lista'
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
 * Resumen compacto de un deudor, con la forma de todos los registros de celular (`ContenidoRegistroLista`): nombre y
 * saldo arriba, a la izquierda DNI y, si debe, para cuando es la deuda, cuantos fiados y desde cuando; a la derecha su
 * estado. Se toca entero para abrir la ficha. Quien no debe nada se queda en el DNI.
 */
export function TarjetaDeudor({ fila, onAbrirFicha }: TarjetaDeudorProps) {
  const tieneSaldo = fila.saldo > 0

  return (
    <Card className={CLASE_TARJETA_TOCABLE}>
      <ContenidoRegistroLista
        titulo={
          <button
            type="button"
            aria-label={`Ver la ficha de ${fila.nombreCompleto}`}
            className="min-w-0 text-left font-bold wrap-break-word outline-none after:absolute after:inset-0"
            onClick={() => onAbrirFicha(fila.idDeudor)}
          >
            {fila.nombreCompleto}
          </button>
        }
        extremo={
          <>
            <span className="font-bold tabular-nums">
              <span className="sr-only">Saldo: </span>
              {formatearMoneda(fila.saldo)}
            </span>
            <ChevronRight aria-hidden="true" className="size-5 shrink-0 text-texto-suave" />
          </>
        }
        etiquetas={
          <>
            {!tieneSaldo && <InsigniaEstado presentacion={PRESENTACION_ESTADO_DEUDOR.SIN_DEUDA} />}
            {tieneSaldo && fila.proximoPagoVencido && (
              <InsigniaEstado presentacion={PRESENTACION_ESTADO_DEUDOR.ATRASADO} />
            )}
          </>
        }
        datos={
          <>
            <DatosContactoDeudor dni={fila.dni} />
            {tieneSaldo && (
              <>
                <p className="tabular-nums">Próximo pago: {describirFechaEstimada(fila.proximaFechaEstimadaPago)}</p>
                <p className="tabular-nums">
                  {fila.cantidadFiadosPendientes}{' '}
                  {fila.cantidadFiadosPendientes === 1 ? 'fiado pendiente' : 'fiados pendientes'}
                </p>
                {fila.fiadoDesde !== null && <p className="tabular-nums">Debe desde {formatearFecha(fila.fiadoDesde)}</p>}
              </>
            )}
          </>
        }
      />
    </Card>
  )
}
