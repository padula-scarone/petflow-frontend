import { RUTAS_REGISTRAR_VENTA } from '@/features/ventas/config/rutas-registrar-venta'

/** true en cualquiera de las pantallas de Registrar Venta: carrito, cobro o comprobante. */
export function esRutaDeRegistrarVenta(ruta: string) {
  // El router no distingue mayusculas, por eso se compara en minusculas
  const rutaNormalizada = ruta.toLowerCase()
  return rutaNormalizada === RUTAS_REGISTRAR_VENTA.carrito || rutaNormalizada.startsWith(`${RUTAS_REGISTRAR_VENTA.carrito}/`)
}
