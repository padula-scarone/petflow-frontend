import { useState } from 'react'
import { BotonCancelarVenta } from '@/features/ventas/components/boton-cancelar-venta'
import { BotonConfirmarCobro } from '@/features/ventas/components/boton-confirmar-cobro'
import { EstadoMediosPago } from '@/features/ventas/components/estado-medios-pago'
import { IndicadorEtapasVenta } from '@/features/ventas/components/indicador-etapas-venta'
import { useMostrarAlAparecer } from '@/features/ventas/hooks/use-mostrar-al-aparecer'
import { SeccionEntrega } from '@/features/ventas/components/seccion-entrega'
import { SelectorCanalVenta } from '@/features/ventas/components/selector-canal-venta'
import { TarjetaDescuentoManual } from '@/features/ventas/components/tarjeta-descuento-manual'
import { TarjetaProductosVenta } from '@/features/ventas/components/tarjeta-productos-venta'
import { AvisoConfirmarCobro } from '@/features/ventas/deudores/components/aviso-confirmar-cobro'
import { BloqueDeuda } from '@/features/ventas/deudores/components/bloque-deuda'
import { ContenedorDialogoDeudor } from '@/features/ventas/deudores/components/contenedor-dialogo-deudor'
import { DialogoResumenVentaConDeuda } from '@/features/ventas/deudores/components/dialogo-resumen-venta-con-deuda'
import { ImportesPieCobro } from '@/features/ventas/deudores/components/importes-pie-cobro'
import { PanelPagoAhora } from '@/features/ventas/deudores/components/panel-pago-ahora'
import { PanelResumenPagoConDeuda } from '@/features/ventas/deudores/components/panel-resumen-pago-con-deuda'
import { DATOS_DEUDOR_VACIOS } from '@/features/ventas/deudores/hooks/use-formulario-deudor'
import type { PropiedadesPagoConDeuda } from '@/features/ventas/deudores/types/pago-con-deuda'
import { describirImportesPago } from '@/features/ventas/deudores/utils/describir-importes-pago'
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
  const { deuda, puedeConfirmar } = estadoPago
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
      <footer data-pie-accion className="sticky -bottom-contorno z-10 mt-auto -mx-contorno -mb-contorno flex flex-col gap-1.5 border-t bg-fondo-tarjeta px-contorno py-2 max-lg:px-3 xl:hidden">
        {/* A todo el ancho, arriba de la fila: junto al boton un mensaje largo ocuparia mas renglones */}
        <AvisoConfirmarCobro
          estadoPago={estadoPago}
          onAjustarAutomaticamente={propiedadesPago.onAjustarMontosAutomaticamente}
        />
        {/* Los importes y el boton en una fila, como "COBRAR" en el carrito. El boton nunca se achica por debajo de su
            texto: si un total muy grande no le deja lugar, baja a la fila siguiente a todo el ancho */}
        <div className="flex flex-wrap items-center justify-between gap-x-interno gap-y-1.5">
          <ImportesPieCobro importes={describirImportesPago(estadoPago)} />
          <BotonConfirmarCobro
            avanzaDePaso
            formaPago={estadoPago.fiarTodo ? 'fiado' : 'unico'}
            // El bloque Deuda aparece recien cuando ya se eligio como paga: antes no se sabe si queda algo debiendo
            dejaDeuda={estadoPago.deuda !== null}
            etiqueta="REGISTRAR"
            habilitado={puedeConfirmar && !enviando}
            enviando={enviando}
            onConfirmarCobro={propiedadesPago.onConfirmarPago}
            className="min-w-fit grow max-sm:has-[>svg]:px-3 sm:grow-0"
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
