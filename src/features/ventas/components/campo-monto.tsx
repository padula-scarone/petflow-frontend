import { useState } from 'react'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { cn } from '@/lib/utils'
import {
  formatearMontoParaCampo,
  limpiarTextoMonto,
  parsearTextoMonto,
} from '@/features/ventas/utils/texto-monto'

/** Props de un campo para ingresar un monto en pesos. */
interface CampoMontoProps {
  idCampo: string
  etiqueta: string
  /** null mientras el campo esta vacio. */
  valor: number | null
  onCambiar: (monto: number | null) => void
  /** Cifras maximas antes de la coma: el campo no deja escribir mas. Sin indicar, las de siempre (12). */
  cifrasEnteras?: number
  className?: string
}

export function CampoMonto({
  idCampo,
  etiqueta,
  valor,
  onCambiar,
  cifrasEnteras,
  className,
}: CampoMontoProps) {
  // Se guarda lo tipeado aparte del numero: "12," tiene que seguir viendose como "12," mientras se escribe
  const [texto, setTexto] = useState(formatearMontoParaCampo(valor))
  const [valorPrevio, setValorPrevio] = useState(valor)
  const [enfocado, setEnfocado] = useState(false)
  // Si el valor cambia desde afuera (por ejemplo al completar con lo que falta), el campo lo muestra. Con el campo en
  // uso no se pisa lo que se esta escribiendo: si quien lo recibe lo corrige (un centavo por redondeo), se ve al salir
  if (valor !== valorPrevio) {
    setValorPrevio(valor)
    if (!enfocado && parsearTextoMonto(texto) !== valor) setTexto(formatearMontoParaCampo(valor))
  }

  return (
    <div className={cn('flex flex-col gap-1.5', className)}>
      <Label htmlFor={idCampo} className="text-cuerpo text-texto-suave">
        {etiqueta}
      </Label>
      <div className="relative">
        <span
          aria-hidden="true"
          className="pointer-events-none absolute top-1/2 left-4 -translate-y-1/2 text-texto-suave tabular-nums"
        >
          $
        </span>
        <Input
          id={idCampo}
          type="text"
          inputMode="decimal"
          autoComplete="off"
          placeholder="0,00"
          className="bg-fondo-tarjeta pl-8 tabular-nums"
          value={texto}
          onChange={(evento) => {
            const textoLimpio = limpiarTextoMonto(evento.target.value, cifrasEnteras)
            const monto = parsearTextoMonto(textoLimpio)
            setTexto(textoLimpio)
            setValorPrevio(monto)
            onCambiar(monto)
          }}
          onFocus={() => setEnfocado(true)}
          // Al salir del campo se completan los decimales ("1500" queda "1500,00") y se muestra el valor que quedo
          onBlur={() => {
            setEnfocado(false)
            setTexto(formatearMontoParaCampo(valor))
          }}
        />
      </div>
    </div>
  )
}
