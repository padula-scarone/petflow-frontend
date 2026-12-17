import { ChevronsUpDown, LogOut, UserRound } from 'lucide-react'
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu'
import { AvatarUsuario } from '@/features/navegacion/components/avatar-usuario'
import type { MenuUsuarioProps } from '@/features/navegacion/types/menu'
import { cn } from '@/lib/utils'

/**
 * Circulo del usuario con su menu: arriba a la derecha en celular y, en PC, al pie de la columna lateral. En celular va
 * solo el circulo, que identifica de un vistazo; en PC (`conNombre`), el circulo, el nombre con el rol debajo y la
 * flecha que avisa que se toca, y todo el boton abre el menu. El usuario se ve al abrirlo.
 * La apertura la maneja el propio menu (es estado visual, sin reglas de negocio): Radix resuelve el teclado,
 * Escape, el toque afuera y la devolucion del foco.
 */
export function MenuUsuario({
  usuario,
  cajaAbierta,
  onAbrirMiPerfil,
  onCerrarSesion,
  conNombre = false,
}: MenuUsuarioProps & { conNombre?: boolean }) {
  return (
    <DropdownMenu>
      {/* --- BOTON --- */}
      <DropdownMenuTrigger asChild>
        <button
          type="button"
          aria-label={`Menú de ${usuario.nombre}`}
          title={usuario.nombre}
          className={cn(
            'rounded-full outline-none focus-visible:ring-[3px] focus-visible:ring-foco/50',
            // Con nombre es un control mas, del ancho de la columna lateral: mismo fondo y borde que los botones
            conNombre
              ? 'flex h-full w-full min-w-0 cursor-pointer items-center gap-interno border border-borde-control bg-fondo-control px-3 text-left transition-colors hover:bg-fondo-control-hover data-[state=open]:bg-fondo-control-hover'
              : 'toque-ampliado shrink-0',
          )}
        >
          {/* Compacto en la cabecera; el area de toque llega a 40 px igual (toque-ampliado) */}
          <AvatarUsuario nombre={usuario.nombre} urlFoto={usuario.urlFoto} tamano="compacto" />
          {conNombre && (
            <>
              <span className="min-w-0 flex-1">
                <span className="block truncate font-bold">{usuario.nombre}</span>
                <span className="block truncate text-auxiliar text-texto-suave">{usuario.rol}</span>
              </span>
              <ChevronsUpDown aria-hidden="true" className="mr-1 size-4 shrink-0 text-texto-suave" />
            </>
          )}
        </button>
      </DropdownMenuTrigger>

      {/* --- MENU: QUIEN ESTA CONECTADO Y SUS ACCIONES --- */}
      <DropdownMenuContent side={conNombre ? 'top' : 'bottom'} align={conNombre ? 'start' : 'end'} className="min-w-56">
        <div className="flex items-center gap-interno px-3 py-2">
          <AvatarUsuario nombre={usuario.nombre} urlFoto={usuario.urlFoto} />
          <dl className="min-w-0 text-cuerpo">
            <dt className="sr-only">Nombre</dt>
            <dd className="truncate font-bold">{usuario.nombre}</dd>
            <div className="flex gap-1 text-auxiliar text-texto-suave">
              <dt>Usuario:</dt>
              <dd className="truncate">{usuario.username}</dd>
            </div>
            <div className="flex gap-1 text-auxiliar text-texto-suave">
              <dt>Rol:</dt>
              <dd>{usuario.rol}</dd>
            </div>
            <div className="flex gap-1 text-auxiliar text-texto-suave">
              <dt>Caja:</dt>
              <dd>{cajaAbierta ? 'Abierta' : 'Cerrada'}</dd>
            </div>
          </dl>
        </div>
        <DropdownMenuSeparator />
        <DropdownMenuItem onSelect={onAbrirMiPerfil}>
          <UserRound />
          Mi perfil
        </DropdownMenuItem>
        <DropdownMenuSeparator />
        {/* Al resaltarse se oscurece: text-peligro sobre fondo-hover no llega a 4,5:1 de contraste */}
        <DropdownMenuItem
          className="text-peligro data-highlighted:text-red-700"
          onSelect={onCerrarSesion}
        >
          <LogOut />
          Cerrar sesión
        </DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
  )
}
