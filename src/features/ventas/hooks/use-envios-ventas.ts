import { useState } from 'react'
import { useLocation, useNavigate } from 'react-router'
import {
  consultarHistorialApi,
  type PaginaHistorialConsultada,
} from '@/features/ventas/api/consultar-historial-api'
import { leerEstadoAbrirEnvios, RUTA_ENVIOS } from '@/features/ventas/config/rutas-envios'
import { CANTIDAD_MAXIMA_ENVIOS_CONSULTADOS, CANTIDAD_POR_PAGINA_ENVIOS } from '@/features/ventas/config/reglas-venta'
import { useDetalleVenta } from '@/features/ventas/hooks/use-detalle-venta'
import { useDetallesEnvios } from '@/features/ventas/hooks/use-detalles-envios'
import { useListaPaginada, type OpcionesListaPaginada } from '@/features/ventas/hooks/use-lista-paginada'
import { useMarcarEntregaVenta } from '@/features/ventas/hooks/use-marcar-entrega-venta'
import type { EnviosVentasProps, EstadoListaEnvios, FiltrosEnvios, VistaEnvios } from '@/features/ventas/types/envios'
import type { FiltrosHistorial } from '@/features/ventas/types/historial'
import { FILTRO_FECHA_ENVIOS_VACIO } from '@/features/ventas/utils/atajos-fecha-envios'
import { FILTROS_HISTORIAL_VACIOS } from '@/features/ventas/utils/contar-filtros-activos'
import { contarEnviosPorDia } from '@/features/ventas/utils/contar-envios-por-dia'
import { filtrarEnvios, ordenarEnvios } from '@/features/ventas/utils/filtrar-envios'
import { traducirErrorConsulta } from '@/features/ventas/utils/traducir-error-venta'

// Los envios son una consulta al historial con dos filtros fijos: modalidad Envio y el estado de la entrega. Con los
// pendientes el back los manda por fecha y horario de entrega, el mas proximo primero.
const FILTROS_PENDIENTES: FiltrosHistorial = {
  ...FILTROS_HISTORIAL_VACIOS,
  modalidadEntrega: 'ENVIO',
  estadoEntrega: 'PENDIENTE',
}
const FILTROS_ENTREGADOS: FiltrosHistorial = { ...FILTROS_PENDIENTES, estadoEntrega: 'ENTREGADO' }

const FILTROS_ENVIOS_VACIOS: FiltrosEnvios = { fecha: FILTRO_FECHA_ENVIOS_VACIO, medio: 'TODOS' }

// Funciones de modulo: el hook las usa dentro de efectos y necesitan identidad estable. Se pide siempre la primera
// pagina, con todo lo que admite el back: lo demas (filtros, cantidades por dia y paginas) se resuelve aca.
const OPCIONES_LISTA_ENVIOS: OpcionesListaPaginada<FiltrosHistorial, PaginaHistorialConsultada> = {
  consultar: (cliente, filtros, pagina) =>
    consultarHistorialApi(cliente, filtros, pagina, CANTIDAD_MAXIMA_ENVIOS_CONSULTADOS),
  contarElementos: (pagina) => pagina.ventas.length,
  // El numero de comprobante espera a que se deje de tipear
  hayTextoPendiente: (escritos, consultados) => escritos.numeroComprobante !== consultados.numeroComprobante,
}

/**
 * Pantalla de Envios: los envios pendientes (el proximo primero) o los entregados, con la marca de entrega en cada uno,
 * un buscador por numero de comprobante y el detalle de la venta al tocar una fila. Trae de una vez hasta 100 envios de la vista elegida (el back todavia no
 * filtra por fecha de entrega ni por medio) y aca se filtran, se cuentan por dia y se reparten en paginas. A quien y adonde va cada envio y todo lo que lleva se
 * pide aparte, solo para los de la pagina. Despues de marcar un envio se lo saca de la vista al instante, sin esperar a
 * que el back conteste la lista de nuevo, que tarda.
 */
export function useEnviosVentas() {
  // Viniendo de "Ver envio" en el Historial, arranca limitada a esa venta y en su vista; entrando por el menu, no
  const navegar = useNavigate()
  const { state } = useLocation()
  const [inicial] = useState(() => {
    const abrir = leerEstadoAbrirEnvios(state)
    if (abrir === null) return null
    const base = abrir.vista === 'ENTREGADOS' ? FILTROS_ENTREGADOS : FILTROS_PENDIENTES
    return { filtros: { ...base, numeroComprobante: abrir.numeroComprobante }, pagina: 1 }
  })
  const lista = useListaPaginada(OPCIONES_LISTA_ENVIOS, FILTROS_PENDIENTES, inicial)
  const { numeroComprobante } = lista.filtros
  const vista: VistaEnvios = lista.filtros.estadoEntrega === 'ENTREGADO' ? 'ENTREGADOS' : 'PENDIENTES'

  // --- ESTADOS ---
  const [filtros, setFiltros] = useState<FiltrosEnvios>(FILTROS_ENVIOS_VACIOS)
  const [pagina, setPagina] = useState(1)
  // Envios cuya marca cambio y que ya no pertenecen a esta vista; se vacia cuando llega la lista nueva
  const [idsCambiados, setIdsCambiados] = useState<number[]>([])
  const paginaConsultada = lista.consulta.fase === 'lista' ? lista.consulta.pagina : null
  const [paginaAnterior, setPaginaAnterior] = useState(paginaConsultada)
  if (paginaAnterior !== paginaConsultada) {
    setPaginaAnterior(paginaConsultada)
    setIdsCambiados([])
  }

  // Comprobante abierto: cual es y su consulta. Se anula o se marca desde el, y despues lista y detalle se piden de nuevo
  const detalle = useDetalleVenta()
  const refrescar = () => {
    lista.refrescar()
    if (detalle.idVentaAbierta !== null) detalle.recargar()
  }
  const marca = useMarcarEntregaVenta({ idVentaAbierta: detalle.idVentaAbierta, alCambiarVenta: refrescar })

  // --- CALCULOS ---
  const enviosDeLaVista =
    paginaConsultada === null
      ? []
      : ordenarEnvios(
          paginaConsultada.ventas.filter((venta) => !idsCambiados.includes(venta.idVenta)),
          vista,
        )
  const enviosFiltrados = filtrarEnvios(enviosDeLaVista, filtros)
  // Los contadores son atajos de fecha: cuentan con el filtro de medio puesto y sin el de fecha
  const contadores =
    vista === 'PENDIENTES' && paginaConsultada !== null
      ? contarEnviosPorDia(filtrarEnvios(enviosDeLaVista, { ...filtros, fecha: FILTRO_FECHA_ENVIOS_VACIO }))
      : null
  const totalPaginas = Math.max(1, Math.ceil(enviosFiltrados.length / CANTIDAD_POR_PAGINA_ENVIOS))
  // Si los filtros dejan menos paginas que la elegida, se muestra la ultima
  const paginaActual = Math.min(pagina, totalPaginas)
  const enviosDeLaPagina = enviosFiltrados.slice(
    (paginaActual - 1) * CANTIDAD_POR_PAGINA_ENVIOS,
    paginaActual * CANTIDAD_POR_PAGINA_ENVIOS,
  )

  // El listado no trae a quien ni adonde va cada envio ni todo lo que lleva: se pide aparte para los de la pagina
  const detalles = useDetallesEnvios(enviosDeLaPagina.map((envio) => envio.idVenta))

  const calcularEstadoLista = (): EstadoListaEnvios => {
    const { consulta } = lista
    if (consulta.fase === 'cargando') return { tipo: 'cargando' }
    if (consulta.fase === 'error') {
      return { tipo: 'error', mensaje: traducirErrorConsulta(consulta.error, 'los envíos', 'ver los envíos') }
    }
    if (enviosFiltrados.length === 0) {
      return {
        tipo: 'sin-envios',
        hayFiltros: filtros.medio !== 'TODOS' || filtros.fecha.atajo !== null || numeroComprobante.trim() !== '',
      }
    }
    const { totalRegistros } = consulta.pagina.paginacion
    return {
      tipo: 'con-envios',
      filas: enviosDeLaPagina,
      paginacion: {
        pagina: paginaActual,
        cantidadPorPagina: CANTIDAD_POR_PAGINA_ENVIOS,
        totalRegistros: enviosFiltrados.length,
        totalPaginas,
      },
      totalNoMostrado: totalRegistros > consulta.pagina.ventas.length ? totalRegistros : null,
    }
  }

  // --- ACCIONES ---
  const marcarEntrega = async (idVenta: number, entregado: boolean) => {
    const guardada = await marca.marcarEntrega(idVenta, entregado)
    if (guardada) setIdsCambiados((actuales) => [...actuales, idVenta])
  }

  const cambiarNumeroComprobante = (texto: string) => {
    lista.establecerFiltros({ ...lista.filtros, numeroComprobante: texto })
    setPagina(1)
    // Si se llego con una venta de "Ver envio", se saca de la entrada del historial del navegador: con "atras" no
    // tiene que volver a llenarse el campo
    if (state !== null) navegar(RUTA_ENVIOS, { replace: true, state: null })
  }

  const limpiarFiltros = () => {
    lista.establecerFiltros(FILTROS_PENDIENTES)
    setFiltros(FILTROS_ENVIOS_VACIOS)
    setPagina(1)
    if (state !== null) navegar(RUTA_ENVIOS, { replace: true, state: null })
  }

  const propiedadesEnvios: EnviosVentasProps = {
    vista,
    filtros,
    cantidadEnVista: paginaConsultada === null ? null : enviosFiltrados.length,
    contadores,
    numeroComprobante,
    onCambiarNumeroComprobante: cambiarNumeroComprobante,
    onLimpiarFiltros: limpiarFiltros,
    estadoLista: calcularEstadoLista(),
    marcaEntrega: {
      idVentaEnviando: marca.idVentaEnviando,
      errorDeVenta: marca.errorDeVenta,
      onMarcarEntrega: (idVenta, entregado) => void marcarEntrega(idVenta, entregado),
    },
    detalles: { detallePorVenta: detalles.detallePorVenta, onReintentar: detalles.reintentar },
    onCambiarVista: (nuevaVista) => {
      // Lo escrito en el buscador de comprobante se conserva al cambiar de vista
      lista.establecerFiltros({
        ...(nuevaVista === 'ENTREGADOS' ? FILTROS_ENTREGADOS : FILTROS_PENDIENTES),
        numeroComprobante: lista.filtros.numeroComprobante,
      })
      // Los atajos de fecha son distintos en cada vista: el de una no vale en la otra
      setFiltros((actuales) => ({ ...actuales, fecha: FILTRO_FECHA_ENVIOS_VACIO }))
      setPagina(1)
    },
    onCambiarFiltros: (cambios) => {
      setFiltros((actuales) => ({ ...actuales, ...cambios }))
      setPagina(1)
    },
    onVerDetalle: detalle.abrir,
    onCambiarPagina: setPagina,
    onReintentar: lista.reintentar,
  }

  return {
    propiedadesEnvios,
    detalle,
    /** Marcar la entrega desde el detalle de la venta abierta. */
    marcaEntregaDetalle: {
      idVentaEnviando: marca.idVentaEnviando,
      error: marca.error,
      onMarcarEntrega: (idVenta: number, entregado: boolean) => void marcarEntrega(idVenta, entregado),
      onDescartarError: marca.descartarError,
    },
    refrescar,
  }
}
