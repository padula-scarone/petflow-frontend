import { CampoFiltroComprobante } from '@/features/ventas/components/campo-filtro-comprobante'
import { CampoFiltroTextoEnvio } from '@/features/ventas/components/campo-filtro-texto-envio'
import { EtiquetaFiltro } from '@/features/ventas/components/etiqueta-filtro'
import { FiltroFechaEntregaEnvios } from '@/features/ventas/components/filtro-fecha-entrega-envios'
import { FiltroMedioEnvios } from '@/features/ventas/components/filtro-medio-envios'
import { HojaFiltros } from '@/features/ventas/components/hoja-filtros'
import type { EnviosVentasProps } from '@/features/ventas/types/envios'
import { contarFiltrosEnvios } from '@/features/ventas/utils/contar-filtros-envios'

/** Props de la hoja de filtros de Envios en celular. */
type HojaFiltrosEnviosProps = Pick<
  EnviosVentasProps,
  | 'vista'
  | 'filtros'
  | 'cantidadEnVista'
  | 'textoEnvio'
  | 'numeroComprobante'
  | 'onCambiarFiltros'
  | 'onCambiarTextoEnvio'
  | 'onCambiarNumeroComprobante'
  | 'onLimpiarFiltros'
>

/**
 * Celular: lo que no esta en la fila fija (que envios ver) dentro de la hoja de filtros, cada uno con su etiqueta: fecha
 * de entrega, medio, destinatario o calle y numero de comprobante. Los atajos de la fecha dependen de la vista: pendientes o entregados.
 */
export function HojaFiltrosEnvios({
  vista,
  filtros,
  cantidadEnVista,
  textoEnvio,
  numeroComprobante,
  onCambiarFiltros,
  onCambiarTextoEnvio,
  onCambiarNumeroComprobante,
  onLimpiarFiltros,
}: HojaFiltrosEnviosProps) {
  return (
    <HojaFiltros
      cantidadFiltrosActivos={contarFiltrosEnvios(vista, filtros, textoEnvio, numeroComprobante)}
      totalResultados={cantidadEnVista}
      sustantivoSingular="envío"
      sustantivoPlural="envíos"
      onLimpiarFiltros={onLimpiarFiltros}
    >
      <div className="flex flex-col gap-1.5">
        <EtiquetaFiltro variante="hoja" idCampo="hoja-envios-fecha">
          Fecha de entrega
        </EtiquetaFiltro>
        <FiltroFechaEntregaEnvios
          vista={vista}
          filtro={filtros.fecha}
          className="md:w-full"
          onCambiarFiltro={(fecha) => onCambiarFiltros({ fecha })}
        />
      </div>

      {/* Sin etiqueta aparte: el propio selector ya dice "Medio" antes del valor */}
      <FiltroMedioEnvios
        medio={filtros.medio}
        className="md:w-full"
        onCambiarMedio={(medio) => onCambiarFiltros({ medio })}
      />

      <div className="flex flex-col gap-1.5">
        <EtiquetaFiltro variante="hoja" idCampo="hoja-envios-texto">
          Destinatario o calle
        </EtiquetaFiltro>
        <CampoFiltroTextoEnvio
          idCampo="hoja-envios-texto"
          textoEnvio={textoEnvio}
          onCambiarTextoEnvio={onCambiarTextoEnvio}
        />
      </div>

      <div className="flex flex-col gap-1.5">
        <EtiquetaFiltro variante="hoja" idCampo="hoja-envios-comprobante">
          N.º de comprobante
        </EtiquetaFiltro>
        <CampoFiltroComprobante
          idCampo="hoja-envios-comprobante"
          numeroComprobante={numeroComprobante}
          onCambiarNumeroComprobante={onCambiarNumeroComprobante}
        />
      </div>
    </HojaFiltros>
  )
}
