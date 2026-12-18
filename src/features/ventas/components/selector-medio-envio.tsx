import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import type { TipoEnvio } from '@/features/ventas/types/venta'

/** Props del selector del medio con el que se lleva un envio. */
interface SelectorMedioEnvioProps {
  /** null si todavia no se definio. */
  tipoEnvio: TipoEnvio | null
  /**
   * Sin esto el selector se ve pero no se puede tocar: el back todavia no permite cambiar el medio despues de la venta.
   * Para habilitarlo, pasar esta funcion cuando exista el pedido que lo guarda.
   */
  onCambiarTipoEnvio?: (tipoEnvio: TipoEnvio) => void
}

/**
 * SIN USO por ahora: el back todavia no permite cambiar el medio despues de la venta, asi que la tabla y las tarjetas de Envios
 * lo muestran como texto (`MedioEnvio`, `TextoMedioEnvio`). Se vuelve a usar cuando exista ese pedido.
 *
 * El medio del envio, Propio o Tercerizado, elegido de una lista. Mientras no se defina dice "Sin definir".
 */
export function SelectorMedioEnvio({ tipoEnvio, onCambiarTipoEnvio }: SelectorMedioEnvioProps) {
  return (
    <Select
      value={tipoEnvio ?? ''}
      disabled={onCambiarTipoEnvio === undefined}
      onValueChange={(valor) => {
        // Radix puede avisar un valor vacio al cambiar las opciones: no es una eleccion del vendedor
        if (valor !== '') onCambiarTipoEnvio?.(valor as TipoEnvio)
      }}
    >
      <SelectTrigger aria-label="Medio del envío" className="not-disabled:hover:bg-fondo-control-hover">
        <SelectValue placeholder="Sin definir" />
      </SelectTrigger>
      <SelectContent>
        <SelectItem value="propio">Propio</SelectItem>
        <SelectItem value="tercerizado">Tercerizado</SelectItem>
      </SelectContent>
    </Select>
  )
}
