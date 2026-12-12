import { DialogoComprobanteCobro } from '@/features/ventas/deudores/components/dialogo-comprobante-cobro'
import type { useComprobanteCobro } from '@/features/ventas/deudores/hooks/use-comprobante-cobro'

/** Conecta la ventana del comprobante de un cobro con el hook que sabe cual esta abierto. */
export function ContenedorComprobanteCobro({ cobro }: { cobro: ReturnType<typeof useComprobanteCobro> }) {
  return <DialogoComprobanteCobro estado={cobro.estado} onCerrar={cobro.cerrar} onReintentar={cobro.reintentar} />
}
