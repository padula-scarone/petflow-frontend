import { SeccionFiadosSaldados } from '@/features/ventas/deudores/components/seccion-fiados-saldados'
import { useFiadosSaldados } from '@/features/ventas/deudores/hooks/use-fiados-saldados'

/** Props del contenedor de los fiados saldados. */
interface ContenedorFiadosSaldadosProps {
  idDeudor: number
  cantidad: number
  onVerVenta: (idVenta: number) => void
}

/** Conecta la seccion de fiados saldados con su consulta, que recien se hace al desplegarla. */
export function ContenedorFiadosSaldados({ idDeudor, cantidad, onVerVenta }: ContenedorFiadosSaldadosProps) {
  const saldados = useFiadosSaldados(idDeudor, cantidad)

  return <SeccionFiadosSaldados {...saldados} cantidad={cantidad} onVerVenta={onVerVenta} />
}
