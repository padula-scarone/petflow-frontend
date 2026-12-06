import { useEffect, useState } from 'react'

/** Segundos a partir de los cuales un pedido se considera lento y se le pide al vendedor que no toque nada. */
export const SEGUNDOS_ENVIO_LENTO = 10

const MILISEGUNDOS_POR_SEGUNDO = 1000

// Los pedidos en curso, por su hora de inicio. Un boton ocupado se anota al aparecer y se borra al irse: el aviso de
// espera larga mira esta lista y no depende de que cada pantalla se acuerde de avisarle nada.
const inicios = new Set<number>()
const oyentes = new Set<() => void>()

function avisarCambio() {
  oyentes.forEach((oyente) => oyente())
}

/** Anota un pedido que empezo; devuelve la funcion que lo borra al terminar. */
function registrarPedido(inicio: number) {
  // Dos pedidos que empiezan en el mismo milisegundo no se pisan: se desplaza uno
  let marca = inicio
  while (inicios.has(marca)) marca += 1
  inicios.add(marca)
  avisarCambio()
  return () => {
    inicios.delete(marca)
    avisarCambio()
  }
}

/** Para useSyncExternalStore: avisa cuando un pedido empieza o termina. */
export function suscribirseAPedidos(oyente: () => void) {
  oyentes.add(oyente)
  return () => {
    oyentes.delete(oyente)
  }
}

/** Hora de inicio del pedido en curso mas antiguo, o null si no hay ninguno. */
export function leerInicioDelPedidoMasAntiguo() {
  return inicios.size === 0 ? null : Math.min(...inicios)
}

/**
 * Cuenta los segundos desde que el componente aparece. Se usa dentro de lo que se muestra solo mientras algo esta en
 * curso, asi el pedido queda anotado exactamente mientras el boton esta ocupado. Se calcula contra la hora de inicio y no
 * sumando de a uno: con la pantalla apagada el navegador demora los temporizadores.
 */
export function useSegundosEnCurso() {
  const [segundos, setSegundos] = useState(0)

  useEffect(() => {
    const inicio = Date.now()
    const olvidarPedido = registrarPedido(inicio)
    const intervalo = setInterval(
      () => setSegundos(Math.floor((Date.now() - inicio) / MILISEGUNDOS_POR_SEGUNDO)),
      MILISEGUNDOS_POR_SEGUNDO,
    )
    return () => {
      clearInterval(intervalo)
      olvidarPedido()
    }
  }, [])

  return segundos
}
