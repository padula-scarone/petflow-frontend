import * as React from "react"
import { cn } from "@/lib/utils"
import { Tabs as TabsPrimitive } from "radix-ui"

/**
 * Pestanas dentro de una pantalla: muestran una lista por vez. Se ven como un selector partido (una capsula gris con las
 * opciones pegadas y la elegida rellena, como "Unico / Mixto"), para no confundirse con las pestanas de secciones del
 * modulo, que van sueltas arriba.
 */
function Tabs({ className, ...props }: React.ComponentProps<typeof TabsPrimitive.Root>) {
  return <TabsPrimitive.Root data-slot="tabs" className={cn("flex min-w-0 flex-col gap-interno", className)} {...props} />
}

/** En celular ocupa el ancho y reparte las pestanas por igual; desde sm, lo que miden. */
function TabsList({ className, ...props }: React.ComponentProps<typeof TabsPrimitive.List>) {
  return (
    <TabsPrimitive.List
      data-slot="tabs-list"
      data-selector-partido
      className={cn("flex w-full rounded-full border border-borde-control bg-fondo-control sm:w-fit", className)}
      {...props}
    />
  )
}

function TabsTrigger({ className, ...props }: React.ComponentProps<typeof TabsPrimitive.Trigger>) {
  return (
    <TabsPrimitive.Trigger
      data-slot="tabs-trigger"
      // El peso no cambia al elegirla: en negrita se ensancharia y las demas se correrian
      className={cn(
        "min-h-10 flex-1 cursor-pointer px-4 first:rounded-l-full last:rounded-r-full text-cuerpo font-medium whitespace-nowrap text-texto-suave tabular-nums outline-none hover:bg-fondo-control-hover focus-visible:ring-[3px] focus-visible:ring-foco/50 data-[state=active]:degradado-elegido data-[state=active]:bg-fondo-seleccion data-[state=active]:text-texto-principal sm:flex-none",
        className
      )}
      {...props}
    />
  )
}

function TabsContent({ className, ...props }: React.ComponentProps<typeof TabsPrimitive.Content>) {
  return <TabsPrimitive.Content data-slot="tabs-content" className={cn("flex min-w-0 flex-col gap-interno outline-none", className)} {...props} />
}

export { Tabs, TabsList, TabsTrigger, TabsContent }
