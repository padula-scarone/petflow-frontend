import * as React from "react"
import { cn } from "@/lib/utils"

function Input({ className, type, ...props }: React.ComponentProps<"input">) {
  return (
    <input
      type={type}
      data-slot="input"
      className={cn(
        "h-control w-full min-w-0 rounded-full border border-borde-control bg-fondo-control px-4 py-1 text-campo transition-[color,box-shadow] outline-none selection:bg-primario selection:text-texto-sobre-primario file:inline-flex file:h-7 file:border-0 file:bg-transparent file:text-cuerpo file:font-medium file:text-texto-principal placeholder:text-texto-ayuda disabled:pointer-events-none disabled:cursor-not-allowed disabled:opacity-50",
        "focus-visible:border-foco focus-visible:bg-fondo-tarjeta focus-visible:ring-1 focus-visible:ring-foco",
        "aria-invalid:border-peligro aria-invalid:ring-peligro/20",
        className
      )}
      {...props}
    />
  )
}

export { Input }
