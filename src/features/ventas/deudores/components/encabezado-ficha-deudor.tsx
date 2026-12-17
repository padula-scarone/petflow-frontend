import { Pencil } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Card } from '@/components/ui/card'
import { cn } from '@/lib/utils'
import { formatearMoneda } from '@/lib/formatear-moneda'
import type { Deudor } from '@/features/ventas/deudores/types/deudor'
import { formatearTelefonoDeudor } from '@/features/ventas/deudores/utils/validar-datos-deudor'

/** Props del encabezado de la ficha. */
interface EncabezadoFichaDeudorProps {
  deudor: Deudor
  saldo: number
  onEditarDeudor: () => void
}

/**
 * Quien es el deudor y cuanto debe en total. Desde xl va todo en una franja: nombre, contacto, saldo y "Editar datos",
 * separados por lineas. Antes no entra: el nombre con "Editar" arriba; debajo el DNI y el telefono en un renglon (en dos
 * si no entran), y la deuda en el suyo, con el titulo a la izquierda y el importe a la derecha.
 */
export function EncabezadoFichaDeudor({ deudor, saldo, onEditarDeudor }: EncabezadoFichaDeudorProps) {
  return (
    <Card className="grid grid-cols-[minmax(0,1fr)_auto] items-center gap-interno p-contorno xl:flex xl:flex-row xl:gap-x-bloque">
      {/* En la franja los datos no se parten (xl:flex-nowrap): un nombre largo usa lo que queda y baja de renglon */}
      <h1 className="min-w-0 text-titulo-pagina font-bold wrap-break-word xl:max-w-80">{deudor.nombreCompleto}</h1>

      {/* xl:order-last: en la franja el boton va al final, despues del saldo */}
      <div className="xl:order-last xl:border-l xl:pl-contorno">
        <Button
          type="button"
          variant="outline"
          aria-label={`Editar los datos de ${deudor.nombreCompleto}`}
          className="shrink-0"
          onClick={onEditarDeudor}
        >
          <Pencil aria-hidden="true" />
          {/* En celular alcanza con "Editar": le deja lugar al nombre */}
          <span>
            Editar<span className="max-sm:hidden"> datos</span>
          </span>
        </Button>
      </div>

      <dl className="col-span-full flex flex-wrap items-end gap-x-bloque gap-y-interno max-xl:gap-y-0 xl:flex-1 xl:flex-nowrap xl:items-center xl:gap-x-10 xl:border-l xl:pl-contorno">
        <div className="max-xl:flex max-xl:gap-1">
          <dt className="text-cuerpo max-xl:after:content-[':'] xl:text-texto-suave">DNI</dt>
          <dd className="tabular-nums max-xl:text-cuerpo xl:font-medium">{deudor.dni}</dd>
        </div>
        <div className="max-xl:flex max-xl:gap-1">
          <dt className="text-cuerpo max-xl:after:content-[':'] xl:text-texto-suave">Teléfono</dt>
          <dd className="tabular-nums max-xl:text-cuerpo xl:font-medium">{formatearTelefonoDeudor(deudor.telefono)}</dd>
        </div>
        <div data-deuda-total className="max-xl:mt-2 max-xl:flex max-xl:basis-full max-xl:items-baseline max-xl:justify-between max-xl:gap-interno xl:ml-auto xl:text-right">
          <dt className="text-cuerpo xl:text-texto-suave">Deuda total</dt>
          <dd
            className={cn('text-cifra-principal font-bold whitespace-nowrap tabular-nums', saldo === 0 && 'font-normal text-texto-suave')}
          >
            {formatearMoneda(saldo)}
          </dd>
        </div>
      </dl>
    </Card>
  )
}
