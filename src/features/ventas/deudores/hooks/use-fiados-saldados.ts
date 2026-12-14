import { useEffect, useState } from 'react'
import { useSesion } from '@/features/auth/hooks/use-sesion'
import { consultarFiadosSaldadosApi } from '@/features/ventas/deudores/api/cuentas-corrientes-api'
import type { EstadoFiadosSaldados, FiadoSaldado } from '@/features/ventas/deudores/types/cuenta-corriente'
import type { PaginacionResultados } from '@/features/ventas/types/compartidos'
import { traducirErrorConsulta } from '@/features/ventas/utils/traducir-error-venta'
import type { ResultadoApi } from '@/lib/cliente-http.types'

const CANTIDAD_POR_PAGINA = 10

/** Lo ultimo que llego; con su deudor, para no mostrar los fiados de otro. */
interface CargaSaldados {
  idDeudor: number
  pedido: string
  resultado: ResultadoApi<{ fiados: FiadoSaldado[]; paginacion: PaginacionResultados }>
}

/**
 * Los fiados ya saldados de un deudor. Van plegados y se piden recien al desplegarlos. Al cambiar de pagina se sigue
 * viendo la anterior hasta que llega la nueva.
 * @param cantidad Cuantos tiene segun la ficha: si cambia (otro cobro), se vuelven a pedir.
 */
export function useFiadosSaldados(idDeudor: number, cantidad: number) {
  const { cliente } = useSesion()
  const [abierto, setAbierto] = useState(false)
  const [pagina, setPagina] = useState(1)
  const [numeroReintento, setNumeroReintento] = useState(0)
  const [carga, setCarga] = useState<CargaSaldados | null>(null)
  const pedido = `${idDeudor}|${pagina}|${cantidad}|${numeroReintento}`

  useEffect(() => {
    if (!abierto) return
    let vigente = true
    void consultarFiadosSaldadosApi(cliente, idDeudor, pagina, CANTIDAD_POR_PAGINA).then((resultado) => {
      if (vigente) setCarga({ idDeudor, pedido, resultado })
    })
    return () => {
      vigente = false
    }
  }, [abierto, cliente, idDeudor, pagina, pedido])

  const calcularEstado = (): EstadoFiadosSaldados => {
    if (carga === null || carga.idDeudor !== idDeudor) return { tipo: 'cargando' }
    // Un error de un pedido anterior no se muestra mientras llega el nuevo
    if (!carga.resultado.exitoso) {
      return carga.pedido !== pedido
        ? { tipo: 'cargando' }
        : {
            tipo: 'error',
            mensaje: traducirErrorConsulta(carga.resultado.error, 'los fiados saldados', 'ver los fiados saldados'),
          }
    }
    return { tipo: 'listo', ...carga.resultado.datos }
  }

  return {
    abierto,
    estado: calcularEstado(),
    onAlternar: () => setAbierto((actual) => !actual),
    onCambiarPagina: setPagina,
    onReintentar: () => setNumeroReintento((actual) => actual + 1),
  }
}
