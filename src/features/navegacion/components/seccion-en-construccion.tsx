import { PawPrintIcon } from '@phosphor-icons/react'

/** Props de la pantalla de una seccion que todavia no esta hecha. */
interface SeccionEnConstruccionProps {
  /** Como se llama en el menu: se dice cual es, asi se nota que la pantalla es a proposito y no un error. */
  nombre: string
}

/** Lo que muestra toda seccion sin pantalla todavia: que viene pronto, con la huella de PetFlow. */
export function SeccionEnConstruccion({ nombre }: SeccionEnConstruccionProps) {
  return (
    <section className="flex flex-1 flex-col items-center justify-center gap-interno py-10 text-center">
      <span className="degradado-elegido mb-interno flex size-20 items-center justify-center rounded-full bg-fondo-seleccion">
        <PawPrintIcon aria-hidden="true" weight="fill" className="size-10" />
      </span>
      <h1 className="text-titulo-pagina font-bold">Muy pronto</h1>
      <p className="text-texto-suave">Estamos preparando {nombre}.</p>
    </section>
  )
}
