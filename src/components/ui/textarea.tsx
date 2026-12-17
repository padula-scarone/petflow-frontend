import * as React from "react"
import { cn } from "@/lib/utils"

function Textarea({ className, ...props }: React.ComponentProps<"textarea">) {
  return (
    <textarea
      data-slot="textarea"
      className={cn(
        "min-h-20 w-full min-w-0 resize-none rounded-alto border border-borde-control bg-fondo-control px-4 py-3 text-campo transition-[color,box-shadow] outline-none placeholder:text-texto-ayuda focus-visible:border-foco focus-visible:bg-fondo-tarjeta focus-visible:ring-1 focus-visible:ring-foco disabled:cursor-not-allowed disabled:opacity-50 aria-invalid:border-peligro aria-invalid:ring-peligro/20",
        className
      )}
      {...props}
    />
  )
}

export { Textarea }
