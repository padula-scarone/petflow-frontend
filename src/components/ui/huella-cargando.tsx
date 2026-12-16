import { PawPrintIcon } from '@phosphor-icons/react'
import { cn } from '@/lib/utils'

/**
 * La huella de PetFlow girando: es el unico indicador de "cargando" o "enviando" de toda la app. Gira mas lento que una
 * ruedita para que la forma se reconozca tambien en chico. Quien la usa le da el tamano, y el texto que dice que se
 * esta esperando (ella no se lee).
 */
export function HuellaCargando({ className }: { className?: string }) {
  return <PawPrintIcon aria-hidden="true" weight="fill" className={cn('animate-spin [animation-duration:1.4s]', className)} />
}
