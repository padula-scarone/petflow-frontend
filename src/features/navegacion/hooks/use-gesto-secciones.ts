import { useEffect, useEffectEvent, useLayoutEffect, useRef, useState, type RefObject } from 'react'
import type { DestinoGesto, LadoGesto, SeccionMenu } from '@/features/navegacion/types/menu'
import { admiteGestoHorizontal } from '@/features/navegacion/utils/admite-gesto-horizontal'

// Solo celular y tablet: el mismo corte en el que el menu pasa a la cabecera y la barra inferior (antes de lg)
const CONSULTA_SIN_ESCRITORIO = '(max-width: 63.999rem)'
/** Franja de cada borde que queda para el gesto de "atras" del telefono. */
const MARGEN_BORDE = 24
/** Cuanto se mueve el dedo antes de decidir si va en horizontal o en vertical. */
const DISTANCIA_PARA_DECIDIR = 10
/** El movimiento tiene que ser claramente horizontal: si no, es un desplazamiento vertical. */
const PREDOMINIO_HORIZONTAL = 1.5
/** Parte del ancho a partir de la cual, al soltar, se cambia de pestana. */
const FRACCION_PARA_CAMBIAR = 1 / 3
/** Un deslizon corto pero rapido tambien cambia: velocidad minima en px por milisegundo y recorrido minimo. */
const VELOCIDAD_DESLIZON = 0.5
const RECORRIDO_MINIMO_DESLIZON = 30
/** Ventana de tiempo en la que se mide la velocidad al soltar. */
const MILISEGUNDOS_VELOCIDAD = 100
/** Sin pestana de ese lado el contenido apenas acompana al dedo. */
const RESISTENCIA = 0.15
const DURACION_SALIDA = 150
const DURACION_ENTRADA = 200

const prefiereSinAnimacion = () => window.matchMedia('(prefers-reduced-motion: reduce)').matches

/**
 * Al terminar la animacion se quitan los estilos del movimiento. Sin transform en reposo: con el, lo que va a pantalla
 * completa tomaria como referencia el contenedor que se mueve.
 */
function limpiarAlTerminar(cuerpo: HTMLElement, limpiezaRef: RefObject<number | undefined>) {
  window.clearTimeout(limpiezaRef.current)
  limpiezaRef.current = window.setTimeout(() => {
    cuerpo.style.transition = ''
    cuerpo.style.transform = ''
  }, DURACION_ENTRADA)
}

/** Seguimiento del dedo mientras esta apoyado. */
interface Toque {
  inicioX: number
  inicioY: number
  eje: 'horizontal' | 'vertical' | null
  /** Ultimas posiciones, para medir la velocidad al soltar. */
  muestras: { x: number; momento: number }[]
}

interface OpcionesGestoSecciones {
  /** El contenido que sigue al dedo. */
  cuerpoRef: RefObject<HTMLDivElement | null>
  secciones: SeccionMenu[]
  idSeccionActiva: string
  /** false en las pantallas intermedias, que no se cambian deslizando. */
  habilitado: boolean
  onSeleccionarSeccion: (idSeccion: string) => void
}

/**
 * Deslizar la pantalla de costado cambia a la pestana vecina, solo con el dedo y antes de lg. El contenido sigue al
 * dedo; pasado un tercio del ancho (o con un deslizon rapido), al soltar sale y entra la pestana vecina; si no, vuelve.
 * El movimiento se escribe directo en el elemento, sin pasar por React en cada paso.
 * @returns A donde va el gesto en curso, para marcarlo en pantalla; null si no hay gesto hacia ninguna pestana.
 */
export function useGestoSecciones({
  cuerpoRef,
  secciones,
  idSeccionActiva,
  habilitado,
  onSeleccionarSeccion,
}: OpcionesGestoSecciones): DestinoGesto | null {
  const [destino, setDestino] = useState<DestinoGesto | null>(null)
  const indice = secciones.findIndex((seccion) => seccion.idSeccion === idSeccionActiva)
  // Ids y no objetos: la suscripcion no se rehace en cada render, que cortaria el gesto a la mitad
  const idAnterior = indice > 0 ? secciones[indice - 1].idSeccion : null
  const idSiguiente = indice >= 0 ? (secciones[indice + 1]?.idSeccion ?? null) : null
  /** Lado por el que tiene que entrar la pantalla que se esta por mostrar. */
  const entradaPendienteRef = useRef<LadoGesto | null>(null)
  /** Quita los estilos del movimiento cuando termina la animacion; un gesto nuevo la cancela. */
  const limpiezaRef = useRef<number | undefined>(undefined)

  // Ya en la pantalla elegida el destino deja de marcarse. Se quita aca y no antes de navegar: si no, el violeta
  // volveria por un instante a la pestana anterior
  if (destino !== null && destino.idSeccion === idSeccionActiva) setDestino(null)

  const cambiarSeccion = useEffectEvent((idSeccion: string) => onSeleccionarSeccion(idSeccion))

  // --- ENTRADA DE LA PANTALLA NUEVA ---
  // Antes de pintar: la pantalla nueva arranca afuera, del lado hacia el que se deslizo, y entra
  useLayoutEffect(() => {
    const lado = entradaPendienteRef.current
    const cuerpo = cuerpoRef.current
    entradaPendienteRef.current = null
    if (lado === null || cuerpo === null) return
    cuerpo.style.transition = ''
    if (prefiereSinAnimacion()) {
      cuerpo.style.transform = ''
      return
    }
    cuerpo.style.transform = `translateX(${lado === 'siguiente' ? '100%' : '-100%'})`
    // Leer una medida obliga a aplicar la posicion de partida antes de animar
    void cuerpo.offsetWidth
    cuerpo.style.transition = `transform ${DURACION_ENTRADA}ms ease-out`
    cuerpo.style.transform = 'translateX(0)'
    limpiarAlTerminar(cuerpo, limpiezaRef)
  }, [idSeccionActiva, cuerpoRef])

  // --- SEGUIMIENTO DEL DEDO ---
  useEffect(() => {
    const cuerpo = cuerpoRef.current
    if (!habilitado || cuerpo === null) return
    if (idAnterior === null && idSiguiente === null) return

    let toque: Toque | null = null
    let salida: number | null = null
    let destinoActual: DestinoGesto | null = null

    const mover = (recorrido: number, duracion = 0) => {
      cuerpo.style.transition = duracion > 0 && !prefiereSinAnimacion() ? `transform ${duracion}ms ease-out` : ''
      cuerpo.style.transform = `translateX(${recorrido}px)`
    }
    const marcarDestino = (lado: LadoGesto, idSeccion: string | null, alcanzado: boolean) => {
      const nuevo = idSeccion === null ? null : { idSeccion, lado, alcanzado }
      if (nuevo?.idSeccion === destinoActual?.idSeccion && nuevo?.alcanzado === destinoActual?.alcanzado) {
        return
      }
      destinoActual = nuevo
      setDestino(nuevo)
    }
    const quitarDestino = () => {
      destinoActual = null
      setDestino(null)
    }
    const volverASuLugar = () => {
      mover(0, DURACION_ENTRADA)
      quitarDestino()
      limpiarAlTerminar(cuerpo, limpiezaRef)
    }

    const alApoyar = (evento: TouchEvent) => {
      toque = null
      if (salida !== null || evento.touches.length !== 1) return
      if (!window.matchMedia(CONSULTA_SIN_ESCRITORIO).matches) return
      const { clientX, clientY } = evento.touches[0]
      if (clientX < MARGEN_BORDE || clientX > window.innerWidth - MARGEN_BORDE) return
      if (!admiteGestoHorizontal(evento.target, cuerpo)) return
      toque = { inicioX: clientX, inicioY: clientY, eje: null, muestras: [{ x: clientX, momento: evento.timeStamp }] }
    }

    const alMover = (evento: TouchEvent) => {
      if (toque === null) return
      // Un segundo dedo es otro gesto (por ejemplo ampliar)
      if (evento.touches.length !== 1) {
        if (toque.eje === 'horizontal') volverASuLugar()
        toque = null
        return
      }
      const { clientX, clientY } = evento.touches[0]
      const horizontal = clientX - toque.inicioX
      const vertical = clientY - toque.inicioY
      if (toque.eje === null) {
        if (Math.max(Math.abs(horizontal), Math.abs(vertical)) < DISTANCIA_PARA_DECIDIR) return
        toque.eje = Math.abs(horizontal) > Math.abs(vertical) * PREDOMINIO_HORIZONTAL ? 'horizontal' : 'vertical'
        if (toque.eje === 'horizontal') window.clearTimeout(limpiezaRef.current)
      }
      if (toque.eje !== 'horizontal') return
      toque.muestras = [
        ...toque.muestras.filter((muestra) => evento.timeStamp - muestra.momento <= MILISEGUNDOS_VELOCIDAD),
        { x: clientX, momento: evento.timeStamp },
      ]
      const lado: LadoGesto = horizontal < 0 ? 'siguiente' : 'anterior'
      const idDestino = lado === 'siguiente' ? idSiguiente : idAnterior
      mover(idDestino === null ? horizontal * RESISTENCIA : horizontal)
      marcarDestino(lado, idDestino, Math.abs(horizontal) >= cuerpo.clientWidth * FRACCION_PARA_CAMBIAR)
    }

    const alSoltar = (evento: TouchEvent) => {
      const terminado = toque
      toque = null
      if (terminado?.eje !== 'horizontal') return
      const { clientX } = evento.changedTouches[0]
      const horizontal = clientX - terminado.inicioX
      const primera = terminado.muestras[0]
      const velocidad = (clientX - primera.x) / Math.max(evento.timeStamp - primera.momento, 1)
      // El deslizon cuenta solo si va para el mismo lado que el recorrido
      const deslizon =
        Math.abs(horizontal) >= RECORRIDO_MINIMO_DESLIZON &&
        Math.abs(velocidad) >= VELOCIDAD_DESLIZON &&
        Math.sign(velocidad) === Math.sign(horizontal)
      const elegido = destinoActual
      if (elegido === null || !(elegido.alcanzado || deslizon) || evento.type === 'touchcancel') {
        volverASuLugar()
        return
      }
      destinoActual = { ...elegido, alcanzado: true }
      setDestino(destinoActual)
      const ancho = cuerpo.clientWidth
      mover(elegido.lado === 'siguiente' ? -ancho : ancho, DURACION_SALIDA)
      salida = window.setTimeout(
        () => {
          salida = null
          entradaPendienteRef.current = elegido.lado
          cambiarSeccion(elegido.idSeccion)
        },
        prefiereSinAnimacion() ? 0 : DURACION_SALIDA,
      )
    }

    cuerpo.addEventListener('touchstart', alApoyar, { passive: true })
    cuerpo.addEventListener('touchmove', alMover, { passive: true })
    cuerpo.addEventListener('touchend', alSoltar)
    cuerpo.addEventListener('touchcancel', alSoltar)
    return () => {
      cuerpo.removeEventListener('touchstart', alApoyar)
      cuerpo.removeEventListener('touchmove', alMover)
      cuerpo.removeEventListener('touchend', alSoltar)
      cuerpo.removeEventListener('touchcancel', alSoltar)
      // La pantalla cambio con un gesto a medias: se deja el contenido en su lugar. La entrada de la nueva no se toca
      if (toque?.eje === 'horizontal' || salida !== null) {
        if (salida !== null) window.clearTimeout(salida)
        cuerpo.style.transition = ''
        cuerpo.style.transform = ''
        setDestino(null)
      }
    }
  }, [habilitado, idAnterior, idSiguiente, cuerpoRef])

  return destino
}
