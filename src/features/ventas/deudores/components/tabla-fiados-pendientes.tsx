import { useEffect, useRef, useState, type ReactNode } from 'react'
import { Card } from '@/components/ui/card'
import { Checkbox } from '@/components/ui/checkbox'
import { cn } from '@/lib/utils'
import { formatearFecha } from '@/lib/formatear-fecha-hora'
import { formatearMoneda } from '@/lib/formatear-moneda'
import { BotonPagosFiado } from '@/features/ventas/deudores/components/boton-pagos-fiado'
import { BotonVerVenta } from '@/features/ventas/deudores/components/boton-ver-venta'
import { CampoMontoFiado } from '@/features/ventas/deudores/components/campo-monto-fiado'
import { EstadoProximoPago } from '@/features/ventas/deudores/components/estado-proximo-pago'
import { ListaPagosFiado } from '@/features/ventas/deudores/components/lista-pagos-fiado'
import type { FilaFiadoSeleccionable } from '@/features/ventas/deudores/types/cobro-deudor'

/** Props de la tabla de fiados pendientes (desde xl). */
interface TablaFiadosPendientesProps {
  filas: FilaFiadoSeleccionable[]
  onAlternarFiado: (idVenta: number) => void
  onCambiarMontoFiado: (idVenta: number, monto: number | null) => void
  onVerVenta: (idVenta: number) => void
  /** Lo que se va a cobrar, al pie de la misma tarjeta. */
  pie: ReactNode
}

// Misma distribucion que las otras tablas: grilla con subgrid, cada columna mide lo que su contenido.
const CLASE_FILA = 'col-span-full grid grid-cols-subgrid items-center border-b px-contorno'

/** Props de una fila de la tabla. */
interface FilaTablaFiadoProps {
  fila: FilaFiadoSeleccionable
  onAlternarFiado: (idVenta: number) => void
  onCambiarMontoFiado: (idVenta: number, monto: number | null) => void
  onVerVenta: (idVenta: number) => void
}

/**
 * Una fila de la tabla y, debajo, sus pagos cuando se despliegan. El fiado que llego desde "Ver deuda" viene tildado
 * y se lleva a la vista; el color es solo el de la casilla, asi destildarlo lo quita.
 */
function FilaTablaFiado({ fila, onAlternarFiado, onCambiarMontoFiado, onVerVenta }: FilaTablaFiadoProps) {
  const { fiado } = fila
  const referencia = useRef<HTMLDivElement>(null)
  // Solo estado de presentacion: si los pagos estan desplegados
  const [pagosAbiertos, setPagosAbiertos] = useState(false)
  const idListaPagos = `pagos-fiado-${fiado.idVenta}`

  useEffect(() => {
    if (fila.resaltado) referencia.current?.scrollIntoView({ block: 'center' })
  }, [fila.resaltado])

  return (
    <>
      <div
        ref={referencia}
        role="row"
        aria-selected={fila.seleccionado}
        className={cn(
          CLASE_FILA,
          'min-h-[5.25rem] py-2 transition-colors hover:bg-fondo-hover/60',
          pagosAbiertos ? 'border-b-0' : 'last:border-b-0',
          // Relleno muy claro: la fila tiene varios datos y controles, y la casilla marcada tiene que seguir viendose
          fila.seleccionado && 'bg-fondo-hover hover:bg-fondo-hover',
        )}
      >
        <div role="cell">
          {/* El label es el area de toque: de al menos 44 px, aunque la casilla mida menos */}
          <label className="-ml-3 flex min-h-11 min-w-11 cursor-pointer items-center justify-center">
            <Checkbox
              checked={fila.seleccionado}
              aria-label={`Cobrar el fiado ${fiado.numeroComprobante}`}
              onCheckedChange={() => onAlternarFiado(fiado.idVenta)}
            />
          </label>
        </div>
        <div role="cell" className="whitespace-nowrap tabular-nums">
          <p className="font-bold">{fiado.numeroComprobante}</p>
          <p className="text-auxiliar text-texto-suave">{formatearFecha(fiado.fechaHora)}</p>
        </div>
        <div role="cell">
          <EstadoProximoPago
            fecha={fiado.fechaEstimadaPago}
            vencido={fiado.fechaEstimadaVencida}
            tieneSaldo
          />
        </div>
        <div role="cell" className="justify-self-end whitespace-nowrap tabular-nums">
          {formatearMoneda(fiado.importeAdeudado)}
        </div>
        <div role="cell" className="justify-self-end">
          <BotonPagosFiado
            idLista={idListaPagos}
            numeroComprobante={fiado.numeroComprobante}
            montoPagado={fiado.montoPagado}
            cantidadPagos={fiado.pagos.length}
            abierto={pagosAbiertos}
            onAlternar={() => setPagosAbiertos(!pagosAbiertos)}
            // El boton trae su propio aire: se corre a la derecha para alinear el monto con su columna
            className={fiado.pagos.length > 0 ? '-mr-3' : undefined}
          />
        </div>
        <div role="cell" className="justify-self-end font-bold whitespace-nowrap tabular-nums">
          {formatearMoneda(fiado.montoFaltante)}
        </div>
        {/* El campo aparece solo en un fiado elegido: un monto en gris en los demas parecia ya cargado */}
        <div role="cell" className="w-32 justify-self-end">
          {fila.seleccionado ? (
            <CampoMontoFiado
              idCampo={`monto-fiado-${fiado.idVenta}`}
              etiquetaAccesible={`Monto a cobrar del fiado ${fiado.numeroComprobante}`}
              valor={fila.montoACobrar}
              deshabilitado={false}
              error={fila.errorMonto}
              onCambiar={(monto) => onCambiarMontoFiado(fiado.idVenta, monto)}
            />
          ) : (
            <p className="text-right text-texto-suave">
              <span aria-hidden="true">—</span>
              <span className="sr-only">Sin elegir</span>
            </p>
          )}
        </div>
        <div role="cell">
          <BotonVerVenta idVenta={fiado.idVenta} numeroComprobante={fiado.numeroComprobante} onVerVenta={onVerVenta} />
        </div>
      </div>

      {/* --- PAGOS DEL FIADO --- */}
      {/* Mini tabla con sus propios encabezados, de la columna Comprobante a la columna Pagado: asi los montos quedan
          bajo "Pagado" y las fechas no se leen como el vencimiento del fiado */}
      {pagosAbiertos && (
        <div
          role="row"
          className="col-span-full grid grid-cols-subgrid border-b bg-fondo-suave px-contorno py-interno last:border-b-0"
        >
          <div role="cell" className="col-span-4 col-start-2 min-w-0">
            <ListaPagosFiado
              idLista={idListaPagos}
              numeroComprobante={fiado.numeroComprobante}
              pagos={fiado.pagos}
              variante="tabla"
            />
          </div>
        </div>
      )}
    </>
  )
}

/** Tabla con los fiados pendientes de un deudor, para tildar los que se cobran y editar cuanto se cobra de cada uno. */
export function TablaFiadosPendientes({
  filas,
  onAlternarFiado,
  onCambiarMontoFiado,
  onVerVenta,
  pie,
}: TablaFiadosPendientesProps) {
  return (
    // overflow-clip y no hidden: recorta las esquinas sin impedir que el pie quede pegado abajo
    <Card className="gap-0 overflow-clip p-0">
      <div
        role="table"
        aria-label="Fiados pendientes, del más viejo al más nuevo"
        className="grid grid-cols-[repeat(8,auto)] justify-between gap-x-interno text-cuerpo"
      >
        {/* --- ENCABEZADO --- */}
        <div role="row" className={cn(CLASE_FILA, 'min-h-control font-medium text-texto-suave')}>
          {/* Ancho de la casilla de las filas, para que la columna no cambie */}
          <span role="columnheader" className="w-8">
            <span className="sr-only">Elegir</span>
          </span>
          <span role="columnheader">Comprobante</span>
          <span role="columnheader">Vence</span>
          <span role="columnheader" className="justify-self-end">
            Total
          </span>
          <span role="columnheader" className="justify-self-end">
            Pagado
          </span>
          <span role="columnheader" className="justify-self-end">
            Falta
          </span>
          <span role="columnheader" className="justify-self-end">
            A cobrar
          </span>
          <span role="columnheader">
            <span className="sr-only">Venta</span>
          </span>
        </div>

        {/* --- FILAS --- */}
        {filas.map((fila) => (
          <FilaTablaFiado
            key={fila.fiado.idVenta}
            fila={fila}
            onAlternarFiado={onAlternarFiado}
            onCambiarMontoFiado={onCambiarMontoFiado}
            onVerVenta={onVerVenta}
          />
        ))}
      </div>
      {pie}
    </Card>
  )
}
