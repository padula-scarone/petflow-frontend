import { useEffect, useState, useSyncExternalStore } from 'react'
import {
  leerInicioDelPedidoMasAntiguo,
  SEGUNDOS_ENVIO_LENTO,
  suscribirseAPedidos,
} from '@/lib/envios-en-curso'

const MILISEGUNDOS_POR_SEGUNDO = 1000

/**
 * Aviso de espera larga, uno para toda la app: aparece cuando algun boton lleva mas de SEGUNDOS_ENVIO_LENTO ocupado.
 * Vive aparte de los botones para que el mismo texto, en el mismo lugar, sirva para cualquier pantalla y no ocupe
 * lugar dentro de un pie o un dialogo. Va por encima de los dialogos.
 */
export function AvisoEnvioLento() {
  const inicio = useSyncExternalStore(suscribirseAPedidos, leerInicioDelPedidoMasAntiguo)
  const [lento, setLento] = useState(false)

  useEffect(() => {
    if (inicio === null) return
    const intervalo = setInterval(
      () => setLento(Date.now() - inicio >= SEGUNDOS_ENVIO_LENTO * MILISEGUNDOS_POR_SEGUNDO),
      MILISEGUNDOS_POR_SEGUNDO,
    )
    return () => {
      clearInterval(intervalo)
      setLento(false)
    }
  }, [inicio])

  if (inicio === null || !lento) return null

  return (
    <p
      role="status"
      className="fixed top-2 left-1/2 z-[100] w-max max-w-[calc(100vw-1rem)] -translate-x-1/2 rounded-grande border bg-fondo-tarjeta px-contorno py-2 text-center text-cuerpo font-medium shadow-flotante"
    >
      Está tardando más de lo normal. No cierres ni toques nada.
    </p>
  )
}
