import { useState } from 'react'
import { Pencil, TriangleAlert } from 'lucide-react'
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert'
import { Button } from '@/components/ui/button'
import { Card } from '@/components/ui/card'
import { formatearFecha } from '@/lib/formatear-fecha-hora'
import { formatearMoneda } from '@/lib/formatear-moneda'
import { BotonConfirmarCobro } from '@/features/ventas/components/boton-confirmar-cobro'
import { AvisoConfirmarCobro } from '@/features/ventas/deudores/components/aviso-confirmar-cobro'
import { EstadoCobertura } from '@/features/ventas/components/estado-cobertura'
import { EstadoMediosPago } from '@/features/ventas/components/estado-medios-pago'
import { PanelFormaPago } from '@/features/ventas/components/panel-forma-pago'
import { ContenedorProductosFiado } from '@/features/ventas/deudores/components/contenedor-productos-fiado'
import { DialogoConfirmarCobroDeudor } from '@/features/ventas/deudores/components/dialogo-confirmar-cobro-deudor'
import { IndicadorEtapasCobro } from '@/features/ventas/deudores/components/indicador-etapas-cobro'
import { PanelResumenCobroDeudor } from '@/features/ventas/deudores/components/panel-resumen-cobro-deudor'
import type { ErrorCobroDeudor, FilaFiadoSeleccionable } from '@/features/ventas/deudores/types/cobro-deudor'
import type { Deudor } from '@/features/ventas/deudores/types/deudor'
import { calcularRestoFiado } from '@/features/ventas/deudores/utils/calcular-resto-fiado'
import { construirPagosCobroDeudor } from '@/features/ventas/deudores/utils/construir-pagos-cobro-deudor'
import type { PropiedadesCobroRegistrarVenta } from '@/features/ventas/types/cobro'

/** Props de la pantalla de cobro de los fiados tildados. */
interface CobroDeudorProps {
  deudor: Deudor
  filasACobrar: FilaFiadoSeleccionable[]
  /** Suma de lo que se abona a los fiados, antes de los ajustes de los medios. */
  totalACobrar: number
  /** El cobro de Registrar Venta, sin descuento manual ni fiado: de el salen los medios y su calculo. */
  propiedadesCobro: PropiedadesCobroRegistrarVenta
  enviando: boolean
  error: ErrorCobroDeudor | null
  /** Registra el cobro; la promesa termina cuando se sabe como salio. */
  onConfirmarCobro: () => Promise<void>
  /** Vuelve a la ficha con lo elegido, para cambiarlo. */
  onVolverALaFicha: () => void
  /** Abandona el cobro: vuelve a la ficha sin ningun fiado elegido. */
  onCancelarCobro: () => void
}

/** Titulo del aviso de rechazo, segun por que el servidor no cobro. */
function describirTituloRechazo(error: ErrorCobroDeudor) {
  switch (error.motivo) {
    case 'FIADO_NO_ENCONTRADO':
    case 'FIADO_NO_PENDIENTE':
      return 'Un fiado cambió'
    case 'MONTO_EXCEDE_FALTA':
      return 'Un monto supera lo que falta'
    case 'SIN_CAJA_ABIERTA':
      return 'No hay una caja abierta'
    case 'COBRO_SIMULTANEO':
      return 'Otro cobro está en curso'
    case 'RESULTADO_INCIERTO':
      return 'No pudimos confirmar el cobro'
    default:
      return 'No se pudo registrar el cobro'
  }
}

/**
 * Cobro de los fiados tildados en la ficha. Es una pantalla y no un dialogo, con la misma forma que el paso de pago
 * de Registrar Venta: a la izquierda que se cobra y con que medio, a la derecha el resumen. Sin descuento manual ni
 * Fiado (el SSOT no los admite al cobrar). Es todo o nada: si falla uno, no se cobra ninguno.
 */
export function CobroDeudor({
  deudor,
  filasACobrar,
  totalACobrar,
  propiedadesCobro,
  enviando,
  error,
  onConfirmarCobro,
  onVolverALaFicha,
  onCancelarCobro,
}: CobroDeudorProps) {
  const { estadoCobro } = propiedadesCobro
  const { resumen, formaPago, puedeConfirmar } = estadoCobro
  // Solo estado de presentacion: si la ventana de confirmacion esta abierta
  const [confirmacionAbierta, setConfirmacionAbierta] = useState(false)
  const abrirConfirmacion = () => setConfirmacionAbierta(true)
  const confirmar = async () => {
    await onConfirmarCobro()
    // Si salio bien, el comprobante reemplaza a esta pantalla; si no, el motivo queda a la vista en ella
    setConfirmacionAbierta(false)
  }
  // Si un fiado cambio o el monto ya no entra, no hay nada que reintentar: se vuelve a la ficha
  const puedeReintentar = error === null || error.reintentable

  return (
    // En celular y tablet va plano, como el cobro de Registrar Venta: sobre el fondo de la pagina, con secciones separadas
    // por lineas y un solo margen de 12 px
    <section className="pantalla-plana flex min-h-full flex-col gap-bloque">
      <IndicadorEtapasCobro etapaActual="cobro" className="max-lg:px-3" />

      <h1 className="text-titulo-pagina font-bold wrap-break-word max-lg:px-1">Cobrar a {deudor.nombreCompleto}</h1>

      <div className="secciones-planas grid gap-bloque max-lg:gap-0 xl:grid-cols-[minmax(0,1fr)_20rem] xl:items-start">
        {/* --- QUE SE COBRA Y CON QUE --- */}
        <div className="secciones-planas flex min-w-0 flex-col gap-bloque max-lg:gap-0">
          <Card className="gap-interno p-contorno">
            <div className="flex items-center justify-between gap-interno">
              <h2 className="min-w-0 text-titulo-seccion font-bold">Fiados a cobrar</h2>
              {/* Como "Editar" en los productos de Registrar Venta. Si un fiado cambio, la salida es "Volver a la ficha" */}
              {puedeReintentar && (
                <Button
                  type="button"
                  variant="outline"
                  aria-label="Editar los fiados a cobrar"
                  className="shrink-0"
                  disabled={enviando}
                  onClick={onVolverALaFicha}
                >
                  <Pencil aria-hidden="true" />
                  Editar
                </Button>
              )}
            </div>
            <ul className="flex flex-col gap-interno text-cuerpo">
              {filasACobrar.map((fila) => (
                <li
                  key={fila.fiado.idVenta}
                  className="flex flex-col gap-1 border-t pt-interno first:border-t-0 first:pt-0"
                >
                  <div className="flex items-start justify-between gap-interno">
                    <p className="min-w-0 tabular-nums">
                      <span className="font-bold">{fila.fiado.numeroComprobante}</span>{' '}
                      {/* Sin punto: el cambio de tono ya separa, y al bajar de renglon el punto quedaba colgado */}
                      <span className="whitespace-nowrap text-texto-suave">{formatearFecha(fila.fiado.fechaHora)}</span>
                    </p>
                    {/* Lo que se cobra y, solo si el fiado sigue abierto, cuanto queda: el total de la venta al lado se
                        leia como si fuera lo que debe */}
                    <p className="flex shrink-0 flex-col items-end whitespace-nowrap tabular-nums">
                      <span className="font-bold">{formatearMoneda(fila.montoACobrar ?? 0)}</span>
                      {calcularRestoFiado(fila) > 0 && (
                        <span className="text-auxiliar">Quedan {formatearMoneda(calcularRestoFiado(fila))}</span>
                      )}
                    </p>
                  </div>
                  {/* Debajo y a todo el ancho: al lado del importe se partia en dos renglones */}
                  <ContenedorProductosFiado
                    idVenta={fila.fiado.idVenta}
                    numeroComprobante={fila.fiado.numeroComprobante}
                  />
                </li>
              ))}
            </ul>
          </Card>

          <EstadoMediosPago
            estadoMediosPago={propiedadesCobro.estadoMediosPago}
            cantidadMedios={estadoCobro.mediosDisponibles.length}
            onReintentar={propiedadesCobro.onReintentarMediosPago}
          />

          <PanelFormaPago
            estadoCobro={estadoCobro}
            permiteFiado={false}
            onCambiarFormaPago={propiedadesCobro.onCambiarFormaPago}
            onSeleccionarMedioPago={propiedadesCobro.onSeleccionarMedioPago}
            onCambiarPagaCon={propiedadesCobro.onCambiarPagaCon}
            onAgregarLineaPago={propiedadesCobro.onAgregarLineaPago}
            onQuitarLineaPago={propiedadesCobro.onQuitarLineaPago}
            onCambiarMontoLinea={propiedadesCobro.onCambiarMontoLinea}
            onCambiarPagaConLinea={propiedadesCobro.onCambiarPagaConLinea}
            onCompletarConRestante={propiedadesCobro.onCompletarConRestante}
            onCambiarNombreClienteFiado={propiedadesCobro.onCambiarNombreClienteFiado}
          />

          {/* --- RECHAZO DEL SERVIDOR (TODO O NADA) --- */}
          {error && (
            <Alert variant="destructive">
              <TriangleAlert aria-hidden="true" />
              <AlertTitle>{describirTituloRechazo(error)}</AlertTitle>
              <AlertDescription>
                <p>{error.mensaje}</p>
              </AlertDescription>
            </Alert>
          )}
        </div>

        {/* --- RESUMEN --- */}
        <PanelResumenCobroDeudor
          estadoCobro={estadoCobro}
          totalACobrar={totalACobrar}
          enviando={enviando}
          puedeReintentar={puedeReintentar}
          onConfirmarCobro={abrirConfirmacion}
          onVolverALaFicha={onVolverALaFicha}
          onCancelarCobro={onCancelarCobro}
          onAjustarMontosAutomaticamente={propiedadesCobro.onAjustarMontosAutomaticamente}
        />
      </div>

      {/* --- CANCELAR (MOBILE) --- */}
      {/* Al final del contenido, lejos del pulgar, como en Registrar Venta */}
      <div className="max-lg:-mx-contorno max-lg:-mt-bloque max-lg:border-t max-lg:px-3 max-lg:pt-5 xl:hidden">
        <Button
          type="button"
          variant="outline"
          className="w-full"
          disabled={enviando}
          onClick={puedeReintentar ? onCancelarCobro : onVolverALaFicha}
        >
          {puedeReintentar ? 'Cancelar' : 'Volver a la ficha'}
        </Button>
      </div>

      {/* --- FOOTER CONFIRMAR (MOBILE) --- */}
      {puedeReintentar && (
        <footer data-pie-accion className="sticky -bottom-contorno z-10 mt-auto -mx-contorno -mb-contorno flex flex-col gap-interno border-t bg-fondo-tarjeta p-contorno xl:hidden">
          {formaPago === 'mixto' && (
            <EstadoCobertura
              faltaCubrir={resumen.faltaCubrir}
              excedente={resumen.excedente}
              onAjustarAutomaticamente={propiedadesCobro.onAjustarMontosAutomaticamente}
            />
          )}
          {/* A todo el ancho, arriba de la fila: junto al boton un mensaje largo ocuparia mas renglones */}
          <AvisoConfirmarCobro
            estadoPago={{ excedido: null, puedeConfirmar, motivoNoConfirmable: estadoCobro.motivoNoConfirmable }}
            onAjustarAutomaticamente={propiedadesCobro.onAjustarMontosAutomaticamente}
          />
          <div className="flex items-center justify-between gap-interno">
            <p className="flex min-w-0 flex-col">
              <span className="text-cuerpo text-texto-suave">Total</span>
              <span className="text-cifra-secundaria font-bold tabular-nums">{formatearMoneda(resumen.total)}</span>
            </p>
            <BotonConfirmarCobro
              avanzaDePaso
              etiqueta="REGISTRAR"
              formaPago={formaPago ?? 'unico'}
              habilitado={puedeConfirmar && !enviando}
              enviando={enviando}
              onConfirmarCobro={abrirConfirmacion}
              className="flex-1 sm:flex-none"
            />
          </div>
        </footer>
      )}

      {confirmacionAbierta && (
        <DialogoConfirmarCobroDeudor
          nombreDeudor={deudor.nombreCompleto}
          filasACobrar={filasACobrar}
          pagos={construirPagosCobroDeudor(estadoCobro, totalACobrar)}
          total={resumen.total}
          enviando={enviando}
          onCerrar={() => setConfirmacionAbierta(false)}
          onConfirmar={() => void confirmar()}
        />
      )}
    </section>
  )
}
