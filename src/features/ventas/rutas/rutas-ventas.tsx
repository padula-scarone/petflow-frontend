import type { RutaSeccion } from '@/features/navegacion/types/rutas'
import {
  ID_MODULO_VENTAS,
  ID_SECCION_REGISTRAR_VENTA,
} from '@/features/ventas/config/rutas-registrar-venta'
import { ID_SECCION_ENVIOS } from '@/features/ventas/config/rutas-envios'
import { ID_SECCION_HISTORIAL } from '@/features/ventas/config/rutas-historial'
import { ID_SECCION_DEUDORES, SEGMENTO_COBRO_DEUDOR } from '@/features/ventas/deudores/config/rutas-deudores'
import { LayoutFichaDeudor } from '@/features/ventas/deudores/paginas/layout-ficha-deudor'
import { PaginaCobroDeudor } from '@/features/ventas/deudores/paginas/pagina-cobro-deudor'
import { PaginaFichaDeudor } from '@/features/ventas/deudores/paginas/pagina-ficha-deudor'
import { PaginaListaDeudores } from '@/features/ventas/deudores/paginas/pagina-lista-deudores'
import { PaginaEnviosVentas } from '@/features/ventas/paginas/pagina-envios-ventas'
import { PaginaHistorialVentas } from '@/features/ventas/paginas/pagina-historial-ventas'
import { LayoutRegistrarVenta } from '@/features/ventas/paginas/layout-registrar-venta'
import { PaginaRegistrarVentaCarrito } from '@/features/ventas/paginas/pagina-registrar-venta-carrito'
import { PaginaRegistrarVentaCobro } from '@/features/ventas/paginas/pagina-registrar-venta-cobro'
import { PaginaRegistrarVentaComprobante } from '@/features/ventas/paginas/pagina-registrar-venta-comprobante'

/**
 * Secciones de Ventas que ya tienen pantalla; el resto muestra "Muy pronto".
 * Devoluciones esta hecha a medias y no va en la demo: para reconectarla, sumar aca su entrada con ID_SECCION_DEVOLUCIONES
 * y PaginaDevoluciones (features/ventas/devoluciones).
 */
export const RUTAS_VENTAS: RutaSeccion[] = [
  {
    idModulo: ID_MODULO_VENTAS,
    idSeccion: ID_SECCION_REGISTRAR_VENTA,
    ruta: {
      element: <LayoutRegistrarVenta />,
      children: [
        { index: true, element: <PaginaRegistrarVentaCarrito /> },
        { path: 'cobro', element: <PaginaRegistrarVentaCobro /> },
        { path: 'comprobante', element: <PaginaRegistrarVentaComprobante /> },
      ],
    },
  },
  {
    idModulo: ID_MODULO_VENTAS,
    idSeccion: ID_SECCION_HISTORIAL,
    ruta: { element: <PaginaHistorialVentas /> },
  },
  {
    idModulo: ID_MODULO_VENTAS,
    idSeccion: ID_SECCION_ENVIOS,
    ruta: { element: <PaginaEnviosVentas /> },
  },
  {
    idModulo: ID_MODULO_VENTAS,
    idSeccion: ID_SECCION_DEUDORES,
    ruta: {
      children: [
        { index: true, element: <PaginaListaDeudores /> },
        {
          path: ':idDeudor',
          element: <LayoutFichaDeudor />,
          children: [
            { index: true, element: <PaginaFichaDeudor /> },
            { path: SEGMENTO_COBRO_DEUDOR, element: <PaginaCobroDeudor /> },
          ],
        },
      ],
    },
  },
]
