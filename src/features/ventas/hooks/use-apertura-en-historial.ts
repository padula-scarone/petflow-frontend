import { useLocation, useNavigate } from 'react-router'

/**
 * Apertura de una ventana (el comprobante, la hoja de filtros) guardada en la entrada del historial del navegador y no
 * en un estado, como en la busqueda a pantalla completa: asi el boton "atras" del telefono la cierra sin salir de la
 * pantalla.
 * @param clave Nombre con el que se guarda en `location.state`.
 */
export function useAperturaEnHistorial<Valor extends number | boolean>(clave: string) {
  const ubicacion = useLocation()
  const navegar = useNavigate()
  const estado = (ubicacion.state ?? {}) as Record<string, unknown>
  const valor = estado[clave] as Valor | undefined
  // Distingue la entrada que agrego `abrir` de una a la que se llego con la ventana ya abierta desde otra pantalla
  const claveEntradaPropia = `${clave}Propia`
  const ruta = `${ubicacion.pathname}${ubicacion.search}`

  const abrir = (nuevo: Valor) => {
    if (valor !== undefined) return
    void navegar(ruta, { state: { ...estado, [clave]: nuevo, [claveEntradaPropia]: true } })
  }
  const cerrar = () => {
    if (valor === undefined) return
    if (estado[claveEntradaPropia] === true) {
      void navegar(-1)
      return
    }
    // Volver llevaria a la pantalla anterior: se cierra en el lugar
    const resto = Object.fromEntries(Object.entries(estado).filter(([nombre]) => nombre !== clave))
    void navegar(ruta, { replace: true, state: resto })
  }

  // Con una vista abierta adentro de la ventana hay una entrada mas en el historial: se retroceden las dos de una
  const cerrarConEncima = (entradasEncima: number) => {
    if (valor === undefined) return
    if (estado[claveEntradaPropia] === true) {
      void navegar(-(1 + entradasEncima))
      return
    }
    cerrar()
  }

  return { valor, abrir, cerrar, cerrarConEncima }
}
