import { DatoComprobante } from '@/features/ventas/components/datos-comprobante'
import type { DatoEnvio } from '@/features/ventas/utils/listar-datos-envio'

/** Props de las filas con los datos del envio. */
interface FilasDatosEnvioProps {
  /** Los datos que corresponde mostrar (con `listarDatosEnvio` y, en pantalla, `listarDatosInternosEnvio`). */
  datos: DatoEnvio[]
}

/**
 * El orden de los datos del envio y cuales ocupan el ancho completo: adonde (la direccion, larga), cuando (la fecha y el
 * horario), a quien (destinatario y telefono), como (el tipo) y las notas (largas). Lo corto va de a dos columnas y lo
 * largo, solo. Un dato que no figura aca va al final.
 */
const DISPOSICION: { etiqueta: string; completo: boolean }[] = [
  { etiqueta: 'Dirección de envío', completo: true },
  { etiqueta: 'Fecha de entrega', completo: false },
  { etiqueta: 'Horario de entrega', completo: false },
  { etiqueta: 'Destinatario', completo: false },
  { etiqueta: 'Teléfono del envío', completo: false },
  { etiqueta: 'Tipo de envío', completo: false },
  { etiqueta: 'Notas del envío', completo: true },
]

/** Lugar de un dato en la disposicion; los desconocidos, despues del ultimo. */
function buscarLugar(etiqueta: string) {
  const lugar = DISPOSICION.findIndex((dato) => dato.etiqueta === etiqueta)
  return lugar === -1 ? DISPOSICION.length : lugar
}

/**
 * Los datos del envio como filas de una lista de definiciones (dentro de un `<dl>` de dos columnas), en el orden de
 * `DISPOSICION`. Sin datos no dibuja nada.
 */
export function FilasDatosEnvio({ datos }: FilasDatosEnvioProps) {
  const ordenados = [...datos].sort((a, b) => buscarLugar(a.etiqueta) - buscarLugar(b.etiqueta))

  return (
    <>
      {ordenados.map((dato) => (
        <DatoComprobante
          key={dato.etiqueta}
          etiqueta={dato.etiqueta}
          ancho={DISPOSICION.find((lugar) => lugar.etiqueta === dato.etiqueta)?.completo ?? false}
        >
          {dato.valor}
        </DatoComprobante>
      ))}
    </>
  )
}
