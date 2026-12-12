import { Info } from 'lucide-react'
import { useState } from 'react'
import { useNavigate } from 'react-router'
import { Alert, AlertDescription } from '@/components/ui/alert'
import { RUTA_HISTORIAL, type EstadoVolverAlHistorial } from '@/features/ventas/config/rutas-historial'
import { ContenedorDetalleVentaDeudor } from '@/features/ventas/deudores/components/contenedor-detalle-venta-deudor'
import { ContenedorComprobanteCobro } from '@/features/ventas/deudores/components/contenedor-comprobante-cobro'
import { ContenedorDialogoDeudor } from '@/features/ventas/deudores/components/contenedor-dialogo-deudor'
import { DialogoPagosFiado } from '@/features/ventas/deudores/components/dialogo-pagos-fiado'
import { FichaDeudor } from '@/features/ventas/deudores/components/ficha-deudor'
import {
  construirRutaCobroDeudor,
  RUTA_DEUDORES,
  type EstadoVolverADeudores,
} from '@/features/ventas/deudores/config/rutas-deudores'
import { useContextoFichaDeudor } from '@/features/ventas/deudores/hooks/use-contexto-ficha-deudor'
import { useGuardarDeudor } from '@/features/ventas/deudores/hooks/use-guardar-deudor'
import { usePagosDeFiado } from '@/features/ventas/deudores/hooks/use-pagos-de-fiado'
import { useDetalleVenta } from '@/features/ventas/hooks/use-detalle-venta'
import { obtenerTelefonoLocal } from '@/features/ventas/deudores/utils/validar-datos-deudor'

/** Ruta de Ventas > Deudores > un deudor: conecta la cuenta y la seleccion con la ficha. */
export function PaginaFichaDeudor() {
  const { idDeudor, idFiadoInicial, origen, ficha, seleccion } = useContextoFichaDeudor()
  const navegar = useNavigate()
  const { editar } = useGuardarDeudor()
  const detalleVenta = useDetalleVenta()
  // Solo estado de presentacion: si el dialogo de edicion esta abierto
  const [edicionAbierta, setEdicionAbierta] = useState(false)
  const { estadoFicha } = ficha
  const pagosDeFiado = usePagosDeFiado(estadoFicha.tipo === 'listo' ? estadoFicha.fiados : [])
  // "Ver deuda" llego con un fiado que ya no esta pendiente (se cobro por completo): se avisa sin bloquear la ficha
  const fiadoInicialYaNoPendiente =
    idFiadoInicial !== null &&
    estadoFicha.tipo === 'listo' &&
    !estadoFicha.fiados.some((fiado) => fiado.idVenta === idFiadoInicial)

  return (
    <>
      {fiadoInicialYaNoPendiente && (
        <Alert role="status" className="mb-bloque">
          <Info aria-hidden="true" />
          <AlertDescription>Ese fiado ya no está pendiente: se cobró por completo.</AlertDescription>
        </Alert>
      )}
      <FichaDeudor
        estadoFicha={estadoFicha}
        filasFiados={seleccion.filas}
        resumenSeleccion={seleccion.resumen}
        origen={origen}
        onVolver={() => {
          // La lista de la que se llego se retoma con los filtros que tenia
          if (origen !== 'historial') {
            return void navegar(RUTA_DEUDORES, { state: { conservarFiltros: true } satisfies EstadoVolverADeudores })
          }
          void navegar(RUTA_HISTORIAL, { state: { conservarFiltros: true } satisfies EstadoVolverAlHistorial })
        }}
        onReintentar={ficha.reintentar}
        onEditarDeudor={() => setEdicionAbierta(true)}
        onAlternarFiado={seleccion.alternarFiado}
        onCambiarMontoFiado={seleccion.cambiarMontoFiado}
        onSeleccionarTodos={seleccion.seleccionarTodos}
        onCobrarFiados={() => void navegar(construirRutaCobroDeudor(idDeudor))}
        onVerVenta={detalleVenta.abrir}
        onVerPagos={pagosDeFiado.verPagos}
      />
      <ContenedorDetalleVentaDeudor detalle={detalleVenta} onVerCobro={pagosDeFiado.comprobanteCobro.abrir} />
      <DialogoPagosFiado
        fiado={pagosDeFiado.fiadoConLista}
        onVerCobro={pagosDeFiado.comprobanteCobro.abrir}
        onCerrar={pagosDeFiado.cerrarLista}
      />
      {/* Despues de las demas ventanas: la que se abre ultima queda encima */}
      <ContenedorComprobanteCobro cobro={pagosDeFiado.comprobanteCobro} />
      {edicionAbierta && estadoFicha.tipo === 'listo' && (
        <ContenedorDialogoDeudor
          modo="edicion"
          valoresIniciales={{
            nombreCompleto: estadoFicha.deudor.nombreCompleto,
            // El formulario pide los 10 digitos; el 549 se agrega solo al guardar
            telefono: obtenerTelefonoLocal(estadoFicha.deudor.telefono),
            dni: estadoFicha.deudor.dni,
          }}
          guardar={(datos) => editar(idDeudor, datos)}
          // Al guardar, la verdad la tiene el servidor: se vuelve a pedir la ficha sin mostrar "cargando"
          alGuardar={() => {
            setEdicionAbierta(false)
            ficha.refrescar()
          }}
          onCerrar={() => setEdicionAbierta(false)}
        />
      )}
    </>
  )
}
