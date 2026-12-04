import { useEffect, useId, useRef, type CSSProperties } from 'react'
import { ArrowLeft, Loader2, Plus, Search } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { DatosContactoDeudor } from '@/features/ventas/deudores/components/datos-contacto-deudor'
import { useAltoVisible } from '@/features/ventas/hooks/use-alto-visible'
import { useBusquedaPantallaCompleta } from '@/features/ventas/hooks/use-busqueda-pantalla-completa'
import { useNavegacionSugerencias } from '@/features/ventas/hooks/use-navegacion-sugerencias'
import { useOcultarTecladoAlArrastrar } from '@/features/ventas/hooks/use-ocultar-teclado-al-arrastrar'
import { cn } from '@/lib/utils'
import type { Deudor, EstadoBusquedaDeudor } from '@/features/ventas/deudores/types/deudor'

/** Props del buscador de deudores por nombre o DNI. */
interface BuscadorDeudorProps {
  textoBusqueda: string
  estadoBusqueda: EstadoBusquedaDeudor
  onBuscarDeudor: (texto: string) => void
  onReintentarBusqueda: () => void
  onSeleccionarDeudor: (deudor: Deudor) => void
  onNuevoDeudor: () => void
}

/**
 * Buscador de deudores con lista de coincidencias (combobox): nombre o DNI, parcial y sin distinguir mayusculas.
 * La lista flota debajo del campo, con la misma estetica que la del buscador de productos de Registrar Venta. En
 * celular y tablet, al tocar el campo ocupa toda la pantalla, con una flecha para volver; al elegir se cierra.
 * Siempre ofrece "Nuevo deudor" para quien todavia no esta cargado.
 */
export function BuscadorDeudor({
  textoBusqueda,
  estadoBusqueda,
  onBuscarDeudor,
  onReintentarBusqueda,
  onSeleccionarDeudor,
  onNuevoDeudor,
}: BuscadorDeudorProps) {
  const idCampo = useId()
  const idLista = useId()
  const campoReferencia = useRef<HTMLInputElement>(null)
  const listaVisible = estadoBusqueda.fase !== 'inactivo'
  const deudoresVisibles = estadoBusqueda.fase === 'con-resultados' ? estadoBusqueda.deudores : []

  // --- PANTALLA COMPLETA (CELULAR Y TABLET) ---
  const { abierta, abrir, cerrar } = useBusquedaPantallaCompleta(true)
  const arrastreResultados = useOcultarTecladoAlArrastrar(campoReferencia, abierta)
  const altoVisible = useAltoVisible()
  const estabaAbiertaRef = useRef(false)
  // Se cierra por la flecha o por el "atras" del telefono: queda como antes de abrirla
  useEffect(() => {
    const seCerro = estabaAbiertaRef.current && !abierta
    estabaAbiertaRef.current = abierta
    if (!seCerro) return
    onBuscarDeudor('')
    campoReferencia.current?.blur()
  }, [abierta, onBuscarDeudor])

  const elegirDeudor = (deudor: Deudor) => {
    campoReferencia.current?.blur()
    cerrar()
    onSeleccionarDeudor(deudor)
  }
  const cargarNuevoDeudor = () => {
    cerrar()
    onNuevoDeudor()
  }
  const navegacion = useNavegacionSugerencias({
    idLista,
    listaVisible,
    opcionesHabilitadas: deudoresVisibles.map(() => true),
    alElegir: (indiceOpcion) => elegirDeudor(deudoresVisibles[indiceOpcion]),
  })

  return (
    <div
      className={cn(
        'flex flex-col gap-interno',
        // El campo es el mismo elemento antes y despues de abrirse: no pierde el foco y el teclado se abre con el toque
        abierta &&
          'max-lg:fixed max-lg:inset-x-0 max-lg:top-0 max-lg:z-50 max-lg:h-[var(--alto-visible,100dvh)] max-lg:gap-0 max-lg:bg-fondo-tarjeta',
      )}
      style={abierta && altoVisible !== null ? ({ '--alto-visible': `${altoVisible}px` } as CSSProperties) : undefined}
      role={abierta ? 'dialog' : undefined}
      aria-label={abierta ? 'Buscar deudor' : undefined}
      data-busqueda-completa={abierta ? '' : undefined}
      // Escape vacia el texto sin cerrar el dialogo o la pantalla que contenga al buscador
      onKeyDown={(evento) => {
        if (evento.key !== 'Escape') return
        if (textoBusqueda !== '') {
          evento.stopPropagation()
          onBuscarDeudor('')
        } else if (abierta) {
          cerrar()
        }
      }}
    >
      <Label htmlFor={idCampo} className={cn('text-cuerpo text-texto-suave', abierta && 'max-lg:sr-only')}>
        Buscar deudor por nombre o DNI
      </Label>
      <div className={cn('flex flex-col gap-interno sm:flex-row', abierta && 'max-lg:min-h-0 max-lg:flex-1 max-lg:flex-col max-lg:gap-0')}>
        <div className={cn('relative flex-1', abierta && 'max-lg:flex max-lg:min-h-0 max-lg:flex-col')}>
          {/* --- CAMPO, CON LA FLECHA PARA VOLVER CUANDO ESTA ABIERTO --- */}
          <div className={cn('flex items-center gap-1', abierta && 'max-lg:border-b max-lg:p-contorno')}>
            {abierta && (
              <Button type="button" variant="ghost" size="icon" aria-label="Volver" className="shrink-0 lg:hidden" onClick={cerrar}>
                <ArrowLeft className="size-5" />
              </Button>
            )}
            <div className="relative min-w-0 flex-1">
          <Search
            aria-hidden="true"
            className="pointer-events-none absolute top-1/2 left-4 size-5 -translate-y-1/2 text-texto-suave"
          />
          <Input
            id={idCampo}
            ref={campoReferencia}
            type="text"
            autoComplete="off"
            placeholder="Ej.: Marta o 20111222"
            className="rounded-full bg-fondo-tarjeta pl-11"
            value={textoBusqueda}
            {...navegacion.propiedadesCampo}
            onFocus={abrir}
            onChange={(evento) => {
              navegacion.reiniciar()
              onBuscarDeudor(evento.target.value)
            }}
          />
            </div>
          </div>

          {/* --- LISTA DE RESULTADOS --- */}
          {/* Dentro del contenedor del campo: flota debajo de el y mide lo mismo */}
          {listaVisible && (
            <ul
              {...navegacion.propiedadesLista}
              {...arrastreResultados}
              aria-label="Deudores encontrados"
              // Tocar un resultado no debe sacar el foco del campo antes del clic: si no, la lista se cierra y el clic se pierde
              onMouseDown={(evento) => evento.preventDefault()}
              className={cn(
                'absolute inset-x-0 top-full z-20 mt-1 max-h-72 overflow-y-auto rounded-grande border bg-fondo-desplegable p-1 text-texto-desplegable shadow-flotante',
                // A pantalla completa la lista deja de flotar y ocupa el alto que queda bajo el campo
                abierta &&
                  'max-lg:static max-lg:mt-0 max-lg:max-h-none max-lg:min-h-0 max-lg:flex-1 max-lg:overscroll-contain max-lg:rounded-none max-lg:border-0 max-lg:bg-fondo-tarjeta max-lg:shadow-none',
              )}
            >
              {estadoBusqueda.fase === 'cargando' && (
                <li role="presentation" className="flex items-center gap-interno px-3 py-3 text-cuerpo text-texto-suave">
                  <Loader2 aria-hidden="true" className="size-4 animate-spin motion-reduce:animate-none" />
                  Buscando…
                </li>
              )}
              {estadoBusqueda.fase === 'error' && (
                <li role="presentation" className="flex flex-col items-start gap-interno px-3 py-3 text-cuerpo">
                  <span role="alert" className="text-peligro">
                    {estadoBusqueda.mensaje}
                  </span>
                  <Button type="button" variant="outline" className="bg-fondo-tarjeta" onClick={onReintentarBusqueda}>
                    Reintentar
                  </Button>
                </li>
              )}
              {estadoBusqueda.fase === 'sin-resultados' && (
                <li role="presentation" className="flex flex-col items-start gap-interno px-3 py-3 text-cuerpo">
                  <span role="status" className="text-texto-suave">
                    No encontramos a nadie con «{estadoBusqueda.textoBuscado}».
                  </span>
                  <Button type="button" variant="outline" className="bg-fondo-tarjeta" onClick={cargarNuevoDeudor}>
                    <Plus aria-hidden="true" />
                    Cargar como nuevo deudor
                  </Button>
                </li>
              )}
              {deudoresVisibles.map((deudor, indiceDeudor) => (
                <li key={deudor.idDeudor} role="presentation">
                  <button
                    type="button"
                    {...navegacion.propiedadesOpcion(indiceDeudor)}
                    className="flex min-h-control w-full flex-col items-start justify-center gap-0.5 rounded-chico px-3 py-2 text-left text-cuerpo aria-selected:bg-fondo-seleccion focus-visible:outline-none sm:flex-row sm:items-center sm:justify-between sm:gap-interno"
                    onClick={() => elegirDeudor(deudor)}
                  >
                    <span className="min-w-0 font-medium">{deudor.nombreCompleto}</span>
                    <DatosContactoDeudor dni={deudor.dni} className="shrink-0 text-auxiliar text-texto-suave" />
                  </button>
                </li>
              ))}
            </ul>
          )}
        </div>
        <Button
          type="button"
          variant="outline"
          className={cn('bg-fondo-tarjeta', abierta && 'max-lg:m-contorno max-lg:mt-auto')}
          // Tocarlo no debe sacar el foco del campo antes del clic
          onMouseDown={(evento) => evento.preventDefault()}
          onClick={cargarNuevoDeudor}
        >
          <Plus aria-hidden="true" />
          Nuevo deudor
        </Button>
      </div>
    </div>
  )
}
