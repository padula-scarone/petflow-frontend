import * as React from "react"
import { cn } from "@/lib/utils"
import { Tabs as TabsPrimitive } from "radix-ui"

/**
 * Pestanas dentro de una pantalla: muestran una lista por vez. Van subrayadas, sin capsula: la elegida lleva una linea
 * lila debajo, sobre la linea gris que las separa de la lista. Asi no se confunden con las pestanas de secciones del
 * modulo (capsulas, arriba) ni con un selector partido, que sirve para elegir una respuesta.
 */
function Tabs({ className, ...props }: React.ComponentProps<typeof TabsPrimitive.Root>) {
  return <TabsPrimitive.Root data-slot="tabs" className={cn("flex min-w-0 flex-col gap-interno", className)} {...props} />
}

/** En celular reparte las pestanas por igual; desde sm, cada una mide lo que su nombre. La linea va de lado a lado. */
function TabsList({ className, ...props }: React.ComponentProps<typeof TabsPrimitive.List>) {
  return <TabsPrimitive.List data-slot="tabs-list" className={cn("flex w-full border-b", className)} {...props} />
}

function TabsTrigger({ className, ...props }: React.ComponentProps<typeof TabsPrimitive.Trigger>) {
  return (
    <TabsPrimitive.Trigger
      data-slot="tabs-trigger"
      // El peso no cambia al elegirla: en negrita se ensancharia y las demas se correrian
      className={cn(
        "relative min-h-10 flex-1 cursor-pointer rounded-t-grande px-4 text-cuerpo font-medium whitespace-nowrap text-texto-suave tabular-nums outline-none hover:bg-fondo-hover focus-visible:ring-[3px] focus-visible:ring-foco/50 data-[state=active]:text-texto-principal data-[state=active]:after:absolute data-[state=active]:after:inset-x-3 data-[state=active]:after:-bottom-px data-[state=active]:after:h-[3px] data-[state=active]:after:rounded-full data-[state=active]:after:bg-primario sm:flex-none",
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
