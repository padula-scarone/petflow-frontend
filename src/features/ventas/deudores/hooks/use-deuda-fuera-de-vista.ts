import { useEffect, useState } from 'react'

/**
 * Dice si hay que mostrar la franja fija que repite el nombre y la deuda, al desplazar la ficha. Aparece cuando los datos
 * del deudor se perdieron por completo (la deuda total, que es lo ultimo, salio de la pantalla) y se va recien cuando el
 * nombre vuelve a verse entero. Con un solo limite para las dos cosas cambiaba varias veces en muy poco desplazamiento.
 * @returns La referencia para la caja que contiene el nombre (h1) y la deuda total (data-deuda-total), y si hay que
 * mostrar la franja. La referencia es una funcion porque la caja aparece recien cuando llega la cuenta del deudor.
 */
export function useDeudaFueraDeVista() {
  const [caja, referencia] = useState<HTMLDivElement | null>(null)
  const [fuera, setFuera] = useState(false)

  useEffect(() => {
    const contenido = caja?.closest('main')
    if (!caja || !contenido) return

    const medir = () => {
      const nombre = caja.querySelector('h1')
      const deuda = caja.querySelector('[data-deuda-total]')
      if (!nombre || !deuda) return
      const arriba = contenido.getBoundingClientRect().top
      // El alto entero de la cabecera de celular, este o no a la vista: al subir vuelve y tapa esa parte
      const altoCabecera = contenido.querySelector<HTMLElement>('.cabecera-celular')?.offsetHeight ?? 0

      setFuera((estaba) =>
        estaba
          ? nombre.getBoundingClientRect().top - arriba < altoCabecera
          : deuda.getBoundingClientRect().bottom <= arriba,
      )
    }

    medir()
    contenido.addEventListener('scroll', medir, { passive: true })
    contenido.addEventListener('transitionend', medir)
    return () => {
      contenido.removeEventListener('scroll', medir)
      contenido.removeEventListener('transitionend', medir)
    }
  }, [caja])

  return { referencia, fuera }
}
