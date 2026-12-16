import type { MouseEvent } from 'react'
import { ChevronRight } from 'lucide-react'
import { Card } from '@/components/ui/card'
import { cn } from '@/lib/utils'
import { formatearFecha } from '@/lib/formatear-fecha-hora'
import { formatearMoneda } from '@/lib/formatear-moneda'
import { InsigniaEstado } from '@/features/ventas/components/insignia-estado'
import {
  CLASE_ENCABEZADO_TABLA,
  CLASE_FILA_TABLA,
  CLASE_FILA_TABLA_TOCABLE,
} from '@/features/ventas/config/clases-lista-plana'
import { DatosContactoDeudor } from '@/features/ventas/deudores/components/datos-contacto-deudor'
import { EstadoProximoPago } from '@/features/ventas/deudores/components/estado-proximo-pago'
import { PRESENTACION_ESTADO_DEUDOR } from '@/features/ventas/deudores/config/estados-deudor'
import type { FilaDeudor } from '@/features/ventas/deudores/types/cuenta-corriente'

/** Props de la tabla de deudores (desde xl). */
interface TablaDeudoresProps {
  filas: FilaDeudor[]
  onAbrirFicha: (idDeudor: number) => void
}

/** Tabla de deudores para pantallas anchas, igual que la del Historial: toda la fila abre la ficha. */
export function TablaDeudores({ filas, onAbrirFicha }: TablaDeudoresProps) {
  // No abre si se esta seleccionando texto para copiarlo, como un DNI (detail es 0 cuando el clic viene del teclado)
  const abrirFicha = (evento: MouseEvent, idDeudor: number) => {
    if (evento.detail > 0 && window.getSelection()?.toString()) return
    onAbrirFicha(idDeudor)
  }

  return (
    <Card className="gap-0 overflow-clip p-0">
      <div
        role="table"
        aria-label="Deudores"
        className="grid grid-cols-[repeat(6,auto)] justify-between gap-x-4 text-cuerpo"
      >
        {/* --- ENCABEZADO --- */}
        <div role="row" className={cn(CLASE_FILA_TABLA, CLASE_ENCABEZADO_TABLA, 'min-h-control font-medium text-texto-suave')}>
          <span role="columnheader">Deudor</span>
          <span role="columnheader">Fiados pendientes</span>
          <span role="columnheader">Primer fiado</span>
          <span role="columnheader">Próximo pago</span>
          <span role="columnheader" className="justify-self-end">
            Saldo
          </span>
          <span role="columnheader">
            <span className="sr-only">Ficha</span>
          </span>
        </div>

        {/* --- FILAS --- */}
        {filas.map((fila) => (
          <div
            key={fila.idDeudor}
            role="row"
            onClick={(evento) => abrirFicha(evento, fila.idDeudor)}
            className={cn(CLASE_FILA_TABLA, CLASE_FILA_TABLA_TOCABLE)}
          >
            <div role="cell" className="min-w-0">
              <p className="max-w-56 font-bold wrap-break-word">{fila.nombreCompleto}</p>
              <DatosContactoDeudor dni={fila.dni} className="text-auxiliar text-texto-suave" />
            </div>
            <div role="cell" className="tabular-nums">
              {fila.cantidadFiadosPendientes}
            </div>
            <div role="cell" className="whitespace-nowrap tabular-nums">
              {fila.fiadoDesde === null ? <span className="text-texto-suave">—</span> : formatearFecha(fila.fiadoDesde)}
            </div>
            {/* Quien no debe no tiene proximo pago: ahi va su estado */}
            <div role="cell">
              {fila.saldo > 0 ? (
                <EstadoProximoPago
                  fecha={fila.proximaFechaEstimadaPago}
                  vencido={fila.proximoPagoVencido}
                  tieneSaldo
                />
              ) : (
                <InsigniaEstado presentacion={PRESENTACION_ESTADO_DEUDOR.SIN_DEUDA} />
              )}
            </div>
            <div role="cell" className="justify-self-end font-bold whitespace-nowrap tabular-nums">
              {formatearMoneda(fila.saldo)}
            </div>
            {/* La flecha es el boton para el teclado y el lector de pantalla; su clic lo atiende la fila */}
            <div role="cell">
              <button
                type="button"
                aria-label={`Ver la ficha de ${fila.nombreCompleto}`}
                className="flex size-control items-center justify-center rounded-full outline-none"
              >
                <ChevronRight aria-hidden="true" className="size-5 text-texto-suave" />
              </button>
            </div>
          </div>
        ))}
      </div>
    </Card>
  )
}
