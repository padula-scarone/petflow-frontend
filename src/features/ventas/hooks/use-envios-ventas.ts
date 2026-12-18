import { useState } from 'react'
import { useLocation, useNavigate } from 'react-router'
import { consultarEnviosApi, type PaginaEnviosConsultada } from '@/features/ventas/api/consultar-envios-api'
import { leerEstadoAbrirEnvios, RUTA_ENVIOS } from '@/features/ventas/config/rutas-envios'
import { CANTIDAD_POR_PAGINA_ENVIOS } from '@/features/ventas/config/reglas-venta'
import { useDetalleVenta } from '@/features/ventas/hooks/use-detalle-venta'
import { useListaPaginada, type OpcionesListaPaginada } from '@/features/ventas/hooks/use-lista-paginada'
import { useMarcarEntregaVenta } from '@/features/ventas/hooks/use-marcar-entrega-venta'
import { useResumenEnvios } from '@/features/ventas/hooks/use-resumen-envios'
import type { ConsultaEnvios, EnviosVentasProps, EstadoListaEnvios, FiltrosEnvios } from '@/features/ventas/types/envios'
import { FILTRO_FECHA_ENVIOS_VACIO } from '@/features/ventas/utils/atajos-fecha-envios'
import { traducirErrorConsulta } from '@/features/ventas/utils/traducir-error-venta'

/** Los pendientes, sin ningun filtro: lo que se ve al entrar. */
const CONSULTA_ENVIOS_VACIA: ConsultaEnvios = {
  vista: 'PENDIENTES',
  fecha: FILTRO_FECHA_ENVIOS_VACIO,
  medio: 'TODOS',
  textoEnvio: '',
  numeroComprobante: '',
}

// Funciones de modulo: el hook las usa dentro de efectos y necesitan identidad estable. Todo se resuelve en el back:
// los filtros, el orden y las paginas.
const OPCIONES_LISTA_ENVIOS: OpcionesListaPaginada<ConsultaEnvios, PaginaEnviosConsultada> = {
  consultar: (cliente, consulta, pagina) => consultarEnviosApi(cliente, consulta, pagina, CANTIDAD_POR_PAGINA_ENVIOS),
  contarElementos: (pagina) => pagina.envios.length,
  // Los dos buscadores esperan a que se deje de tipear
  hayTextoPendiente: (escritos, consultados) =>
    escritos.textoEnvio !== consultados.textoEnvio || escritos.numeroComprobante !== consultados.numeroComprobante,
}

/**
 * Pantalla de Envios: los envios pendientes (el proximo primero) o los entregados (el mas reciente primero), con la marca
 * de entrega en cada uno, buscadores por destinatario o calle y por numero de comprobante, filtros por fecha de entrega y
 * por medio, y el detalle de la venta al tocar una fila. El back hace todo: filtra, ordena, pagina, cuenta los pendientes
 * por dia y trae en cada envio a quien y adonde va y todo lo que lleva. Despues de marcar un envio se lo saca de la vista
 * al instante, sin esperar a que el back conteste la lista de nuevo, que tarda.
 */
export function useEnviosVentas() {
  // Viniendo de "Ver envio" en el Historial, arranca limitada a esa venta y en su vista; entrando por el menu, no
  const navegar = useNavigate()
  const { state } = useLocation()
  const [inicial] = useState(() => {
    const abrir = leerEstadoAbrirEnvios(state)
    if (abrir === null) return null
    return {
      filtros: { ...CONSULTA_ENVIOS_VACIA, vista: abrir.vista, numeroComprobante: abrir.numeroComprobante },
      pagina: 1,
    }
  })
  const lista = useListaPaginada(OPCIONES_LISTA_ENVIOS, CONSULTA_ENVIOS_VACIA, inicial)
  const { vista, fecha, medio, textoEnvio, numeroComprobante } = lista.filtros
  const filtros: FiltrosEnvios = { fecha, medio }
  const resumen = useResumenEnvios(medio)

  // --- ESTADOS ---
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
    resumen.refrescar()
    if (detalle.idVentaAbierta !== null) detalle.recargar()
  }
  const marca = useMarcarEntregaVenta({ idVentaAbierta: detalle.idVentaAbierta, alCambiarVenta: refrescar })

  // --- CALCULOS ---
  const filasDeLaPagina =
    paginaConsultada === null ? [] : paginaConsultada.envios.filter((envio) => !idsCambiados.includes(envio.idVenta))
  const cantidadEnVista =
    paginaConsultada === null ? null : Math.max(0, paginaConsultada.paginacion.totalRegistros - idsCambiados.length)
  const hayFiltros =
    medio !== 'TODOS' || fecha.atajo !== null || textoEnvio.trim() !== '' || numeroComprobante.trim() !== ''

  const calcularEstadoLista = (): EstadoListaEnvios => {
    const { consulta } = lista
    if (consulta.fase === 'cargando') return { tipo: 'cargando' }
    if (consulta.fase === 'error') {
      return { tipo: 'error', mensaje: traducirErrorConsulta(consulta.error, 'los envíos', 'ver los envíos') }
    }
    if (filasDeLaPagina.length === 0) return { tipo: 'sin-envios', hayFiltros }
    return { tipo: 'con-envios', filas: filasDeLaPagina, paginacion: consulta.pagina.paginacion }
  }

  // --- ACCIONES ---
  const marcarEntrega = async (idVenta: number, entregado: boolean) => {
    const guardada = await marca.marcarEntrega(idVenta, entregado)
    if (guardada) setIdsCambiados((actuales) => [...actuales, idVenta])
  }

  // Si se llego con una venta de "Ver envio", se saca de la entrada del historial del navegador: con "atras" no tiene que
  // volver a llenarse el campo
  const soltarEstadoDeNavegacion = () => {
    if (state !== null) navegar(RUTA_ENVIOS, { replace: true, state: null })
  }

  const cambiarNumeroComprobante = (texto: string) => {
    lista.establecerFiltros({ ...lista.filtros, numeroComprobante: texto })
    soltarEstadoDeNavegacion()
  }

  const limpiarFiltros = () => {
    lista.establecerFiltros(CONSULTA_ENVIOS_VACIA)
    soltarEstadoDeNavegacion()
  }

  const propiedadesEnvios: EnviosVentasProps = {
    vista,
    filtros,
    cantidadEnVista,
    // Solo los pendientes tienen contadores por dia
    contadores: vista === 'PENDIENTES' ? resumen.contadores : null,
    textoEnvio,
    onCambiarTextoEnvio: (texto) => lista.establecerFiltros({ ...lista.filtros, textoEnvio: texto }),
    numeroComprobante,
    onCambiarNumeroComprobante: cambiarNumeroComprobante,
    onLimpiarFiltros: limpiarFiltros,
    estadoLista: calcularEstadoLista(),
    marcaEntrega: {
      idVentaEnviando: marca.idVentaEnviando,
      errorDeVenta: marca.errorDeVenta,
      onMarcarEntrega: (idVenta, entregado) => void marcarEntrega(idVenta, entregado),
    },
    // Los atajos de fecha son distintos en cada vista: el de una no vale en la otra. Los buscadores se conservan
    onCambiarVista: (nuevaVista) =>
      lista.establecerFiltros({ ...lista.filtros, vista: nuevaVista, fecha: FILTRO_FECHA_ENVIOS_VACIO }),
    onCambiarFiltros: (cambios) => lista.establecerFiltros({ ...lista.filtros, ...cambios }),
    onVerDetalle: detalle.abrir,
    onCambiarPagina: lista.cambiarPagina,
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
