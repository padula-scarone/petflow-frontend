import { CLASE_MARGEN_APARICION, useMostrarAlAparecer } from '@/features/ventas/hooks/use-mostrar-al-aparecer'
import { CreditCard } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { ToggleGroup, ToggleGroupItem } from '@/components/ui/toggle-group'
import { formatearMoneda } from '@/lib/formatear-moneda'
import { cn } from '@/lib/utils'
import { convertirPesosACentavos } from '@/features/ventas/utils/calcular-centavos'
import { CampoMonto } from '@/features/ventas/components/campo-monto'
import { CIFRAS_ENTERAS_MONTO_RECIBIDO } from '@/features/ventas/config/reglas-venta'
import { describirAjusteMedio } from '@/features/ventas/utils/describir-ajuste-medio'
import type { MedioPago } from '@/features/ventas/types/cobro'

/** Props de la grilla de medios de pago del pago unico. */
interface GrillaMediosPagoProps {
  medios: MedioPago[]
  idMedioSeleccionado: number | null
  pagaCon: number | null
  vuelto: number | null
  onSeleccionarMedioPago: (idMedioPago: number) => void
  onCambiarPagaCon: (monto: number | null) => void
  /** false en una devolución: el saldo se cobra sin el recargo o descuento del medio, asi que no se muestra. */
  mostrarAjustes?: boolean
  /** Lo que se cobra con el medio, con su ajuste: lo ofrece "Paga justo". Sin este dato el atajo no se muestra. */
  montoPagaJusto?: number
}

export function GrillaMediosPago({
  medios,
  idMedioSeleccionado,
  pagaCon,
  vuelto,
  onSeleccionarMedioPago,
  onCambiarPagaCon,
  mostrarAjustes = true,
  montoPagaJusto,
}: GrillaMediosPagoProps) {
  const medioSeleccionado = medios.find((medio) => medio.idMedioPago === idMedioSeleccionado)
  const referenciaPagaCon = useMostrarAlAparecer<HTMLDivElement>(medioSeleccionado?.admiteVuelto === true)

  return (
    <div className="flex flex-col gap-bloque">
      {/* --- MEDIOS --- */}
      <ToggleGroup
        type="single"
        spacing={2}
        aria-label="Medio de pago"
        // items-stretch: el grupo trae items-center, y con el cada tarjeta conserva su alto; una con el nombre en dos
        // lineas saldria mas alta que las demas.
        // Una columna nunca es mas angosta que su palabra mas larga (min-content): un nombre pasa de renglon entre
        // palabras, pero no se parte. Desde xl el cobro suma la columna del resumen y entran menos por fila
        className={cn(
          'grid w-full items-stretch',
          'grid-cols-[repeat(2,minmax(min-content,1fr))] lg:grid-cols-[repeat(4,minmax(min-content,1fr))]',
          'xl:grid-cols-[repeat(3,minmax(min-content,1fr))] 2xl:grid-cols-[repeat(4,minmax(min-content,1fr))]',
        )}
        value={idMedioSeleccionado === null ? '' : String(idMedioSeleccionado)}
        // Radix emite '' al des-seleccionar; en pago unico siempre debe haber un medio
        onValueChange={(valor) => {
          if (valor) onSeleccionarMedioPago(Number(valor))
        }}
      >
        {medios.map((medio) => {
          const Icono = medio.icono ?? CreditCard
          return (
            <ToggleGroupItem
              key={medio.idMedioPago}
              value={String(medio.idMedioPago)}
              // Icono al costado: la tarjeta queda baja y pueden sumarse medios sin alargar tanto el cobro
              // whitespace-normal: el boton base no pasa de renglon y un nombre de varias palabras se saldria de la tarjeta
              className="h-auto min-h-14 w-full justify-start gap-1.5 rounded-alto border border-borde-control bg-fondo-control hover:bg-fondo-control-hover py-1.5 pr-2 pl-4 text-left whitespace-normal"
            >
              <Icono className="size-4 shrink-0 sm:size-5" />
              <span className="flex flex-col">
                <span className="font-medium">{medio.nombre}</span>
                {mostrarAjustes && (
                  <span className="text-auxiliar font-normal whitespace-nowrap text-texto-suave tabular-nums">
                    {describirAjusteMedio(medio)}
                  </span>
                )}
              </span>
            </ToggleGroupItem>
          )
        })}
      </ToggleGroup>

      {/* --- PAGA CON Y VUELTO (SOLO EFECTIVO) --- */}
      {medioSeleccionado?.admiteVuelto && (
        // gap-y-1: el atajo queda pegado al campo, como "Sumar el restante". En celular el vuelto baja con su propio aire
        <div ref={referenciaPagaCon} className={cn('grid gap-x-bloque gap-y-1 sm:grid-cols-2 sm:items-end', CLASE_MARGEN_APARICION)}>
          <CampoMonto
            idCampo="paga-con"
            etiqueta="Paga con"
            valor={pagaCon}
            onCambiar={onCambiarPagaCon}
            cifrasEnteras={CIFRAS_ENTERAS_MONTO_RECIBIDO}
          />
          {/* El atajo sobra cuando el campo ya tiene ese monto (recien apretado o escrito a mano); vuelve al cambiarlo o vaciarlo */}
          {montoPagaJusto !== undefined &&
            montoPagaJusto > 0 &&
            (pagaCon === null || convertirPesosACentavos(pagaCon) !== convertirPesosACentavos(montoPagaJusto)) && (
            <Button
              type="button"
              variant="outline"
              className="self-start text-cuerpo tabular-nums sm:col-start-1 sm:row-start-2"
              onClick={() => onCambiarPagaCon(montoPagaJusto)}
            >
              Paga justo ({formatearMoneda(montoPagaJusto)})
            </Button>
          )}
          <p className="mt-3 flex items-baseline justify-between gap-interno sm:col-start-2 sm:row-start-1 sm:mt-0">
            <span className="text-cuerpo text-texto-suave">Vuelto</span>
            <span className="text-cifra-secundaria font-bold tabular-nums">
              {formatearMoneda(vuelto ?? 0)}
            </span>
          </p>
        </div>
      )}
    </div>
  )
}
