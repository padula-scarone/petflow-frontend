import { useRef, type RefObject, type TouchEvent } from 'react'

/** Lo que tiene que moverse el dedo para que sea arrastrar y no un toque apenas corrido. */
const DISTANCIA_ARRASTRE = 10

/**
 * Al arrastrar los resultados de un buscador a pantalla completa se saca el foco del campo, y con el se va el teclado:
 * queda toda la pantalla para mirar la lista. La busqueda sigue abierta y tocar el campo trae el teclado de vuelta.
 * @param campoReferencia El campo de texto del buscador.
 * @param activo false fuera de la pantalla completa: ahi el foco es lo que mantiene la lista abierta.
 * @returns Las propiedades para la lista de resultados.
 */
export function useOcultarTecladoAlArrastrar(campoReferencia: RefObject<HTMLInputElement | null>, activo: boolean) {
  const inicioRef = useRef(0)

  return {
    onTouchStart: (evento: TouchEvent) => {
      inicioRef.current = evento.touches[0].clientY
    },
    onTouchMove: (evento: TouchEvent) => {
      if (!activo || Math.abs(evento.touches[0].clientY - inicioRef.current) < DISTANCIA_ARRASTRE) return
      if (document.activeElement === campoReferencia.current) campoReferencia.current?.blur()
    },
  }
}
