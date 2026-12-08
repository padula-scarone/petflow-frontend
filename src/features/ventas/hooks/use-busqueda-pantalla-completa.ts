import { useId } from 'react'
import { useLocation, useNavigate } from 'react-router'

// Celular y tablet: el mismo corte en el que el menu pasa a la cabecera y la barra inferior (antes de lg)
const CONSULTA_SIN_ESCRITORIO = '(max-width: 63.999rem)'

/**
 * Apertura de la busqueda a pantalla completa en celular y tablet. Que este abierta se guarda en la entrada del
 * historial del navegador, no en un estado: asi el boton "atras" del telefono la cierra sin salir de la pantalla.
 * Se guarda cual esta abierta: puede haber varios buscadores montados a la vez (el de la barra y el de la hoja).
 * @param activada false: el buscador no usa pantalla completa.
 */
export function useBusquedaPantallaCompleta(activada: boolean) {
  const ubicacion = useLocation()
  const navegar = useNavigate()
  const idBuscador = useId()
  const estado = ubicacion.state as { busquedaAbierta?: string } | null
  const abierta = activada && estado?.busquedaAbierta === idBuscador

  const abrir = () => {
    if (!activada || abierta || !window.matchMedia(CONSULTA_SIN_ESCRITORIO).matches) return
    void navegar(`${ubicacion.pathname}${ubicacion.search}`, { state: { ...estado, busquedaAbierta: idBuscador } })
  }
  const cerrar = () => {
    if (abierta) void navegar(-1)
  }

  return { abierta, abrir, cerrar }
}
