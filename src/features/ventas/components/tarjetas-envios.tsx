import { Card } from '@/components/ui/card'
import { AccionEntregaEnvio } from '@/features/ventas/components/accion-entrega-envio'
import { BotonVerDetalleEnvio } from '@/features/ventas/components/boton-ver-detalle-envio'
import { MedioEnvio, ProductosFilaEnvio } from '@/features/ventas/components/celdas-envio'
import { DestinatarioEnvio, DireccionEnvio, NotaEnvio } from '@/features/ventas/components/destinatario-direccion-envio'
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

/**
 * Los envios hasta xl, donde empieza la tabla: secciones planas con linea en celular y tablet, tarjetas de lg a xl. Toda
 * la seccion abre el detalle, salvo sus botones. Cada una va en bloques separados por aire y sin titulos: el envio (cuando
 * y adonde), el cliente (a quien y como avisarle), los productos y las acciones.
 */
export function TarjetasEnvios({ filas, marcaEntrega, detalles, hoy, onVerDetalle }: TarjetasEnviosProps) {
  return (
    // Antes de lg no hay tarjetas: cada envio es una seccion plana de borde a borde, separada por una linea (CLAUDE.md,
    // "Pantallas en Celular"). Desde lg vuelven las tarjetas, en dos columnas
    <ul className="grid grid-cols-1 gap-interno max-lg:gap-0 lg:grid-cols-2">
      {filas.map((fila) => (
        <li key={fila.idVenta} className="secciones-planas secciones-compactas min-w-0">
          <Card
            onClick={(evento) => {
              if (!esClicEnControl(evento)) onVerDetalle(fila.idVenta)
            }}
            className="h-full cursor-pointer gap-bloque p-contorno lg:[@media(hover:hover)]:hover:bg-fondo-hover/50"
          >
            {/* --- ENVIO: cuando y adonde --- */}
            <div className="flex items-start justify-between gap-interno">
              <div className="flex min-w-0 flex-col gap-interno">
                <FranjaEnvio fila={fila} atrasado={esEnvioAtrasado(fila, hoy)} hoy={hoy} />
                <DireccionEnvio
                  estado={detalles.detallePorVenta[fila.idVenta]}
                  onReintentar={() => detalles.onReintentar(fila.idVenta)}
                />
              </div>
              <BotonVerDetalleEnvio
                numeroComprobante={fila.numeroComprobante}
                onVerDetalle={() => onVerDetalle(fila.idVenta)}
              />
            </div>

            {/* --- CLIENTE: a quien y como avisarle --- */}
            <div className="flex flex-col gap-1">
              <DestinatarioEnvio estado={detalles.detallePorVenta[fila.idVenta]} />
              <TelefonoEnvio estado={detalles.detallePorVenta[fila.idVenta]} />
              <NotaEnvio estado={detalles.detallePorVenta[fila.idVenta]} />
            </div>

            {/* --- PRODUCTOS --- */}
            <ProductosFilaEnvio fila={fila} detalles={detalles} />

            {/* --- ACCIONES: el medio y marcar la entrega --- */}
            <div className="flex flex-col gap-interno">
              <MedioEnvio fila={fila} />
              <AccionEntregaEnvio {...prepararAccionEnvio(fila, marcaEntrega)} />
            </div>
          </Card>
        </li>
      ))}
    </ul>
  )
}
