import { useEffect, useRef } from 'react'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Textarea } from '@/components/ui/textarea'
import { SelectorFechaEntrega } from '@/features/ventas/components/selector-fecha-entrega'
import { SelectorHorarioEntrega } from '@/features/ventas/components/selector-horario-entrega'
import { SelectorTipoEnvio } from '@/features/ventas/components/selector-tipo-envio'
import { NOTAS_ENVIO_LONGITUD_MAXIMA } from '@/features/ventas/config/reglas-venta'
import type { DatosEnvioCargados, PropiedadesEntrega } from '@/features/ventas/types/venta'
import { CAMPOS_DATOS_ENVIO } from '@/features/ventas/utils/validar-datos-envio'

/** Id en la pagina de cada dato del envio, para llevar el foco al que tenga un error. */
const IDS_CAMPOS: Record<keyof DatosEnvioCargados, string> = {
  direccionEnvio: 'campo-direccion-envio',
  destinatarioEnvio: 'campo-destinatario-envio',
  fechaEntrega: 'campo-fecha-entrega',
  horaEntregaDesde: 'campo-hora-entrega-desde',
  horaEntregaHasta: 'campo-hora-entrega-hasta',
  tipoEnvio: 'campo-tipo-envio',
  telefonoEnvio: 'campo-telefono-envio',
  notasEnvio: 'campo-notas-envio',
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
  /** Teclado que se abre en celular; sin esto, el de texto. */
  tipoTeclado?: 'tel'
  onCambiar: (valor: string) => void
}

/** Un campo con su etiqueta; el error se anuncia al marcarse y queda unido al campo para los lectores de pantalla. */
function CampoTextoEnvio({
  id,
  etiqueta,
  ejemplo,
  valor,
  error,
  deshabilitado,
  tipoTeclado,
  onCambiar,
}: CampoTextoEnvioProps) {
  const idError = `${id}-error`

  return (
    <div className="flex flex-1 flex-col gap-interno">
      <Label htmlFor={id} className="text-cuerpo font-medium">
        {etiqueta}
      </Label>
      <Input
        id={id}
        type={tipoTeclado ?? 'text'}
        autoComplete="off"
        placeholder={ejemplo}
        disabled={deshabilitado}
        value={valor}
        aria-invalid={error !== undefined}
        aria-describedby={error !== undefined ? idError : undefined}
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
 * Datos del envio, en el orden en que se acuerdan con el cliente: quien recibe (destinatario y telefono), donde (calle y
 * numero), cuando (fecha y horario) y como (tipo de envio y notas). Solo se muestran con la entrega en Envio: con Retiro
 * el back no los admite. El destinatario, el telefono, la calle y la fecha son obligatorios; el horario, el tipo y las
 * notas, no.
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
      {/* --- QUIEN: destinatario y telefono, los dos obligatorios --- */}
      <div className="flex flex-col gap-bloque md:flex-row">
        <CampoTextoEnvio
          id={IDS_CAMPOS.destinatarioEnvio}
          etiqueta="Destinatario"
          ejemplo="Ej.: Marta Gómez"
          valor={propiedades.destinatarioEnvio}
          error={errores.destinatarioEnvio}
          deshabilitado={deshabilitado}
          onCambiar={propiedades.onCambiarDestinatarioEnvio}
        />
        <CampoTextoEnvio
          id={IDS_CAMPOS.telefonoEnvio}
          etiqueta="Teléfono"
          ejemplo="Ej.: 2214567890"
          valor={propiedades.telefonoEnvio}
          error={errores.telefonoEnvio}
          deshabilitado={deshabilitado}
          tipoTeclado="tel"
          onCambiar={propiedades.onCambiarTelefonoEnvio}
        />
      </div>

      {/* --- DONDE --- */}
      <CampoTextoEnvio
        id={IDS_CAMPOS.direccionEnvio}
        etiqueta="Calle y número"
        ejemplo="Ej.: San Martín 450"
        valor={propiedades.direccionEnvio}
        error={errores.direccionEnvio}
        deshabilitado={deshabilitado}
        onCambiar={propiedades.onCambiarDireccionEnvio}
      />

      {/* --- CUANDO: fecha y horario en la misma fila; si no entran, el horario baja solo --- */}
      <div className="flex flex-wrap gap-bloque">
        <div className="min-w-0 grow basis-64">
          <SelectorFechaEntrega
            id={IDS_CAMPOS.fechaEntrega}
            fecha={propiedades.fechaEntrega}
            error={errores.fechaEntrega}
            deshabilitado={deshabilitado}
            onCambiarFecha={propiedades.onCambiarFechaEntrega}
          />
        </div>
        <div className="min-w-0 grow basis-64">
          <SelectorHorarioEntrega
            idDesde={IDS_CAMPOS.horaEntregaDesde}
            idHasta={IDS_CAMPOS.horaEntregaHasta}
            horaDesde={propiedades.horaEntregaDesde}
            horaHasta={propiedades.horaEntregaHasta}
            errorDesde={errores.horaEntregaDesde}
            errorHasta={errores.horaEntregaHasta}
            deshabilitado={deshabilitado}
            onCambiarDesde={propiedades.onCambiarHoraEntregaDesde}
            onCambiarHasta={propiedades.onCambiarHoraEntregaHasta}
          />
        </div>
      </div>

      {/* --- COMO: quien lo lleva y las notas, opcionales --- */}
      <div className="flex flex-col gap-bloque md:flex-row">
        <SelectorTipoEnvio
          id={IDS_CAMPOS.tipoEnvio}
          tipoEnvio={propiedades.tipoEnvio}
          error={errores.tipoEnvio}
          deshabilitado={deshabilitado}
          onCambiarTipoEnvio={propiedades.onCambiarTipoEnvio}
        />
        <div className="hidden flex-1 md:block" aria-hidden="true" />
      </div>
      <div className="flex flex-col gap-interno">
        <Label htmlFor={IDS_CAMPOS.notasEnvio} className="text-cuerpo font-medium">
          Notas del envío (opcional)
        </Label>
        <Textarea
          id={IDS_CAMPOS.notasEnvio}
          className="min-h-16 field-sizing-content"
          placeholder="Ej.: Tocar timbre 2B, dejar con el portero"
          disabled={deshabilitado}
          value={propiedades.notasEnvio}
          aria-invalid={errores.notasEnvio !== undefined}
          aria-describedby={errores.notasEnvio !== undefined ? `${IDS_CAMPOS.notasEnvio}-error` : undefined}
          onChange={(evento) => propiedades.onCambiarNotasEnvio(evento.target.value)}
        />
        <p className="text-auxiliar text-texto-ayuda">
          {propiedades.notasEnvio.length} de {NOTAS_ENVIO_LONGITUD_MAXIMA} caracteres
        </p>
        {errores.notasEnvio !== undefined && (
          <p id={`${IDS_CAMPOS.notasEnvio}-error`} role="alert" className="text-auxiliar font-medium text-peligro">
            {errores.notasEnvio}
          </p>
        )}
      </div>
    </div>
  )
}
