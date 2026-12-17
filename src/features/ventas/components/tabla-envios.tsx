import { Card } from '@/components/ui/card'
import { cn } from '@/lib/utils'
import { AccionEntregaEnvio } from '@/features/ventas/components/accion-entrega-envio'
import { BotonVerDetalleEnvio } from '@/features/ventas/components/boton-ver-detalle-envio'
import { MedioEnvio, ProductosFilaEnvio } from '@/features/ventas/components/celdas-envio'
import { DestinatarioDireccionEnvio } from '@/features/ventas/components/destinatario-direccion-envio'
import { FranjaEnvio } from '@/features/ventas/components/franja-envio'
import { TelefonoEnvio } from '@/features/ventas/components/telefono-envio'
import { CLASE_COLUMNAS_ENVIOS } from '@/features/ventas/config/clases-envios'
import { CLASE_ENCABEZADO_TABLA, CLASE_FILA_TABLA_TOCABLE } from '@/features/ventas/config/clases-lista-plana'
import type { PropiedadesDetallesEnvios, PropiedadesMarcaEntregaEnvios } from '@/features/ventas/types/envios'
import type { VentaHistorialConsultada } from '@/features/ventas/types/historial'
import { esClicEnControl } from '@/features/ventas/utils/es-clic-en-control'
import { esEnvioAtrasado } from '@/features/ventas/utils/filtrar-envios'
import { prepararAccionEnvio } from '@/features/ventas/utils/preparar-accion-envio'

/** Props de la tabla de envios. */
interface TablaEnviosProps {
  filas: VentaHistorialConsultada[]
  marcaEntrega: PropiedadesMarcaEntregaEnvios
  detalles: PropiedadesDetallesEnvios
  /** Fecha de hoy en Argentina como AAAA-MM-DD: de ahi salen "Hoy" y cual esta atrasado. */
  hoy: string
  onVerDetalle: (idVenta: number) => void
}

/**
 * Los envios en una sola tabla (desde xl), como las demas del sistema: el encabezado una vez y una fila por envio con
 * entrega, destinatario y direccion, telefono, que lleva, medio y accion. Toda la fila abre el detalle de la venta,
 * salvo sus propios botones.
 */
export function TablaEnvios({ filas, marcaEntrega, detalles, hoy, onVerDetalle }: TablaEnviosProps) {
  return (
    <Card className="gap-0 overflow-clip p-0">
      <div role="table" aria-label="Envíos, del más próximo al más lejano" className="text-cuerpo">
        <div
          role="row"
          className={cn(
            CLASE_COLUMNAS_ENVIOS,
            CLASE_ENCABEZADO_TABLA,
            'min-h-control border-b pr-interno pl-contorno font-medium text-texto-suave',
          )}
        >
          <span role="columnheader">Entrega</span>
          <span role="columnheader">Entregar a</span>
          <span role="columnheader">Teléfono</span>
          <span role="columnheader">Lleva</span>
          <span role="columnheader">Medio</span>
          <span role="columnheader">
            <span className="sr-only">Acción</span>
          </span>
          <span role="columnheader">
            <span className="sr-only">Detalle</span>
          </span>
        </div>

        {filas.map((fila) => (
          <div
            key={fila.idVenta}
            role="row"
            onClick={(evento) => {
              if (!esClicEnControl(evento)) onVerDetalle(fila.idVenta)
            }}
            className={cn(CLASE_COLUMNAS_ENVIOS, CLASE_FILA_TABLA_TOCABLE, 'border-b pr-interno pl-contorno')}
          >
            <div role="cell">
              <FranjaEnvio fila={fila} atrasado={esEnvioAtrasado(fila, hoy)} hoy={hoy} />
            </div>
            <div role="cell">
              <DestinatarioDireccionEnvio
                estado={detalles.detallePorVenta[fila.idVenta]}
                onReintentar={() => detalles.onReintentar(fila.idVenta)}
              />
            </div>
            <div role="cell">
              <TelefonoEnvio estado={detalles.detallePorVenta[fila.idVenta]} />
            </div>
            <div role="cell">
              <ProductosFilaEnvio fila={fila} detalles={detalles} />
            </div>
            <div role="cell">
              <MedioEnvio fila={fila} />
            </div>
            <div role="cell">
              <AccionEntregaEnvio {...prepararAccionEnvio(fila, marcaEntrega)} />
            </div>
            <div role="cell">
              <BotonVerDetalleEnvio
                numeroComprobante={fila.numeroComprobante}
                onVerDetalle={() => onVerDetalle(fila.idVenta)}
              />
            </div>
          </div>
        ))}
      </div>
    </Card>
  )
}
