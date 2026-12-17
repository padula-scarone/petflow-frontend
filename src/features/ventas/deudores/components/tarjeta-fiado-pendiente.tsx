import { useEffect, useRef } from 'react'
import { Card } from '@/components/ui/card'
import { Checkbox } from '@/components/ui/checkbox'
import { formatearFecha } from '@/lib/formatear-fecha-hora'
import { formatearMoneda } from '@/lib/formatear-moneda'
import { BotonVerVenta } from '@/features/ventas/deudores/components/boton-ver-venta'
import { CampoMontoFiado } from '@/features/ventas/deudores/components/campo-monto-fiado'
import { InsigniaEstado } from '@/features/ventas/components/insignia-estado'
import { PRESENTACION_ESTADO_DEUDOR } from '@/features/ventas/deudores/config/estados-deudor'
import { describirFechaEstimada } from '@/features/ventas/deudores/utils/fechas-estimadas'
import type { FilaFiadoSeleccionable } from '@/features/ventas/deudores/types/cobro-deudor'
import { tocarFilaParaElegir } from '@/features/ventas/deudores/utils/tocar-fila-para-elegir'

/** Props de la tarjeta de un fiado pendiente (mobile y pantallas medianas). */
interface TarjetaFiadoPendienteProps {
  fila: FilaFiadoSeleccionable
  onAlternarFiado: (idVenta: number) => void
  onCambiarMontoFiado: (idVenta: number, monto: number | null) => void
  onVerVenta: (idVenta: number) => void
}

/**
 * Tarjeta de un fiado: tocarla (o tildar la casilla) lo elige para cobrar, y aparece el monto a cobrar para poder
 * bajarlo.
 */
export function TarjetaFiadoPendiente({
  fila,
  onAlternarFiado,
  onCambiarMontoFiado,
  onVerVenta,
}: TarjetaFiadoPendienteProps) {
  const { fiado } = fila
  const referencia = useRef<HTMLDivElement>(null)

  // El fiado que llego desde "Ver deuda" se lleva a la vista
  useEffect(() => {
    if (fila.resaltado) referencia.current?.scrollIntoView({ block: 'center' })
  }, [fila.resaltado])

  return (
    <Card
      ref={referencia}
      className="h-full min-w-0 cursor-pointer gap-1 p-contorno [@media(hover:hover)]:hover:bg-fondo-hover/50"
      onClick={(evento) => tocarFilaParaElegir(evento, () => onAlternarFiado(fiado.idVenta))}
    >
      {/* --- CASILLA, COMPROBANTE, FECHA Y LO QUE FALTA --- */}
      {/* Todo el encabezado es un label: tocar el comprobante tilda el fiado, con un area de al menos 44 px */}
      <label className="flex min-h-11 cursor-pointer items-start gap-interno">
        <Checkbox
          checked={fila.seleccionado}
          aria-label={`Cobrar el fiado ${fiado.numeroComprobante}`}
          onCheckedChange={() => onAlternarFiado(fiado.idVenta)}
        />
        <span className="min-w-0 flex-1">
          <span className="flex flex-wrap items-baseline justify-between gap-x-interno">
            <span className="font-bold tabular-nums">{fiado.numeroComprobante}</span>
            <span className="ml-auto text-cuerpo whitespace-nowrap">
              Falta <b className="text-cifra-secundaria tabular-nums">{formatearMoneda(fiado.montoFaltante)}</b>
            </span>
          </span>
          <span className="flex min-h-6 items-center justify-between gap-interno">
            <span className="text-cuerpo tabular-nums">{formatearFecha(fiado.fechaHora)}</span>
            {fiado.fechaEstimadaVencida && <InsigniaEstado presentacion={PRESENTACION_ESTADO_DEUDOR.ATRASADO} />}
          </span>
        </span>
      </label>

      {/* --- DATOS, UNO POR RENGLON, Y "VER VENTA" ABAJO A LA DERECHA --- */}
      {/* pl-7: alineados con el comprobante, despues de la casilla y su separacion */}
      <div className="pl-7 text-cuerpo tabular-nums">
        {/* A todo el ancho: con el boton al lado no entraria en un celular angosto */}
        <p>Pago estimado: {describirFechaEstimada(fiado.fechaEstimadaPago)}</p>
        <div className="flex flex-wrap items-end justify-between gap-interno">
          <div>
            <p>Total: {formatearMoneda(fiado.importeAdeudado)}</p>
            <p>Pagado: {formatearMoneda(fiado.montoPagado)}</p>
          </div>
          <BotonVerVenta
            idVenta={fiado.idVenta}
            numeroComprobante={fiado.numeroComprobante}
            onVerVenta={onVerVenta}
            // En un celular de 320 px va sin icono: con el, no entra al lado de los importes
            className="ml-auto max-[22rem]:[&>svg]:hidden"
          />
        </div>
      </div>

      {/* --- MONTO A COBRAR: SOLO EN UN FIADO ELEGIDO --- */}
      {fila.seleccionado && (
        <div data-sin-seleccion className="mt-interno flex items-start justify-between gap-interno pl-7">
          <span className="pt-2 text-cuerpo font-medium">A cobrar</span>
          <CampoMontoFiado
            idCampo={`monto-fiado-tarjeta-${fiado.idVenta}`}
            etiquetaAccesible={`Monto a cobrar del fiado ${fiado.numeroComprobante}`}
            valor={fila.montoACobrar}
            deshabilitado={false}
            error={fila.errorMonto}
            onCambiar={(monto) => onCambiarMontoFiado(fiado.idVenta, monto)}
            className="w-44"
          />
        </div>
      )}
    </Card>
  )
}
