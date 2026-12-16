import { clsx, type ClassValue } from 'clsx'
import { extendTailwindMerge } from 'tailwind-merge'

// tailwind-merge necesita conocer los tokens propios (index.css) para resolver conflictos
const combinarClasesTailwind = extendTailwindMerge({
  extend: {
    theme: {
      color: [
        'fondo-pagina',
        'fondo-tarjeta',
        'fondo-control',
        'fondo-control-hover',
        'fondo-desplegable',
        'fondo-suave',
        'fondo-secundario',
        'fondo-hover',
        'fondo-seleccion',
        'texto-principal',
        'texto-tarjeta',
        'texto-desplegable',
        'texto-suave',
        'texto-ayuda',
        'texto-sobre-secundario',
        'texto-sobre-primario',
        'primario',
        'primario-suave',
        'peligro',
        'exito',
        'exito-hover',
        'texto-sobre-exito',
        'foco',
        'borde',
        'borde-campo',
        'borde-control',
        'borde-boton',
      ],
      radius: ['chico', 'mediano', 'grande', 'extragrande', 'alto', 'barra'],
      shadow: ['flotante', 'superpuesto', 'perilla'],
      // Sistema de tamanos: sin esto p-contorno o text-cuerpo se confundirian con otros valores y no se resolverian
      spacing: ['contorno', 'ventana', 'bloque', 'interno', 'control', 'accion'],
      text: [
        'cifra-principal',
        'titulo-pagina',
        'cifra-secundaria',
        'titulo-seccion',
        'accion',
        'campo',
        'cuerpo',
        'auxiliar',
        'logo',
        'decorativo',
      ],
    },
  },
})

/** Combina clases condicionales y resuelve conflictos de Tailwind. */
export function cn(...entradas: ClassValue[]) {
  return combinarClasesTailwind(clsx(entradas))
}
