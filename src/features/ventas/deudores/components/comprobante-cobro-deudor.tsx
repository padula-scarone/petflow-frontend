import { ArrowLeft } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Card } from '@/components/ui/card'
import { Separator } from '@/components/ui/separator'
import { cn } from '@/lib/utils'
import { CLASE_TOP_BAJO_ETAPAS } from '@/features/ventas/components/indicador-etapas-venta'
import { BotonesEnvioComprobante } from '@/features/ventas/components/botones-envio-comprobante'
import { EncabezadoExitoVenta } from '@/features/ventas/components/encabezado-exito-venta'
import { ContenedorAnulacionCobro } from '@/features/ventas/deudores/components/contenedor-anulacion-cobro'
import { IndicadorEtapasCobro } from '@/features/ventas/deudores/components/indicador-etapas-cobro'
import { TarjetaReciboCobroDeudor } from '@/features/ventas/deudores/components/recibo-cobro-deudor'
import type { ReciboCobroDeudor, ReciboCobroMostrable } from '@/features/ventas/deudores/types/cobro-deudor'
import type { AnulacionCobro } from '@/features/ventas/deudores/types/cuenta-corriente'
import { MINUTOS_PLAZO_MODIFICACION } from '@/features/ventas/config/plazo-modificacion'
import { useSubirAlAnular } from '@/features/ventas/hooks/use-subir-al-anular'

/** Props de la pantalla que sigue a un cobro exitoso. */
interface ComprobanteCobroDeudorProps {
  recibo: ReciboCobroDeudor
  /** null mientras el cobro vale. */
  anulacion: AnulacionCobro | null
  onAnulado: (anulacion: AnulacionCobro) => void
  onVolverALaFicha: () => void
}

/** Boton para volver a la ficha del deudor, ya con la cuenta actualizada. */
function BotonVolverALaFicha({ onVolverALaFicha }: Pick<ComprobanteCobroDeudorProps, 'onVolverALaFicha'>) {
  return (
    <Button type="button" variant="outline" className="w-full bg-fondo-tarjeta" onClick={onVolverALaFicha}>
      <ArrowLeft aria-hidden="true" />
      Volver a la ficha
    </Button>
  )
}

/**
 * Cobro registrado. Misma forma que el comprobante de Registrar Venta: el recibo a la izquierda y el envio por
 * WhatsApp o mail a la derecha (en mobile, arriba).
 */
export function ComprobanteCobroDeudor({ recibo, anulacion, onAnulado, onVolverALaFicha }: ComprobanteCobroDeudorProps) {
  const anulado = anulacion !== null
  const raiz = useSubirAlAnular(anulado)

  // Anulado, lo que decia de cada fiado y del saldo ya no vale: se muestra como un cobro anulado guardado
  const mostrable: ReciboCobroMostrable = anulado
    ? {
        ...recibo,
        anulacion,
        fiadosAbonados: recibo.fiadosAbonados.map(({ idVenta, numeroComprobante, montoAbonado }) => ({
          idVenta,
          numeroComprobante,
          montoAbonado,
        })),
        saldoRestanteDeudor: undefined,
      }
    : recibo
  // La respuesta del cobro no trae el limite: son los mismos minutos que informa el recibo guardado
  const fechaHoraLimite = new Date(
    Date.parse(recibo.fechaHora) + MINUTOS_PLAZO_MODIFICACION * 60_000,
  ).toISOString()

  return (
    <section ref={raiz} className="flex min-h-full flex-col gap-bloque">
      <IndicadorEtapasCobro etapaActual="comprobante" />

      {/* --- ENCABEZADO DE EXITO --- */}
      <EncabezadoExitoVenta estado="completada" titulo={anulado ? 'Cobro anulado' : 'Cobro registrado'} detalleAnulado={anulado ? 'Se revirtió la caja' : undefined} />

      {/* --- ACCIONES (MOBILE) --- */}
      {/* Arriba: enviar el recibo es lo primero que se hace apenas se cobra */}
      {!anulado && (
        <div className="flex max-w-lg gap-2 xl:hidden">
          <BotonesEnvioComprobante enlaceWhatsApp={recibo.enlaceWhatsApp} enlaceMail={recibo.enlaceMail} variante="compacta" />
        </div>
      )}

      <div className="grid gap-bloque xl:grid-cols-[minmax(0,1fr)_20rem] xl:items-start">
        {/* --- RECIBO --- */}
        <TarjetaReciboCobroDeudor recibo={mostrable}>
          {!anulado && (
            <ContenedorAnulacionCobro
              cobro={{
                idCobro: recibo.idCobro,
                numeroRecibo: recibo.numeroRecibo,
                totalARevertir: recibo.montoTotalCobrado,
                fiados: recibo.fiadosAbonados,
              }}
              fechaHoraLimite={fechaHoraLimite}
              enVentana={false}
              onAnulado={onAnulado}
            />
          )}
        </TarjetaReciboCobroDeudor>

        {/* --- ACCIONES (ESCRITORIO) --- */}
        <Card className={cn('hidden gap-bloque p-contorno xl:sticky xl:flex', CLASE_TOP_BAJO_ETAPAS)}>
          {!anulado && (
            <>
              <div className="flex flex-col gap-interno">
                <BotonesEnvioComprobante enlaceWhatsApp={recibo.enlaceWhatsApp} enlaceMail={recibo.enlaceMail} variante="completa" />
              </div>
              <Separator />
            </>
          )}
          <BotonVolverALaFicha onVolverALaFicha={onVolverALaFicha} />
        </Card>
      </div>

      {/* --- FOOTER VOLVER (MOBILE) --- */}
      <footer className="sticky -bottom-contorno z-10 mt-auto -mx-contorno -mb-contorno border-t bg-fondo-tarjeta p-contorno xl:hidden">
        <BotonVolverALaFicha onVolverALaFicha={onVolverALaFicha} />
      </footer>
    </section>
  )
}
