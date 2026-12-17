import logoHorizontalBarra from '@/assets/logos/logo-horizontal-menu.svg'
import logoHorizontalGrande from '@/assets/logos/logo-horizontal-grande.svg'
import logoVerticalGrande from '@/assets/logos/logo-vertical-grande.svg'

/**
 * Cada forma es un archivo propio: el de barra viene recortado justo al dibujo, asi su caja mide lo que mide el logo y se
 * alinea con la fila que lo contiene; los grandes llevan aire alrededor, para cuando el logo va solo en una pantalla.
 */
const ARCHIVOS = {
  'horizontal-barra': logoHorizontalBarra,
  'horizontal-grande': logoHorizontalGrande,
  'vertical-grande': logoVerticalGrande,
} as const

/** Props del logo de PetFlow. */
interface LogoPetflowProps {
  forma: keyof typeof ARCHIVOS
  /** Quien lo usa le da el tamano (alto o ancho); la otra medida sale sola, para no deformarlo. */
  className?: string
}

/**
 * El logo de PetFlow (huella y nombre). Es una imagen y no un SVG en linea: los archivos comparten el mismo id de
 * degradado y chocarian dentro de un mismo documento.
 */
export function LogoPetflow({ forma, className }: LogoPetflowProps) {
  return <img src={ARCHIVOS[forma]} alt="PetFlow" draggable={false} className={className} />
}
