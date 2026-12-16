import * as React from "react"
import { cva, type VariantProps } from "class-variance-authority"
import { cn } from "@/lib/utils"
import { Slot } from "radix-ui"
import { CLASES_BOTON_EN_CURSO, ContenidoEnCurso } from "@/components/ui/contenido-en-curso"

const buttonVariants = cva(
  "inline-flex shrink-0 items-center justify-center gap-2 rounded-full text-cuerpo font-medium whitespace-nowrap transition-all outline-none focus-visible:border-foco focus-visible:ring-[3px] focus-visible:ring-foco/50 disabled:pointer-events-none disabled:opacity-50 aria-invalid:border-peligro aria-invalid:ring-peligro/20 [&_svg]:pointer-events-none [&_svg]:shrink-0 [&_svg:not([class*='size-'])]:size-4",
  {
    variants: {
      variant: {
        default: "bg-primario text-texto-sobre-primario hover:bg-primario/90",
        exito:
          "bg-exito text-texto-sobre-exito hover:bg-exito-hover",
        destructive:
          "bg-peligro text-white hover:bg-peligro/90 focus-visible:ring-peligro/20",
        outline:
          "border border-transparent bg-fondo-control hover:bg-fondo-control-hover hover:text-texto-principal",
        secondary:
          "bg-fondo-secundario text-texto-sobre-secundario hover:bg-fondo-control-hover",
        ghost:
          "hover:bg-fondo-hover hover:text-texto-principal",
        link: "text-primario underline-offset-4 hover:underline",
      },
      size: {
        // Alturas: control (todo lo que se toca), accion (la accion principal de la pantalla) y compacto (solo la
        // cabecera: se ve de 32 px en celular, 40 px en PC, y responde al toque como uno de 40, ver toque-ampliado en
        // index.css)
        default: "h-control px-4 has-[>svg]:px-3",
        lg: "h-accion px-6 text-accion font-bold has-[>svg]:px-4",
        icon: "size-control",
        compacto: "toque-ampliado h-compacto px-4 has-[>svg]:px-3",
      },
    },
    defaultVariants: {
      variant: "default",
      size: "default",
    },
  }
)

function Button({
  className,
  variant = "default",
  size = "default",
  asChild = false,
  enCurso = false,
  disabled,
  children,
  ...props
}: React.ComponentProps<"button"> &
  VariantProps<typeof buttonVariants> & {
    asChild?: boolean
    /**
     * true mientras el boton espera la respuesta de algo que registra: se bloquea y muestra la franja de carga, el
     * spinner y `children` (el texto de lo que esta pasando, por ejemplo "Registrando…"). Es igual en toda la app.
     * No se combina con asChild: ahi lo resuelve quien envuelve al elemento (ver AlertDialogAction).
     */
    enCurso?: boolean
  }) {
  const Comp = asChild ? Slot.Root : "button"

  return (
    <Comp
      data-slot="button"
      data-variant={variant}
      data-size={size}
      className={cn(buttonVariants({ variant, size, className }), enCurso && CLASES_BOTON_EN_CURSO)}
      disabled={disabled || enCurso}
      aria-busy={enCurso || undefined}
      {...props}
    >
      {enCurso ? <ContenidoEnCurso>{children}</ContenidoEnCurso> : children}
    </Comp>
  )
}

export { Button, buttonVariants }
