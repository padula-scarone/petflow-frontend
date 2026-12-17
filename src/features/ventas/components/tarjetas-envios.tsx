import { Card } from '@/components/ui/card'
import { AccionEntregaEnvio } from '@/features/ventas/components/accion-entrega-envio'
import { BotonVerDetalleEnvio } from '@/features/ventas/components/boton-ver-detalle-envio'
import { MedioEnvio, ProductosFilaEnvio } from '@/features/ventas/components/celdas-envio'
import { DestinatarioDireccionEnvio } from '@/features/ventas/components/destinatario-direccion-envio'
import { FranjaEnvio } from '@/features/ventas/components/franja-envio'
import { TelefonoEnvio } from '@/features/ventas/components/telefono-envio'
import type { PropiedadesDetallesEnvios, PropiedadesMarcaEntregaEnvios } from '@/features/ventas/types/envios'
import type { VentaHistorialConsultada } from '@/features/ventas/types/historial'
import { esClicEnControl } from '@/features/ventas/utils/es-clic-en-control'
import { esEnvioAtrasado } from '@/features/ventas/utils/filtrar-envios'
import { prepararAccionEnvio } from '@/features/ventas/utils/preparar-accion-envio'

/** Props de las tarjetas de envios. */
interface TarjetasEnviosProps {
  filas: VentaHistorialConsultada[]
  marcaEntrega: PropiedadesMarcaEntregaEnvios
  detalles: PropiedadesDetallesEnvios
  /** Fecha de hoy en Argentina como AAAA-MM-DD: de ahi salen "Hoy" y cual esta atrasado. */
  hoy: string
  onVerDetalle: (idVenta: number) => void
}

/** Los envios como tarjetas (hasta xl, donde empieza la tabla). Toda la tarjeta abre el detalle, salvo sus botones. */
export function TarjetasEnvios({ filas, marcaEntrega, detalles, hoy, onVerDetalle }: TarjetasEnviosProps) {
  return (
    <ul className="grid grid-cols-1 gap-interno lg:grid-cols-2">
      {filas.map((fila) => (
        <li key={fila.idVenta} className="min-w-0">
          <Card
            onClick={(evento) => {
              if (!esClicEnControl(evento)) onVerDetalle(fila.idVenta)
            }}
            className="h-full cursor-pointer gap-interno p-contorno [@media(hover:hover)]:hover:bg-fondo-hover/50"
          >
            <div className="flex items-start justify-between gap-interno">
              <FranjaEnvio fila={fila} atrasado={esEnvioAtrasado(fila, hoy)} hoy={hoy} />
              <BotonVerDetalleEnvio
                numeroComprobante={fila.numeroComprobante}
                onVerDetalle={() => onVerDetalle(fila.idVenta)}
              />
            </div>
            <DestinatarioDireccionEnvio
              estado={detalles.detallePorVenta[fila.idVenta]}
              onReintentar={() => detalles.onReintentar(fila.idVenta)}
            />
            <TelefonoEnvio estado={detalles.detallePorVenta[fila.idVenta]} />
            <ProductosFilaEnvio fila={fila} detalles={detalles} />
            <MedioEnvio fila={fila} />
            <AccionEntregaEnvio {...prepararAccionEnvio(fila, marcaEntrega)} />
          </Card>
        </li>
      ))}
    </ul>
  )
}
