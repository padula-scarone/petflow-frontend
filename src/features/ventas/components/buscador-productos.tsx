import { CLASE_BUSCADOR } from '@/features/ventas/config/clases-control-filtro'
import { Fragment, useEffect, useId, useRef, useState, type CSSProperties } from 'react'
import { ArrowLeft, Loader2, Search } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { cn } from '@/lib/utils'
import { formatearMoneda } from '@/lib/formatear-moneda'
import { EstadoErrorLista } from '@/features/ventas/components/estado-error-lista'
import { ImagenProducto } from '@/features/ventas/components/imagen-producto'
import { NombreProducto } from '@/features/ventas/components/nombre-producto'
import { useAltoVisible } from '@/features/ventas/hooks/use-alto-visible'
import { useBusquedaPantallaCompleta } from '@/features/ventas/hooks/use-busqueda-pantalla-completa'
import { useNavegacionSugerencias } from '@/features/ventas/hooks/use-navegacion-sugerencias'
import { useOcultarTecladoAlArrastrar } from '@/features/ventas/hooks/use-ocultar-teclado-al-arrastrar'
import type { EstadoCargaRecurso } from '@/features/ventas/types/carga'
import { formatearCantidad } from '@/features/ventas/utils/formatear-cantidad'

/** Producto del catalogo que coincide con el texto buscado. */
export interface ResultadoBuscadorProducto<Identificador extends string | number> {
  idProducto: Identificador
  nombreProducto: string
  /** URL de la miniatura del producto; conviene que sea una version chica, no la original. */
  urlImagen?: string
  /** Si viene, se muestra bajo el nombre como "Unidad" o "Granel". */
  formato?: 'unidad' | 'granel'
  /** Precio y stock faltan en la variante "filtro", que no los muestra. */
  precioUnitario?: number
  stockDisponible?: number
}



/** Productos que se ofrecen antes de escribir, bajo un mismo titulo. */
export interface GrupoSugerenciasBuscador<Identificador extends string | number> {
  titulo: string
  productos: ResultadoBuscadorProducto<Identificador>[]
}

/** Props del buscador de productos con desplegable de coincidencias. */
interface BuscadorProductosProps<Identificador extends string | number> {
  textoBusqueda: string
  resultadosBusqueda: ResultadoBuscadorProducto<Identificador>[]
  onBuscarProducto: (textoBusqueda: string) => void
  onAgregarProducto: (idProducto: Identificador) => void
  /** Por defecto "Buscar producto": corto para que entre entero en celular. */
  placeholder?: string
  /** Por defecto "Buscar producto por nombre". */
  etiquetaAccesible?: string
  /**
   * flotante: lista sobre el contenido (carrito). en-linea: la lista empuja el contenido; es la
   * opcion para campos dentro de un cuerpo con scroll, donde una lista flotante quedaria cortada.
   */
  modoResultados?: 'flotante' | 'en-linea'
  /** true: un producto sin stock se ve en la lista pero no se puede elegir. */
  bloquearSinStock?: boolean
  /** Productos que se ofrecen al tocar el campo, mientras no hay texto. */
  gruposSugerencias?: GrupoSugerenciasBuscador<Identificador>[]
  /**
   * Estado de carga del catalogo donde se busca. Si viene, el campo se ve y se puede usar siempre: mientras carga
   * muestra un spinner y, si ya se escribio algo, una fila "Cargando productos…" en lugar de "Sin resultados"; lo
   * escrito se resuelve solo cuando llega el catalogo. Con error, un aviso debajo del campo con Reintentar.
   * Sin esta prop el buscador se comporta como siempre.
   */
  estadoCatalogo?: EstadoCargaRecurso
  /** Reintenta la carga del catalogo (se usa con `estadoCatalogo` en error). */
  onReintentarCatalogo?: () => void
  /**
   * true: en celular y tablet, al tocar el campo el buscador ocupa toda la pantalla, con una flecha para volver. Al
   * elegir un producto se cierra. En escritorio se comporta como siempre. Solo para el modo flotante.
   */
  pantallaCompletaEnCelular?: boolean
  /**
   * venta: cada resultado con imagen, precio y stock. filtro: para buscar ventas ya hechas, donde el precio y el stock
   * de hoy no ayudan; solo el nombre, con la imagen a pantalla completa.
   */
  variante?: 'venta' | 'filtro'
  /** Id del campo, para enlazarlo con una etiqueta de afuera. */
  idCampo?: string
  /** Con pantalla completa: se llama cuando ya se cerro tras elegir un producto, para llevar la vista hasta el. */
  onCerradoTrasElegir?: (idProducto: Identificador) => void
}

export function BuscadorProductos<Identificador extends string | number>({
  textoBusqueda,
  resultadosBusqueda,
  onBuscarProducto,
  onAgregarProducto,
  placeholder = 'Buscar producto',
  etiquetaAccesible = 'Buscar producto por nombre',
  modoResultados = 'flotante',
  bloquearSinStock = false,
  gruposSugerencias = [],
  estadoCatalogo,
  onReintentarCatalogo,
  pantallaCompletaEnCelular = false,
  onCerradoTrasElegir,
  variante = 'venta',
  idCampo,
}: BuscadorProductosProps<Identificador>) {
  const esFiltro = variante === 'filtro'
  // Solo estado de presentacion: si el foco esta dentro del buscador (el campo o la lista)
  const [enfocado, setEnfocado] = useState(false)
  const campoReferencia = useRef<HTMLInputElement>(null)
  const cargandoCatalogo = estadoCatalogo?.fase === 'cargando'
  const errorCatalogo = estadoCatalogo?.fase === 'error'
  const desplegableVisible = textoBusqueda.trim() !== ''

  // --- PANTALLA COMPLETA (CELULAR Y TABLET) ---
  const { abierta, abrir, cerrar } = useBusquedaPantallaCompleta(pantallaCompletaEnCelular)

  // Al cerrarse ya no se esta buscando. Con la flecha el foco queda en ella y desaparece sin avisar que se perdio: sin
  // esto las sugerencias seguirian desplegadas bajo el campo
  const [abiertaAntes, setAbiertaAntes] = useState(abierta)
  if (abiertaAntes !== abierta) {
    setAbiertaAntes(abierta)
    if (!abierta) setEnfocado(false)
  }

  // --- SUGERENCIAS ---
  const gruposConProductos = gruposSugerencias.filter((grupo) => grupo.productos.length > 0)
  const sugeridos = gruposConProductos.flatMap((grupo) => grupo.productos)
  // Sin texto se ofrecen las sugerencias, solo mientras se esta buscando: una lista siempre abierta tapa el contenido.
  // A pantalla completa quedan aunque se oculte el teclado, que saca el foco del campo
  const mostrarSugerencias = !desplegableVisible && (enfocado || abierta) && sugeridos.length > 0
  const resultadosVisibles = desplegableVisible ? resultadosBusqueda : sugeridos

  const altoVisible = useAltoVisible()
  const estabaAbiertaRef = useRef(false)
  const idElegidoRef = useRef<Identificador | null>(null)
  // Se cierra por la flecha, por el "atras" del telefono o al elegir: en los tres casos queda como antes de abrirla
  useEffect(() => {
    const seCerro = estabaAbiertaRef.current && !abierta
    estabaAbiertaRef.current = abierta
    if (!seCerro) return
    onBuscarProducto('')
    campoReferencia.current?.blur()
    const idElegido = idElegidoRef.current
    idElegidoRef.current = null
    if (idElegido !== null) onCerradoTrasElegir?.(idElegido)
  }, [abierta, onBuscarProducto, onCerradoTrasElegir])
  // Con error no hay nada que listar: lo dice el aviso de debajo del campo, y "Sin resultados" seria enganoso
  const listaVisible = (desplegableVisible || mostrarSugerencias) && !errorCatalogo
  const arrastreResultados = useOcultarTecladoAlArrastrar(campoReferencia, abierta)

  // --- NAVEGACION CON FLECHAS ---
  const idLista = useId()
  const sinStock =(resultado: ResultadoBuscadorProducto<Identificador>) =>
    bloquearSinStock && (resultado.stockDisponible ?? 0) <= 0
  const elegirResultado = (resultado: ResultadoBuscadorProducto<Identificador>) => {
    onAgregarProducto(resultado.idProducto)
    // Elegido el producto, la lista se cierra; el campo se vuelve a abrir al enfocarlo
    campoReferencia.current?.blur()
    if (abierta) {
      idElegidoRef.current = resultado.idProducto
      cerrar()
    }
  }
  const navegacion = useNavegacionSugerencias({
    idLista,
    listaVisible,
    // Con la lista cerrada no hay nada que recorrer, aunque haya resultados guardados
    opcionesHabilitadas: listaVisible ? resultadosVisibles.map((resultado) => !sinStock(resultado)) : [],
    alElegir: (indiceOpcion) => elegirResultado(resultadosVisibles[indiceOpcion]),
  })

  // --- UNA FILA DE LA LISTA ---
  const dibujarOpcion = (resultado: ResultadoBuscadorProducto<Identificador>, indiceResultado: number) => {
    const resultadoSinStock = sinStock(resultado)
    return (
      <li key={resultado.idProducto} role="presentation">
        <button
          type="button"
          disabled={resultadoSinStock}
          {...navegacion.propiedadesOpcion(indiceResultado)}
          className="flex min-h-control w-full items-center justify-between gap-interno rounded-chico px-3 py-2 text-left text-cuerpo aria-selected:bg-fondo-seleccion focus-visible:outline-none disabled:cursor-not-allowed disabled:opacity-60"
          onClick={() => elegirResultado(resultado)}
        >
          <span className="flex min-w-0 items-center gap-interno">
            <ImagenProducto
              urlImagen={resultado.urlImagen}
              className={cn('size-10', esFiltro && 'lg:hidden')}
            />
            {/* Nada se corta con puntos suspensivos: lo que no entra pasa al renglon siguiente */}
            <span className="flex min-w-0 flex-col">
              <span className="font-medium tabular-nums">
                <NombreProducto nombre={resultado.nombreProducto} formato={resultado.formato} />
              </span>
            </span>
          </span>
          {resultado.precioUnitario !== undefined && resultado.stockDisponible !== undefined && (
            <span className="flex shrink-0 flex-col items-end text-auxiliar tabular-nums sm:flex-row sm:gap-interno">
              <span className="font-medium">
                {formatearMoneda(resultado.precioUnitario)}
              </span>
              <span className={resultadoSinStock ? 'font-medium text-peligro' : 'text-texto-principal'}>
                {/* Con el formato conocido el stock lleva su unidad ("89 u", "73,445 kg"), igual que en el carrito */}
                {resultadoSinStock
                  ? 'Sin stock'
                  : `Stock: ${resultado.formato ? formatearCantidad(resultado.stockDisponible, resultado.formato) : resultado.stockDisponible}`}
              </span>
            </span>
          )}
        </button>
      </li>
    )
  }

  return (
    <div
      className={cn(
        'relative',
        // El campo es el mismo elemento antes y despues de abrirse: no pierde el foco y el teclado se abre con el toque
        abierta &&
          'max-lg:fixed max-lg:inset-x-0 max-lg:top-0 max-lg:z-50 max-lg:flex max-lg:h-[var(--alto-visible,100dvh)] max-lg:flex-col max-lg:bg-fondo-tarjeta',
      )}
      style={abierta && altoVisible !== null ? ({ '--alto-visible': `${altoVisible}px` } as CSSProperties) : undefined}
      role={abierta ? 'dialog' : undefined}
      aria-label={abierta ? etiquetaAccesible : undefined}
      data-busqueda-completa={abierta ? '' : undefined}
      // Marca para el modal que lo contiene: con la lista abierta, Escape es del buscador y no cierra el modal
      data-buscador-abierto={listaVisible ? '' : undefined}
      onFocus={() => setEnfocado(true)}
      // Escape vacia el texto o, con las sugerencias abiertas, las cierra: desde el campo o desde la lista, y sin
      // cerrar el modal que contenga al buscador
      onKeyDown={(evento) => {
        if (evento.key !== 'Escape') return
        if (textoBusqueda !== '') {
          evento.stopPropagation()
          onBuscarProducto('')
        } else if (abierta) {
          cerrar()
        } else if (mostrarSugerencias) {
          evento.stopPropagation()
          if (document.activeElement instanceof HTMLElement) document.activeElement.blur()
        }
      }}
      // Mover el foco dentro del buscador no lo cierra; al salir, la lista se cierra y no queda nada resaltado
      onBlur={(evento) => {
        if (evento.currentTarget.contains(evento.relatedTarget)) return
        setEnfocado(false)
        navegacion.reiniciar()
      }}
    >
      {/* --- CAMPO DE BUSQUEDA --- */}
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
          {/* Mientras llega el catalogo el campo sigue siendo usable: solo un spinner a la derecha avisa que carga */}
          {cargandoCatalogo && (
            <>
              <Loader2
                aria-hidden="true"
                className="pointer-events-none absolute top-1/2 right-4 size-4 -translate-y-1/2 animate-spin text-texto-suave"
              />
              <span role="status" className="sr-only">
                Cargando productos
              </span>
            </>
          )}
          <Input
            id={idCampo}
            ref={campoReferencia}
            type="text"
            autoComplete="off"
            aria-label={etiquetaAccesible}
            placeholder={placeholder}
            className={cn(CLASE_BUSCADOR, 'rounded-full pl-11', cargandoCatalogo && 'pr-11')}
            value={textoBusqueda}
            {...navegacion.propiedadesCampo}
            onFocus={abrir}
            onChange={(evento) => {
              // Otro texto, otra lista: se empieza de nuevo sin nada resaltado
              navegacion.reiniciar()
              onBuscarProducto(evento.target.value)
            }}
          />
        </div>
      </div>

      {/* --- DESPLEGABLE DE RESULTADOS --- */}
      {listaVisible && (
        <ul
          {...navegacion.propiedadesLista}
          {...arrastreResultados}
          // Tocar un sugerido no debe sacar el foco del campo antes del clic: si no, la lista se cierra y el clic se pierde
          onMouseDown={(evento) => evento.preventDefault()}
          className={cn(
            'max-h-72 overflow-y-auto rounded-grande border bg-fondo-desplegable p-1 text-texto-desplegable shadow-flotante',
            modoResultados === 'flotante' ? 'absolute inset-x-0 top-full z-20 mt-1' : 'mt-2',
            // En escritorio la lista de este buscador llega hasta cerca del borde inferior de la ventana
            pantallaCompletaEnCelular && (esFiltro ? 'lg:max-h-60' : 'lg:max-h-[calc(100dvh-14.5rem)]'),
            // A pantalla completa la lista deja de flotar y ocupa todo el alto que queda bajo el campo
            abierta &&
              'max-lg:static max-lg:mt-0 max-lg:max-h-none max-lg:min-h-0 max-lg:flex-1 max-lg:overscroll-contain max-lg:rounded-none max-lg:border-0 max-lg:bg-fondo-tarjeta max-lg:shadow-none',
          )}
        >
          {mostrarSugerencias ? (
            gruposConProductos.map((grupo, indiceGrupo) => {
              // Las flechas recorren todas las sugerencias seguidas: cada grupo arranca donde termino el anterior
              const anteriores = gruposConProductos.slice(0, indiceGrupo).flatMap((previo) => previo.productos).length
              return (
                <Fragment key={grupo.titulo}>
                  <li role="presentation" className="px-3 pt-2 pb-1 text-auxiliar font-medium text-texto-suave">
                    {grupo.titulo}
                  </li>
                  {grupo.productos.map((producto, indice) => dibujarOpcion(producto, anteriores + indice))}
                </Fragment>
              )
            })
          ) : resultadosVisibles.length === 0 ? (
            <li className="flex items-center gap-2 px-3 py-3 text-cuerpo text-texto-suave">
              {/* Sin catalogo todavia no se puede decir que no hay resultados */}
              {cargandoCatalogo ? (
                <>
                  <Loader2 aria-hidden="true" className="size-4 shrink-0 animate-spin" />
                  Cargando productos…
                </>
              ) : (
                'Sin resultados'
              )}
            </li>
          ) : (
            resultadosVisibles.map(dibujarOpcion)
          )}
        </ul>
      )}

      {/* --- ERROR AL CARGAR EL CATALOGO --- */}
      {/* En el flujo, debajo del campo y no flotante: es un estado que dura hasta reintentar y no tiene que tapar nada */}
      {errorCatalogo && (
        <div className={cn('mt-2', abierta && 'max-lg:px-contorno')}>
          <EstadoErrorLista
            titulo="No se pudieron cargar los productos"
            mensaje={estadoCatalogo.mensajeError ?? ''}
            onReintentar={() => onReintentarCatalogo?.()}
          />
        </div>
      )}
    </div>
  )
}
