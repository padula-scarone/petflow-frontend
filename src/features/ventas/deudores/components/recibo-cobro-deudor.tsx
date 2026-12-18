import type { ReactNode } from 'react'
import { Alert, AlertDescription } from '@/components/ui/alert'
import { Card } from '@/components/ui/card'
import { Separator } from '@/components/ui/separator'
import { formatearMoneda, formatearMonedaConSigno } from '@/lib/formatear-moneda'
import { cn } from '@/lib/utils'
import { DatoComprobante, DatosComprobante } from '@/features/ventas/components/datos-comprobante'
import { EncabezadoComprobante } from '@/features/ventas/components/encabezado-comprobante'
import { InsigniaEstado } from '@/features/ventas/components/insignia-estado'
import { PRESENTACION_COBRO_ANULADO, PRESENTACION_COBRO_COBRADO } from '@/features/ventas/deudores/config/estados-cobro'
import { InsigniaEstadoVenta } from '@/features/ventas/components/insignia-estado-venta'
import { PieTotalesComprobante, type FilaPieTotales } from '@/features/ventas/components/pie-totales-comprobante'
import { SeccionComprobante } from '@/features/ventas/components/seccion-comprobante'
import {
  CabeceraTablaComprobante,
  RenglonesTablaComprobante,
  RenglonTablaComprobante,
} from '@/features/ventas/components/tabla-comprobante'
import { TablaMediosPagoComprobante } from '@/features/ventas/components/tabla-medios-pago-comprobante'
import type { ReciboCobroMostrable } from '@/features/ventas/deudores/types/cobro-deudor'
import { formatearFechaHora } from '@/lib/formatear-fecha-hora'
import { describirFechaHoraYUsuario } from '@/features/ventas/utils/describir-fecha-hora-y-usuario'

/** Props del contenido del comprobante consolidado de un cobro. */
interface ContenidoReciboCobroProps {
  recibo: ReciboCobroMostrable
  /** true: dentro de una ventana, donde el numero es su titulo. */
  enVentana?: boolean
}

/** Props de la tarjeta del comprobante consolidado de un cobro. */
interface TarjetaReciboCobroDeudorProps {
  recibo: ReciboCobroMostrable
  /** Lo que va al final de la tarjeta. */
  children?: ReactNode
}

/** Columnas de los fiados abonados: desde sm, tres; en celular, el comprobante y el monto arriba y el estado debajo. */
const COLUMNAS_CON_ESTADO = 'grid grid-cols-[minmax(0,1fr)_auto] sm:grid-cols-[minmax(0,1fr)_11rem_8rem]'
/** Un cobro ya guardado no dice como quedo cada fiado: sin columna de estado. */
const COLUMNAS_SIN_ESTADO = 'grid grid-cols-[minmax(0,1fr)_auto] sm:grid-cols-[minmax(0,1fr)_8rem]'

/** Describe un porcentaje con signo, por ejemplo "−10 %" o "+15 %". */
function describirPorcentaje(porcentaje: number) {
  return `${porcentaje < 0 ? '−' : '+'}${Math.abs(porcentaje)} %`
}

/**
 * Comprobante consolidado de un cobro: un solo comprobante para todos los fiados que se cobraron, con su propio numero.
 * Mismas secciones que los demas: datos, los fiados abonados con su total, y los pagos con lo que queda debiendo la persona.
 */
export function ContenidoReciboCobro({ recibo, enVentana = false }: ContenidoReciboCobroProps) {
  const conEstado = recibo.fiadosAbonados.every((fiado) => fiado.estadoResultante !== undefined)
  const columnas = conEstado ? COLUMNAS_CON_ESTADO : COLUMNAS_SIN_ESTADO
  // El total cobrado incluye el recargo o descuento de cada medio: si lo hay, se muestra antes del total
  const ajustesMedios = recibo.pagos.filter((pago) => pago.montoAjuste !== 0)
  const filasAjustes: FilaPieTotales[] =
    ajustesMedios.length === 0
      ? []
      : [
          { etiqueta: 'Abonado a los fiados', importe: formatearMoneda(recibo.montoAbonado) },
          ...ajustesMedios.map((pago) => ({
            etiqueta: `${pago.montoAjuste < 0 ? 'Descuento' : 'Recargo'} ${pago.nombreMedioPago}`,
            nota: describirPorcentaje(pago.porcentajeAjuste),
            importe: formatearMonedaConSigno(pago.montoAjuste),
          })),
        ]

  const anulacion = recibo.anulacion ?? null
  // Una venta anulada despues devuelve su parte: se resta del total. Un cobro anulado entero muestra lo que fue
  const revertido = anulacion === null ? (recibo.montoRevertido ?? 0) : 0
  const filasPie: FilaPieTotales[] =
    revertido === 0
      ? filasAjustes
      : [
          ...(filasAjustes.length > 0
            ? filasAjustes
            : [{ etiqueta: 'Cobrado', importe: formatearMoneda(recibo.montoTotalCobrado) }]),
          { etiqueta: 'Revertido por venta anulada', importe: formatearMonedaConSigno(-revertido) },
        ]

  // Con un solo fiado y sin nada revertido, lo abonado es lo que dice el total (o el desglose): no se repite
  const unSoloImporte = recibo.fiadosAbonados.length === 1 && !recibo.fiadosAbonados[0].anulado && revertido === 0

  return (
    <>
      <EncabezadoComprobante enVentana={enVentana} numeroComprobante={recibo.numeroRecibo}>
        <InsigniaEstado presentacion={anulacion === null ? PRESENTACION_COBRO_COBRADO : PRESENTACION_COBRO_ANULADO} />
      </EncabezadoComprobante>

      {anulacion !== null && (
        <Alert role="status">
          <AlertDescription>
            <p>Este cobro no cuenta: se revirtió la caja.</p>
            <dl className="mt-1 grid gap-1.5 text-cuerpo text-texto-principal">
              <div>
                <dt className="text-texto-suave">Motivo</dt>
                <dd className="font-medium wrap-break-word">{anulacion.motivo}</dd>
              </div>
              <div>
                <dt className="text-texto-suave">Anulado</dt>
                <dd className="font-medium tabular-nums">
                  {describirFechaHoraYUsuario(anulacion.fechaHora, anulacion.nombreUsuario)}
                </dd>
              </div>
            </dl>
          </AlertDescription>
        </Alert>
      )}

      <DatosComprobante>
        <DatoComprobante etiqueta="Fecha" ancho>
          {formatearFechaHora(recibo.fechaHora)}
        </DatoComprobante>
        <DatoComprobante etiqueta="Deudor">{recibo.deudor.nombreCompleto}</DatoComprobante>
        <DatoComprobante etiqueta="Vendedor">{recibo.nombreVendedor}</DatoComprobante>
      </DatosComprobante>

      <Separator />

      {/* --- FIADOS ABONADOS, CON LO COBRADO COMO PIE --- */}
      <SeccionComprobante idTitulo="titulo-fiados-abonados" titulo={unSoloImporte ? 'Fiado abonado' : 'Fiados abonados'}>
        {/* Con un solo fiado no hay tabla: basta con decir cual, y el importe es el Total */}
        {unSoloImporte ? (
          <DatosComprobante>
            <DatoComprobante etiqueta="Comprobante">{recibo.fiadosAbonados[0].numeroComprobante}</DatoComprobante>
            {recibo.fiadosAbonados[0].estadoResultante !== undefined && (
              <DatoComprobante etiqueta="Estado">
                <InsigniaEstadoVenta estado={recibo.fiadosAbonados[0].estadoResultante} />
                {recibo.fiadosAbonados[0].estadoResultante === 'PENDIENTE_PAGO' && (
                  <span className="block text-auxiliar font-normal text-texto-suave tabular-nums">
                    Falta {formatearMoneda(recibo.fiadosAbonados[0].montoFaltanteResultante ?? 0)}
                  </span>
                )}
              </DatoComprobante>
            )}
          </DatosComprobante>
        ) : (
          <div className="flex flex-col">
            <CabeceraTablaComprobante aria-hidden="true" className={cn(columnas, 'gap-x-interno')}>
              <span>Comprobante</span>
              {conEstado && <span className="hidden sm:block">Estado</span>}
              <span className="text-right">Abonado</span>
            </CabeceraTablaComprobante>
            <RenglonesTablaComprobante>
              {recibo.fiadosAbonados.map((fiado) => (
                <RenglonTablaComprobante key={fiado.idVenta} className={cn(columnas, 'items-baseline gap-x-interno gap-y-1')}>
                  <span className="font-medium tabular-nums">
                    {fiado.numeroComprobante}
                    {anulacion === null && fiado.anulado && (
                      <span className="block text-auxiliar font-normal text-texto-suave">Venta anulada</span>
                    )}
                  </span>
                  {fiado.estadoResultante !== undefined && (
                    <span className="order-last col-span-2 flex flex-wrap items-baseline gap-x-interno sm:order-none sm:col-span-1">
                      <InsigniaEstadoVenta estado={fiado.estadoResultante} />
                      {fiado.estadoResultante === 'PENDIENTE_PAGO' && (
                        <span className="text-auxiliar text-texto-suave tabular-nums">
                          Falta {formatearMoneda(fiado.montoFaltanteResultante ?? 0)}
                        </span>
                      )}
                    </span>
                  )}
                  <span
                    className={cn('text-right font-bold whitespace-nowrap tabular-nums', fiado.anulado && 'font-normal line-through')}
                  >
                    {formatearMoneda(fiado.montoAbonado)}
                  </span>
                </RenglonTablaComprobante>
              ))}
            </RenglonesTablaComprobante>
          </div>
        )}
        <PieTotalesComprobante filas={filasPie} total={formatearMoneda(recibo.montoTotalCobrado - revertido)} sinTabla={unSoloImporte} />
      </SeccionComprobante>

      <Separator />

      {/* --- PAGOS: CON QUE SE COBRO Y QUE QUEDA DEBIENDO LA PERSONA --- */}
      <SeccionComprobante idTitulo="titulo-pagos" titulo="Pagos">
        <TablaMediosPagoComprobante pagos={recibo.pagos} montoYaVisible />
        {recibo.saldoRestanteDeudor !== undefined && (
          <DatosComprobante>
            <DatoComprobante etiqueta="Saldo restante del deudor" ancho destacado>
              {formatearMoneda(recibo.saldoRestanteDeudor)}
            </DatoComprobante>
          </DatosComprobante>
        )}
      </SeccionComprobante>
    </>
  )
}

/** El comprobante de un cobro dentro de una tarjeta, para la pantalla que sigue a un cobro registrado. */
export function TarjetaReciboCobroDeudor({ recibo, children }: TarjetaReciboCobroDeudorProps) {
  return (
    <Card className="gap-bloque p-contorno">
      <ContenidoReciboCobro recibo={recibo} />
      {children}
    </Card>
  )
}
