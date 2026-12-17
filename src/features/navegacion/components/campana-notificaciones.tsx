import { BellIcon } from '@phosphor-icons/react'
import { Button } from '@/components/ui/button'
import { HuellaPetflow } from '@/components/ui/huella-petflow'
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover'
import { cn } from '@/lib/utils'

/**
 * La campana de notificaciones. Sin relleno en celular, como el resto del menu; en PC (`conBorde`) lleva el estilo de los
 * controles, porque no navega: abre un aviso. Todavia no hay ninguna que mostrar: al tocarla dice "Muy pronto", como las demas cosas
 * pendientes. Sin punto ni contador, para que no parezca que hay algo sin leer.
 */
export function CampanaNotificaciones({ className, conBorde = false }: { className?: string; conBorde?: boolean }) {
  return (
    <Popover>
      <PopoverTrigger asChild>
        <Button type="button" variant={conBorde ? 'outline' : 'ghost'} size="icon" aria-label="Notificaciones" className={cn('rounded-full', className)}>
          <BellIcon aria-hidden="true" className="size-5.5" />
        </Button>
      </PopoverTrigger>
      <PopoverContent align="end" className="flex w-64 flex-col items-center gap-interno text-center">
        <span className="degradado-elegido flex size-12 items-center justify-center rounded-full bg-fondo-seleccion">
          <HuellaPetflow className="size-6" />
        </span>
        <p className="font-bold">Muy pronto</p>
        <p className="text-texto-suave">Estamos preparando las notificaciones.</p>
      </PopoverContent>
    </Popover>
  )
}
