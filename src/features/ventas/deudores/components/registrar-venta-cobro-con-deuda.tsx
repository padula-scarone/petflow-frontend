import { useState } from 'react'
import { NotebookPen } from 'lucide-react'
import { formatearMoneda } from '@/lib/formatear-moneda'
import { BotonCancelarVenta } from '@/features/ventas/components/boton-cancelar-venta'
import { BotonConfirmarCobro } from '@/features/ventas/components/boton-confirmar-cobro'
import { EstadoMediosPago } from '@/features/ventas/components/estado-medios-pago'
import { IndicadorEtapasVenta } from '@/features/ventas/components/indicador-etapas-venta'
import { useMostrarAlAparecer } from '@/features/ventas/hooks/use-mostrar-al-aparecer'
import { SeccionEntrega } from '@/features/ventas/components/seccion-entrega'
import { SelectorCanalVenta } from '@/features/ventas/components/selector-canal-venta'
import { TarjetaDescuentoManual } from '@/features/ventas/components/tarjeta-descuento-manual'
import { TarjetaProductosVenta } from '@/features/ventas/components/tarjeta-productos-venta'
import { BloqueDeuda } from '@/features/ventas/deudores/components/bloque-deuda'
import { ContenedorDialogoDeudor } from '@/features/ventas/deudores/components/contenedor-dialogo-deudor'
import { DialogoResumenVentaConDeuda } from '@/features/ventas/deudores/components/dialogo-resumen-venta-con-deuda'
import { EstadoSaldoPago } from '@/features/ventas/deudores/components/estado-saldo-pago'
import { PanelPagoAhora } from '@/features/ventas/deudores/components/panel-pago-ahora'
import { PanelResumenPagoConDeuda } from '@/features/ventas/deudores/components/panel-resumen-pago-con-deuda'
import { DATOS_DEUDOR_VACIOS } from '@/features/ventas/deudores/hooks/use-formulario-deudor'
import type { PropiedadesPagoConDeuda } from '@/features/ventas/deudores/types/pago-con-deuda'
import type { PropiedadesCobroRegistrarVenta } from '@/features/ventas/types/cobro'
import type { ArticuloCarrito, PropiedadesCanal, PropiedadesEntrega } from '@/features/ventas/types/venta'

/** Props del paso de pago de Registrar Venta con deuda. */
interface RegistrarVentaCobroConDeudaProps {
  propiedadesPago: PropiedadesPagoConDeuda
  /** El cobro de siempre: de el salen el descuento manual, los medios y el envio de una venta de contado. */
  propiedadesCobro: PropiedadesCobroRegistrarVenta
  /** Canal de la venta: se define aca y no al armar el carrito. */
  propiedadesCanal: PropiedadesCanal
  /** Entrega de la venta: se define aca, al final, y no al armar el carrito. */
  propiedadesEntrega: PropiedadesEntrega
  /** Los productos de la venta, para mostrarlos de solo lectura mientras se cobra. */
  articulos: ArticuloCarrito[]
  /** Suma de los productos, antes de descuentos. */
  subtotal: number
  onVolverAlCarrito: () => void
  onCancelarVenta: () => void
}

/**
 * Seccion 2 de Registrar Venta con deuda. El pago responde "con que paga ahora" y lo que no se paga queda como
 * deuda: cuando eso pasa aparece el bloque Deuda, con el deudor y la fecha estimada. Sin deuda es la venta de
 * contado de siempre.
 */
export function RegistrarVentaCobroConDeuda({
  propiedadesPago,
  propiedadesCobro,
  propiedadesCanal,
  propiedadesEntrega,
  articulos,
  subtotal,
  onVolverAlCarrito,
  onCancelarVenta,
}: RegistrarVentaCobroConDeudaProps) {
  const { estadoPago, estadoConfirmacion } = propiedadesPago
  const { estadoCobro, estadoEnvio } = propiedadesCobro
  const { resumen, deuda, puedeConfirmar, motivoNoConfirmable, siguientePaso, formaPago } = estadoPago
  // Solo estado de presentacion: si el dialogo de nuevo deudor esta abierto
  const [dialogoDeudorAbierto, setDialogoDeudorAbierto] = useState(false)

  const registrandoConDeuda = estadoConfirmacion.fase === 'enviando'
  // Mientras la venta viaja no se puede volver ni cancelar: la venta puede registrarse en ese momento
  const enviando = estadoEnvio.fase === 'enviando' || registrandoConDeuda
  const resumenAbierto = estadoConfirmacion.fase !== 'cerrada'
  const referenciaDeuda = useMostrarAlAparecer<HTMLDivElement>(estadoPago.fiarTodo)

  return (
    <section className="pantalla-plana flex min-h-full flex-col gap-bloque">
      {/* --- ETAPAS (FIJAS ARRIBA) --- */}
      {/* En celular y tablet el cobro va sobre el fondo de la pagina, con secciones separadas por lineas: las etapas, "Cancelar" y el pie
          se alinean con su margen de 12 px */}
      <IndicadorEtapasVenta etapaActual="cobro" className="max-lg:px-3" />

      <div className="secciones-planas grid gap-bloque max-lg:gap-0 xl:grid-cols-[minmax(0,1fr)_20rem] xl:items-start">
        {/* --- PRODUCTOS, DESCUENTO, PAGO, DEUDA, CANAL Y ENTREGA --- */}
        {/* Se vuelve al carrito con "Editar", en la tarjeta de productos */}
        {/* El descuento va antes que el pago: de el depende el total, y de ese total, el reparto entre medios y la deuda */}
        <div className="secciones-planas flex min-w-0 flex-col gap-bloque max-lg:gap-0">
          <TarjetaProductosVenta
            articulos={articulos}
            subtotal={subtotal}
            deshabilitado={enviando}
            onEditar={onVolverAlCarrito}
          />
          <TarjetaDescuentoManual
            descuentoManual={estadoCobro.descuentoManual}
            formularioAbierto={propiedadesCobro.formularioDescuentoAbierto}
            error={propiedadesCobro.errorFormularioDescuento}
            onAbrirFormulario={propiedadesCobro.onAbrirFormularioDescuento}
            onCerrarFormulario={propiedadesCobro.onCerrarFormularioDescuento}
            onAplicar={propiedadesCobro.onAplicarDescuento}
            onQuitar={propiedadesCobro.onQuitarDescuento}
          />
          <EstadoMediosPago
            estadoMediosPago={propiedadesCobro.estadoMediosPago}
            cantidadMedios={estadoPago.mediosDisponibles.length}
            onReintentar={propiedadesCobro.onReintentarMediosPago}
          />
          <PanelPagoAhora
            estadoPago={estadoPago}
            onCambiarFormaPago={propiedadesPago.onCambiarFormaPago}
            onSeleccionarMedioPago={propiedadesPago.onSeleccionarMedioPago}
            onCambiarMontoAhora={propiedadesPago.onCambiarMontoAhora}
            onCambiarPagaCon={propiedadesPago.onCambiarPagaCon}
            onFiarTodo={propiedadesPago.onFiarTodo}
            onCobrarAlgoAhora={propiedadesPago.onCobrarAlgoAhora}
            onAgregarLineaPago={propiedadesPago.onAgregarLineaPago}
            onQuitarLineaPago={propiedadesPago.onQuitarLineaPago}
            onCambiarMontoLinea={propiedadesPago.onCambiarMontoLinea}
            onCambiarPagaConLinea={propiedadesPago.onCambiarPagaConLinea}
            onCompletarConRestante={propiedadesPago.onCompletarConRestante}
          />
          {deuda && (
            <BloqueDeuda
              ref={referenciaDeuda}
              deuda={deuda}
              onBuscarDeudor={propiedadesPago.onBuscarDeudor}
              onReintentarBusquedaDeudor={propiedadesPago.onReintentarBusquedaDeudor}
              onSeleccionarDeudor={propiedadesPago.onSeleccionarDeudor}
              onCambiarDeudor={propiedadesPago.onCambiarDeudor}
              onCambiarFechaEstimada={propiedadesPago.onCambiarFechaEstimada}
              onNuevoDeudor={() => setDialogoDeudorAbierto(true)}
            />
          )}
          {/* --- CANAL Y ENTREGA: sin nada elegido de antemano --- */}
          <SelectorCanalVenta propiedades={propiedadesCanal} deshabilitado={enviando} />
          {/* La entrega es lo ultimo que se define con el cliente */}
          <SeccionEntrega propiedades={propiedadesEntrega} deshabilitado={enviando} />
        </div>

        {/* --- RESUMEN --- */}
        <PanelResumenPagoConDeuda
          estadoPago={estadoPago}
          estadoEnvio={estadoEnvio}
          tipoEntrega={propiedadesEntrega.tipoEntrega}
          registrandoConDeuda={registrandoConDeuda}
          onConfirmarPago={propiedadesPago.onConfirmarPago}
          onCancelarVenta={onCancelarVenta}
          onAjustarMontosAutomaticamente={propiedadesPago.onAjustarMontosAutomaticamente}
        />
      </div>

      {/* --- CANCELAR (MOBILE) --- */}
      {/* Al final del contenido, lejos del pulgar, para evitar toques accidentales */}
      <div className="max-lg:-mx-contorno max-lg:-mt-bloque max-lg:border-t max-lg:px-3 max-lg:pt-5 xl:hidden">
        <BotonCancelarVenta etiqueta="Cancelar venta" onCancelarVenta={onCancelarVenta} deshabilitado={enviando} />
      </div>

      {/* --- FOOTER CONFIRMAR (MOBILE) --- */}
      {/* Mismo patron que la Seccion 1: pegado al borde inferior del area con scroll */}
      <footer className="sticky -bottom-contorno z-10 mt-auto -mx-contorno -mb-contorno flex flex-col gap-1.5 border-t bg-fondo-tarjeta px-contorno py-2 max-lg:px-3 xl:hidden">
        {/* Solo el excedente tiene su propia linea, porque trae el boton de ajustar. Lo que queda debiendo es una linea
            chica bajo el monto, asi el pie casi no crece. Con el total cubierto no se muestra nada */}
        {resumen.excedente > 0 && (
          <EstadoSaldoPago
            queDebe={resumen.queDebe}
            excedente={resumen.excedente}
            puedeAjustarAutomaticamente={formaPago === 'mixto'}
            onAjustarAutomaticamente={propiedadesPago.onAjustarMontosAutomaticamente}
          />
        )}
        {motivoNoConfirmable && !puedeConfirmar && (
          <p role="status" className="text-auxiliar text-texto-suave tabular-nums">
            {motivoNoConfirmable}
          </p>
        )}
        {/* Sin un error que mostrar, el boton apagado dice que elegir ahora, de a un paso */}
        {!motivoNoConfirmable && siguientePaso && (
          <p role="status" className="text-auxiliar text-texto-suave">
            {siguientePaso}
          </p>
        )}
        {/* En 320 px el monto y "REGISTRAR VENTA" no entran lado a lado: el monto va en su fila y el boton, a todo el
            ancho, debajo. Desde sm vuelven a ir en una fila */}
        <div className="flex flex-col gap-1.5 sm:flex-row sm:items-center sm:justify-between">
          {/* Fila 1: "Cobrás ahora" y el monto. Fila 2, solo con deuda: lo que queda debiendo, a todo el ancho para que
              no se parta en dos renglones junto al monto */}
          <div className="grid min-w-0 grid-cols-[minmax(0,1fr)_auto] items-baseline gap-x-bloque">
            <span className="text-cuerpo text-texto-suave">{formaPago === null && !estadoPago.fiarTodo ? 'Total' : 'Cobrás ahora'}</span>
            <span className="text-campo font-bold tabular-nums sm:text-cifra-secundaria">
              {formatearMoneda(resumen.cobradoAhora)}
            </span>
            {resumen.queDebe > 0 && resumen.excedente === 0 && (
              <span
                role="status"
                className="col-span-2 flex items-center gap-1 text-auxiliar font-medium text-texto-suave tabular-nums"
              >
                <NotebookPen aria-hidden="true" className="size-3.5 shrink-0" />
                Queda debiendo {formatearMoneda(resumen.queDebe)}
              </span>
            )}
          </div>
          <BotonConfirmarCobro
            avanzaDePaso
            formaPago={deuda ? 'fiado' : 'unico'}
            etiqueta={deuda ? undefined : 'REGISTRAR VENTA'}
            habilitado={puedeConfirmar && !enviando}
            enviando={enviando}
            onConfirmarCobro={propiedadesPago.onConfirmarPago}
            className="w-full max-sm:h-control sm:w-auto"
          />
        </div>
      </footer>

      {/* --- DIALOGOS --- */}
      {dialogoDeudorAbierto && (
        <ContenedorDialogoDeudor
          modo="alta"
          valoresIniciales={DATOS_DEUDOR_VACIOS}
          guardar={propiedadesPago.onCrearDeudor}
          alGuardar={() => setDialogoDeudorAbierto(false)}
          // Si el DNI ya existia, el hook selecciona a esa persona y avisa en el bloque Deuda
          alDniDuplicado={() => setDialogoDeudorAbierto(false)}
          onCerrar={() => setDialogoDeudorAbierto(false)}
        />
      )}
      {resumenAbierto && propiedadesPago.resumenConfirmacion !== null && (
        <DialogoResumenVentaConDeuda
          estadoPago={estadoPago}
          estadoConfirmacion={estadoConfirmacion}
          resumenConfirmacion={propiedadesPago.resumenConfirmacion}
          onCerrar={propiedadesPago.onCerrarResumen}
          onConfirmar={propiedadesPago.onConfirmarVenta}
          onContinuarSinPagoInicial={propiedadesPago.onContinuarSinPagoInicial}
          onAbandonarVentaIncierta={propiedadesPago.onAbandonarVentaIncierta}
          onCambiarDeudor={() => {
            propiedadesPago.onCerrarResumen()
            propiedadesPago.onCambiarDeudor()
          }}
        />
      )}
    </section>
  )
}
