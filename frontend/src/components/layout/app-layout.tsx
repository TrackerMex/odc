import type { CSSProperties, ReactNode } from 'react'
import { Link } from '@tanstack/react-router'
import { ChevronRightIcon, PlusIcon } from 'lucide-react'
import { AppSidebar } from '@/components/layout/app-sidebar'
import { NotificationCenter } from '@/components/layout/notification-center'
import { NavUser } from '@/components/nav-user'
import { ThemeToggle } from '@/lib/theme'
import { buttonVariants } from '@/components/ui/button'
import {
  SidebarInset,
  SidebarProvider,
  SidebarTrigger,
  useSidebar,
} from '@/components/ui/sidebar'

function AppHeader({
  pathname,
  user,
}: {
  pathname: string
  user: { fullName: string; email: string; role: string }
}) {
  const { isMobile, open, openMobile } = useSidebar()
  const title =
    pathname === '/tasks'
      ? 'Mis tareas'
      : pathname === '/odcs/new'
        ? 'Nueva orden'
        : pathname.startsWith('/odcs/')
          ? 'Detalle de orden'
          : pathname === '/monthly-summary'
            ? 'Resumen mensual'
            : 'Resumen ejecutivo'

  return (
    <header className="sticky top-0 z-20 flex h-[58px] shrink-0 items-center justify-between gap-3 border-b bg-card px-3 md:h-16 md:rounded-tr-container md:px-6">
      <div className="flex min-w-0 items-center gap-3">
        <SidebarTrigger
          className="size-11 shrink-0 md:size-9"
          aria-label="Alternar navegación"
          aria-expanded={isMobile ? openMobile : open}
        />
        <nav aria-label="Ubicación actual" className="min-w-0 text-sm">
          <ol className="flex min-w-0 items-center gap-3">
            <li className="hidden shrink-0 items-center gap-3 text-muted-foreground lg:flex">
              <Link
                to="/"
                viewTransition
                className="rounded-sm hover:text-foreground focus-visible:outline-2 focus-visible:outline-ring"
              >
                TrackerMex
              </Link>
              <ChevronRightIcon className="size-3.5" aria-hidden="true" />
            </li>
            <li className="min-w-0">
              <span aria-current="page" className="block truncate font-medium">
                {title}
              </span>
            </li>
          </ol>
        </nav>
      </div>
      <div className="flex shrink-0 items-center gap-1">
        {user.role === 'DIRECTOR_OPS' ? (
          <Link
            to="/odcs/new"
            viewTransition
            aria-label="Crear nueva orden"
            className={buttonVariants({
              className: 'max-md:size-11 max-md:px-0 lg:mr-2',
            })}
          >
            <PlusIcon aria-hidden="true" />
            <span className="max-md:sr-only">Nueva orden</span>
          </Link>
        ) : null}
        <NotificationCenter />
        <ThemeToggle />
        <NavUser user={user} />
      </div>
    </header>
  )
}

export function AppLayout({
  pathname = '/',
  user,
  children,
}: {
  pathname?: string
  user: { fullName: string; email: string; role: string }
  children: ReactNode
}) {
  return (
    <SidebarProvider
      className="odc-app-shell bg-canvas"
      style={{ '--sidebar-width': '232px' } as CSSProperties}
    >
      <AppSidebar user={user} pathname={pathname} />
      <SidebarInset className="min-w-0 bg-background md:my-2.5 md:mr-2.5 md:rounded-r-container md:border md:border-l-0">
        <AppHeader pathname={pathname} user={user} />
        <div className="odc-route-content flex min-h-0 min-w-0 flex-1 flex-col">
          {children}
        </div>
      </SidebarInset>
    </SidebarProvider>
  )
}
