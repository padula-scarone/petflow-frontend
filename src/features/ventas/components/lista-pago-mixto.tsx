import { Plus } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { FilaPagoMixto } from '@/features/ventas/components/fila-pago-mixto'
import type { LineaPagoMixto, MedioPago } from '@/features/ventas/types/cobro'

/** Props de la lista de lineas del pago mixto. */
interface ListaPagoMixtoProps {
  lineas: LineaPagoMixto[]
  mediosDisponibles: MedioPago[]
  faltaCubrir: number
  /**
   * Lo que suma "Sumar el restante" a cada linea, con el ajuste de su medio, por id de medio. Si se informa, los campos
   * muestran el monto final de cada medio (su parte mas el recargo o descuento) en lugar de la parte sola.
   */
  restanteFinalPorMedio?: Record<number, number>
  /** true cuando lo cargado supera el total: no se ofrece "Paga justo" en ninguna linea. */
  ocultarPagaJusto?: boolean
  onAgregarLineaPago: (idMedioPago: number) => void
  onQuitarLineaPago: (idMedioPago: number) => void
  onCambiarMontoLinea: (idMedioPago: number, monto: number | null) => void
  onCambiarPagaConLinea: (idMedioPago: number, monto: number | null) => void
  onCompletarConRestante: (idMedioPago: number) => void
}

export function ListaPagoMixto({
  lineas,
  mediosDisponibles,
  faltaCubrir,
  restanteFinalPorMedio,
  ocultarPagaJusto,
  onAgregarLineaPago,
  onQuitarLineaPago,
  onCambiarMontoLinea,
  onCambiarPagaConLinea,
  onCompletarConRestante,
}: ListaPagoMixtoProps) {
  // Un medio no se repite: solo se ofrecen los que todavia no tienen linea
  const mediosSinUsar = mediosDisponibles.filter(
    (medio) => !lineas.some((linea) => linea.idMedioPago === medio.idMedioPago),
  )

  return (
    <div className="flex flex-col gap-interno">
      {/* --- AGREGAR MEDIO --- */}
      {mediosSinUsar.length > 0 && (
        <div className="flex flex-wrap gap-2">
          {mediosSinUsar.map((medio) => (
            <Button
              key={medio.idMedioPago}
              type="button"
              variant="outline"
              className="gap-2 rounded-full bg-fondo-tarjeta"
              onClick={() => onAgregarLineaPago(medio.idMedioPago)}
            >
              <Plus />
              {medio.nombre}
            </Button>
          ))}
        </div>
      )}

      {/* --- LINEAS --- */}
      {lineas.length === 0 && (
        <p className="rounded-grande border border-dashed px-contorno py-6 text-center text-texto-suave">
          Agregá los medios de pago con los que se cobra la venta
        </p>
      )}
      {lineas.map((linea) => {
        const medio = mediosDisponibles.find(
          (candidato) => candidato.idMedioPago === linea.idMedioPago,
        )
        if (!medio) return null
        return (
          <FilaPagoMixto
            key={linea.idMedioPago}
            linea={linea}
            medio={medio}
            faltaCubrir={restanteFinalPorMedio ? (restanteFinalPorMedio[linea.idMedioPago] ?? 0) : faltaCubrir}
            mostrarMontoFinal={restanteFinalPorMedio !== undefined}
            ocultarPagaJusto={ocultarPagaJusto}
            onQuitar={onQuitarLineaPago}
            onCambiarMonto={onCambiarMontoLinea}
            onCambiarPagaCon={onCambiarPagaConLinea}
            onCompletarConRestante={onCompletarConRestante}
          />
        )
      })}
    </div>
  )
}
