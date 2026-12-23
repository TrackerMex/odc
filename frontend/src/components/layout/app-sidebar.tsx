import { useEffect, useId, useState } from 'react'
import type { ComponentProps } from 'react'
import type { LucideIcon } from 'lucide-react'
import {
  BarChart3Icon,
  ClipboardListIcon,
  FilePlus2Icon,
  LayoutDashboardIcon,
  ListTodoIcon,
} from 'lucide-react'
import { Link } from '@tanstack/react-router'

import { getExecutiveTasks, ODC_MUTATED_EVENT } from '@/lib/api'
import { NavUser } from '@/components/nav-user'
import {
  Sidebar,
  SidebarContent,
  SidebarFooter,
  SidebarGroup,
  SidebarGroupLabel,
  SidebarHeader,
  SidebarMenu,
  SidebarMenuBadge,
  SidebarMenuButton,
  SidebarMenuItem,
  SidebarRail,
  SidebarTrigger,
} from '@/components/ui/sidebar'

type AppSidebarProps = ComponentProps<typeof Sidebar> & {
  pathname?: string
  user: { fullName: string; email: string; role: string }
}

type NavigationItemProps = {
  icon: LucideIcon
  isActive: boolean
  title: string
  href: '/' | '/tasks' | '/odcs/new' | '/monthly-summary'
  pending?: number
}

// Tareas accionables de todos los meses. Sin `month` el backend cuenta solo el
// mes en curso y ocultaría los pendientes anteriores.
function usePendingTasks() {
  const [total, setTotal] = useState(0)

  useEffect(() => {
    let latest = 0
    const refresh = async () => {
      const request = ++latest
      const next = await getExecutiveTasks(1, { month: 'all' }).then(
        (page) => page.total,
        () => 0,
      )
      // Solo cuenta la última petición; al desmontar no queda ninguna.
      if (request === latest) setTotal(next)
    }
    void refresh()
    window.addEventListener('focus', refresh)
    window.addEventListener(ODC_MUTATED_EVENT, refresh)
    return () => {
      latest = -1
      window.removeEventListener('focus', refresh)
      window.removeEventListener(ODC_MUTATED_EVENT, refresh)
    }
  }, [])

  return total
}

function NavigationItem({
  href,
  icon: Icon,
  isActive,
  title,
  pending = 0,
}: NavigationItemProps) {
  const pendingId = useId()

  return (
    <SidebarMenuItem>
      <SidebarMenuButton
        render={<Link to={href} viewTransition />}
        isActive={isActive}
        aria-current={isActive ? 'page' : undefined}
        aria-describedby={pending ? pendingId : undefined}
        tooltip={title}
        className="h-11 rounded-md"
      >
        <Icon aria-hidden="true" />
        <span>{title}</span>
      </SidebarMenuButton>
      {pending ? (
        <>
          <SidebarMenuBadge
            aria-hidden="true"
            className="right-2 rounded-full bg-sidebar-primary px-2 text-sidebar-primary-foreground peer-hover/menu-button:text-sidebar-primary-foreground peer-data-active/menu-button:text-sidebar-primary-foreground peer-data-[size=default]/menu-button:top-3"
          >
            {pending > 99 ? '99+' : pending}
          </SidebarMenuBadge>
          <span id={pendingId} className="sr-only">
            {pending === 1
              ? '1 tarea pendiente en todos los meses'
              : `${pending} tareas pendientes en todos los meses`}
          </span>
        </>
      ) : null}
    </SidebarMenuItem>
  )
}

export function AppSidebar({ pathname = '', user, ...props }: AppSidebarProps) {
  const canManageOrders = user.role === 'DIRECTOR_OPS'
  const pendingTasks = usePendingTasks()

  return (
    <Sidebar
      collapsible="icon"
      className="border-r-0 py-2.5 pr-0 pl-2.5 group-data-[collapsible=icon]:pl-1 [&_[data-slot=sidebar-inner]]:rounded-l-container [&_[data-slot=sidebar-inner]]:border"
      {...props}
    >
      <SidebarHeader className="gap-0 px-3 pt-6 pb-0 group-data-[collapsible=icon]:px-0">
        <div className="flex min-w-0 items-center gap-2.5 px-1 pb-6 group-data-[collapsible=icon]:justify-center group-data-[collapsible=icon]:px-0">
          <div className="flex size-10 shrink-0 items-center justify-center rounded-tile bg-sidebar-primary text-sidebar-primary-foreground shadow-mark group-data-[collapsible=icon]:size-8">
            <ClipboardListIcon className="size-5" aria-hidden="true" />
          </div>
          <div className="min-w-0 group-data-[collapsible=icon]:hidden">
            <p className="text-2xl font-semibold leading-none tracking-tight">
              ODC
            </p>
            <p className="mt-1 text-xs text-muted-foreground">
              Órdenes de compra
            </p>
          </div>
          <SidebarTrigger
            className="ml-auto size-11 md:hidden"
            aria-label="Cerrar navegación"
          />
        </div>
        <p className="border-t px-1 py-4 text-sm font-medium group-data-[collapsible=icon]:hidden">
          TrackerMex
        </p>
      </SidebarHeader>
      <SidebarContent>
        <SidebarGroup className="px-3 group-data-[collapsible=icon]:px-0">
          <SidebarGroupLabel className="px-2 font-normal">
            Espacio de trabajo
          </SidebarGroupLabel>
          <nav aria-label="Navegación principal">
            <SidebarMenu className="gap-1">
              <NavigationItem
                icon={LayoutDashboardIcon}
                href="/"
                isActive={pathname === '/'}
                title="Resumen ejecutivo"
              />
              <NavigationItem
                icon={ListTodoIcon}
                href="/tasks"
                isActive={pathname === '/tasks'}
                title="Mis tareas"
                pending={pendingTasks}
              />
              {canManageOrders ? (
                <NavigationItem
                  icon={FilePlus2Icon}
                  href="/odcs/new"
                  isActive={pathname === '/odcs/new'}
                  title="Nueva orden"
                />
              ) : null}
              {canManageOrders ? (
                <NavigationItem
                  icon={BarChart3Icon}
                  href="/monthly-summary"
                  isActive={pathname === '/monthly-summary'}
                  title="Resumen mensual"
                />
              ) : null}
            </SidebarMenu>
          </nav>
        </SidebarGroup>
      </SidebarContent>
      <SidebarFooter className="mx-3 border-t px-0 py-4 group-data-[collapsible=icon]:mx-0">
        <NavUser user={user} />
      </SidebarFooter>
      <SidebarRail
        aria-label="Alternar navegación"
        title="Alternar navegación"
      />
    </Sidebar>
  )
}
