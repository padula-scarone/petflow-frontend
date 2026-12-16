import { Card } from '@/components/ui/card'
import { Separator } from '@/components/ui/separator'
import { BotonesEnvioComprobante } from '@/features/ventas/components/botones-envio-comprobante'
import { PieVentaRegistrada } from '@/features/ventas/components/pie-venta-registrada'
import { useSubirAlAnular } from '@/features/ventas/hooks/use-subir-al-anular'
import { BotonNuevaVenta } from '@/features/ventas/components/boton-nueva-venta'
import { EncabezadoExitoVenta } from '@/features/ventas/components/encabezado-exito-venta'
import { CLASE_TOP_BAJO_ETAPAS, IndicadorEtapasVenta } from '@/features/ventas/components/indicador-etapas-venta'
import { cn } from '@/lib/utils'
import { TarjetaComprobanteConDeuda } from '@/features/ventas/deudores/components/tarjeta-comprobante-con-deuda'
import type { RegistrarVentaComprobanteConDeudaProps } from '@/features/ventas/deudores/types/comprobante-con-deuda'

/**
 * Seccion 3 de Registrar Venta cuando la venta quedo con deuda. Igual que el comprobante de siempre: enviarlo y
 * empezar otra venta.
 */
export function RegistrarVentaComprobanteConDeuda({
  comprobante,
  enlaceWhatsApp,
  enlaceMail,
  onNuevaVenta,
  anulacion,
}: RegistrarVentaComprobanteConDeudaProps) {
  const { anulada, conCobro } = anulacion
  const raiz = useSubirAlAnular(anulada)
  const detalleAnulado = conCobro ? 'Se repuso el stock y se revirtió la caja' : 'Se repuso el stock'

  return (
    <section ref={raiz} className="flex min-h-full flex-col gap-bloque">
      <IndicadorEtapasVenta etapaActual="comprobante" />

      {/* --- ENCABEZADO DE EXITO --- */}
      <EncabezadoExitoVenta
        estado="pendiente-pago"
        titulo={anulada ? 'Venta anulada' : comprobante.tipoDeuda === 'TOTAL' ? 'Fiado registrado' : 'Venta registrada con deuda'}
        detalleAnulado={anulada ? detalleAnulado : undefined}
      />

      {/* --- ACCIONES (MOBILE) --- */}
      {/* Arriba: enviar el comprobante es lo primero que se hace apenas se registra */}
      {!anulada && (
        <div className="flex max-w-lg gap-2 xl:hidden">
          <BotonesEnvioComprobante enlaceWhatsApp={enlaceWhatsApp} enlaceMail={enlaceMail} variante="compacta" />
        </div>
      )}

      <div className="grid gap-bloque xl:grid-cols-[minmax(0,1fr)_20rem] xl:items-start">
        {/* --- COMPROBANTE --- */}
        <TarjetaComprobanteConDeuda comprobante={comprobante} anulada={anulada}>
          <PieVentaRegistrada anulacion={anulacion} />
        </TarjetaComprobanteConDeuda>

        {/* --- ACCIONES (ESCRITORIO) --- */}
        <Card className={cn('hidden gap-bloque p-contorno xl:sticky xl:flex', CLASE_TOP_BAJO_ETAPAS)}>
          {!anulada && (
            <>
              <div className="flex flex-col gap-interno">
                <BotonesEnvioComprobante enlaceWhatsApp={enlaceWhatsApp} enlaceMail={enlaceMail} variante="completa" />
              </div>
              <Separator />
            </>
          )}
          <BotonNuevaVenta onNuevaVenta={onNuevaVenta} className="w-full" />
        </Card>
      </div>

      {/* --- FOOTER NUEVA VENTA (MOBILE) --- */}
      <footer data-pie-accion className="sticky -bottom-contorno z-10 mt-auto -mx-contorno -mb-contorno border-t bg-fondo-tarjeta p-contorno xl:hidden">
        <BotonNuevaVenta onNuevaVenta={onNuevaVenta} className="w-full" />
      </footer>
    </section>
  )
}
