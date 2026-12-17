import type { ReactNode } from 'react'
import type { Icon } from '@phosphor-icons/react'

/** Pestana de segundo nivel dentro de un modulo. */
export interface SeccionMenu {
  idSeccion: string
  etiqueta: string
}

/** Hacia donde lleva un gesto horizontal: a la pestana de la izquierda o a la de la derecha. */
export type LadoGesto = 'anterior' | 'siguiente'

/** A donde va el gesto de deslizar en curso. */
export interface DestinoGesto {
  idSeccion: string
  lado: LadoGesto
  /** true: ya se llego al punto en el que, al soltar, se cambia. */
  alcanzado: boolean
}

/** Entrada de primer nivel del menu, con las secciones que contiene. */
export interface ModuloMenu {
  idModulo: string
  etiqueta: string
  /** Icono de Phosphor: de linea en reposo y relleno en el modulo activo. */
  icono: Icon
  secciones: SeccionMenu[]
}

/** Datos del usuario conectado que muestra el menu de usuario. */
export interface UsuarioMenu {
  nombre: string
  /** Nombre de usuario con el que inicia sesion. */
  username: string
  /** Rol ya descrito para mostrar, por ejemplo "Gerente". */
  rol: string
  /** Foto de perfil. El back todavia no la tiene: mientras falte se muestran las iniciales. */
  urlFoto?: string | null
}

/** Props del menu de usuario: circulo con foto o iniciales y menu desplegable. */
export interface MenuUsuarioProps {
  usuario: UsuarioMenu
  /** Se dice siempre en el menu desplegable; en la pantalla solo se avisa cuando esta cerrada. */
  cajaAbierta: boolean
  /** Lleva a la pantalla de perfil del usuario. */
  onAbrirMiPerfil: () => void
  /** Sin confirmacion: se dispara de inmediato. La sesion y la navegacion las resuelve quien lo recibe. */
  onCerrarSesion: () => void
}

/** Como navegar al elegir un modulo. */
export interface OpcionesSeleccionModulo {
  /** El modulo toma el lugar de la entrada actual del historial en lugar de sumar una. */
  reemplazarEntrada?: boolean
}

/** Props del menu doble: modulos (primer nivel) y secciones (segundo nivel). */
export interface MenuDobleProps {
  modulos: ModuloMenu[]
  idModuloActivo: string
  idSeccionActiva: string
  usuario: UsuarioMenu
  /** Estado de la caja: solo se avisa, con una franja bajo la cabecera, cuando esta cerrada; el menu del usuario lo dice siempre. */
  cajaAbierta: boolean
  onSeleccionarModulo: (idModulo: string, opciones?: OpcionesSeleccionModulo) => void
  onSeleccionarSeccion: (idSeccion: string) => void
  onAbrirMiPerfil: () => void
  onCerrarSesion: () => void
  /** true en la pantalla principal de una pestana: ahi deslizar de costado cambia a la vecina. */
  permiteGestoSecciones?: boolean
  /** Identifica la pantalla mostrada; al cambiar, el contenido vuelve a su inicio en lugar de conservar el scroll. */
  claveContenido?: string
  /** Contenido de la pantalla activa, que se renderiza dentro del marco del menu. */
  children: ReactNode
}
