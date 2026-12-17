import { Card } from '@/components/ui/card'
import { Separator } from '@/components/ui/separator'
import { AccionesComprobante } from '@/features/ventas/components/acciones-comprobante'
import { PieVentaRegistrada } from '@/features/ventas/components/pie-venta-registrada'
import { useSubirAlAnular } from '@/features/ventas/hooks/use-subir-al-anular'
import { BotonNuevaVenta } from '@/features/ventas/components/boton-nueva-venta'
import { EncabezadoExitoVenta } from '@/features/ventas/components/encabezado-exito-venta'
import { CLASE_TOP_BAJO_ETAPAS, IndicadorEtapasVenta } from '@/features/ventas/components/indicador-etapas-venta'
import { cn } from '@/lib/utils'
import { TarjetaComprobante } from '@/features/ventas/components/tarjeta-comprobante'
import type { RegistrarVentaComprobanteProps } from '@/features/ventas/types/comprobante'

export function RegistrarVentaComprobante({
  comprobante,
  enlaceWhatsApp,
  enlaceMail,
  onNuevaVenta,
  anulacion,
}: RegistrarVentaComprobanteProps) {
  const propiedadesAcciones = { enlaceWhatsApp, enlaceMail }

  const { anulada, conCobro } = anulacion
  const raiz = useSubirAlAnular(anulada)
  const detalleAnulado = conCobro ? 'Se repuso el stock y se revirtió la caja' : 'Se repuso el stock'

  return (
    <section ref={raiz} className="flex min-h-full flex-col gap-bloque">
      <IndicadorEtapasVenta etapaActual="comprobante" />

      {/* --- ENCABEZADO DE EXITO --- */}
      <EncabezadoExitoVenta
        estado={comprobante.estado}
        titulo={anulada ? 'Venta anulada' : undefined}
        detalleAnulado={anulada ? detalleAnulado : undefined}
      />

      {/* --- ACCIONES (MOBILE) --- */}
      {/* Arriba: enviar el comprobante es lo primero que se hace apenas se cobra */}
      {!anulada && (
        <div className="max-w-lg xl:hidden">
          <AccionesComprobante {...propiedadesAcciones} variante="compacta" />
        </div>
      )}

      <div className="grid gap-bloque xl:grid-cols-[minmax(0,1fr)_20rem] xl:items-start">
        {/* --- COMPROBANTE --- */}
        <TarjetaComprobante comprobante={comprobante} anulada={anulada}>
          <PieVentaRegistrada anulacion={anulacion} />
        </TarjetaComprobante>

        {/* --- ACCIONES (ESCRITORIO) --- */}
        <Card className={cn('hidden gap-bloque p-contorno xl:sticky xl:flex', CLASE_TOP_BAJO_ETAPAS)}>
          {!anulada && (
            <>
              <AccionesComprobante {...propiedadesAcciones} variante="completa" />
              <Separator />
            </>
          )}
          <BotonNuevaVenta onNuevaVenta={onNuevaVenta} className="w-full" />
        </Card>
      </div>

      {/* --- FOOTER NUEVA VENTA (MOBILE) --- */}
      {/* Mismo patron que las secciones anteriores: pegado al borde inferior del area con scroll */}
      <footer data-pie-accion className="sticky -bottom-contorno z-10 mt-auto -mx-contorno -mb-contorno border-t bg-fondo-tarjeta p-contorno xl:hidden">
        <BotonNuevaVenta onNuevaVenta={onNuevaVenta} className="w-full" />
      </footer>
    </section>
  )
}
