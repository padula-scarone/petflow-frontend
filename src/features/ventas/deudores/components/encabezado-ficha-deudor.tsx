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
 * separados por lineas. Antes no entra: el nombre con "Editar" arriba y el contacto y el saldo debajo.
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
          className="shrink-0 bg-fondo-tarjeta"
          onClick={onEditarDeudor}
        >
          <Pencil aria-hidden="true" />
          {/* En celular alcanza con "Editar": le deja lugar al nombre */}
          <span>
            Editar<span className="max-sm:hidden"> datos</span>
          </span>
        </Button>
      </div>

      <dl className="col-span-full flex flex-wrap items-end gap-x-bloque gap-y-interno xl:flex-1 xl:flex-nowrap xl:items-center xl:gap-x-10 xl:border-l xl:pl-contorno">
        <div>
          <dt className="text-cuerpo text-texto-suave">DNI</dt>
          <dd className="font-medium tabular-nums">{deudor.dni}</dd>
        </div>
        <div>
          <dt className="text-cuerpo text-texto-suave">Teléfono</dt>
          <dd className="font-medium tabular-nums">{formatearTelefonoDeudor(deudor.telefono)}</dd>
        </div>
        <div className="ml-auto text-right">
          <dt className="text-cuerpo text-texto-suave">Saldo total</dt>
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
