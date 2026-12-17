import { useRef, useState } from 'react'
import { useSesion } from '@/features/auth/hooks/use-sesion'
import { marcarEntregaApi } from '@/features/ventas/api/marcar-entrega-api'
import type { ErrorAccionVenta } from '@/features/ventas/types/historial'
import { clasificarFalloAccion, traducirErrorMarcaEntrega } from '@/features/ventas/utils/traducir-error-accion-venta'

/** Lo que necesita el hook que marca las entregas. */
interface OpcionesMarcarEntregaVenta {
  /** La venta que se esta viendo; null si no hay ninguna. El error de otra venta no se muestra. */
  idVentaAbierta: number | null
  /** El servidor cambio la venta (o no se supo): hay que volver a pedir lista y detalle. */
  alCambiarVenta: () => void
}

/** Un error y la venta a la que corresponde. */
interface ErrorDeUnaVenta {
  idVenta: number
  error: ErrorAccionVenta
}

/**
 * Marcar un envio como entregado o quitar la marca. No pide confirmacion: se deshace con un toque, y el estado queda a la
 * vista en el detalle. Despues de guardar (o de no saber si se guardo) se vuelve a pedir la venta: la verdad la tiene
 * el servidor. Repetir el pedido es seguro porque deja la misma marca.
 */
export function useMarcarEntregaVenta({ idVentaAbierta, alCambiarVenta }: OpcionesMarcarEntregaVenta) {
  const { cliente } = useSesion()

  // --- ESTADOS ---
  const [idVentaEnviando, setIdVentaEnviando] = useState<number | null>(null)
  const [errorDeVenta, setErrorDeVenta] = useState<ErrorDeUnaVenta | null>(null)
  // Un ref y no un estado: un segundo toque puede llegar antes del siguiente render
  const envioBloqueadoRef = useRef(false)

  // Al abrir otra venta (o cerrar la ventana) el error de la anterior ya no corresponde
  const [ventaAbiertaAntes, setVentaAbiertaAntes] = useState(idVentaAbierta)
  if (ventaAbiertaAntes !== idVentaAbierta) {
    setVentaAbiertaAntes(idVentaAbierta)
    setErrorDeVenta(null)
  }

  // --- ACCIONES ---
  const marcarEntrega = async (idVenta: number, entregado: boolean) => {
    if (envioBloqueadoRef.current) return
    envioBloqueadoRef.current = true
    setIdVentaEnviando(idVenta)
    setErrorDeVenta(null)

    try {
      const respuesta = await marcarEntregaApi(cliente, idVenta, entregado)
      if (respuesta.exitoso) {
        alCambiarVenta()
        return
      }
      // 401: el cliente HTTP ya cerro la sesion y la pantalla de login reemplaza a esta
      if (clasificarFalloAccion(respuesta.error) === 'sin-sesion') return

      const error = traducirErrorMarcaEntrega(respuesta.error)
      setErrorDeVenta({ idVenta, error })
      // Con un rechazo firme distinto de un dato invalido, o sin saber que paso, la pantalla puede estar vieja
      if (error.incierto || error.estadoHttp === 404 || error.estadoHttp === 409) alCambiarVenta()
    } finally {
      envioBloqueadoRef.current = false
      setIdVentaEnviando(null)
    }
  }

  return {
    idVentaEnviando,
    error: errorDeVenta !== null && errorDeVenta.idVenta === idVentaAbierta ? errorDeVenta.error : null,
    marcarEntrega,
    descartarError: () => setErrorDeVenta(null),
  }
}
