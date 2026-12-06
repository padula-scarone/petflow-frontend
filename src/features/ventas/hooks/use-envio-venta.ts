import { useRef, useState } from 'react'
import { useSesion } from '@/features/auth/hooks/use-sesion'
import { registrarVentaApi } from '@/features/ventas/api/registrar-venta-api'
import type { EstadoEnvioVenta } from '@/features/ventas/types/envio-venta'
import type { SolicitudVenta } from '@/features/ventas/types/solicitud-venta'
import type { ArticuloCarrito, ErroresDatosEnvio } from '@/features/ventas/types/venta'
import { traducirErrorRegistroVenta } from '@/features/ventas/utils/traducir-error-venta'

/** Lo que necesita el hook de envio de la venta. */
interface OpcionesEnvioVenta {
  /** Para mostrar el nombre del producto cuando el back informa falta de stock. */
  articulos: ArticuloCarrito[]
  /** Se llama cuando un rechazo sugiere que catalogo o medios cambiaron en el back. */
  alNecesitarRecargarDatos: () => void
  /** Se llama cuando el back rechaza la direccion o el destinatario, para marcarlos en el carrito. */
  alRechazarDatosEnvio: (errores: ErroresDatosEnvio) => void
}

/**
 * Envia la venta al back una sola vez y lleva el estado del envio. Una vez que el POST esta en camino, la
 * venta quedo registrada o su resultado es incierto, no se puede volver a enviar: solo un rechazo del back
 * (nada se guardo) deja reintentar. El bloqueo usa un ref porque un segundo toque puede llegar antes del
 * siguiente render.
 */
export function useEnvioVenta({ articulos, alNecesitarRecargarDatos, alRechazarDatosEnvio }: OpcionesEnvioVenta) {
  const { cliente } = useSesion()

  // --- ESTADOS ---
  const [estadoEnvio, setEstadoEnvio] = useState<EstadoEnvioVenta>({ fase: 'inactivo' })
  const envioBloqueadoRef = useRef(false)
  // Sube al empezar otra venta: la respuesta de un envio anterior ya no le corresponde
  const numeroVentaRef = useRef(0)

  // --- ACCIONES ---
  const enviarVenta = async (solicitud: SolicitudVenta) => {
    if (envioBloqueadoRef.current) return
    envioBloqueadoRef.current = true
    const numeroVenta = numeroVentaRef.current
    setEstadoEnvio({ fase: 'enviando' })

    const resultado = await registrarVentaApi(cliente, solicitud)
    if (numeroVenta !== numeroVentaRef.current) return

    if (resultado.exitoso) {
      // El bloqueo se mantiene: la venta ya existe
      setEstadoEnvio({ fase: 'registrada', registro: resultado.datos })
      return
    }

    const traduccion = traducirErrorRegistroVenta(resultado.error, articulos)
    if (traduccion.incierto && traduccion.mensaje !== null) {
      // El bloqueo se mantiene: la venta pudo haberse guardado
      setEstadoEnvio({ fase: 'resultado-incierto', mensaje: traduccion.mensaje })
      return
    }

    // El back rechazo el pedido sin guardar nada: se libera para corregir y reintentar
    envioBloqueadoRef.current = false
    setEstadoEnvio(
      traduccion.mensaje === null
        ? { fase: 'inactivo' }
        : { fase: 'rechazado', mensaje: traduccion.mensaje },
    )
    if (traduccion.recargarDatos) alNecesitarRecargarDatos()
    if (traduccion.erroresDatosEnvio !== undefined) alRechazarDatosEnvio(traduccion.erroresDatosEnvio)
    return
  }

  const descartarRechazo = () =>
    setEstadoEnvio((actual) => (actual.fase === 'rechazado' ? { fase: 'inactivo' } : actual))

  const reiniciar = () => {
    numeroVentaRef.current += 1
    envioBloqueadoRef.current = false
    setEstadoEnvio({ fase: 'inactivo' })
  }

  return { estadoEnvio, enviarVenta, descartarRechazo, reiniciar }
}
