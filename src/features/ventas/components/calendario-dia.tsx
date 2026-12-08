import { Calendar } from '@/components/ui/calendar'
import { formatearFechaCalendario, parsearFechaCalendario } from '@/features/ventas/utils/calcular-periodo-rapido'

/** Props del calendario donde se elige el dia a filtrar. */
interface CalendarioDiaProps {
  /** AAAA-MM-DD ya elegido; null si no hay un dia puntual. */
  diaElegido: string | null
  onElegirDia: (fecha: string) => void
  className?: string
}

/** Un toque elige el dia. */
export function CalendarioDia({ diaElegido, onElegirDia, className }: CalendarioDiaProps) {
  const fecha = diaElegido ? parsearFechaCalendario(diaElegido) : undefined

  return (
    <Calendar
      mode="single"
      // required: volver a tocar el dia elegido no lo quita
      required
      className={className}
      defaultMonth={fecha}
      selected={fecha}
      onSelect={(dia) => onElegirDia(formatearFechaCalendario(dia))}
    />
  )
}
