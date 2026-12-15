import { useEffect, useState } from 'react'
import { useSesion } from '@/features/auth/hooks/use-sesion'
import { consultarCobrosDeudorApi } from '@/features/ventas/deudores/api/cuentas-corrientes-api'
import type { CobroDeDeudor, EstadoCobrosDeudor } from '@/features/ventas/deudores/types/cuenta-corriente'
import type { PaginacionResultados } from '@/features/ventas/types/compartidos'
import { traducirErrorConsulta } from '@/features/ventas/utils/traducir-error-venta'
import type { ResultadoApi } from '@/lib/cliente-http.types'

const CANTIDAD_POR_PAGINA = 10

/** Lo ultimo que llego; con su deudor, para no mostrar los cobros de otro. */
interface CargaCobros {
  idDeudor: number
  pedido: string
  resultado: ResultadoApi<{ cobros: CobroDeDeudor[]; paginacion: PaginacionResultados }>
}

/**
 * Los cobros de un deudor, activos y anulados. Se piden al mirar su pestana, y otra vez cada vez que se vuelve a ella:
 * mientras llega lo nuevo se ve lo anterior, igual que al cambiar de pagina. A diferencia de los saldados, la ficha no
 * dice cuantos son: se sabe al llegar la primera pagina.
 * @param activo true mientras se esta mirando su pestana.
 */
export function useCobrosDeudor(idDeudor: number, activo: boolean) {
  const { cliente } = useSesion()
  const [pagina, setPagina] = useState(1)
  const [idDeudorPrevio, setIdDeudorPrevio] = useState(idDeudor)
  const [numeroRecarga, setNumeroRecarga] = useState(0)
  const [carga, setCarga] = useState<CargaCobros | null>(null)
  const pedido = `${idDeudor}|${pagina}|${numeroRecarga}`

  // Otro deudor empieza en la primera pagina
  if (idDeudor !== idDeudorPrevio) {
    setIdDeudorPrevio(idDeudor)
    setPagina(1)
  }

  useEffect(() => {
    if (!activo) return
    let vigente = true
    void consultarCobrosDeudorApi(cliente, idDeudor, pagina, CANTIDAD_POR_PAGINA).then((resultado) => {
      if (vigente) setCarga({ idDeudor, pedido, resultado })
    })
    return () => {
      vigente = false
    }
  }, [activo, cliente, idDeudor, pagina, pedido])

  const calcularEstado = (): EstadoCobrosDeudor => {
    if (carga === null || carga.idDeudor !== idDeudor) return { tipo: 'cargando' }
    // Un error de un pedido anterior no se muestra mientras llega el nuevo
    if (!carga.resultado.exitoso) {
      return carga.pedido !== pedido
        ? { tipo: 'cargando' }
        : { tipo: 'error', mensaje: traducirErrorConsulta(carga.resultado.error, 'los pagos', 'ver los pagos') }
    }
    return { tipo: 'listo', ...carga.resultado.datos }
  }

  return {
    estado: calcularEstado(),
    onCambiarPagina: setPagina,
    onReintentar: () => setNumeroRecarga((actual) => actual + 1),
  }
}
