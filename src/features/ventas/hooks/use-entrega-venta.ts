import { useState } from 'react'
import type { DatosEnvioCargados, ErroresDatosEnvio, PropiedadesEntrega, TipoEntrega } from '@/features/ventas/types/venta'
import {
  combinarErroresDatosEnvio,
  sinErroresDatosEnvio,
  validarDatosEnvio,
} from '@/features/ventas/utils/validar-datos-envio'

const SIN_DATOS_ENVIO: DatosEnvioCargados = {
  direccionEnvio: '',
  destinatarioEnvio: '',
  fechaEntrega: null,
  horaEntregaDesde: null,
  horaEntregaHasta: null,
  tipoEnvio: null,
  telefonoEnvio: '',
  notasEnvio: '',
}

/**
 * Entrega de la venta en curso: Retiro o Envio y, con Envio, a donde, para quien, cuando y, si se quiere, quien lo lleva,
 * un telefono y notas. Se define en el cobro, al final de la charla con el cliente. Vive en el contexto de Registrar
 * Venta, asi sobrevive a la navegacion entre pantallas. La direccion, el destinatario, el telefono y las notas son personales: nunca se escriben en un log ni en un mensaje.
 * Arranca sin modalidad ni fecha: las elige el vendedor, asi un envio no se registra como retiro por pasarlo por alto.
 */
export function useEntregaVenta() {
  // --- ESTADOS ---
  const [tipoEntrega, setTipoEntrega] = useState<TipoEntrega | null>(null)
  const [datosEnvio, setDatosEnvio] = useState<DatosEnvioCargados>(SIN_DATOS_ENVIO)
  // Hasta el primer intento de confirmar no se marca "obligatorio" en un campo que el vendedor todavia no toco
  const [validacionIntentada, setValidacionIntentada] = useState(false)
  // Lo que rechazo el back (400): se muestra en el campo hasta que el vendedor lo edite
  const [erroresDelBack, setErroresDelBack] = useState<ErroresDatosEnvio>({})
  // Sube con cada intento fallido: la vista lleva el foco al primer campo con error, aunque ya estuviera marcado
  const [intentosFallidos, setIntentosFallidos] = useState(0)

  // --- CALCULOS ---
  // El error del back manda sobre el de la validacion local: es el ultimo que vio el vendedor
  const erroresDatosEnvio = combinarErroresDatosEnvio(
    erroresDelBack,
    validacionIntentada ? validarDatosEnvio(tipoEntrega, datosEnvio) : {},
  )

  // --- ACCIONES ---
  // Con Retiro el back rechaza estos campos (400): al cambiar a Retiro se descartan, con sus errores
  const cambiarEntrega = (nuevaEntrega: TipoEntrega) => {
    setTipoEntrega(nuevaEntrega)
    if (nuevaEntrega === 'retiro') {
      setDatosEnvio(SIN_DATOS_ENVIO)
      setValidacionIntentada(false)
      setErroresDelBack({})
    }
  }

  // Al editar un campo se descarta el error que habia puesto el back: ya no corresponde a lo cargado
  const cambiarDatosEnvio = (cambios: Partial<DatosEnvioCargados>) => {
    setDatosEnvio((actuales) => ({ ...actuales, ...cambios }))
    setErroresDelBack((actuales) => ({
      ...actuales,
      ...Object.fromEntries(Object.keys(cambios).map((campo) => [campo, undefined])),
    }))
  }

  const cambiarHoraEntregaDesde = (hora: string | null) => {
    const { horaEntregaHasta } = datosEnvio
    // Un "hasta" que quedaria antes del nuevo "desde" se quita: la franja no puede terminar antes de empezar
    const hastaQuedaAntes = hora !== null && horaEntregaHasta !== null && horaEntregaHasta < hora
    cambiarDatosEnvio({ horaEntregaDesde: hora, ...(hastaQuedaAntes && { horaEntregaHasta: null }) })
  }

  /** Valida antes de confirmar. Devuelve true si se puede seguir; false si hay algo que corregir (queda marcado). */
  const validarDatosDelEnvio = () => {
    setValidacionIntentada(true)
    const sinErrores = sinErroresDatosEnvio(validarDatosEnvio(tipoEntrega, datosEnvio))
    if (!sinErrores) setIntentosFallidos((actuales) => actuales + 1)
    return sinErrores
  }

  const reiniciar = () => {
    setTipoEntrega(null)
    setDatosEnvio(SIN_DATOS_ENVIO)
    setValidacionIntentada(false)
    setErroresDelBack({})
    setIntentosFallidos(0)
  }

  const propiedadesEntrega: PropiedadesEntrega = {
    tipoEntrega,
    ...datosEnvio,
    erroresDatosEnvio,
    intentosFallidos,
    onCambiarEntrega: cambiarEntrega,
    onCambiarDireccionEnvio: (direccionEnvio) => cambiarDatosEnvio({ direccionEnvio }),
    onCambiarDestinatarioEnvio: (destinatarioEnvio) => cambiarDatosEnvio({ destinatarioEnvio }),
    onCambiarFechaEntrega: (fechaEntrega) => cambiarDatosEnvio({ fechaEntrega }),
    onCambiarHoraEntregaDesde: cambiarHoraEntregaDesde,
    onCambiarHoraEntregaHasta: (horaEntregaHasta) => cambiarDatosEnvio({ horaEntregaHasta }),
    onCambiarTipoEnvio: (tipoEnvio) => cambiarDatosEnvio({ tipoEnvio }),
    onCambiarTelefonoEnvio: (telefonoEnvio) => cambiarDatosEnvio({ telefonoEnvio }),
    onCambiarNotasEnvio: (notasEnvio) => cambiarDatosEnvio({ notasEnvio }),
  }

  return {
    tipoEntrega,
    datosEnvio,
    propiedadesEntrega,
    validarDatosDelEnvio,
    /** Muestra en los campos lo que el back rechazo del envio. */
    mostrarErroresDelBack: setErroresDelBack,
    reiniciar,
  }
}
