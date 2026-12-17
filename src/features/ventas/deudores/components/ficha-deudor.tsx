import { ArrowLeft, CircleCheck, UserRoundX } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Card } from '@/components/ui/card'
import { Checkbox } from '@/components/ui/checkbox'
import { Skeleton } from '@/components/ui/skeleton'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
import { EstadoErrorLista } from '@/features/ventas/components/estado-error-lista'
import { EstadoVacioLista } from '@/features/ventas/components/estado-vacio-lista'
import { CLASE_VACIO_SIN_MARCO } from '@/features/ventas/config/clases-lista-plana'
import type { OrigenFicha } from '@/features/ventas/deudores/config/rutas-deudores'
import { BarraCobroFiados } from '@/features/ventas/deudores/components/barra-cobro-fiados'
import { FranjaDeudorFija } from '@/features/ventas/deudores/components/franja-deudor-fija'
import { useDeudaFueraDeVista } from '@/features/ventas/deudores/hooks/use-deuda-fuera-de-vista'
import { EncabezadoFichaDeudor } from '@/features/ventas/deudores/components/encabezado-ficha-deudor'
import { IndicadorEtapasCobro } from '@/features/ventas/deudores/components/indicador-etapas-cobro'
import { PieCobroFiados } from '@/features/ventas/deudores/components/pie-cobro-fiados'
import { TablaFiadosPendientes } from '@/features/ventas/deudores/components/tabla-fiados-pendientes'
import { TarjetaFiadoPendiente } from '@/features/ventas/deudores/components/tarjeta-fiado-pendiente'
import type { FichaDeudorProps, PestanaFicha } from '@/features/ventas/deudores/types/cobro-deudor'

/** Texto del boton que vuelve a la pantalla de la que se llego. */
const DESTINO_VOLVER: Record<OrigenFicha, string> = {
  deudores: 'Volver a Deudores',
  historial: 'Volver al Historial',
}

/** Boton para volver a la pantalla de la que se llego a la ficha: la lista de Deudores o el Historial. */
function BotonVolver({ origen, onVolver }: { origen: OrigenFicha; onVolver: () => void }) {
  return (
    <Button type="button" variant="ghost" className="-ml-3 self-start max-lg:-ml-2" onClick={onVolver}>
      <ArrowLeft aria-hidden="true" />
      {DESTINO_VOLVER[origen]}
    </Button>
  )
}

/** En celular cada pestana va en dos renglones, con su nombre completo, para que las tres entren en 320 px. */
const CLASE_PESTANA = 'max-lg:min-h-13 max-sm:px-0.5 max-sm:py-1.5 max-sm:text-auxiliar'

/** El nombre de una pestana, cortado en celular despues de la primera palabra, y cuantos tiene. */
function NombrePestana({ primera, resto, cantidad }: { primera: string; resto: string; cantidad: number | null }) {
  return (
    <span>
      <span className="max-sm:block">{primera} </span>
      {resto}
      {cantidad !== null && ` (${cantidad})`}
    </span>
  )
}

/** Marcador de posicion mientras se pide la cuenta del deudor. */
function EstadoCargandoFicha() {
  return (
    <div role="status" aria-busy="true" className="flex flex-col gap-bloque">
      <span className="sr-only">Cargando el deudor</span>
      <Skeleton className="h-28 w-full" />
      <Skeleton className="h-56 w-full" />
    </div>
  )
}

/**
 * Ficha de un deudor. Arriba quien es y cuanto debe; abajo, en pestanas, sus fiados pendientes (con lo que se va a
 * cobrar al pie), los saldados y los cobros que se le hicieron. Se tildan los fiados y se elige cuanto de cada uno: un fiado a medias sigue pendiente. Tabla desde xl; antes, tarjetas
 * (secciones planas en celular y tablet, como las listas).
 */
export function FichaDeudor({
  estadoFicha,
  filasFiados,
  resumenSeleccion,
  origen,
  onVolver,
  onReintentar,
  onEditarDeudor,
  onAlternarFiado,
  onCambiarMontoFiado,
  onSeleccionarTodos,
  onCobrarFiados,
  onVerVenta,
  pestana,
  onCambiarPestana,
  listaSaldados,
  listaCobros,
}: FichaDeudorProps) {
  const { referencia: referenciaDeudor, fuera: deudaFueraDeVista } = useDeudaFueraDeVista()

  if (estadoFicha.tipo !== 'listo') {
    return (
      <section className="flex flex-1 flex-col gap-bloque">
        <h1 className="sr-only">Deudor</h1>
        <BotonVolver origen={origen} onVolver={onVolver} />
        {estadoFicha.tipo === 'cargando' && <EstadoCargandoFicha />}
        {estadoFicha.tipo === 'error' && (
          <EstadoErrorLista
            titulo="No se pudo cargar el deudor"
            mensaje={estadoFicha.mensaje}
            onReintentar={onReintentar}
          />
        )}
        {estadoFicha.tipo === 'no-encontrado' && (
          <EstadoVacioLista
            icono={UserRoundX}
            titulo="No encontramos a este deudor"
            descripcion="Puede que se haya eliminado. Volvé a la lista para buscarlo."
            accion={
              <Button type="button" onClick={onVolver}>
                {DESTINO_VOLVER[origen]}
              </Button>
            }
          />
        )}
      </section>
    )
  }

  const { deudor, saldo } = estadoFicha
  const hayFiados = filasFiados.length > 0

  return (
    <section className="pantalla-plana flex min-h-full flex-col gap-bloque">
      <FranjaDeudorFija nombre={deudor.nombreCompleto} saldo={saldo} visible={deudaFueraDeVista} />
      {/* Elegir los fiados es el primer paso del cobro. Sin nada pendiente no hay cobro que recorrer */}
      {hayFiados && <IndicadorEtapasCobro etapaActual="fiados" className="max-lg:px-3" />}

      <BotonVolver origen={origen} onVolver={onVolver} />

      {/* --- QUIEN ES Y CUANTO DEBE --- */}
      {/* El after es la linea que la separa de la lista en celular, de borde a borde */}
      <div
        ref={referenciaDeudor}
        className="secciones-planas secciones-compactas max-lg:after:-mx-contorno max-lg:after:block max-lg:after:border-b max-lg:after:border-borde"
      >
        <EncabezadoFichaDeudor deudor={deudor} saldo={saldo} onEditarDeudor={onEditarDeudor} />
      </div>

      {/* --- FIADOS: UNA LISTA POR VEZ, PARA NO APILARLAS --- */}
      <Tabs value={pestana} onValueChange={(valor) => onCambiarPestana(valor as PestanaFicha)}>
        <TabsList data-pestanas-subrayadas aria-label="Fiados y pagos del deudor" className="max-lg:-mx-contorno max-lg:w-auto">
          <TabsTrigger value="pendientes" className={CLASE_PESTANA}>
            <NombrePestana primera="Fiados" resto="pendientes" cantidad={filasFiados.length} />
          </TabsTrigger>
          <TabsTrigger value="saldados" className={CLASE_PESTANA}>
            <NombrePestana primera="Fiados" resto="saldados" cantidad={estadoFicha.cantidadFiadosSaldados} />
          </TabsTrigger>
          {/* Los fiados son lo que se debe; los pagos, la plata que fue entrando: la linea los separa en dos grupos */}
          <span aria-hidden="true" className="my-2 w-px shrink-0 bg-borde-campo" />
          <TabsTrigger value="cobros" className={CLASE_PESTANA}>
            {/* Con un back que todavia no dice cuantos son, va sin numero */}
            <NombrePestana primera="Historial" resto="de pagos" cantidad={estadoFicha.cantidadCobros} />
          </TabsTrigger>
        </TabsList>

        <TabsContent value="pendientes">
          {!hayFiados ? (
            <div className={CLASE_VACIO_SIN_MARCO}>
              <Card className="items-center gap-interno px-contorno py-10 text-center">
                <CircleCheck aria-hidden="true" className="size-8 text-green-700" />
                <p className="font-medium">No tiene fiados pendientes</p>
              </Card>
            </div>
          ) : (
            <>
              {/* Con su texto y fuera de la tabla: una casilla sola en el encabezado no decia para que era. En PC queda
                  alineada con las casillas de las filas */}
              <label className="flex min-h-11 w-fit cursor-pointer items-center gap-interno text-cuerpo font-medium max-lg:px-1 xl:pl-contorno">
                <Checkbox checked={resumenSeleccion.todosSeleccionados} onCheckedChange={onSeleccionarTodos} />
                Seleccionar todo
              </label>

              {/* --- TARJETAS (HASTA XL) --- */}
              <div className="xl:hidden">
                {/* grid-cols-1 = minmax(0, 1fr): sin esto la columna crece al ancho del contenido y la tarjeta se corta */}
                <ul className="grid grid-cols-1 gap-interno max-lg:gap-0 lg:grid-cols-2">
                  {filasFiados.map((fila) => (
                    <li key={fila.fiado.idVenta} className="secciones-planas secciones-compactas min-w-0">
                      <TarjetaFiadoPendiente
                        fila={fila}
                        onAlternarFiado={onAlternarFiado}
                        onCambiarMontoFiado={onCambiarMontoFiado}
                        onVerVenta={onVerVenta}
                      />
                    </li>
                  ))}
                </ul>
              </div>

              {/* --- TABLA (DESDE XL) --- */}
              <div className="hidden xl:block">
                <TablaFiadosPendientes
                  filas={filasFiados}
                  onAlternarFiado={onAlternarFiado}
                  onCambiarMontoFiado={onCambiarMontoFiado}
                  onVerVenta={onVerVenta}
                  pie={
                    <PieCobroFiados
                      resumen={resumenSeleccion}
                      cantidadFiados={filasFiados.length}
                      onCobrarFiados={onCobrarFiados}
                    />
                  }
                />
              </div>
            </>
          )}
        </TabsContent>

        <TabsContent value="saldados">{listaSaldados}</TabsContent>

        <TabsContent value="cobros">{listaCobros}</TabsContent>
      </Tabs>

      {/* --- LO QUE SE COBRA (HASTA XL) --- */}
      {/* Sin nada elegido no hay que cobrar: se ve el menu en su lugar */}
      {hayFiados && pestana === 'pendientes' && resumenSeleccion.cantidadSeleccionados > 0 && (
        <BarraCobroFiados resumen={resumenSeleccion} onCobrarFiados={onCobrarFiados} />
      )}
    </section>
  )
}
