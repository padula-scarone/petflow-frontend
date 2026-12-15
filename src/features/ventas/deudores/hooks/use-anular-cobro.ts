import { useRef, useState } from 'react'
import { useSesion } from '@/features/auth/hooks/use-sesion'
import { anularCobroApi, consultarAnulacionCobroApi } from '@/features/ventas/deudores/api/anular-cobro-api'
import {
  ETIQUETA_POR_MOTIVO_COBRO,
  MENSAJE_ANULACION_COBRO_INCIERTA,
  MENSAJE_ANULACION_COBRO_NO_APLICADA,
} from '@/features/ventas/deudores/config/anulacion-cobro'
import type { CobroAnulable, ConfirmacionAnulacionCobro } from '@/features/ventas/deudores/types/cobro-deudor'
import type { AnulacionCobro } from '@/features/ventas/deudores/types/cuenta-corriente'
import { traducirRechazoAnulacionCobro } from '@/features/ventas/deudores/utils/traducir-error-anulacion-cobro'
import type { ErrorAccionVenta } from '@/features/ventas/types/historial'
import { construirTextoMotivoConEtiquetas } from '@/features/ventas/utils/construir-texto-motivo'
import { esMotivoValido } from '@/features/ventas/utils/motivos-venta'
import { clasificarFalloAccion, crearErrorAccionVenta } from '@/features/ventas/utils/traducir-error-accion-venta'

/** Confirmacion abierta tal como se guarda: "motivoValido" se calcula al exponerla. */
type EstadoConfirmacion = Omit<ConfirmacionAnulacionCobro, 'motivoValido'>

/** Como termino el intento de anular. */
type ResultadoAnulacionCobro =
  | { tipo: 'anulado'; anulacion: AnulacionCobro }
  /** 401: el cliente HTTP ya cerro la sesion. */
  | { tipo: 'sin-sesion' }
  | { tipo: 'error'; error: ErrorAccionVenta }

/**
 * Anular un cobro: confirmacion con motivo, pedido al back y su resultado. Sin respuesta clara (o si ya figuraba
 * anulado) se consulta el cobro para saber como quedo; reintentar es seguro porque el back no lo anula dos veces.
 * @param alAnular El cobro quedo anulado: hay que volver a pedir lo que se este mostrando.
 */
export function useAnularCobro(alAnular: (anulacion: AnulacionCobro) => void) {
  const { cliente } = useSesion()

  // --- ESTADOS ---
  const [confirmacion, setConfirmacion] = useState<EstadoConfirmacion | null>(null)
  // Un ref y no un estado: un segundo toque puede llegar antes del siguiente render
  const envioBloqueadoRef = useRef(false)

  // --- PEDIDOS ---
  const anularCobro = async (idCobro: number, motivo: string): Promise<ResultadoAnulacionCobro> => {
    const respuesta = await anularCobroApi(cliente, idCobro, motivo)
    if (respuesta.exitoso) return { tipo: 'anulado', anulacion: respuesta.datos }

    const clasificacion = clasificarFalloAccion(respuesta.error)
    if (clasificacion === 'sin-sesion') return { tipo: 'sin-sesion' }
    if (clasificacion === 'rechazo' && respuesta.error.codigo !== 'COBRO_YA_ANULADO') {
      return { tipo: 'error', error: traducirRechazoAnulacionCobro(respuesta.error) }
    }

    const consulta = await consultarAnulacionCobroApi(cliente, idCobro)
    if (!consulta.exitoso) {
      return { tipo: 'error', error: crearErrorAccionVenta(null, MENSAJE_ANULACION_COBRO_INCIERTA, { incierto: true }) }
    }
    return consulta.datos === null
      ? { tipo: 'error', error: crearErrorAccionVenta(null, MENSAJE_ANULACION_COBRO_NO_APLICADA) }
      : { tipo: 'anulado', anulacion: consulta.datos }
  }

  // --- ACCIONES ---
  const confirmarAnulacion = async () => {
    if (confirmacion === null || envioBloqueadoRef.current) return
    const { codigoMotivo, detalleMotivo, cobro } = confirmacion
    if (codigoMotivo === null || !esMotivoValido(codigoMotivo, detalleMotivo)) return
    const enCurso = confirmacion
    envioBloqueadoRef.current = true
    setConfirmacion({ ...enCurso, enviando: true, error: null })

    try {
      const motivo = construirTextoMotivoConEtiquetas(codigoMotivo, detalleMotivo, ETIQUETA_POR_MOTIVO_COBRO)
      const resultado = await anularCobro(cobro.idCobro, motivo)
      if (resultado.tipo === 'sin-sesion') {
        setConfirmacion({ ...enCurso, enviando: false })
        return
      }
      if (resultado.tipo === 'error') {
        setConfirmacion({ ...enCurso, enviando: false, error: resultado.error })
        return
      }
      setConfirmacion(null)
      alAnular(resultado.anulacion)
    } finally {
      envioBloqueadoRef.current = false
    }
  }

  return {
    confirmacion:
      confirmacion && {
        ...confirmacion,
        motivoValido: esMotivoValido(confirmacion.codigoMotivo, confirmacion.detalleMotivo),
      },
    // Sin motivo elegido: no hay opcion preseleccionada
    solicitarAnulacion: (cobro: CobroAnulable) =>
      setConfirmacion({ cobro, enviando: false, error: null, codigoMotivo: null, detalleMotivo: '' }),
    seleccionarMotivo: (codigoMotivo: string) =>
      // El detalle solo existe con "Otro": al elegir otro motivo se descarta lo escrito
      setConfirmacion(
        (actual) =>
          actual && { ...actual, codigoMotivo, detalleMotivo: codigoMotivo === 'OTRO' ? actual.detalleMotivo : '' },
      ),
    cambiarDetalleMotivo: (detalleMotivo: string) =>
      setConfirmacion((actual) => actual && { ...actual, detalleMotivo }),
    confirmarAnulacion,
    cancelarConfirmacion: () => setConfirmacion(null),
  }
}
