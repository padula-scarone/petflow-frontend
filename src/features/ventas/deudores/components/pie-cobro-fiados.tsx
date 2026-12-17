import { formatearMoneda } from '@/lib/formatear-moneda'
import { BotonCobrarFiados } from '@/features/ventas/deudores/components/boton-cobrar-fiados'
import type { ResumenSeleccionFiados } from '@/features/ventas/deudores/types/cobro-deudor'

/** Props del pie con lo que se va a cobrar (desde xl). */
interface PieCobroFiadosProps {
  resumen: ResumenSeleccionFiados
  cantidadFiados: number
  onCobrarFiados: () => void
}

/**
 * Pie de la tabla de fiados: cuantos se eligieron, el total y COBRAR. Queda pegado al borde inferior mientras la tabla
 * se ve, para cobrar sin tener que bajar hasta el final.
 */
export function PieCobroFiados({ resumen, cantidadFiados, onCobrarFiados }: PieCobroFiadosProps) {
  const { cantidadSeleccionados, totalACobrar, hayErrores, puedeCobrar } = resumen

  return (
    <footer className="sticky -bottom-contorno z-10 flex flex-wrap items-center justify-end gap-x-bloque gap-y-interno border-t bg-fondo-tarjeta px-contorno py-interno">
      <p className="mr-auto text-cuerpo text-texto-suave tabular-nums">
        {cantidadSeleccionados} de {cantidadFiados} elegidos
      </p>
      {hayErrores && (
        <p role="status" className="text-cuerpo text-peligro">
          Revisá los montos marcados
        </p>
      )}
      <p className="flex items-baseline gap-2">
        <span className="text-cuerpo text-texto-suave">A cobrar</span>
        <span className="text-cifra-principal font-bold tabular-nums">{formatearMoneda(totalACobrar)}</span>
      </p>
      <BotonCobrarFiados habilitado={puedeCobrar} onCobrarFiados={onCobrarFiados} className="w-56" />
    </footer>
  )
}
