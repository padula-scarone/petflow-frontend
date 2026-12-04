import { useLocation, useNavigate } from 'react-router'

/**
 * Apertura del menu "Mas" de la barra inferior. Como en la busqueda a pantalla completa, que este abierto se guarda en
 * la entrada del historial del navegador: asi el boton "atras" del telefono lo cierra sin salir de la pantalla.
 */
export function useMenuMas() {
  const ubicacion = useLocation()
  const navegar = useNavigate()
  const estado = ubicacion.state as { menuMasAbierto?: boolean } | null
  const abierto = estado?.menuMasAbierto === true

  const abrir = () => {
    if (abierto) return
    void navegar(`${ubicacion.pathname}${ubicacion.search}`, { state: { ...estado, menuMasAbierto: true } })
  }
  const cerrar = () => {
    if (abierto) void navegar(-1)
  }

  return { abierto, abrir, cerrar }
}
