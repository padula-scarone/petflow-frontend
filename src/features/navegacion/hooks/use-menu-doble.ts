import { useLocation, useNavigate } from 'react-router'
import { RUTA_PERFIL } from '@/features/navegacion/config/rutas'
import type { ModuloMenu, OpcionesSeleccionModulo } from '@/features/navegacion/types/menu'
import { construirRutaSeccion } from '@/features/navegacion/utils/construir-ruta-seccion'

/** Deriva el modulo y la seccion activos de la URL, y navega al seleccionarlos. */
export function useMenuDoble(modulos: ModuloMenu[]) {
  const { pathname } = useLocation()
  const navegar = useNavigate()

  // --- ESTADO DERIVADO DE LA URL ---
  // El router no distingue mayusculas, por eso se compara en minusculas
  const [segmentoModulo = '', segmentoSeccion = '', ...segmentosInternos] = pathname
    .toLowerCase()
    .split('/')
    .filter((segmento) => segmento !== '')
  const moduloActivo = modulos.find((modulo) => modulo.idModulo === segmentoModulo)
  const idModuloActivo = moduloActivo?.idModulo ?? ''
  // Los modulos sin subrutas no traen seccion en la URL: se marca su primera seccion
  const idSeccionActiva =
    moduloActivo?.secciones.find((seccion) => seccion.idSeccion === segmentoSeccion)?.idSeccion ??
    moduloActivo?.secciones[0]?.idSeccion ??
    ''

  // La pantalla principal de una pestana, no una de adentro (como el cobro o la ficha de un deudor)
  const esRaizDeSeccion = segmentoSeccion !== '' && segmentoSeccion === idSeccionActiva && segmentosInternos.length === 0

  // --- ACCIONES ---
  // /<modulo> abre su primera seccion: el router redirige los modulos con subrutas
  const seleccionarModulo = (idModulo: string, { reemplazarEntrada = false }: OpcionesSeleccionModulo = {}) => {
    if (!modulos.some((modulo) => modulo.idModulo === idModulo)) return
    navegar(`/${idModulo}`, { replace: reemplazarEntrada })
  }

  const seleccionarSeccion = (idSeccion: string) => {
    if (idSeccion === idSeccionActiva) return
    navegar(construirRutaSeccion(idModuloActivo, idSeccion))
  }

  const abrirMiPerfil = () => navegar(RUTA_PERFIL)

  return { idModuloActivo, idSeccionActiva, esRaizDeSeccion, seleccionarModulo, seleccionarSeccion, abrirMiPerfil }
}
