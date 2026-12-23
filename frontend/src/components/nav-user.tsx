import { ChevronDownIcon, LogOutIcon } from 'lucide-react'
import { useNavigate } from '@tanstack/react-router'

import { logout } from '@/lib/api'
import { useSessionStore } from '@/stores/session.store'
import type { ExecutiveDashboardRole } from '@/lib/odc'
import { roleCopy } from '@/lib/roles'
import { Avatar, AvatarFallback } from '@/components/ui/avatar'
import { Button } from '@/components/ui/button'
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuGroup,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu'

function initials(fullName: string) {
  return fullName
    .split(' ')
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0].toUpperCase())
    .join('')
}

export function NavUser({
  user,
}: {
  user: { fullName: string; email: string; role: string }
}) {
  const navigate = useNavigate()
  const clearSession = useSessionStore((state) => state.clear)

  async function handleLogout() {
    await logout()
    clearSession()
    await navigate({
      to: '/login',
      replace: true,
      reloadDocument: true,
    })
  }

  return (
    <DropdownMenu>
      <DropdownMenuTrigger
        render={
          <Button variant="ghost" className="h-11 gap-2 px-2 max-md:w-11" />
        }
      >
        <Avatar aria-hidden="true">
          <AvatarFallback>{initials(user.fullName)}</AvatarFallback>
        </Avatar>
        <span className="grid max-w-24 text-left leading-tight max-md:sr-only lg:max-w-40">
          <span className="truncate">{user.fullName}</span>{' '}
          <span className="truncate text-xs font-normal text-muted-foreground">
            {roleCopy[user.role as ExecutiveDashboardRole].label}
          </span>
        </span>
        <ChevronDownIcon className="max-lg:hidden" aria-hidden="true" />
      </DropdownMenuTrigger>
      <DropdownMenuContent className="w-56" align="end" sideOffset={8}>
        <DropdownMenuGroup>
          <DropdownMenuLabel className="grid text-sm leading-tight font-normal">
            <span className="truncate font-medium text-foreground">
              {user.fullName}
            </span>
            <span className="truncate text-xs text-muted-foreground">
              {user.email}
            </span>
          </DropdownMenuLabel>
        </DropdownMenuGroup>
        <DropdownMenuSeparator />
        <DropdownMenuItem className="max-md:min-h-11" onClick={handleLogout}>
          <LogOutIcon />
          Cerrar sesión
        </DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
  )
}
