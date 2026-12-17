import type { EstadoCobro, MedioPago } from '@/features/ventas/types/cobro'
import type { PagoResumenVenta } from '@/features/ventas/types/resumen-confirmacion-venta'
import { describirAjusteMedio } from '@/features/ventas/utils/describir-ajuste-medio'

/** Lo que cambia de un medio a otro en la confirmacion. */
interface PartePago {
  montoBase: number
  montoAjuste: number
  pagaCon: number | null
  vuelto: number | null
}

function describirPago(medio: MedioPago, { montoBase, montoAjuste, pagaCon, vuelto }: PartePago): PagoResumenVenta {
  return {
    idMedioPago: medio.idMedioPago,
    nombreMedioPago: medio.nombre,
    montoBase,
    montoAjuste,
    descripcionAjuste: describirAjusteMedio(medio),
    montoRecibido: medio.admiteVuelto ? pagaCon : null,
    vuelto: medio.admiteVuelto ? vuelto : null,
  }
}

/** Los medios con que se paga un cobro de fiados, para revisarlos antes de registrarlo. */
export function construirPagosCobroDeudor(estadoCobro: EstadoCobro, totalACobrar: number): PagoResumenVenta[] {
  const buscarMedio = (idMedioPago: number | null) =>
    estadoCobro.mediosDisponibles.find((medio) => medio.idMedioPago === idMedioPago)

  if (estadoCobro.formaPago === 'unico') {
    const medio = buscarMedio(estadoCobro.idMedioSeleccionado)
    if (medio === undefined) return []
    return [
      describirPago(medio, {
        montoBase: totalACobrar,
        montoAjuste: estadoCobro.resumen.montoAjusteMediosPago,
        pagaCon: estadoCobro.pagaCon,
        vuelto: estadoCobro.vuelto,
      }),
    ]
  }

  return estadoCobro.lineasPagoMixto.flatMap((linea) => {
    const medio = buscarMedio(linea.idMedioPago)
    if (medio === undefined) return []
    return [describirPago(medio, { ...linea, montoBase: linea.montoACubrir ?? 0 })]
  })
}
