import { useEffect, useRef, useState, type RefObject } from 'react'

/** Cuanto hay que bajar (en px) para que la cabecera se oculte: evita que un roce la esconda. */
const UMBRAL_OCULTAR = 12
/** Cuanto hay que subir (en px) para que reaparezca: poco, para que se sienta inmediato. */
const UMBRAL_MOSTRAR = 8
/**
 * Tiempo (en ms) que se ignora el scroll despues de un cambio de visibilidad, para que un temblor del dedo mientras la
 * cabecera se mueve no la cambie de nuevo. Un poco mas que su transicion (200 ms).
 */
const PAUSA_TRANSICION = 300

/**
 * Cuanto antes del final (ademas del alto del menu) reaparece el menu: justo ahi, con el menu escondido, quedaria un hueco
 * entre lo ultimo de la lista y el borde.
 */
const MARGEN_FINAL = 16

/** Lo que devuelve el hook de la cabecera y el menu de abajo, que se ocultan al bajar y reaparecen al subir. */
interface BarrasDesplazables {
  /** Asignar al elemento de la cabecera: se mide su alto y se la saca del foco cuando esta oculta. */
  cabeceraRef: RefObject<HTMLDivElement | null>
  visible: boolean
  /** El menu de abajo: sigue a la cabecera, pero reaparece al llegar al final de la lista. */
  menuVisible: boolean
  /** Alto de la cabecera en px; 0 si no se muestra (escritorio). */
  altoCabecera: number
}

/**
 * La cabecera y la barra de modulos de mobile se esconden al desplazarse hacia abajo y reaparecen apenas se sube un
 * poco, sin llegar hasta el principio. Siempre son visibles cerca del principio del contenido; el menu, ademas, al llegar
 * al final.
 * @param contenidoRef Elemento con el scroll.
 */
export function useBarrasDesplazables(
  contenidoRef: RefObject<HTMLElement | null>,
): BarrasDesplazables {
  // --- ESTADOS ---
  const cabeceraRef = useRef<HTMLDivElement>(null)
  const [visible, setVisible] = useState(true)
  const [cercaDelFinal, setCercaDelFinal] = useState(false)
  const [altoCabecera, setAltoCabecera] = useState(0)

  // --- ALTO DE LA CABECERA ---
  // Se observa en lugar de medirla una vez: cambia al rotar el celular o si cambian las pestañas
  useEffect(() => {
    const cabecera = cabeceraRef.current
    if (!cabecera) return
    const observador = new ResizeObserver(() => setAltoCabecera(cabecera.offsetHeight))
    observador.observe(cabecera)
    return () => observador.disconnect()
  }, [])

  // --- DIRECCION DEL DESPLAZAMIENTO ---
  useEffect(() => {
    const contenido = contenidoRef.current
    if (!contenido) return

    // Variables locales del oyente (no son estado de React): posicion anterior y lo desplazado
    // de corrido en la misma direccion; un cambio de sentido reinicia la cuenta
    let posicionAnterior = contenido.scrollTop
    let desplazadoEnLaDireccion = 0
    let visibleActual = true
    let ignorarHasta = 0

    // Solo avisa a React si cambia; y al cambiar abre una pausa (ver PAUSA_TRANSICION)
    const cambiarVisibilidad = (nuevaVisibilidad: boolean) => {
      if (nuevaVisibilidad === visibleActual) return
      visibleActual = nuevaVisibilidad
      desplazadoEnLaDireccion = 0
      ignorarHasta = performance.now() + PAUSA_TRANSICION
      setVisible(nuevaVisibilidad)
    }

    const alDesplazar = () => {
      const posicionActual = contenido.scrollTop
      const variacion = posicionActual - posicionAnterior
      posicionAnterior = posicionActual

      // Se esconden moviendose, sin cambiar el alto de la pagina (si no, rebota). Por eso, al llegar al final, el menu
      // vuelve a ocupar el lugar que quedaria vacio
      const restante = contenido.scrollHeight - contenido.clientHeight - posicionActual
      const altoMenu = parseFloat(getComputedStyle(contenido).getPropertyValue('--alto-menu')) || 0
      setCercaDelFinal(restante <= altoMenu + MARGEN_FINAL)

      if (performance.now() < ignorarHasta) return

      // Cerca del principio la cabecera esta en su lugar natural: siempre visible. Ocultarla ahi dejaria un hueco
      // vacio sobre el contenido, asi que no hay forma de ocultarla antes de pasar esta zona
      if (posicionActual <= (cabeceraRef.current?.offsetHeight ?? 0)) {
        // Al bajar se sale de la zona con el umbral de ocultar ya cumplido: se oculta con el primer movimiento
        // al cruzarla, igual que en cualquier otro punto del contenido. Sin esto, la primera vez que se baja
        // en una pantalla hay que sumar ademas los px del umbral y la barra tarda mas en irse
        desplazadoEnLaDireccion = variacion > 0 ? UMBRAL_OCULTAR : 0
        cambiarVisibilidad(true)
        return
      }

      desplazadoEnLaDireccion =
        Math.sign(variacion) === Math.sign(desplazadoEnLaDireccion)
          ? desplazadoEnLaDireccion + variacion
          : variacion
      if (desplazadoEnLaDireccion > UMBRAL_OCULTAR) cambiarVisibilidad(false)
      else if (desplazadoEnLaDireccion < -UMBRAL_MOSTRAR) cambiarVisibilidad(true)
    }

    contenido.addEventListener('scroll', alDesplazar, { passive: true })
    return () => contenido.removeEventListener('scroll', alDesplazar)
  }, [contenidoRef])

  return { cabeceraRef, visible, menuVisible: visible || cercaDelFinal, altoCabecera }
}
