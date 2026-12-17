import { useEffect, useRef, type CSSProperties } from 'react'
import { cn } from '@/lib/utils'
import { IndicadorCaja } from '@/features/caja/components/indicador-caja'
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
      {/* El logo vive en la isla lateral y en mobile la cabecera esta dentro del contenido. Son dos islas que miden lo
          que su contenido, con la misma curva que la lateral (32 px: los 20 de las capsulas de adentro mas los 12 que las
          separan del borde de la isla). Todo se separa con contorno (24 px): del borde de la pantalla y entre islas.
          En pantallas anchas la fila respeta el mismo ancho maximo que las pantallas, asi las islas empiezan y terminan
          donde el contenido. El degradado de abajo desvanece lo que se va al desplazar. */}
      <header className="relative z-30 hidden shrink-0 after:pointer-events-none after:absolute after:inset-x-0 after:top-full after:h-4 after:bg-linear-to-b after:from-fondo-pagina after:to-transparent lg:ml-63 lg:block">
        {/* Reserva el mismo lugar que la barra de desplazamiento del contenido, para quedar centrada como el */}
        <div className="relative z-10 overflow-hidden px-contorno pt-contorno pb-4 [scrollbar-gutter:stable]">
          <div className="mx-auto flex w-full max-w-6xl items-start justify-between gap-bloque">
            {/* Un modulo sin secciones no muestra la isla vacia */}
            {seccionesDelModulo.length > 0 && (
              <div className="flex h-16 min-w-0 items-center rounded-[2rem] border bg-fondo-tarjeta px-3 [&>nav]:px-0">
                <PestanasSecciones
                  secciones={seccionesDelModulo}
                  idSeccionActiva={idSeccionActiva}
                  onSeleccionarSeccion={onSeleccionarSeccion}
                />
              </div>
            )}
            {/* La caja es un estado y la campana un boton: la caja va suelta, sin tarjeta, y solo la campana es una isla */}
            <div className="ml-auto flex h-16 shrink-0 items-center gap-bloque">
              <IndicadorCaja cajaAbierta={cajaAbierta} />
              <CampanaNotificaciones className="size-16 border bg-fondo-tarjeta" />
            </div>
          </div>
        </div>
      </header>

      {/* --- EL USUARIO, AL PIE DE LA COLUMNA DE LA ISLA LATERAL (ESCRITORIO) --- */}
      <div className="fixed bottom-contorno left-contorno z-40 hidden h-16 w-57 items-center rounded-full border bg-fondo-tarjeta lg:flex">
        <MenuUsuario conNombre usuario={usuario} onAbrirMiPerfil={onAbrirMiPerfil} onCerrarSesion={onCerrarSesion} />
      </div>

      {/* --- CONTENIDO (UNICA ZONA CON SCROLL) --- */}
      <main
        ref={contenidoRef}
        data-contenido
        // Las pantallas con elementos fijos arriba (como los filtros del Historial) se acomodan debajo
        // de la cabecera con esta variable: vale su alto mientras se ve y 0 cuando se oculta
        style={{ '--alto-cabecera': `${cabeceraVisible ? altoCabecera : 0}px` } as CSSProperties}
        className="relative flex min-h-0 flex-1 flex-col overflow-x-hidden overflow-y-auto p-contorno lg:ml-63 lg:[scrollbar-gutter:stable]"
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
              <p className="shrink-0 text-logo font-bold">PetFlow</p>
              {/* El estado de la caja y el usuario juntos, igual que en PC: los dos son datos del puesto de trabajo */}
              <div className="flex min-w-0 items-center gap-interno">
                <IndicadorCaja cajaAbierta={cajaAbierta} />
                <span aria-hidden="true" className="h-6 w-px shrink-0 bg-borde" />
                <CampanaNotificaciones />
                <MenuUsuario usuario={usuario} onAbrirMiPerfil={onAbrirMiPerfil} onCerrarSesion={onCerrarSesion} />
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
