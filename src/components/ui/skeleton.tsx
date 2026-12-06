import { cn } from "@/lib/utils"

function Skeleton({ className, ...props }: React.ComponentProps<"div">) {
  return (
    <div
      data-slot="skeleton"
      aria-hidden="true"
      // La franja de carga es la de toda la app (utilidad franja-carga, ver index.css): cada bloque lleva la suya, con la
      // misma duracion. forced-color-adjust evita que un tema de contraste de Windows le cambie el color.
      className={cn("franja-carga rounded-mediano bg-esqueleto [forced-color-adjust:none]", className)}
      {...props}
    />
  )
}

export { Skeleton }
