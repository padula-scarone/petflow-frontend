import { useEffect, useRef } from 'react'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { SelectorFechaEntrega } from '@/features/ventas/components/selector-fecha-entrega'
import { SelectorHoraEntrega } from '@/features/ventas/components/selector-hora-entrega'
import type { DatosEnvioCargados, PropiedadesEntrega } from '@/features/ventas/types/venta'
import { listarHorasEntrega } from '@/features/ventas/utils/listar-horas-entrega'
import { CAMPOS_DATOS_ENVIO } from '@/features/ventas/utils/validar-datos-envio'

/** Id en la pagina de cada dato del envio, para llevar el foco al que tenga un error. */
const IDS_CAMPOS: Record<keyof DatosEnvioCargados, string> = {
  direccionEnvio: 'campo-direccion-envio',
  destinatarioEnvio: 'campo-destinatario-envio',
  fechaEntrega: 'campo-fecha-entrega',
  horaEntregaDesde: 'campo-hora-entrega-desde',
  horaEntregaHasta: 'campo-hora-entrega-hasta',
}

/** Props de los campos del envio. */
interface CamposDatosEnvioProps {
  propiedades: PropiedadesEntrega
  deshabilitado: boolean
}

/** Props de un campo de texto con su etiqueta y, si hace falta, su error. */
interface CampoTextoEnvioProps {
  id: string
  etiqueta: string
  /** Ejemplo de lo que va en el campo. */
  ejemplo: string
  valor: string
  error?: string
  deshabilitado: boolean
  onCambiar: (valor: string) => void
}

/** Un campo con su etiqueta; el error se anuncia al marcarse y queda unido al campo para los lectores de pantalla. */
function CampoTextoEnvio({ id, etiqueta, ejemplo, valor, error, deshabilitado, onCambiar }: CampoTextoEnvioProps) {
  const idError = `${id}-error`

  return (
    <div className="flex flex-1 flex-col gap-interno">
      <Label htmlFor={id} className="text-cuerpo font-medium">
        {etiqueta}
      </Label>
      <Input
        id={id}
        type="text"
        autoComplete="off"
        placeholder={ejemplo}
        disabled={deshabilitado}
        value={valor}
        aria-invalid={error !== undefined}
        aria-describedby={error !== undefined ? idError : undefined}
        className="bg-fondo-tarjeta"
        onChange={(evento) => onCambiar(evento.target.value)}
      />
      {error !== undefined && (
        <p id={idError} role="alert" className="text-auxiliar font-medium text-peligro">
          {error}
        </p>
      )}
    </div>
  )
}

/**
 * Datos del envio: a donde, para quien y cuando. Solo se muestran con la entrega en Envio: con Retiro el back no los
 * admite. La direccion y la fecha son obligatorias; el destinatario (no siempre se sabe quien recibe) y las horas, no.
 */
export function CamposDatosEnvio({ propiedades, deshabilitado }: CamposDatosEnvioProps) {
  const { erroresDatosEnvio: errores, intentosFallidos } = propiedades

  // Los errores vigentes, para leerlos al fallar un intento sin que cada tecla vuelva a mover el foco
  const erroresRef = useRef(errores)
  useEffect(() => {
    erroresRef.current = errores
  })

  // Al fallar la confirmacion, el foco y el desplazamiento van al primer campo con error: el boton de confirmar
  // queda lejos de este bloque, sobre todo en celular, y sin esto el error pasaria desapercibido
  useEffect(() => {
    if (intentosFallidos === 0) return
    const conError = CAMPOS_DATOS_ENVIO.find((nombre) => erroresRef.current[nombre] !== undefined)
    const campo = conError === undefined ? null : document.getElementById(IDS_CAMPOS[conError])
    if (campo === null) return
    campo.focus({ preventScroll: true })
    campo.scrollIntoView({ block: 'center' })
  }, [intentosFallidos])

  return (
    <div className="flex flex-col gap-bloque">
      <div className="flex flex-col gap-bloque md:flex-row">
        <CampoTextoEnvio
          id={IDS_CAMPOS.direccionEnvio}
          etiqueta="Dirección de envío"
          ejemplo="Ej.: San Martín 450"
          valor={propiedades.direccionEnvio}
          error={errores.direccionEnvio}
          deshabilitado={deshabilitado}
          onCambiar={propiedades.onCambiarDireccionEnvio}
        />
        <CampoTextoEnvio
          id={IDS_CAMPOS.destinatarioEnvio}
          etiqueta="Destinatario (opcional)"
          ejemplo="Ej.: Marta Gómez"
          valor={propiedades.destinatarioEnvio}
          error={errores.destinatarioEnvio}
          deshabilitado={deshabilitado}
          onCambiar={propiedades.onCambiarDestinatarioEnvio}
        />
      </div>
      <SelectorFechaEntrega
        id={IDS_CAMPOS.fechaEntrega}
        fecha={propiedades.fechaEntrega}
        error={errores.fechaEntrega}
        deshabilitado={deshabilitado}
        onCambiarFecha={propiedades.onCambiarFechaEntrega}
      />
      <div className="grid grid-cols-2 items-start gap-interno md:gap-bloque">
        <SelectorHoraEntrega
          id={IDS_CAMPOS.horaEntregaDesde}
          etiqueta="Desde (opcional)"
          hora={propiedades.horaEntregaDesde}
          horas={listarHorasEntrega()}
          error={errores.horaEntregaDesde}
          deshabilitado={deshabilitado}
          onCambiarHora={propiedades.onCambiarHoraEntregaDesde}
        />
        <SelectorHoraEntrega
          id={IDS_CAMPOS.horaEntregaHasta}
          etiqueta="Hasta (opcional)"
          hora={propiedades.horaEntregaHasta}
          horas={listarHorasEntrega(propiedades.horaEntregaDesde)}
          error={errores.horaEntregaHasta}
          deshabilitado={deshabilitado}
          onCambiarHora={propiedades.onCambiarHoraEntregaHasta}
        />
      </div>
    </div>
  )
}
