import { useCallback, useEffect, useRef, useState } from 'react'
import { TriangleAlert } from 'lucide-react'
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert'
import { Button } from '@/components/ui/button'
import { Separator } from '@/components/ui/separator'
import {
  Dialog,
  DialogBody,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog'
import { Skeleton } from '@/components/ui/skeleton'
import { AccionesVentaHistorial } from '@/features/ventas/components/acciones-venta-historial'
import { BotonesEnvioComprobante } from '@/features/ventas/components/botones-envio-comprobante'
import { DatosVentaComprobante } from '@/features/ventas/components/datos-venta-comprobante'
import { EncabezadoComprobante } from '@/features/ventas/components/encabezado-comprobante'
import { PieTotalesComprobante } from '@/features/ventas/components/pie-totales-comprobante'
import { SeccionComprobante } from '@/features/ventas/components/seccion-comprobante'
import { SeccionEntregaEnvio } from '@/features/ventas/components/seccion-entrega-envio'
import { SeccionProductosComprobante } from '@/features/ventas/components/seccion-productos-comprobante'
import { TablaMediosPagoComprobante } from '@/features/ventas/components/tabla-medios-pago-comprobante'
import { VistaComprobanteCobro } from '@/features/ventas/deudores/components/vista-comprobante-cobro'
import type { PropiedadesComprobanteCobro } from '@/features/ventas/deudores/types/cobro-deudor'
import { PagosAnuladosFiado } from '@/features/ventas/deudores/components/pagos-anulados-fiado'
import { PagosFiadoDetalle } from '@/features/ventas/deudores/components/pagos-fiado-detalle'
import { construirPieTotales } from '@/features/ventas/utils/construir-pie-totales-comprobante'
import { AvisoFiadoSaldado } from '@/features/ventas/components/aviso-fiado-saldado'
import { AvisoVentanaVenta } from '@/features/ventas/components/aviso-ventana-venta'
import { AccionDeudaFiado } from '@/features/ventas/deudores/components/accion-deuda-fiado'
import { InsigniaEstadoVenta } from '@/features/ventas/components/insignia-estado-venta'
import type {
  EstadoDetalleVenta,
  PropiedadesAccionesVenta,
  PropiedadesMarcaEntrega,
} from '@/features/ventas/types/historial'
import {
  construirEnlaceMail,
  construirEnlaceWhatsApp,
} from '@/features/ventas/utils/construir-enlaces-comprobante'
import { convertirVentaAComprobante } from '@/features/ventas/utils/convertir-venta-a-comprobante'
import { describirEntrega, describirOrigen } from '@/features/ventas/utils/describir-origen-entrega'
import { describirEstadoEntrega } from '@/features/ventas/utils/describir-estado-entrega'
import { listarDatosEnvio } from '@/features/ventas/utils/listar-datos-envio'
import { listarDatosInternosEnvio } from '@/features/ventas/utils/listar-datos-internos-envio'
import { seRevirtioLaCaja } from '@/features/ventas/utils/se-revirtio-la-caja'
import { describirClienteVenta } from '@/features/ventas/utils/describir-cliente-fiado'
import { describirFechaHoraYUsuario } from '@/features/ventas/utils/describir-fecha-hora-y-usuario'

/** Props de la ventana con el detalle de una venta. */
interface DetalleVentaHistorialProps {
  /** null mientras el ventana esta cerrada. */
  detalle: EstadoDetalleVenta | null
  acciones: PropiedadesAccionesVenta
  /** Marcar la entrega de un envio. Sin esto no se dibuja la seccion de entrega (la ficha del deudor no la tiene). */
  marcaEntrega?: PropiedadesMarcaEntrega
  /** false en la ficha del deudor: "Ver deuda" llevaria a donde ya se esta. */
  conAccionDeuda?: boolean
  onCerrar: () => void
  /** Cierra todo cuando se esta viendo el comprobante de un cobro. */
  onCerrarConCobro: () => void
  onReintentar: () => void
  /** El comprobante de cobro que se abre desde los pagos de un fiado, en esta misma ventana. */
  cobro: PropiedadesComprobanteCobro
}

export function DetalleVentaHistorial({
  detalle,
  acciones,
  marcaEntrega,
  conAccionDeuda = true,
  onCerrar,
  onCerrarConCobro,
  onReintentar,
  cobro,
}: DetalleVentaHistorialProps) {
  // Solo de presentacion: hasta donde se habia bajado en la venta, para volver al mismo lugar desde un cobro
  // En que venta se desplegaron los pagos anulados: al volver de un comprobante siguen desplegados
  const [ventaConAnuladosAbiertos, setVentaConAnuladosAbiertos] = useState<number | null>(null)
  const posicionVenta = useRef(0)
  const volverALaPosicion = useCallback((cuerpo: HTMLDivElement | null) => {
    if (cuerpo !== null) cuerpo.scrollTop = posicionVenta.current
  }, [])
  const sinVenta = detalle === null
  useEffect(() => {
    if (sinVenta) posicionVenta.current = 0
  }, [sinVenta])

  return (
    <Dialog
      open={detalle !== null}
      onOpenChange={(abierto) => {
        if (abierto) return
        if (cobro.estado === null) onCerrar()
        else onCerrarConCobro()
      }}
    >
      <DialogContent className="sm:max-w-2xl">
        {detalle?.tipo === 'cargando' && (
          // El mismo encabezado que ya cargado, con el numero y el estado por llegar: al llegar no cambia de nombre
          <DialogBody role="status" aria-busy="true">
            <div className="flex flex-col gap-1 pr-14">
              <DialogDescription>Comprobante</DialogDescription>
              <DialogTitle className="sr-only">Cargando el comprobante</DialogTitle>
              <Skeleton className="h-7 w-44" />
              <Skeleton className="mt-1 h-5 w-28" />
            </div>
            <Skeleton className="h-24 w-full" />
            <Skeleton className="h-40 w-full" />
            <Skeleton className="h-24 w-full" />
          </DialogBody>
        )}

        {detalle?.tipo === 'error' && (
          <>
            <DialogHeader>
              <DialogTitle>Comprobante</DialogTitle>
              <DialogDescription>No se pudo mostrar la venta.</DialogDescription>
            </DialogHeader>
            <DialogBody>
              <Alert variant="destructive" className="items-center">
                <TriangleAlert aria-hidden="true" />
                <AlertTitle>No se pudo cargar el comprobante</AlertTitle>
                <AlertDescription>
                  <p>{detalle.mensaje}</p>
                  <Button
                    type="button"
                    variant="outline"
                    className="mt-2 text-texto-principal"
                    onClick={onReintentar}
                  >
                    Reintentar
                  </Button>
                </AlertDescription>
              </Alert>
            </DialogBody>
          </>
        )}

        {detalle?.tipo === 'listo' && cobro.estado !== null && (
          <VistaComprobanteCobro
            estado={cobro.estado}
            numeroComprobanteVenta={detalle.venta.numeroComprobante}
            onVolver={cobro.cerrar}
            onReintentar={cobro.reintentar}
            desfaseServidorMilisegundos={cobro.desfaseServidorMilisegundos}
            onAnulado={cobro.alAnular}
          />
        )}

        {detalle?.tipo === 'listo' && cobro.estado === null && (() => {
          const { venta, fila } = detalle
          const comprobante = convertirVentaAComprobante(venta)
          const anulada = venta.estado === 'ANULADA'
          const cliente = describirClienteVenta(venta)
          const anuladaSinPagos = anulada && venta.pagos.length === 0 && venta.pagosFiado.length === 0
          // Un fiado, deba o ya este saldado (por cobros o con Liquidar Fiado): sus pagos son siempre la misma lista
          const fiadoConCobros =
            comprobante.estado === 'fiado-saldado' ||
            venta.pagosFiado.length > 0 ||
            (venta.estado === 'PENDIENTE_PAGO' && venta.deudor !== null)
          const anulados = {
            abierto: ventaConAnuladosAbiertos === venta.idVenta,
            onAlternar: () => setVentaConAnuladosAbiertos((actual) => (actual === venta.idVenta ? null : venta.idVenta)),
          }
          const pie = construirPieTotales(comprobante)
          const conVerDeuda = conAccionDeuda && fila.estado === 'PENDIENTE_PAGO' && fila.deudor !== null

          return (
            <>
              <DialogBody
                ref={volverALaPosicion}
                onScroll={(evento) => {
                  posicionVenta.current = evento.currentTarget.scrollTop
                }}
              >
                {/* --- ENCABEZADO: VA DENTRO DEL SCROLL --- */}
                {/* Se mueve con el contenido en lugar de quedar fijo y ocupar espacio */}
                <EncabezadoComprobante enVentana numeroComprobante={venta.numeroComprobante}>
                  <InsigniaEstadoVenta estado={venta.estado} />
                  <AvisoFiadoSaldado venta={venta} />
                </EncabezadoComprobante>

                {/* Sin titulo: que esta anulada ya lo dice el estado, justo arriba. Aca va lo que paso con ella */}
                {anulada && (
                  <Alert role="status">
                    <AlertDescription>
                      <p>Se repuso el stock{seRevirtioLaCaja(venta) ? ' y se revirtió la caja.' : '.'}</p>
                      {venta.anulacion && (
                        <dl className="mt-1 grid gap-1.5 text-cuerpo text-texto-principal">
                          <div>
                            <dt className="text-texto-suave">Motivo</dt>
                            <dd className="font-medium wrap-break-word">{venta.anulacion.motivo}</dd>
                          </div>
                          <div>
                            <dt className="text-texto-suave">Anulada</dt>
                            <dd className="font-medium tabular-nums">
                              {describirFechaHoraYUsuario(venta.anulacion.fechaHora, venta.anulacion.nombreUsuario)}
                            </dd>
                          </div>
                        </dl>
                      )}
                    </AlertDescription>
                  </Alert>
                )}

                {/* --- DATOS DE LA VENTA --- */}
                <DatosVentaComprobante
                  fechaVenta={venta.fechaHora}
                  fechaPago={venta.fechaHoraPago}
                  origen={describirOrigen(venta.origen)}
                  entrega={describirEntrega(venta.modalidadEntrega)}
                  vendedor={venta.vendedor.nombre}
                  cliente={cliente}
                  datosEnvio={[
                    ...listarDatosEnvio(venta.modalidadEntrega === 'ENVIO', venta),
                    ...listarDatosInternosEnvio(venta.modalidadEntrega === 'ENVIO', venta),
                  ]}
                />

                <Separator />

                {/* --- PRODUCTOS, CON SU TOTAL --- */}
                <SeccionProductosComprobante
                  detalles={comprobante.detalles}
                  pie={<PieTotalesComprobante filas={pie.filas} total={pie.total} />}
                />

                <Separator />

                {/* --- PAGOS: LO QUE SE PAGO, Y EN UN FIADO TAMBIEN LO QUE FALTA --- */}
                <SeccionComprobante idTitulo="titulo-pagos" titulo="Pagos">
                  {anuladaSinPagos ? (
                    <p className="text-texto-suave">Se anuló antes de cobrarse: no pasó por la caja.</p>
                  ) : anulada && venta.pagosFiado.length > 0 ? (
                    <>
                      <p className="text-texto-suave">
                        {seRevirtioLaCaja(venta)
                          ? 'Al anular la venta se revirtieron sus pagos.'
                          : 'Sus pagos ya estaban anulados: no quedaba nada en la caja.'}
                      </p>
                      <PagosAnuladosFiado
                        pagos={venta.pagosFiado.map((pago) => ({ ...pago, anulado: true }))}
                        despliegue={anulados}
                        onVerCobro={cobro.abrir}
                      />
                    </>
                  ) : fiadoConCobros ? (
                    <PagosFiadoDetalle venta={venta} anulados={anulados} onVerCobro={cobro.abrir} />
                  ) : comprobante.estado === 'completada' ? (
                    <TablaMediosPagoComprobante pagos={comprobante.pagos} montoYaVisible />
                  ) : (
                    <p className="text-texto-suave">Todavía no se registró ningún pago.</p>
                  )}
                </SeccionComprobante>

                {/* --- ENTREGA DEL ENVIO: PENDIENTE O ENTREGADO, Y MARCARLO --- */}
                {marcaEntrega !== undefined && describirEstadoEntrega(venta) !== null && (
                  <>
                    <Separator />
                    <SeccionEntregaEnvio venta={venta} marcaEntrega={marcaEntrega} />
                  </>
                )}

                {/* --- ENVIO DEL COMPROBANTE --- */}
                {!anulada && (
                  <>
                    <Separator />
                    <SeccionComprobante idTitulo="titulo-envio" titulo="Enviar comprobante">
                      <div className="flex gap-2">
                        <BotonesEnvioComprobante
                          enlaceWhatsApp={construirEnlaceWhatsApp(comprobante)}
                          enlaceMail={construirEnlaceMail(comprobante)}
                          variante="compacta"
                        />
                      </div>
                    </SeccionComprobante>
                  </>
                )}
              </DialogBody>

              {/* --- ACCIONES --- */}
              {/* Sin nada que hacer (plazo vencido y no es un fiado), el pie no se muestra */}
              {(fila.ventanaVigente || conVerDeuda) && (
                // Mobile: el aviso arriba y todos los botones en una sola fila. Desde sm: aviso a la izquierda y botones a la derecha
                <DialogFooter className="flex-col sm:flex-row sm:items-center sm:justify-between">
                  <AvisoVentanaVenta fila={fila} />
                  <div className="flex gap-2 sm:ml-auto">
                    {conVerDeuda && (
                      <AccionDeudaFiado fila={fila} className="min-w-0 shrink flex-1 px-2 sm:flex-none sm:px-4" />
                    )}
                    <AccionesVentaHistorial fila={fila} acciones={acciones} />
                  </div>
                </DialogFooter>
              )}
            </>
          )
        })()}
      </DialogContent>
    </Dialog>
  )
}
