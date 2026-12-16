import { Button } from '@/components/ui/button'

/** Props del boton que envia el formulario de inicio de sesion. */
interface BotonIngresarProps {
  enviando: boolean
}

export function BotonIngresar({ enviando }: BotonIngresarProps) {
  return (
    // Deshabilitado mientras envia: frena el doble tap y tambien el Enter del formulario
    <Button
      type="submit"
      size="lg"
      className="w-full tracking-wide"
      enCurso={enviando}
    >
      {enviando ? 'INGRESANDO…' : 'INGRESAR'}
    </Button>
  )
}
