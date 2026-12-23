import type { ExecutiveDashboardRole } from '@/lib/odc'

export const roleCopy: Record<ExecutiveDashboardRole, { label: string }> = {
  DIRECTOR_OPS: { label: 'Operaciones' },
  ADMINISTRACION: { label: 'Administración' },
  DIRECTOR_GENERAL: { label: 'Dirección General' },
}
