import pataNegra from '@/assets/logos/pata-negra.svg'
import { cn } from '@/lib/utils'

/**
 * La huella de PetFlow, de un solo color: toma el del texto que la rodea (como un icono). Es una mascara y no una
 * imagen, porque el archivo es negro y asi se le puede dar cualquier color. Quien la usa le da el tamano (`size-*`).
 */
export function HuellaPetflow({ className }: { className?: string }) {
  const mascara = `url("${pataNegra}")`
  return (
    <span
      aria-hidden="true"
      className={cn('inline-block shrink-0 bg-current', className)}
      style={{
        maskImage: mascara,
        WebkitMaskImage: mascara,
        maskRepeat: 'no-repeat',
        WebkitMaskRepeat: 'no-repeat',
        maskPosition: 'center',
        WebkitMaskPosition: 'center',
        maskSize: 'contain',
        WebkitMaskSize: 'contain',
      }}
    />
  )
}
