import { Button } from '@/components/ui/button'
import { cn } from '@/lib/utils'
import { useDifuminadoPestanas } from '@/features/navegacion/hooks/use-difuminado-pestanas'
import { usePestanaActivaALaVista } from '@/features/navegacion/hooks/use-pestana-activa-a-la-vista'
import type { SeccionMenu } from '@/features/navegacion/types/menu'

/** Props de las pestanas de secciones del modulo activo. */
interface PestanasSeccionesProps {
  secciones: SeccionMenu[]
  idSeccionActiva: string
  /** La pestana marcada mientras un gesto esta por cambiar a ella; sin gesto, la activa. */
  idSeccionResaltada?: string
  onSeleccionarSeccion: (idSeccion: string) => void
}

export function PestanasSecciones({
  secciones,
  idSeccionActiva,
  idSeccionResaltada,
  onSeleccionarSeccion,
}: PestanasSeccionesProps) {
  const idMarcada = idSeccionResaltada ?? idSeccionActiva
  const filaRef = usePestanaActivaALaVista(idMarcada)
  useDifuminadoPestanas(filaRef)

  return (
    // Si no entran en pantalla se desplazan en horizontal en lugar de romper el layout, y la activa queda a la vista.
    // El margen lateral es relleno de la propia nav (px-contorno) y no del contenedor: asi la zona que se desplaza llega
    // hasta el borde de la pantalla, donde las que siguen fuera se desvanecen. En celular la cabecera las recorta con su
    // curva, asi ninguna asoma por fuera. En PC el mismo relleno las alinea con el contenido de la pagina.
    // Mismo estilo que los modulos: la activa en color primario y las demas sin marca, sobre la barra blanca.
    // Las pestanas son compactas (32 px en celular, 40 px desde lg) y su area de toque llega siempre a 40 px; como la
    // nav recorta lo que sobresale, el area cabe en su relleno vertical (margen-toque: 4 px por lado en celular, 0 en
    // PC) y el margen negativo igual hace que ese relleno no ocupe lugar: la nav mide lo que miden las pestanas
    <nav
      ref={filaRef}
      aria-label="Secciones"
      className="sin-barra-desplazamiento pestanas-difuminadas -my-margen-toque flex gap-interno overflow-x-auto px-contorno py-margen-toque"
    >
      {secciones.map((seccion) => {
        const activa = seccion.idSeccion === idSeccionActiva
        const marcada = seccion.idSeccion === idMarcada
        return (
          <Button
            key={seccion.idSeccion}
            type="button"
            variant="ghost"
            size="compacto"
            aria-current={activa ? 'page' : undefined}
            data-marcada={marcada ? '' : undefined}
            className={cn(
              'shrink-0 rounded-full',
              // El peso no cambia al elegirla: en negrita se ensancharia y las demas pestanas se correrian
              marcada && 'degradado-elegido bg-fondo-seleccion text-texto-principal hover:bg-fondo-seleccion',
            )}
            onClick={() => onSeleccionarSeccion(seccion.idSeccion)}
          >
            {seccion.etiqueta}
          </Button>
        )
      })}
    </nav>
  )
}
