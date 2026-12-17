import { useCallback, useEffect, useRef, useState } from 'react'
import { useSesion } from '@/features/auth/hooks/use-sesion'
import { consultarDetalleEnvioApi, type DetalleEnvio } from '@/features/ventas/api/consultar-detalle-envio-api'

/** Como va la carga del detalle de un envio. Mientras no hay entrada, se esta pidiendo. */
export type EstadoDetalleEnvio = { tipo: 'listo'; detalle: DetalleEnvio } | { tipo: 'error' }

/**
 * El detalle (destinatario, direccion, telefono, notas y todos los productos) de los envios que se ven en la lista.
 * El listado del back no lo trae, asi que se pide de a uno al detalle de la venta, todos a la vez. Cada envio se pide
 * una sola vez: lo ya pedido se conserva aunque se cambie de pagina o de vista. Si un pedido falla se puede repetir
 * con `reintentar`.
 * Es provisorio: cuando el back devuelva esto en el listado de envios, este hook sobra.
 */
export function useDetallesEnvios(idsVentas: number[]) {
  const { cliente } = useSesion()
  const [detallePorVenta, setDetallePorVenta] = useState<Record<number, EstadoDetalleEnvio>>({})
  // Un ref y no un estado: evita pedir dos veces el mismo envio entre un render y el siguiente
  const pedidosRef = useRef(new Set<number>())

  const pedir = useCallback(
    (idVenta: number) => {
      pedidosRef.current.add(idVenta)
      void consultarDetalleEnvioApi(cliente, idVenta).then((respuesta) => {
        if (!respuesta.exitoso) pedidosRef.current.delete(idVenta)
        setDetallePorVenta((actuales) => ({
          ...actuales,
          [idVenta]: respuesta.exitoso ? { tipo: 'listo', detalle: respuesta.datos } : { tipo: 'error' },
        }))
      })
    },
    [cliente],
  )

  // Una cadena y no la lista: la lista es nueva en cada render y el efecto se repetiria sin motivo
  const claveIds = idsVentas.join(',')
  useEffect(() => {
    if (claveIds === '') return
    for (const idVenta of claveIds.split(',').map(Number)) {
      if (!pedidosRef.current.has(idVenta)) pedir(idVenta)
    }
  }, [claveIds, pedir])

  const reintentar = (idVenta: number) => {
    setDetallePorVenta((actuales) =>
      Object.fromEntries(Object.entries(actuales).filter(([clave]) => Number(clave) !== idVenta)),
    )
    pedir(idVenta)
  }

  return { detallePorVenta, reintentar }
}
