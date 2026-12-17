import { obtenerTelefonoLocal } from '@/features/ventas/deudores/utils/validar-datos-deudor'

/** El telefono de un envio como se lee: sin el 549 y, con diez digitos, en grupos ("221 456 7890"). */
export function describirTelefonoEnvio(telefono: string) {
  const local = obtenerTelefonoLocal(telefono)
  return /^\d{10}$/.test(local) ? `${local.slice(0, 3)} ${local.slice(3, 6)} ${local.slice(6)}` : `+${local}`
}

/** Enlace wa.me al telefono de un envio, que se guarda con codigo de pais. */
export function construirEnlaceWhatsAppTelefono(telefono: string) {
  return `https://wa.me/${telefono.replace(/\D/g, '')}`
}
