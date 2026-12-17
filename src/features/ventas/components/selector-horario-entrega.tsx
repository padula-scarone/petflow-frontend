import { SelectorHoraEntrega } from '@/features/ventas/components/selector-hora-entrega'
import { listarHorasEntrega } from '@/features/ventas/utils/listar-horas-entrega'

/** Props del campo del horario de entrega. */
interface SelectorHorarioEntregaProps {
  idDesde: string
  idHasta: string
  /** HH:MM; null si no se puso ese limite. */
  horaDesde: string | null
  horaHasta: string | null
  errorDesde?: string
  errorHasta?: string
  deshabilitado: boolean
  onCambiarDesde: (hora: string | null) => void
  onCambiarHasta: (hora: string | null) => void
}

/**
 * Horario en que se puede entregar: un solo campo dividido en dos mitades, Desde a la izquierda y Hasta a la derecha;
 * cada mitad abre su propia lista de horas. Es opcional y cada extremo tambien. Las horas de "Hasta" empiezan despues de
 * la de "Desde", asi no se puede armar una franja al reves.
 */
export function SelectorHorarioEntrega({
  idDesde,
  idHasta,
  horaDesde,
  horaHasta,
  errorDesde,
  errorHasta,
  deshabilitado,
  onCambiarDesde,
  onCambiarHasta,
}: SelectorHorarioEntregaProps) {
  const idEtiqueta = 'etiqueta-horario-entrega'

  return (
    <div className="flex flex-col gap-interno">
      <span id={idEtiqueta} className="text-cuerpo font-medium">
        Horario (opcional)
      </span>
      <div
        role="group"
        aria-labelledby={idEtiqueta}
        // Mismo aspecto que un campo: un borde y un fondo para las dos mitades, y el foco o el error en el campo entero.
        // El foco se marca con el teclado o con la lista abierta, no despues de elegir una hora con el mouse (el
        // desplegable conserva el foco y el borde quedaria marcado sin motivo)
        className="flex h-control w-full items-center rounded-full border border-borde-control bg-fondo-control has-[:focus-visible]:border-foco has-[:focus-visible]:bg-fondo-tarjeta has-[:focus-visible]:ring-1 has-[:focus-visible]:ring-foco has-[[data-state=open]]:border-foco has-[[data-state=open]]:ring-1 has-[[data-state=open]]:ring-foco has-[[aria-invalid=true]]:border-peligro"
      >
        <SelectorHoraEntrega
          id={idDesde}
          etiqueta="Desde"
          hora={horaDesde}
          horas={listarHorasEntrega()}
          conError={errorDesde !== undefined}
          claseForma="rounded-r-none"
          deshabilitado={deshabilitado}
          onCambiarHora={onCambiarDesde}
        />
        <span aria-hidden="true" className="h-5 w-px shrink-0 bg-borde-campo" />
        <SelectorHoraEntrega
          id={idHasta}
          etiqueta="Hasta"
          hora={horaHasta}
          horas={listarHorasEntrega(horaDesde)}
          conError={errorHasta !== undefined}
          claseForma="rounded-l-none"
          deshabilitado={deshabilitado}
          onCambiarHora={onCambiarHasta}
        />
      </div>
      {errorDesde !== undefined && (
        <p id={`${idDesde}-error`} role="alert" className="text-auxiliar font-medium text-peligro">
          {errorDesde}
        </p>
      )}
      {errorHasta !== undefined && (
        <p id={`${idHasta}-error`} role="alert" className="text-auxiliar font-medium text-peligro">
          {errorHasta}
        </p>
      )}
    </div>
  )
}
