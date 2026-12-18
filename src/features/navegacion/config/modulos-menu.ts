import {
  ChartBarIcon,
  PackageIcon,
  ReceiptIcon,
  StorefrontIcon,
  ShoppingCartIcon,
  CashRegisterIcon,
} from '@phosphor-icons/react'
import type { ModuloMenu } from '@/features/navegacion/types/menu'

/** Estructura de navegacion de la aplicacion. */
export const MODULOS_MENU: ModuloMenu[] = [
  {
    idModulo: 'ventas',
    etiqueta: 'Ventas',
    icono: ShoppingCartIcon,
    secciones: [
      { idSeccion: 'registrar-venta', etiqueta: 'Registrar venta' },
      { idSeccion: 'historial', etiqueta: 'Historial' },
      { idSeccion: 'envios', etiqueta: 'Envíos' },
      { idSeccion: 'deudores', etiqueta: 'Deudores' },
      // Oculta: la seccion no va en la demo. Para volver a mostrarla, descomentar la linea
      // { idSeccion: 'medios-de-pago', etiqueta: 'Medios de pago' },
      { idSeccion: 'devoluciones', etiqueta: 'Devoluciones' },
    ],
  },
  // Provisorio: modulos sin secciones definidas, solo para completar visualmente el menu
  { idModulo: 'inventario', etiqueta: 'Inventario', icono: PackageIcon, secciones: [] },
  { idModulo: 'gastos', etiqueta: 'Gastos', icono: ReceiptIcon, secciones: [] },
  { idModulo: 'caja', etiqueta: 'Caja', icono: CashRegisterIcon, secciones: [] },
  { idModulo: 'estadisticas', etiqueta: 'Estadísticas', icono: ChartBarIcon, secciones: [] },
  { idModulo: 'administracion', etiqueta: 'Administración', icono: StorefrontIcon, secciones: [] },
]
