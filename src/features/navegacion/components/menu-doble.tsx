import { useEffect, useRef, type CSSProperties } from 'react'
import { LogoPetflow } from '@/components/logo-petflow'
import { cn } from '@/lib/utils'
import { AvisoCajaCerrada } from '@/features/caja/components/aviso-caja-cerrada'
import { CampanaNotificaciones } from '@/features/navegacion/components/campana-notificaciones'
import { useBarrasDesplazables } from '@/features/navegacion/hooks/use-barras-desplazables'
import { useGestoSecciones } from '@/features/navegacion/hooks/use-gesto-secciones'
import { useUnirFranjaFija } from '@/features/navegacion/hooks/use-unir-franja-fija'
import { BarraInferiorModulos } from '@/features/navegacion/components/barra-inferior-modulos'
import { BarraLateralModulos } from '@/features/navegacion/components/barra-lateral-modulos'
import { MenuUsuario } from '@/features/navegacion/components/menu-usuario'
import { PestanasSecciones } from '@/features/navegacion/components/pestanas-secciones'
import type { MenuDobleProps } from '@/features/navegacion/types/menu'

export function MenuDoble({
  modulos,
  idModuloActivo,
  idSeccionActiva,
  usuario,
  cajaAbierta,
  onSeleccionarModulo,
  onSeleccionarSeccion,
  onAbrirMiPerfil,
  onCerrarSesion,
  permiteGestoSecciones = false,
  claveContenido = '',
  children,
}: MenuDobleProps) {
  const contenidoRef = useRef<HTMLElement>(null)
  const cuerpoRef = useRef<HTMLDivElement>(null)
  const {
    cabeceraRef,
    visible: cabeceraVisible,
    menuVisible,
    altoCabecera,
  } = useBarrasDesplazables(contenidoRef)
  useUnirFranjaFija(contenidoRef, cabeceraRef)
  const seccionesDelModulo =
    modulos.find((modulo) => modulo.idModulo === idModuloActivo)?.secciones ?? []

  const destinoGesto = useGestoSecciones({
    cuerpoRef,
    secciones: seccionesDelModulo,
    idSeccionActiva,
    habilitado: permiteGestoSecciones,
    onSeleccionarSeccion,
  })
  // Pasado el punto de cambio, el violeta ya marca la pestana a la que se va
  const idSeccionResaltada = destinoGesto?.alcanzado ? destinoGesto.idSeccion : undefined

  // Al cambiar de modulo, de seccion o de pantalla el contenido vuelve a su inicio. Se mueve el
  // scroll en lugar de cambiar la key: remontar el contenido destruiria el estado de las rutas hijas
  useEffect(() => {
    contenidoRef.current?.scrollTo({ top: 0 })
  }, [idModuloActivo, idSeccionActiva, claveContenido])

  return (
    // La pantalla ocupa exactamente el alto visible: solo el contenido hace scroll. relative: lo que esta posicionado
    // en absoluto (como los textos sr-only de las tablas) toma este contenedor como referencia; sin eso su
    // referencia es la ventana, el overflow-hidden no lo recorta y alarga el documento: aparece una segunda barra
    <div className="relative flex h-dvh flex-col overflow-hidden bg-fondo-pagina">
      {/* --- BARRA LATERAL (ESCRITORIO) --- */}
      <BarraLateralModulos
        modulos={modulos}
        idModuloActivo={idModuloActivo}
        onSeleccionarModulo={onSeleccionarModulo}
      />

      {/* --- CABECERA DE ESCRITORIO: SECCIONES, ESTADO DE LA CAJA Y NOTIFICACIONES, SIEMPRE A LA VISTA --- */}
      {/* El logo vive en el menu lateral y en mobile la cabecera esta dentro del contenido. En PC no hay tarjetas ni
          bordes: las secciones van sueltas sobre la pagina y solo la campana, que se toca sin navegar, lleva el estilo de
          los controles. La caja solo se avisa cuando esta cerrada: una franja debajo, del ancho del contenido. El marco (menu, cabecera y cuenta) queda a 16 px de los bordes de la pantalla; el
          contenido tiene su propio aire (contorno). La fila mide lo que las secciones (40 px) y respeta el mismo ancho
          maximo que las pantallas, asi empieza y termina donde el contenido. Sin linea ni degradado debajo: el fondo
          solido de la cabecera corta lo que se desplaza. */}
      <header className="relative z-30 hidden shrink-0 lg:ml-58 lg:block">
        {/* Reserva el mismo lugar que la barra de desplazamiento del contenido, para quedar centrada como el */}
        <div className="relative z-10 overflow-hidden px-contorno py-4 [scrollbar-gutter:stable]">
          <div className="mx-auto flex w-full max-w-6xl items-start justify-between gap-bloque">
            {/* Un modulo sin secciones no muestra la isla vacia */}
            {seccionesDelModulo.length > 0 && (
              <div className="flex h-10 min-w-0 items-center [&>nav]:px-0">
                <PestanasSecciones
                  secciones={seccionesDelModulo}
                  idSeccionActiva={idSeccionActiva}
                  onSeleccionarSeccion={onSeleccionarSeccion}
                />
              </div>
            )}
            <CampanaNotificaciones conBorde className="ml-auto" />
          </div>
          <AvisoCajaCerrada cajaAbierta={cajaAbierta} className="mx-auto mt-4 max-w-6xl" />
        </div>
      </header>

      {/* --- EL USUARIO, AL PIE DE LA COLUMNA DEL MENU LATERAL (ESCRITORIO) --- */}
      {/* Mismo ancho y relleno lateral que el menu, asi la pastilla mide lo que miden los modulos */}
      <div className="fixed bottom-4 left-0 z-40 hidden h-14 w-58 items-center px-4 lg:flex">
        <MenuUsuario
          conNombre
          usuario={usuario}
          cajaAbierta={cajaAbierta}
          onAbrirMiPerfil={onAbrirMiPerfil}
          onCerrarSesion={onCerrarSesion}
        />
      </div>

      {/* --- CONTENIDO (UNICA ZONA CON SCROLL) --- */}
      <main
        ref={contenidoRef}
        data-contenido
        // Las pantallas con elementos fijos arriba (como los filtros del Historial) se acomodan debajo
        // de la cabecera con esta variable: vale su alto mientras se ve y 0 cuando se oculta
        style={{ '--alto-cabecera': `${cabeceraVisible ? altoCabecera : 0}px` } as CSSProperties}
        className="relative flex min-h-0 flex-1 flex-col overflow-x-hidden overflow-y-auto p-contorno lg:ml-58 lg:[scrollbar-gutter:stable]"
      >
        {/* --- CABECERA DE MOBILE: UNA SOLA BARRA BLANCA CON LOGO, CAJA, USUARIO Y SECCIONES --- */}
        {/* Va dentro del area con scroll y se oculta al bajar; reaparece apenas se sube un poco. Se corre sin ocupar ni
            liberar lugar, asi el contenido no salta.
            Los margenes negativos la llevan de borde a borde, sobre el padding del contenido; el top
            negativo compensa ese padding (sticky se mide desde el borde interno).
            El fondo blanco y la curva van en la caja de adentro: pb-contorno es el aire de abajo, parte de la cabecera y
            no un margen de afuera, y ahi queda libre lo que se ve por las esquinas.
            inert: oculta no recibe foco ni lee un lector de pantalla */}
        <div
          ref={cabeceraRef}
          inert={!cabeceraVisible}
          className={cn(
            'cabecera-celular sticky -top-contorno z-30 -mx-contorno -mt-contorno shrink-0 pb-contorno transition-transform duration-200 motion-reduce:transition-none lg:hidden',
            !cabeceraVisible && '-translate-y-full',
          )}
        >
          <div className="overflow-hidden rounded-b-barra bg-fondo-pagina pt-contorno pb-3 shadow-[0_1px_0_var(--color-borde)]">
            <div className="flex items-center justify-between gap-interno px-contorno">
              <LogoPetflow forma="horizontal-barra" className="h-7 w-auto shrink-0" />
              <div className="flex min-w-0 items-center gap-interno">
                <CampanaNotificaciones />
                <MenuUsuario
                  usuario={usuario}
                  cajaAbierta={cajaAbierta}
                  onAbrirMiPerfil={onAbrirMiPerfil}
                  onCerrarSesion={onCerrarSesion}
                />
              </div>
            </div>
            {seccionesDelModulo.length > 0 && (
              <div className="pt-interno">
                <PestanasSecciones
                  secciones={seccionesDelModulo}
                  idSeccionActiva={idSeccionActiva}
                  idSeccionResaltada={idSeccionResaltada}
                  onSeleccionarSeccion={onSeleccionarSeccion}
                />
              </div>
            )}
            {/* Con la caja cerrada, la franja tiene su propio renglon dentro de la cabecera: se oculta y vuelve con ella */}
            {!cajaAbierta && (
              <div className="px-contorno pt-interno">
                <AvisoCajaCerrada cajaAbierta={cajaAbierta} />
              </div>
            )}
          </div>
        </div>

        {/* --- PANTALLA ACTIVA --- */}
        {/* Es lo que sigue al dedo al deslizar de costado; la cabecera y la barra inferior quedan quietas. Con el gesto
            disponible, el navegador deja el movimiento horizontal para el (sigue desplazando en vertical y ampliando) */}
        <div
          ref={cuerpoRef}
          className={cn('flex flex-1 flex-col', permiteGestoSecciones && 'max-lg:touch-pan-y max-lg:touch-pinch-zoom')}
        >
          {children}
        </div>
      </main>

      {/* --- BARRA INFERIOR (MOBILE) --- */}
      <BarraInferiorModulos
        modulos={modulos}
        idModuloActivo={idModuloActivo}
        onSeleccionarModulo={onSeleccionarModulo}
        visible={menuVisible}
      />
    </div>
  )
}
