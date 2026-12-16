import { createBrowserRouter, redirect } from 'react-router'
import { RutaProtegida } from '@/features/auth/components/ruta-protegida'
import { RUTAS_AUTH } from '@/features/auth/rutas/rutas-auth'
import { SeccionEnConstruccion } from '@/features/navegacion/components/seccion-en-construccion'
import { MODULOS_MENU } from '@/features/navegacion/config/modulos-menu'
import { RUTA_PERFIL } from '@/features/navegacion/config/rutas'
import { LayoutMenu } from '@/features/navegacion/paginas/layout-menu'
import { PaginaNoEncontrada } from '@/features/navegacion/paginas/pagina-no-encontrada'
import { construirRutasMenu } from '@/features/navegacion/utils/construir-rutas-menu'
import { RUTAS_REGISTRAR_VENTA } from '@/features/ventas/config/rutas-registrar-venta'
import { ProveedorMemoriaListas } from '@/features/ventas/paginas/proveedor-memoria-listas'
import { ProveedorVentaEnCurso } from '@/features/ventas/paginas/proveedor-venta-en-curso'
import { RUTAS_VENTAS } from '@/features/ventas/rutas/rutas-ventas'

/** Une las rutas que declara cada feature en un solo arbol. */
export const enrutador = createBrowserRouter([
  ...RUTAS_AUTH,
  {
    // Guard de las pantallas internas; sin path, no agrega segmento a la URL
    element: <RutaProtegida />,
    children: [
      { index: true, loader: () => redirect(RUTAS_REGISTRAR_VENTA.carrito) },
      {
        // La venta en curso vive por encima del menu: no se pierde al cambiar de pestana o de modulo
        element: <ProveedorVentaEnCurso />,
        children: [
          {
            // Tambien por encima del menu: los filtros del Historial y de Deudores se recuperan al volver a ellos
            element: <ProveedorMemoriaListas />,
            children: [
              {
                element: <LayoutMenu />,
                children: [
                  ...construirRutasMenu(MODULOS_MENU, RUTAS_VENTAS),
                  // Mi perfil no es un modulo del menu: vive dentro del marco, sin pestana ni modulo marcado
                  { path: RUTA_PERFIL, element: <SeccionEnConstruccion nombre="Mi perfil" /> },
                ],
              },
            ],
          },
        ],
      },
    ],
  },
  // Fuera del layout: una URL desconocida no tiene modulo que marcar en el menu
  { path: '*', element: <PaginaNoEncontrada /> },
])
