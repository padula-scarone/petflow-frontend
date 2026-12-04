import * as React from "react"
import { cva, type VariantProps } from "class-variance-authority"
import { cn } from "@/lib/utils"
import { Toggle as TogglePrimitive } from "radix-ui"

const toggleVariants = cva(
  "inline-flex items-center justify-center gap-2 rounded-full text-cuerpo font-medium whitespace-nowrap transition-[color,box-shadow] outline-none hover:bg-fondo-hover hover:text-texto-principal focus-visible:border-foco focus-visible:ring-[3px] focus-visible:ring-foco/50 disabled:pointer-events-none disabled:opacity-50 aria-invalid:border-peligro aria-invalid:ring-peligro/20 data-[state=on]:bg-fondo-seleccion data-[state=on]:border-fondo-seleccion data-[state=on]:outline-1 data-[state=on]:outline-solid data-[state=on]:outline-fondo-seleccion data-[state=on]:hover:bg-fondo-seleccion data-[state=on]:text-texto-principal [&_svg]:pointer-events-none [&_svg]:shrink-0 [&_svg:not([class*='size-'])]:size-4",
  {
    variants: {
      variant: {
        default: "bg-transparent",
        outline:
          "border border-borde-campo bg-transparent hover:bg-fondo-hover hover:text-texto-principal",
      },
      size: {
        // Una sola altura: toda opcion que se toca mide lo mismo que un control
        default: "h-control min-w-control px-3",
      },
    },
    defaultVariants: {
      variant: "default",
      size: "default",
    },
  }
)

function Toggle({
  className,
  variant,
  size,
  ...props
}: React.ComponentProps<typeof TogglePrimitive.Root> &
  VariantProps<typeof toggleVariants>) {
  return (
    <TogglePrimitive.Root
      data-slot="toggle"
      className={cn(toggleVariants({ variant, size, className }))}
      {...props}
    />
  )
}

export { Toggle, toggleVariants }
