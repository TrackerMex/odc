import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { act, fireEvent, render, screen, within } from '@testing-library/react'
import {
  getExecutiveTasks,
  getNotifications,
  logout,
  ODC_MUTATED_EVENT,
} from '@/lib/api'
import type * as ApiModule from '@/lib/api'
import { useSessionStore } from '@/stores/session.store'
import type * as RouterModule from '@tanstack/react-router'
import { AppLayout } from './app-layout'
import { THEME_STORAGE_KEY, ThemeProvider } from '@/lib/theme'

const navigateMock = vi.hoisted(() => vi.fn())

vi.mock('@/lib/api', async (importOriginal) => {
  const actual = await importOriginal<typeof ApiModule>()
  return {
    ...actual,
    logout: vi.fn(),
    getExecutiveTasks: vi.fn(),
    getNotifications: vi.fn().mockResolvedValue({ items: [], unreadCount: 0 }),
    markNotificationsRead: vi.fn().mockResolvedValue({ success: true }),
  }
})

vi.mock('@tanstack/react-router', async (importOriginal) => {
  const actual = await importOriginal<typeof RouterModule>()
  return {
    ...actual,
    Link: ({ children, to, viewTransition, ...props }: any) => (
      <a
        href={to}
        data-view-transition={viewTransition ? 'true' : undefined}
        {...props}
      >
        {children}
      </a>
    ),
    useNavigate: () => navigateMock,
  }
})

const tasksPage = (total: number) => ({
  items: [],
  total,
  page: 1,
  pageSize: 10,
})

// Sin pendientes por defecto: el contador solo aparece donde se prueba.
beforeEach(() => {
  vi.mocked(getExecutiveTasks).mockReset().mockResolvedValue(tasksPage(0))
})

const user = {
  id: 'u1',
  fullName: 'Ana Perez',
  email: 'ana.perez@example.com',
  role: 'DIRECTOR_OPS',
}

function renderAppLayout(pathname = '/', role = user.role) {
  return render(
    <ThemeProvider>
      <AppLayout user={{ ...user, role }} pathname={pathname}>
        <div>protected content</div>
      </AppLayout>
    </ThemeProvider>,
  )
}

describe('executive-workspace-v2 R1: persistent navigation', () => {
  it('keeps an opaque sticky header below dialogs and above route content', () => {
    renderAppLayout('/odcs/order-1')
    const header = screen.getByRole('navigation', { name: 'Ubicación actual' }).closest('header')!
    expect(header.className).toContain('sticky')
    expect(header.className).toContain('top-0')
    expect(header.className).toContain('bg-card')
    expect(header.className).toContain('z-20')
  })
})

describe('R1: frontend-dashboard-template shell preserves route context, permissions and controls', () => {
  it.each([
    ['/', 'Resumen ejecutivo'],
    ['/tasks', 'Mis tareas'],
    ['/odcs/new', 'Nueva orden'],
    ['/odcs/uncached-order', 'Detalle de orden'],
    ['/monthly-summary', 'Resumen mensual'],
  ])('identifies %s without fetching an order folio', (pathname, title) => {
    renderAppLayout(pathname)

    const breadcrumb = screen.getByRole('navigation', {
      name: 'Ubicación actual',
    })
    expect(
      within(breadcrumb).getByText(title).getAttribute('aria-current'),
    ).toBe('page')
    expect(screen.getAllByText('TrackerMex').length).toBeGreaterThan(0)
    expect(screen.getByText('ODC')).toBeTruthy()
    expect(screen.getByText('protected content')).toBeTruthy()
  })

  it.each(['DIRECTOR_OPS', 'ADMINISTRACION', 'DIRECTOR_GENERAL'])(
    'offers active tasks and only permitted links to %s',
    (role) => {
      renderAppLayout('/tasks', role)

      expect(
        screen.getByRole('link', { name: 'Mis tareas' }).getAttribute('href'),
      ).toBe('/tasks')
      expect(
        screen
          .getByRole('link', { name: 'Mis tareas' })
          .getAttribute('aria-current'),
      ).toBe('page')
      expect(
        screen
          .getByRole('link', { name: 'Resumen ejecutivo' })
          .getAttribute('aria-current'),
      ).toBeNull()
      expect(Boolean(screen.queryByRole('link', { name: 'Nueva orden' }))).toBe(
        role === 'DIRECTOR_OPS',
      )
      expect(
        Boolean(screen.queryByRole('link', { name: 'Resumen mensual' })),
      ).toBe(role === 'DIRECTOR_OPS')
    },
  )

  it('keeps the stored theme, header toggle and desktop sidebar collapse', () => {
    window.localStorage.setItem(THEME_STORAGE_KEY, 'dark')
    renderAppLayout()

    const header = document.querySelector('header')!
    fireEvent.click(
      within(header).getByRole('button', { name: 'Cambiar a modo claro' }),
    )
    expect(window.localStorage.getItem(THEME_STORAGE_KEY)).toBe('light')
    const sidebar = document.querySelector('[data-slot="sidebar"]')!
    expect(sidebar.getAttribute('data-state')).toBe('expanded')
    fireEvent.click(
      within(header).getByRole('button', { name: 'Alternar navegación' }),
    )
    expect(sidebar.getAttribute('data-state')).toBe('collapsed')
  })
})

describe('R11: authenticated layout shows fullName/role and a logout control, no section nav', () => {
  beforeEach(() => {
    navigateMock.mockReset()
    vi.mocked(logout).mockReset()
  })

  it('renders the user fullName and role with a logout control, without project/team nav', () => {
    renderAppLayout()

    expect(screen.getByText(user.fullName)).toBeTruthy()
    expect(screen.getByText('Operaciones')).toBeTruthy()

    // Opens the nav-user dropdown to reveal the logout control.
    fireEvent.click(screen.getByText(user.fullName))
    expect(screen.getByText('Cerrar sesión')).toBeTruthy()

    expect(screen.queryByText(/proyectos/i)).toBeNull()
    expect(screen.queryByText(/equipos/i)).toBeNull()
  })
})

describe('route navigation', () => {
  it('uses SPA links with view transitions while keeping the work area isolated', () => {
    renderAppLayout()

    expect(
      screen.getByRole('link', { name: 'Nueva orden' }).getAttribute('href'),
    ).toBe('/odcs/new')
    expect(
      screen
        .getByRole('link', { name: 'Nueva orden' })
        .getAttribute('data-view-transition'),
    ).toBe('true')
    expect(document.querySelector('.odc-route-content')).toBeTruthy()
  })
})

describe('R5,R12: logout calls the API, clears the session store and navigates to /login', () => {
  beforeEach(() => {
    navigateMock.mockReset()
    vi.mocked(logout).mockReset()
    useSessionStore.setState({ user })
  })

  it('logs out, clears the store and navigates to /login', async () => {
    vi.mocked(logout).mockResolvedValue({ success: true })
    renderAppLayout()

    fireEvent.click(screen.getByText(user.fullName))
    fireEvent.click(screen.getByText('Cerrar sesión'))

    await vi.waitFor(() => {
      expect(logout).toHaveBeenCalled()
    })
    expect(useSessionStore.getState().user).toBeNull()
    expect(navigateMock).toHaveBeenCalledWith({
      to: '/login',
      replace: true,
      reloadDocument: true,
    })
  })
})

const classTokens = (element: Element | null | undefined) => {
  expect(element).toBeTruthy()
  return element!.className.split(/\s+/)
}

const sidebarRoot = () =>
  document.querySelector<HTMLElement>('[data-slot="sidebar"]')!

describe('redesign-layout-shell R1: marca y superficie del shell', () => {
  it('muestra la marca ODC sobre --sidebar-primary con radio y sombra propios', () => {
    renderAppLayout()
    const mark = classTokens(
      within(sidebarRoot())
        .getByText('ODC')
        .closest('[data-slot="sidebar-header"]')!
        .querySelector('svg')!.parentElement,
    )
    expect(mark).toContain('bg-sidebar-primary')
    expect(mark).toContain('text-sidebar-primary-foreground')
    expect(mark).toContain('rounded-tile')
    expect(mark).toContain('shadow-mark')
  })

  it('apoya las dos piezas sobre --canvas y el trabajo sobre --background', () => {
    renderAppLayout()
    expect(classTokens(document.querySelector('.odc-app-shell'))).toContain(
      'bg-canvas',
    )
    const inset = classTokens(
      document.querySelector('[data-slot="sidebar-inset"]'),
    )
    expect(inset).toContain('bg-background')
    expect(inset).not.toContain('bg-card')
  })

  it('redondea solo las esquinas exteriores, con una única línea entre las piezas', () => {
    renderAppLayout()
    const sidebar = classTokens(
      document.querySelector('[data-slot="sidebar-container"]'),
    )
    expect(sidebar).toContain('[&_[data-slot=sidebar-inner]]:border')
    expect(sidebar).toContain(
      '[&_[data-slot=sidebar-inner]]:rounded-l-container',
    )
    expect(sidebar).toContain('pr-0')

    const inset = classTokens(
      document.querySelector('[data-slot="sidebar-inset"]'),
    )
    expect(inset).toContain('md:border')
    expect(inset).toContain('md:border-l-0')
    expect(inset).toContain('md:rounded-r-container')
    // El radio y el borde son de escritorio: en teléfono no hay marco.
    expect(
      inset.filter((token) => /^(border|rounded|m[trblxy]?)(-|$)/.test(token)),
    ).toEqual([])
    expect(classTokens(document.querySelector('header'))).toContain(
      'md:rounded-tr-container',
    )
  })
})

const mainNav = () =>
  screen.getByRole('navigation', { name: 'Navegación principal' })

describe('redesign-layout-shell R2: navegación por rol', () => {
  const COMMON = [
    ['Resumen ejecutivo', '/'],
    ['Mis tareas', '/tasks'],
  ]
  const OPERATIONS_ONLY = [
    ['Nueva orden', '/odcs/new'],
    ['Resumen mensual', '/monthly-summary'],
  ]

  it.each([
    ['DIRECTOR_OPS', [...COMMON, ...OPERATIONS_ONLY]],
    ['ADMINISTRACION', COMMON],
    ['DIRECTOR_GENERAL', COMMON],
  ])('ofrece a %s solo sus destinos', (role, expected) => {
    renderAppLayout('/', role)
    expect(
      within(mainNav())
        .getAllByRole('link')
        .map((link) => [link.textContent, link.getAttribute('href')]),
    ).toEqual(expected)
  })
})

describe('redesign-layout-shell R3: ítem activo', () => {
  it.each([
    ['/', 'Resumen ejecutivo'],
    ['/tasks', 'Mis tareas'],
    ['/odcs/new', 'Nueva orden'],
    ['/monthly-summary', 'Resumen mensual'],
  ])('en %s marca solo «%s»', (pathname, title) => {
    renderAppLayout(pathname)
    const links = within(mainNav()).getAllByRole('link')
    expect(
      links
        .filter((link) => link.getAttribute('aria-current') === 'page')
        .map((link) => link.textContent),
    ).toEqual([title])
    expect(
      links
        .filter((link) => link.hasAttribute('data-active'))
        .map((link) => link.textContent),
    ).toEqual([title])
  })

  it('no marca ninguno en una ruta sin enlace propio', () => {
    renderAppLayout('/odcs/order-1')
    expect(mainNav().querySelector('[aria-current]')).toBeNull()
  })

  it('distingue el activo con fondo --sidebar-accent, su texto y peso 500', () => {
    renderAppLayout('/tasks')
    const active = classTokens(
      within(mainNav()).getByRole('link', { name: 'Mis tareas' }),
    )
    expect(active).toContain('data-active:bg-sidebar-accent')
    expect(active).toContain('data-active:text-sidebar-accent-foreground')
    expect(active).toContain('data-active:font-medium')
    expect(active.filter((token) => token.includes('sidebar-primary'))).toEqual(
      [],
    )
  })
})

const visibleCount = () =>
  document.querySelector('[data-slot="sidebar-menu-badge"]')

const tasksDescription = () => {
  const id = screen
    .getByRole('link', { name: 'Mis tareas' })
    .getAttribute('aria-describedby')
  return id ? document.getElementById(id)?.textContent : null
}

describe('redesign-layout-shell R4: contador de tareas', () => {
  it('pide todos los meses y muestra el total sin cambiar el nombre del enlace', async () => {
    vi.mocked(getExecutiveTasks).mockResolvedValue(tasksPage(7))
    renderAppLayout()

    await vi.waitFor(() => expect(visibleCount()?.textContent).toBe('7'))
    expect(getExecutiveTasks).toHaveBeenCalledTimes(1)
    expect(getExecutiveTasks).toHaveBeenCalledWith(1, { month: 'all' })
    expect(visibleCount()!.getAttribute('aria-hidden')).toBe('true')
    expect(visibleCount()!.closest('a')).toBeNull()
    expect(tasksDescription()).toBe('7 tareas pendientes en todos los meses')
  })

  it.each([
    [1, '1', '1 tarea pendiente en todos los meses'],
    [99, '99', '99 tareas pendientes en todos los meses'],
    [100, '99+', '100 tareas pendientes en todos los meses'],
  ])('con %i muestra «%s» y describe «%s»', async (total, visible, text) => {
    vi.mocked(getExecutiveTasks).mockResolvedValue(tasksPage(total))
    renderAppLayout()
    await vi.waitFor(() => expect(visibleCount()?.textContent).toBe(visible))
    expect(tasksDescription()).toBe(text)
  })

  it.each([
    ['recuperar el foco', 'focus'],
    ['cambiar una orden', ODC_MUTATED_EVENT],
  ])('se actualiza al %s', async (_name, eventName) => {
    renderAppLayout()
    await vi.waitFor(() => expect(getExecutiveTasks).toHaveBeenCalledTimes(1))

    vi.mocked(getExecutiveTasks).mockResolvedValue(tasksPage(3))
    fireEvent(window, new Event(eventName))
    await vi.waitFor(() => expect(visibleCount()?.textContent).toBe('3'))
    expect(getExecutiveTasks).toHaveBeenCalledTimes(2)
  })

  it('conserva la descripción con el sidebar colapsado', async () => {
    vi.mocked(getExecutiveTasks).mockResolvedValue(tasksPage(7))
    renderAppLayout()
    await vi.waitFor(() => expect(visibleCount()).toBeTruthy())
    fireEvent.click(
      within(document.querySelector('header')!).getByRole('button', {
        name: 'Alternar navegación',
      }),
    )
    expect(sidebarRoot().getAttribute('data-state')).toBe('collapsed')
    expect(tasksDescription()).toBe('7 tareas pendientes en todos los meses')
  })
})

describe('redesign-layout-shell R5: contador sin dato', () => {
  type Page = Awaited<ReturnType<typeof getExecutiveTasks>>

  // Cada petición queda abierta hasta que la prueba la resuelve o la rechaza.
  function deferRequests() {
    const requests: Array<{
      resolve: (page: Page) => void
      reject: (error: Error) => void
    }> = []
    vi.mocked(getExecutiveTasks).mockImplementation(
      () =>
        new Promise((resolve, reject) => {
          requests.push({ resolve, reject })
        }),
    )
    return requests
  }

  const refresh = () =>
    act(async () => window.dispatchEvent(new Event('focus')))

  function expectNoCount() {
    expect(visibleCount()).toBeNull()
    expect(tasksDescription()).toBeNull()
    expect(screen.queryByRole('alert')).toBeNull()
  }

  it('no muestra número ni descripción mientras la primera petición está pendiente', () => {
    deferRequests()
    renderAppLayout()
    expectNoCount()
  })

  it('no muestra número ni descripción con cero tareas', async () => {
    const requests = deferRequests()
    renderAppLayout()
    await act(async () => requests[0].resolve(tasksPage(0)))
    expectNoCount()
  })

  it('no muestra número, descripción ni error si la petición falla', async () => {
    const requests = deferRequests()
    renderAppLayout()
    await act(async () => requests[0].reject(new Error('sin red')))
    expectNoCount()
  })

  it('retira el número anterior si una actualización falla', async () => {
    const requests = deferRequests()
    renderAppLayout()
    await act(async () => requests[0].resolve(tasksPage(5)))
    expect(visibleCount()?.textContent).toBe('5')

    await refresh()
    await act(async () => requests[1].reject(new Error('sin red')))
    expectNoCount()
  })

  it('descarta la respuesta que llega después de otra más reciente', async () => {
    const requests = deferRequests()
    renderAppLayout()
    await refresh()
    await act(async () => requests[1].resolve(tasksPage(2)))
    await act(async () => requests[0].resolve(tasksPage(9)))
    expect(visibleCount()?.textContent).toBe('2')
  })

  it('descarta el fallo que llega después de una respuesta más reciente', async () => {
    const requests = deferRequests()
    renderAppLayout()
    await refresh()
    await act(async () => requests[1].resolve(tasksPage(2)))
    await act(async () => requests[0].reject(new Error('sin red')))
    expect(visibleCount()?.textContent).toBe('2')
  })

  it('deja de pedir y no falla al desmontar con una petición abierta', async () => {
    const requests = deferRequests()
    const { unmount } = renderAppLayout()
    unmount()
    await act(async () => requests[0].reject(new Error('sin red')))
    window.dispatchEvent(new Event('focus'))
    window.dispatchEvent(new Event(ODC_MUTATED_EVENT))
    expect(getExecutiveTasks).toHaveBeenCalledTimes(1)
  })
})

const headerElement = () => document.querySelector<HTMLElement>('header')!

describe('redesign-layout-shell R6: acción «Nueva orden»', () => {
  it('ofrece a DIRECTOR_OPS un enlace SPA con nombre propio y texto visible', () => {
    renderAppLayout('/', 'DIRECTOR_OPS')
    const action = within(headerElement()).getByRole('link', {
      name: 'Crear nueva orden',
    })
    expect(action.getAttribute('href')).toBe('/odcs/new')
    expect(action.getAttribute('data-view-transition')).toBe('true')
    expect(action.textContent).toBe('Nueva orden')
    expect(classTokens(action)).toContain('bg-primary')
  })

  it('en teléfono deja solo el icono decorativo en un área de 44 px', () => {
    renderAppLayout('/', 'DIRECTOR_OPS')
    const action = within(headerElement()).getByRole('link', {
      name: 'Crear nueva orden',
    })
    expect(classTokens(action)).toContain('max-md:size-11')
    expect(classTokens(within(action).getByText('Nueva orden'))).toContain(
      'max-md:sr-only',
    )
    expect(action.querySelector('svg')?.getAttribute('aria-hidden')).toBe(
      'true',
    )
  })

  it.each(['ADMINISTRACION', 'DIRECTOR_GENERAL'])(
    'no la ofrece a %s',
    (role) => {
      renderAppLayout('/', role)
      expect(document.querySelector('a[href="/odcs/new"]')).toBeNull()
    },
  )
})

describe('redesign-layout-shell R7: usuario con rol en la barra', () => {
  it.each([
    ['DIRECTOR_OPS', 'Operaciones'],
    ['ADMINISTRACION', 'Administración'],
    ['DIRECTOR_GENERAL', 'Dirección General'],
  ])('muestra iniciales, nombre y rol legible de %s', (role, label) => {
    renderAppLayout('/', role)
    const trigger = within(headerElement()).getByRole('button', {
      name: /Ana Perez/,
    })
    expect(within(trigger).getByText('AP')).toBeTruthy()
    expect(within(trigger).getByText('Ana Perez')).toBeTruthy()
    expect(within(trigger).getByText(label)).toBeTruthy()
    expect(screen.queryByText(role)).toBeNull()
  })

  it('es el único menú de usuario: el sidebar ya no lo muestra', () => {
    renderAppLayout()
    expect(screen.getAllByRole('button', { name: /Ana Perez/ })).toHaveLength(1)
    expect(within(sidebarRoot()).queryByText('Ana Perez')).toBeNull()
    expect(
      sidebarRoot().querySelector('[data-slot="sidebar-footer"]'),
    ).toBeNull()
  })

  it('conserva correo y «Cerrar sesión» en el menú', () => {
    renderAppLayout()
    fireEvent.click(screen.getByRole('button', { name: /Ana Perez/ }))
    expect(screen.getByText('ana.perez@example.com')).toBeTruthy()
    expect(screen.getByRole('menuitem', { name: 'Cerrar sesión' })).toBeTruthy()
  })

  it('en teléfono oculta nombre y rol solo a la vista', () => {
    renderAppLayout()
    const trigger = within(headerElement()).getByRole('button', {
      name: /Ana Perez.*Operaciones/,
    })
    expect(
      classTokens(within(trigger).getByText('Ana Perez').parentElement),
    ).toContain('max-md:sr-only')
  })
})

describe('redesign-layout-shell R8: convivencia y teclado', () => {
  const controls = () =>
    Array.from(headerElement().querySelectorAll('a, button')).map(
      (element) => element.getAttribute('aria-label') ?? element.textContent,
    )

  it('ordena los controles de la barra para tabular', () => {
    renderAppLayout('/', 'DIRECTOR_OPS')
    expect(controls()).toEqual([
      'Alternar navegación',
      'TrackerMex',
      'Crear nueva orden',
      'Notificaciones',
      expect.stringMatching(/^Cambiar a modo/),
      expect.stringContaining('Ana Perez'),
    ])
    expect(
      headerElement().querySelector('[tabindex]:not([tabindex="0"])'),
    ).toBeNull()
  })

  it('pinta el número de notificaciones con texto legible en ambos temas', async () => {
    vi.mocked(getNotifications).mockResolvedValueOnce({
      items: [],
      unreadCount: 4,
    })
    renderAppLayout()
    const count = classTokens(await screen.findByText('4'))
    expect(count).toContain('bg-destructive')
    expect(count).toContain('text-background')
    expect(count).not.toContain('text-white')
  })
})

describe('redesign-layout-shell R9: sidebar en teléfono', () => {
  const desktopWidth = window.innerWidth

  beforeEach(() => {
    window.innerWidth = 375
  })
  afterEach(() => {
    window.innerWidth = desktopWidth
  })

  const toggle = () =>
    within(headerElement()).getByRole('button', { name: 'Alternar navegación' })

  const openNavigation = async () => {
    toggle().focus()
    fireEvent.click(toggle())
    return screen.findByRole('dialog')
  }

  it('empieza cerrado y se abre con «Alternar navegación»', async () => {
    renderAppLayout()
    expect(screen.queryByRole('dialog')).toBeNull()
    expect(screen.queryByRole('link', { name: 'Mis tareas' })).toBeNull()

    const dialog = await openNavigation()
    expect(
      within(dialog).getByRole('link', { name: 'Mis tareas' }),
    ).toBeTruthy()
    await vi.waitFor(() =>
      expect(dialog.contains(document.activeElement)).toBe(true),
    )
  })

  it('tiene nombre y descripción en español', async () => {
    renderAppLayout()
    const dialog = await openNavigation()
    const text = (attribute: string) =>
      document.getElementById(dialog.getAttribute(attribute)!)?.textContent
    expect(text('aria-labelledby')).toBe('Navegación')
    expect(text('aria-describedby')).toBe(
      'Destinos de ODC disponibles para tu rol.',
    )
  })

  it.each([
    [
      'Escape',
      (dialog: HTMLElement) => fireEvent.keyDown(dialog, { key: 'Escape' }),
    ],
    [
      '«Cerrar navegación»',
      (dialog: HTMLElement) =>
        fireEvent.click(
          within(dialog).getByRole('button', { name: 'Cerrar navegación' }),
        ),
    ],
  ])('al cerrar con %s devuelve el foco al botón', async (_name, close) => {
    renderAppLayout()
    close(await openNavigation())
    await vi.waitFor(() => expect(screen.queryByRole('dialog')).toBeNull())
    await vi.waitFor(() => expect(document.activeElement).toBe(toggle()))
  })

  it('al activar un enlace cierra el diálogo', async () => {
    renderAppLayout()
    const dialog = await openNavigation()
    fireEvent.click(within(dialog).getByRole('link', { name: 'Mis tareas' }))
    await vi.waitFor(() => expect(screen.queryByRole('dialog')).toBeNull())
  })
})
