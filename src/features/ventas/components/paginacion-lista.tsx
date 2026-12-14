import { ChevronLeft, ChevronRight } from 'lucide-react'
import { Button } from '@/components/ui/button'
import type { PaginacionResultados } from '@/features/ventas/types/compartidos'
import { subirAlComienzo } from '@/features/ventas/utils/subir-al-comienzo'

/** Props de la paginacion de una lista. */
interface PaginacionListaProps {
  paginacion: PaginacionResultados
  onCambiarPagina: (pagina: number) => void
  /** false en una lista que no es lo primero de la pantalla: cambiar de pagina no lleva al comienzo. */
  subir?: boolean
}

export function PaginacionLista({ paginacion, onCambiarPagina, subir = true }: PaginacionListaProps) {
  const { pagina, totalPaginas } = paginacion
  // Con una sola pagina no hay nada que paginar
  if (totalPaginas <= 1) return null

  // La pagina nueva se lee desde el comienzo, no desde donde estaban los botones
  const irAPagina = (boton: Element, numero: number) => {
    if (subir) subirAlComienzo(boton)
    onCambiarPagina(numero)
  }

  return (
    <nav aria-label="Paginación" className="flex items-center justify-between gap-interno">
      <Button
        type="button"
        variant="outline"
        className="gap-1 bg-fondo-tarjeta"
        disabled={pagina <= 1}
        onClick={(evento) => irAPagina(evento.currentTarget, pagina - 1)}
      >
        <ChevronLeft />
        Anterior
      </Button>
      {/* "1/2" alcanza: entre Anterior y Siguiente no se lee de otra manera, y ocupa lo justo. Para el lector de
          pantalla queda dicho completo */}
      <p className="text-cuerpo tabular-nums">
        <span className="sr-only">
          Página {pagina} de {totalPaginas}
        </span>
        <span aria-hidden="true">
          <span className="font-bold">{pagina}</span>/{totalPaginas}
        </span>
      </p>
      <Button
        type="button"
        variant="outline"
        className="gap-1 bg-fondo-tarjeta"
        disabled={pagina >= totalPaginas}
        onClick={(evento) => irAPagina(evento.currentTarget, pagina + 1)}
      >
        Siguiente
        <ChevronRight />
      </Button>
    </nav>
  )
}
