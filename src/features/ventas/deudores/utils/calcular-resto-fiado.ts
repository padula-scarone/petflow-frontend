import type { FilaFiadoSeleccionable } from '@/features/ventas/deudores/types/cobro-deudor'
import { convertirCentavosAPesos, convertirPesosACentavos } from '@/features/ventas/utils/calcular-centavos'

/** Lo que un fiado sigue debiendo despues de cobrar el monto elegido; 0 si queda saldado. */
export function calcularRestoFiado({ fiado, montoACobrar }: FilaFiadoSeleccionable) {
  // En centavos: restar en pesos deja decimales sueltos
  const centavos = convertirPesosACentavos(fiado.montoFaltante) - convertirPesosACentavos(montoACobrar ?? 0)
  return convertirCentavosAPesos(Math.max(centavos, 0))
}
