import { Card } from '@/components/ui/card'
import { BotonEntregaEnvio, InsigniaEntregaEnvio } from '@/features/ventas/components/accion-entrega-envio'
import { BotonVerDetalleEnvio } from '@/features/ventas/components/boton-ver-detalle-envio'
import { ProductosFilaEnvio, TextoMedioEnvio } from '@/features/ventas/components/celdas-envio'
import { ContenidoRegistroLista } from '@/features/ventas/components/contenido-registro-lista'
import {
  DestinatarioEnvio,
  DireccionEnvio,
  NotaEnvio,
} from '@/features/ventas/components/destinatario-direccion-envio'
import {
  DiaEntregaEnvio,
  HorarioEntregaEnvio,
  InsigniaAtrasadoEnvio,
} from '@/features/ventas/components/franja-envio'
import { BotonWhatsAppEnvio, TextoTelefonoEnvio } from '@/features/ventas/components/telefono-envio'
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
 * la seccion abre el detalle, salvo sus botones. Cada una tiene la forma de todos los registros de celular
 * (`ContenidoRegistroLista`): el dia arriba, sus datos (horario, direccion en negrita, a quien, telefono, medio, venta y
 * nota) con las etiquetas a la derecha, los productos en un bloque propio y los botones al pie.
 */
export function TarjetasEnvios({ filas, marcaEntrega, detalles, hoy, onVerDetalle }: TarjetasEnviosProps) {
  return (
    // Antes de lg no hay tarjetas: cada envio es una seccion plana de borde a borde, separada por una linea (CLAUDE.md,
    // "Pantallas en Celular"). Desde lg vuelven las tarjetas, en dos columnas
    <ul className="grid grid-cols-1 gap-interno max-lg:gap-0 lg:grid-cols-2">
      {filas.map((fila) => {
        const estadoDetalle = detalles.detallePorVenta[fila.idVenta]
        const accion = prepararAccionEnvio(fila, marcaEntrega)

        return (
          <li key={fila.idVenta} className="secciones-planas secciones-compactas min-w-0">
            <Card
              onClick={(evento) => {
                if (!esClicEnControl(evento)) onVerDetalle(fila.idVenta)
              }}
              className="h-full cursor-pointer gap-1 p-contorno lg:[@media(hover:hover)]:hover:bg-fondo-hover/50"
            >
              <ContenidoRegistroLista
                titulo={<DiaEntregaEnvio fila={fila} hoy={hoy} />}
                extremo={
                  <BotonVerDetalleEnvio
                    numeroComprobante={fila.numeroComprobante}
                    onVerDetalle={() => onVerDetalle(fila.idVenta)}
                    pequeno
                  />
                }
                etiquetas={
                  <>
                    {esEnvioAtrasado(fila, hoy) && <InsigniaAtrasadoEnvio />}
                    <InsigniaEntregaEnvio fila={fila} />
                  </>
                }
                datos={
                  <>
                    <HorarioEntregaEnvio fila={fila} />
                    <DireccionEnvio estado={estadoDetalle} onReintentar={() => detalles.onReintentar(fila.idVenta)} />
                    <DestinatarioEnvio estado={estadoDetalle} />
                    <TextoTelefonoEnvio estado={estadoDetalle} />
                    <TextoMedioEnvio fila={fila} />
                    <p>{fila.numeroComprobante}</p>
                    <NotaEnvio estado={estadoDetalle} />
                  </>
                }
                elementos={<ProductosFilaEnvio fila={fila} detalles={detalles} />}
                botones={
                  <>
                    <BotonWhatsAppEnvio estado={estadoDetalle} className="min-w-0 flex-1" />
                    <BotonEntregaEnvio {...accion} className="min-w-0 flex-1" />
                  </>
                }
              />
            </Card>
          </li>
        )
      })}
    </ul>
  )
}
