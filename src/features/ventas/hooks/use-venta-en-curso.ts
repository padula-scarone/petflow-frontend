import { useEffect, useEffectEvent, useRef, useState } from 'react'
import { useLocation } from 'react-router'
import { RUTAS_REGISTRAR_VENTA } from '@/features/ventas/config/rutas-registrar-venta'
import { useRegistrarVenta } from '@/features/ventas/hooks/use-registrar-venta'
import { esRutaDeRegistrarVenta } from '@/features/ventas/utils/es-ruta-de-registrar-venta'

/**
 * La venta en curso, que se conserva al salir de Registrar Venta: cambiar de pestana o de modulo no la pierde. Termina
 * al registrarla o cancelarla; al cerrar la sesion se descarta junto con quien la provee, y recargar la pagina la
 * pierde, porque no se guarda en el dispositivo.
 */
export function useVentaEnCurso() {
  const { pathname } = useLocation()
  const enRegistrarVenta = esRutaDeRegistrarVenta(pathname)

  // --- ENTRADAS A LA SECCION ---
  // Con cada una se vuelven a pedir catalogo y medios de pago. Se ajusta durante el render, para que el pedido salga
  // ya en la primera pasada
  const [entrada, setEntrada] = useState(0)
  const [estabaAdentro, setEstabaAdentro] = useState(false)
  if (enRegistrarVenta !== estabaAdentro) {
    setEstabaAdentro(enRegistrarVenta)
    if (enRegistrarVenta) setEntrada(entrada + 1)
  }

  const venta = useRegistrarVenta(entrada)

  // --- SALIDAS ---
  const rutaAnteriorRef = useRef(pathname)
  const alCambiarDePantalla = useEffectEvent((anterior: string, actual: string) => {
    // Un fiado ya guardado no puede quedar como carrito: se registraria dos veces. Solo el cobro, que muestra su
    // comprobante, lo sigue usando
    if (venta.ventaConDeudaGuardada && actual !== RUTAS_REGISTRAR_VENTA.cobro) {
      venta.iniciarNuevaVenta()
      return
    }
    if (!esRutaDeRegistrarVenta(anterior) || esRutaDeRegistrarVenta(actual)) return
    // Con el comprobante ya visto la venta termino; si no, se guarda tal cual, sin lo que era solo de ese momento
    if (anterior === RUTAS_REGISTRAR_VENTA.comprobante) {
      venta.iniciarNuevaVenta()
      return
    }
    venta.propiedadesCarrito.onBuscarProducto('')
    venta.descartarRechazoEnvio()
  })
  // Tambien al guardarse el fiado: si para entonces ya se habia salido del cobro, se descarta en el momento
  useEffect(() => {
    const anterior = rutaAnteriorRef.current
    rutaAnteriorRef.current = pathname
    alCambiarDePantalla(anterior, pathname)
  }, [pathname, venta.ventaConDeudaGuardada])

  return venta
}
