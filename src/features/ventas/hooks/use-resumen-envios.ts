import { useEffect, useState } from 'react'
import { useSesion } from '@/features/auth/hooks/use-sesion'
import { consultarResumenEnviosApi } from '@/features/ventas/api/consultar-resumen-envios-api'
import type { ContadoresEnvios, MedioFiltroEnvios } from '@/features/ventas/types/envios'

/**
 * Cuantos envios pendientes (en total, atrasados, para hoy y para mañana) y entregados hay, que cuenta el back (una sola
 * consulta).
 * Se acotan por medio y por nada mas: ni la fecha ni los buscadores. Al cambiar el medio se muestran los numeros
 * anteriores hasta que llegan los nuevos, y si el pedido falla simplemente no se actualizan: son un atajo, no un dato
 * del que dependa la lista. `refrescar` vuelve a pedirlos (despues de marcar una entrega).
 */
export function useResumenEnvios(medio: MedioFiltroEnvios) {
  const { cliente } = useSesion()
  const [numeroRefresco, setNumeroRefresco] = useState(0)
  const [contadores, setContadores] = useState<ContadoresEnvios | null>(null)

  useEffect(() => {
    // "vigente" descarta la respuesta de un pedido viejo si el medio cambio mientras cargaba
    let vigente = true
    void consultarResumenEnviosApi(cliente, medio).then((resultado) => {
      if (vigente && resultado.exitoso) setContadores(resultado.datos)
    })
    return () => {
      vigente = false
    }
  }, [cliente, medio, numeroRefresco])

  return { contadores, refrescar: () => setNumeroRefresco((actual) => actual + 1) }
}
