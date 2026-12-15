import { useEffect, useState } from 'react'
import { useSesion } from '@/features/auth/hooks/use-sesion'
import { consultarCobroApi } from '@/features/ventas/deudores/api/cuentas-corrientes-api'
import { CLAVE_COBRO_ABIERTO } from '@/features/ventas/deudores/config/rutas-deudores'
import type { CobroConsultado, EstadoComprobanteCobro } from '@/features/ventas/deudores/types/cobro-deudor'
import { armarReciboCobroGuardado } from '@/features/ventas/deudores/utils/armar-recibo-cobro-deudor'
import { useAperturaEnHistorial } from '@/features/ventas/hooks/use-apertura-en-historial'
import { useMediosPago } from '@/features/ventas/hooks/use-medios-pago'
import type { ErrorApi, ResultadoApi } from '@/lib/cliente-http.types'
import { traducirErrorConsulta } from '@/features/ventas/utils/traducir-error-venta'

/** Lo que necesita saber de la pantalla que lo muestra. */
interface OpcionesComprobanteCobro {
  desfaseServidorMilisegundos: number
  /** El cobro se anulo: la venta, las listas y la cuenta de atras quedaron viejas. */
  alAnular: () => void
  /** Con que clave se guarda en el historial cual esta abierto; distinta si hay dos lugares desde donde abrir uno. */
  clave?: string
}

interface CargaCobro {
  idCobro: number
  intento: number
  resultado: ResultadoApi<CobroConsultado>
}

/**
 * El comprobante de un cobro ya guardado: cual esta abierto (se guarda en el historial del navegador, asi "atras" lo
 * cierra) y su consulta al back. Pide los medios de pago porque el comprobante los nombra.
 */
export function useComprobanteCobro({
  desfaseServidorMilisegundos,
  alAnular,
  clave = CLAVE_COBRO_ABIERTO,
}: OpcionesComprobanteCobro) {
  const { cliente } = useSesion()
  const mediosPago = useMediosPago()
  const apertura = useAperturaEnHistorial<number>(clave)
  const idCobro = apertura.valor ?? null
  const medios = mediosPago.datos

  // --- ESTADOS ---
  const [numeroIntento, setNumeroIntento] = useState(0)
  const [carga, setCarga] = useState<CargaCobro | null>(null)
  const [idCobroPrevio, setIdCobroPrevio] = useState(idCobro)

  // Cambiar de cobro (o cerrar) descarta lo cargado del anterior
  if (idCobro !== idCobroPrevio) {
    setIdCobroPrevio(idCobro)
    setCarga(null)
  }

  // --- EFECTOS ---
  useEffect(() => {
    if (idCobro === null || medios === null) return
    let vigente = true
    void consultarCobroApi(cliente, idCobro, medios).then((resultado) => {
      if (vigente) setCarga({ idCobro, intento: numeroIntento, resultado })
    })
    return () => {
      vigente = false
    }
  }, [cliente, idCobro, medios, numeroIntento])

  // --- CALCULOS ---
  const describirError = (error: ErrorApi) => traducirErrorConsulta(error, 'el comprobante del cobro', 'ver el comprobante del cobro')
  const calcularEstado = (): EstadoComprobanteCobro | null => {
    if (idCobro === null) return null
    if (medios === null) {
      return mediosPago.estado.fase === 'error'
        ? { tipo: 'error', mensaje: mediosPago.estado.mensajeError ?? '' }
        : { tipo: 'cargando' }
    }
    // Al volver a pedir el mismo cobro (se anulo) se sigue viendo lo anterior hasta que llega lo nuevo
    if (carga === null || carga.idCobro !== idCobro) return { tipo: 'cargando' }
    return carga.resultado.exitoso
      ? { tipo: 'listo', recibo: armarReciboCobroGuardado(carga.resultado.datos) }
      : { tipo: 'error', mensaje: describirError(carga.resultado.error) }
  }

  return {
    estado: calcularEstado(),
    abrir: apertura.abrir,
    cerrar: apertura.cerrar,
    reintentar: () => {
      setCarga(null)
      if (medios === null) mediosPago.recargar()
      setNumeroIntento((actual) => actual + 1)
    },
    desfaseServidorMilisegundos,
    alAnular: () => {
      setNumeroIntento((actual) => actual + 1)
      alAnular()
    },
  }
}
