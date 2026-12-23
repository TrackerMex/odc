import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { fireEvent, render, screen, within } from '@testing-library/react'
import { ApiError } from '@/lib/api'
import type { Odc, Supplier } from '@/lib/odc'
import type { SessionUser } from '@/lib/session'
import { OdcForm } from './odc-form'

const suppliers: Supplier[] = [
  { id: 's1', name: 'Suntech' },
  { id: 's2', name: 'Teltonika' },
]

function rejectedOdc(): Odc {
  return {
    id: 'o1',
    odcNumber: 'ODC-2026-00001',
    status: 'RECHAZADA',
    description: 'Sensores GPS',
    quantity: 3,
    unit: 'pieza',
    unitPriceCents: 14_990,
    totalCents: 44_970,
    supplier: 'Suntech',
    comments: 'Entrega urgente',
    createdById: 'u1',
    rejectionReason: 'Falta justificar la cantidad',
    paymentDate: null,
    paymentMethod: null,
    paymentReference: null,
    paymentNotes: null,
    hasPaymentEvidence: false,
    evidenceReference: null,
    hasInvoice: false,
    invoiceNumber: null,
    invoiceDate: null,
    warehouseEntryDate: null,
    observations: null,
    createdAt: '2026-07-22T12:00:00.000Z',
    updatedAt: '2026-07-22T12:00:00.000Z',
    quotations: [],
    history: [],
  }
}

function draftOdc(): Odc {
  return { ...rejectedOdc(), status: 'BORRADOR', rejectionReason: null }
}

const user: SessionUser = {
  id: 'u1',
  email: 'ops@odc.local',
  fullName: 'Ana Pérez',
  role: 'DIRECTOR_OPS',
}

describe('R5: VAT preview for a historical draft', () => {
  it('shows the projected IVA and warns it applies when saved', () => {
    const historical = {
      ...draftOdc(),
      subtotalCents: 44970,
      vatRateBps: 0,
      vatCents: 0,
    }
    render(
      <OdcForm
        user={user}
        suppliers={suppliers}
        initialOdc={historical}
        persist={vi.fn()}
        submit={vi.fn()}
        onSuccess={vi.fn()}
      />,
    )
    expect(screen.getByText(/IVA 16 %/i)).toBeTruthy()
    expect(screen.getByText(/se aplicará al guardar/i)).toBeTruthy()
    expect(screen.getByTestId('odc-total').textContent).toMatch(/521[.,]65/)
  })

  it('keeps a rejected historical order without VAT while editing', () => {
    const historical = {
      ...rejectedOdc(),
      subtotalCents: 44970,
      vatRateBps: 0,
      vatCents: 0,
    }
    render(
      <OdcForm
        user={user}
        suppliers={suppliers}
        initialOdc={historical}
        persist={vi.fn()}
        submit={vi.fn()}
        onSuccess={vi.fn()}
      />,
    )
    expect(screen.getByText(/sin IVA registrado/i)).toBeTruthy()
    expect(screen.getByTestId('odc-total').textContent).toMatch(/449[.,]70/)
  })
})

describe('R3: historical draft save and send recovery', () => {
  it('shows the saved fiscal state when sending fails after a successful save', async () => {
    const historical = {
      ...draftOdc(),
      subtotalCents: 44970,
      vatRateBps: 0,
      vatCents: 0,
    }
    const saved = {
      ...historical,
      vatRateBps: 1600,
      vatCents: 7195,
      totalCents: 52165,
    }
    const persist = vi.fn().mockResolvedValue(saved)
    const submit = vi.fn().mockRejectedValue(new ApiError(409, 'Conflict'))
    render(
      <OdcForm
        user={user}
        suppliers={suppliers}
        initialOdc={historical}
        persist={persist}
        submit={submit}
        onSuccess={vi.fn()}
      />,
    )
    expect(screen.getByText(/se aplicará al guardar/i)).toBeTruthy()
    fireEvent.click(
      screen.getByRole('button', { name: /enviar a administración/i }),
    )
    await screen.findByRole('button', { name: /reintentar envío/i })
    expect(screen.queryByText(/se aplicará al guardar/i)).toBeNull()
    expect(screen.getByTestId('odc-total').textContent).toMatch(/521[.,]65/)
    expect(persist).toHaveBeenCalledTimes(1)
    expect(submit).toHaveBeenCalledWith('o1')
  })
})

describe('R2,R3,R4,R5,R6: ODC form metadata, fields and live total', () => {
  it('shows the server-assigned number hint, accessible labels and live MXN total', () => {
    render(
      <OdcForm
        user={user}
        suppliers={suppliers}
        persist={vi.fn()}
        submit={vi.fn()}
        onSuccess={vi.fn()}
      />,
    )

    expect(screen.getByText(/se asignará al guardar/i)).toBeTruthy()
    expect(screen.getByText(user.fullName)).toBeTruthy()
    expect(screen.getByLabelText(/descripción/i)).toBeTruthy()
    expect(screen.getByLabelText(/cantidad/i)).toBeTruthy()
    expect(screen.getByLabelText(/unidad/i)).toBeTruthy()
    expect(screen.getByLabelText(/precio unitario/i)).toBeTruthy()
    expect(screen.getByLabelText(/proveedor/i)).toBeTruthy()
    fireEvent.click(screen.getByRole('button', { name: /añadir comentarios/i }))
    expect(screen.getByLabelText(/comentarios/i)).toBeTruthy()

    fireEvent.change(screen.getByLabelText(/cantidad/i), {
      target: { value: '3' },
    })
    fireEvent.change(screen.getByLabelText(/precio unitario/i), {
      target: { value: '149.90' },
    })

    expect(screen.getByTestId('odc-total').textContent).toMatch(/521[.,]65/)
  })

  it('selects a catalog supplier and creates before submitting a new ODC', async () => {
    const draft = rejectedOdc()
    draft.status = 'BORRADOR'
    const sent = { ...draft, status: 'PENDIENTE_ADMIN' as const }
    const persist = vi.fn().mockResolvedValue(draft)
    const submit = vi.fn().mockResolvedValue(sent)
    const onSuccess = vi.fn()
    render(
      <OdcForm
        user={user}
        suppliers={suppliers}
        persist={persist}
        submit={submit}
        onSuccess={onSuccess}
      />,
    )

    fireEvent.change(screen.getByLabelText(/descripción/i), {
      target: { value: 'Sensores GPS' },
    })
    fireEvent.change(screen.getByLabelText(/cantidad/i), {
      target: { value: '3' },
    })
    fireEvent.change(screen.getByLabelText(/unidad/i), {
      target: { value: 'pieza' },
    })
    fireEvent.change(screen.getByLabelText(/precio unitario/i), {
      target: { value: '149.90' },
    })
    fireEvent.click(screen.getByRole('combobox', { name: /proveedor/i }))
    fireEvent.click(await screen.findByRole('option', { name: 'Suntech' }))
    fireEvent.click(
      screen.getByRole('button', { name: /enviar a administración/i }),
    )

    const review = await screen.findByRole('dialog')
    expect(persist).not.toHaveBeenCalled()
    fireEvent.click(
      within(review).getByRole('button', { name: /confirmar envío/i }),
    )
    await vi.waitFor(() => expect(persist).toHaveBeenCalled())
    expect(persist.mock.calls[0][0]).toMatchObject({ supplier: 'Suntech' })
    expect(submit).toHaveBeenCalledWith('o1')
    expect(onSuccess).not.toHaveBeenCalled()
    fireEvent.click(await screen.findByRole('button', { name: /ver detalle/i }))
    await vi.waitFor(() => expect(onSuccess).toHaveBeenCalledWith(sent))
  })

  it('announces field errors and never persists invalid values', () => {
    const persist = vi.fn()
    render(
      <OdcForm
        user={user}
        suppliers={suppliers}
        persist={persist}
        submit={vi.fn()}
        onSuccess={vi.fn()}
      />,
    )

    fireEvent.click(
      screen.getByRole('button', { name: /guardar como borrador/i }),
    )

    expect(persist).not.toHaveBeenCalled()
    expect(screen.getAllByRole('alert').length).toBeGreaterThan(0)
  })
})

async function fillNewOrder() {
  fireEvent.change(screen.getByLabelText(/descripción/i), {
    target: { value: '  Sensores GPS  ' },
  })
  fireEvent.change(screen.getByLabelText(/cantidad/i), {
    target: { value: '3' },
  })
  fireEvent.change(screen.getByLabelText(/unidad/i), {
    target: { value: 'pieza' },
  })
  fireEvent.change(screen.getByLabelText(/precio unitario/i), {
    target: { value: '149.90' },
  })
  fireEvent.click(screen.getByRole('combobox', { name: /proveedor/i }))
  fireEvent.click(await screen.findByRole('option', { name: 'Suntech' }))
  fireEvent.click(screen.getByRole('button', { name: /añadir comentarios/i }))
  fireEvent.change(screen.getByLabelText('Comentarios'), {
    target: { value: 'Entrega urgente' },
  })
}

describe('R7: form reports unsafe amounts before submitting', () => {
  it('reports a zero price as a positive-value error rather than a limit error', () => {
    const persist = vi.fn()
    render(<OdcForm user={user} suppliers={suppliers} initialOdc={draftOdc()} persist={persist} submit={vi.fn()} onSuccess={vi.fn()} />)
    fireEvent.change(screen.getByLabelText(/precio unitario/i), { target: { value: '0' } })
    fireEvent.click(screen.getByRole('button', { name: /guardar como borrador/i }))
    expect(screen.getByRole('alert').textContent).toMatch(/mayor a cero/i)
    expect(persist).not.toHaveBeenCalled()
  })
  it.each([
    [/cantidad/i, '9007199254740992'],
    [/precio unitario/i, '90071992547409.92'],
  ])('rejects an unsafe field %s and keeps the entered value', (label, value) => {
    const persist = vi.fn()
    render(<OdcForm user={user} suppliers={suppliers} initialOdc={draftOdc()} persist={persist} submit={vi.fn()} onSuccess={vi.fn()} />)
    fireEvent.change(screen.getByLabelText(label), { target: { value } })
    fireEvent.click(screen.getByRole('button', { name: /guardar como borrador/i }))
    expect(screen.getByRole('alert').textContent).toMatch(/límite/i)
    expect(screen.getByLabelText<HTMLInputElement>(label).value).toBe(value)
    expect(persist).not.toHaveBeenCalled()
  })

  it('rejects a subtotal whose IVA would overflow the final total', () => {
    const persist = vi.fn()
    render(<OdcForm user={user} suppliers={suppliers} initialOdc={draftOdc()} persist={persist} submit={vi.fn()} onSuccess={vi.fn()} />)
    fireEvent.change(screen.getByLabelText(/cantidad/i), { target: { value: '1' } })
    fireEvent.change(screen.getByLabelText(/precio unitario/i), { target: { value: '18512790.07' } })
    fireEvent.click(screen.getByRole('button', { name: /guardar como borrador/i }))
    expect(screen.getByRole('alert').textContent).toMatch(/límite/i)
    expect(persist).not.toHaveBeenCalled()
  })

  it('allows a historical rejected order to use the zero-rate ceiling', async () => {
    const historical = { ...rejectedOdc(), vatRateBps: 0, vatCents: 0, subtotalCents: 44970 }
    const persist = vi.fn().mockResolvedValue(historical)
    render(<OdcForm user={user} suppliers={suppliers} initialOdc={historical} persist={persist} submit={vi.fn()} onSuccess={vi.fn()} />)
    fireEvent.change(screen.getByLabelText(/cantidad/i), { target: { value: '1' } })
    fireEvent.change(screen.getByLabelText(/precio unitario/i), { target: { value: '21474836.47' } })
    fireEvent.click(screen.getByRole('button', { name: /guardar como borrador/i }))
    await vi.waitFor(() => expect(persist).toHaveBeenCalledTimes(1))
  })
})

describe('workspace v2 R11,R12: reviewed creation and safe send recovery', () => {
  it('reviews the validated snapshot, cancels without writes and confirms a single draft with its real folio', async () => {
    let resolveSave!: (odc: Odc) => void
    const persist = vi.fn().mockImplementation(
      () =>
        new Promise<Odc>((resolve) => {
          resolveSave = resolve
        }),
    )
    const submit = vi.fn()
    const onSuccess = vi.fn()
    render(
      <OdcForm
        user={user}
        suppliers={suppliers}
        persist={persist}
        submit={submit}
        onSuccess={onSuccess}
      />,
    )
    await fillNewOrder()
    fireEvent.click(
      screen.getByRole('button', { name: /guardar como borrador/i }),
    )
    const review = await screen.findByRole('dialog')
    for (const value of [
      'Sensores GPS',
      'Suntech',
      'pieza',
      'Entrega urgente',
      'Borrador',
    ]) {
      expect(within(review).getByText(value)).toBeTruthy()
    }
    expect(review.textContent).toMatch(/449[.,]70/)
    expect(review.textContent).toMatch(/149[.,]90/)
    expect(persist).not.toHaveBeenCalled()
    fireEvent.click(
      within(review).getByRole('button', { name: /volver a editar/i }),
    )
    await vi.waitFor(() => expect(screen.queryByRole('dialog')).toBeNull())
    expect(
      screen.getByLabelText<HTMLTextAreaElement>(/descripción/i).value,
    ).toBe('  Sensores GPS  ')
    fireEvent.click(
      screen.getByRole('button', { name: /guardar como borrador/i }),
    )
    const confirm = within(await screen.findByRole('dialog')).getByRole(
      'button',
      { name: /confirmar borrador/i },
    )
    fireEvent.click(confirm)
    fireEvent.click(confirm)
    expect(persist).toHaveBeenCalledTimes(1)
    expect(persist).toHaveBeenCalledWith({
      description: 'Sensores GPS',
      quantity: 3,
      unit: 'pieza',
      unitPriceCents: 14990,
      supplier: 'Suntech',
      comments: 'Entrega urgente',
    })
    resolveSave(draftOdc())
    const detail = await screen.findByRole('button', { name: /ver detalle/i })
    expect(screen.getByRole('status').textContent).toContain('ODC-2026-00001')
    expect(screen.getByRole('status').textContent).toContain('Borrador')
    expect(submit).not.toHaveBeenCalled()
    expect(onSuccess).not.toHaveBeenCalled()
    fireEvent.click(detail)
    expect(onSuccess).toHaveBeenCalledWith(draftOdc())
  })

  it('closes review with Escape, restores focus and does not create', async () => {
    const persist = vi.fn()
    render(
      <OdcForm
        user={user}
        suppliers={suppliers}
        persist={persist}
        submit={vi.fn()}
        onSuccess={vi.fn()}
      />,
    )
    await fillNewOrder()
    const trigger = screen.getByRole('button', {
      name: /enviar a administración/i,
    })
    trigger.focus()
    fireEvent.click(trigger)
    const review = await screen.findByRole('dialog')
    fireEvent.keyDown(review, { key: 'Escape' })
    await vi.waitFor(() => expect(screen.queryByRole('dialog')).toBeNull())
    await vi.waitFor(() => expect(document.activeElement).toBe(trigger))
    expect(persist).not.toHaveBeenCalled()
  })

  it('retries only submit on the created identity after failure, without another creation', async () => {
    const draft = draftOdc()
    const sent = { ...draft, status: 'PENDIENTE_ADMIN' as const }
    const persist = vi.fn().mockResolvedValue(draft)
    const submit = vi
      .fn()
      .mockRejectedValueOnce(new ApiError(409, 'Conflict'))
      .mockResolvedValue(sent)
    const onSuccess = vi.fn()
    render(
      <OdcForm
        user={user}
        suppliers={suppliers}
        persist={persist}
        submit={submit}
        onSuccess={onSuccess}
      />,
    )
    await fillNewOrder()
    fireEvent.click(
      screen.getByRole('button', { name: /enviar a administración/i }),
    )
    fireEvent.click(
      within(await screen.findByRole('dialog')).getByRole('button', {
        name: /confirmar envío/i,
      }),
    )
    const retry = await screen.findByRole('button', {
      name: /reintentar envío/i,
    })
    expect(screen.getByRole('alert').textContent).toContain(
      'La orden ODC-2026-00001 quedó guardada como borrador',
    )
    expect(
      screen.getByLabelText<HTMLTextAreaElement>(/descripción/i).disabled,
    ).toBe(true)
    expect(onSuccess).not.toHaveBeenCalled()
    expect(screen.getByRole('button', { name: /abrir detalle/i })).toBeTruthy()
    fireEvent.click(retry)
    fireEvent.click(await screen.findByRole('button', { name: /ver detalle/i }))
    expect(persist).toHaveBeenCalledTimes(1)
    expect(submit.mock.calls).toEqual([['o1'], ['o1']])
    expect(onSuccess).toHaveBeenCalledWith(sent)
  })

  it('announces an uncertain creation result without success or automatic retry', async () => {
    const persist = vi.fn().mockRejectedValue(new TypeError('Failed to fetch'))
    const submit = vi.fn()
    const onSuccess = vi.fn()
    render(
      <OdcForm
        user={user}
        suppliers={suppliers}
        persist={persist}
        submit={submit}
        onSuccess={onSuccess}
      />,
    )
    await fillNewOrder()
    fireEvent.click(
      screen.getByRole('button', { name: /guardar como borrador/i }),
    )
    fireEvent.click(
      within(await screen.findByRole('dialog')).getByRole('button', {
        name: /confirmar borrador/i,
      }),
    )
    expect((await screen.findByRole('alert')).textContent).toMatch(
      /no pudimos confirmar.*revisa.*antes de/i,
    )
    expect(persist).toHaveBeenCalledTimes(1)
    expect(submit).not.toHaveBeenCalled()
    expect(onSuccess).not.toHaveBeenCalled()
    expect(screen.queryByRole('button', { name: /ver detalle/i })).toBeNull()
    expect(
      screen.getByRole<HTMLButtonElement>('button', {
        name: /guardar como borrador/i,
      }).disabled,
    ).toBe(true)
  })

  it.each([
    [400, /revisa los datos del formulario/i],
    [403, /no tienes permiso/i],
  ])(
    'preserves the form and existing error message after a confirmed %s rejection',
    async (status, message) => {
      const persist = vi
        .fn()
        .mockRejectedValue(new ApiError(status, 'Rejected'))
      render(
        <OdcForm
          user={user}
          suppliers={suppliers}
          persist={persist}
          submit={vi.fn()}
          onSuccess={vi.fn()}
        />,
      )
      await fillNewOrder()
      fireEvent.click(
        screen.getByRole('button', { name: /guardar como borrador/i }),
      )
      fireEvent.click(
        within(await screen.findByRole('dialog')).getByRole('button', {
          name: /confirmar borrador/i,
        }),
      )
      expect((await screen.findByRole('alert')).textContent).toMatch(message)
      expect(
        screen.getByLabelText<HTMLTextAreaElement>(/descripción/i).disabled,
      ).toBe(false)
      expect(
        screen.getByLabelText<HTMLTextAreaElement>(/descripción/i).value,
      ).toBe('  Sensores GPS  ')
      expect(persist).toHaveBeenCalledTimes(1)
    },
  )

  it('retries an existing saved draft without another PATCH after submit fails', async () => {
    const draft = draftOdc()
    const sent = { ...draft, status: 'PENDIENTE_ADMIN' as const }
    const persist = vi.fn().mockResolvedValue(draft)
    const submit = vi
      .fn()
      .mockRejectedValueOnce(new ApiError(409, 'Conflict'))
      .mockResolvedValue(sent)
    const onSuccess = vi.fn()
    render(
      <OdcForm
        user={user}
        suppliers={suppliers}
        initialOdc={draft}
        persist={persist}
        submit={submit}
        onSuccess={onSuccess}
      />,
    )
    fireEvent.click(
      screen.getByRole('button', { name: /enviar a administración/i }),
    )
    fireEvent.click(
      await screen.findByRole('button', { name: /reintentar envío/i }),
    )
    await vi.waitFor(() => expect(onSuccess).toHaveBeenCalledWith(sent))
    expect(persist).toHaveBeenCalledTimes(1)
    expect(submit.mock.calls).toEqual([['o1'], ['o1']])
  })
})

describe('R8,R9,R10,R11: rejected ODC editing, resend and failures', () => {
  beforeEach(() => vi.clearAllMocks())

  it('prefills rejected values, persists the PATCH payload and then submits', async () => {
    const initialOdc = rejectedOdc()
    const updated = { ...initialOdc, description: 'Sensores GPS actualizados' }
    const submitted = { ...updated, status: 'PENDIENTE_ADMIN' as const }
    const persist = vi.fn().mockResolvedValue(updated)
    const submit = vi.fn().mockResolvedValue(submitted)
    const onSuccess = vi.fn()

    render(
      <OdcForm
        user={user}
        suppliers={suppliers}
        initialOdc={initialOdc}
        persist={persist}
        submit={submit}
        onSuccess={onSuccess}
      />,
    )

    expect(screen.getByDisplayValue('Sensores GPS')).toBeTruthy()
    expect(screen.getByDisplayValue('149.90')).toBeTruthy()
    fireEvent.change(screen.getByLabelText(/descripción/i), {
      target: { value: 'Sensores GPS actualizados' },
    })
    fireEvent.click(
      screen.getByRole('button', { name: /enviar a administración/i }),
    )

    await vi.waitFor(() => expect(persist).toHaveBeenCalled())
    expect(persist.mock.calls[0][0]).toMatchObject({
      description: 'Sensores GPS actualizados',
      unitPriceCents: 14_990,
      supplier: 'Suntech',
    })
    expect(submit).toHaveBeenCalledWith('o1')
    await vi.waitFor(() => expect(onSuccess).toHaveBeenCalledWith(submitted))
  })

  it('preserves the form, skips submit after PATCH failure and reports a Spanish error', async () => {
    const persist = vi
      .fn()
      .mockRejectedValue(new ApiError(409, 'Invalid transition'))
    const submit = vi.fn()

    render(
      <OdcForm
        user={user}
        suppliers={suppliers}
        initialOdc={rejectedOdc()}
        persist={persist}
        submit={submit}
        onSuccess={vi.fn()}
      />,
    )

    fireEvent.change(screen.getByLabelText(/descripción/i), {
      target: { value: 'Valor que debe conservarse' },
    })
    fireEvent.click(
      screen.getByRole('button', { name: /enviar a administración/i }),
    )

    const alert = await screen.findByRole('alert')
    expect(within(alert).getByText(/estado de la odc cambió/i)).toBeTruthy()
    expect(screen.getByDisplayValue('Valor que debe conservarse')).toBeTruthy()
    expect(submit).not.toHaveBeenCalled()
  })
})

describe('R5,R7: ODC multi-line item form', () => {
  it('R5: reviews every line item and the updated total before creating an ODC', async () => {
    render(
      <OdcForm
        user={user}
        suppliers={suppliers}
        persist={vi.fn()}
        submit={vi.fn()}
        onSuccess={vi.fn()}
      />,
    )
    await fillNewOrder()
    fireEvent.click(screen.getByRole('button', { name: /agregar partida/i }))
    fireEvent.change(screen.getByLabelText(/descripción partida 2/i), {
      target: { value: 'Instalación y pruebas' },
    })
    fireEvent.change(screen.getByLabelText(/cantidad partida 2/i), {
      target: { value: '1' },
    })
    fireEvent.change(screen.getByLabelText(/unidad partida 2/i), {
      target: { value: 'servicio' },
    })
    fireEvent.change(screen.getByLabelText(/precio unitario partida 2/i), {
      target: { value: '50.00' },
    })
    fireEvent.click(
      screen.getByRole('button', { name: /enviar a administración/i }),
    )

    const review = await screen.findByRole('dialog')
    expect(within(review).getByText('Sensores GPS')).toBeTruthy()
    expect(within(review).getByText('Instalación y pruebas')).toBeTruthy()
    expect(review.textContent).toMatch(/499[.,]70/)
    expect(review.textContent).toMatch(/79[.,]95/)
    expect(review.textContent).toMatch(/579[.,]65/)
  })

  it('R7: adds and removes line items, keeps one line, and sends the ordered collection', async () => {
    const initialOdc = {
      ...draftOdc(),
      items: [
        {
          description: 'Sensores GPS',
          quantity: 3,
          unit: 'pieza',
          unitPriceCents: 14_990,
        },
        {
          description: 'Instalación',
          quantity: 1,
          unit: 'servicio',
          unitPriceCents: 5_000,
        },
      ],
    }
    const updated = {
      ...initialOdc,
      items: [
        initialOdc.items[0],
        {
          description: 'Licencias',
          quantity: 2,
          unit: 'licencia',
          unitPriceCents: 2_500,
        },
      ],
    }
    const persist = vi.fn().mockResolvedValue(updated)
    const onSuccess = vi.fn()
    render(
      <OdcForm
        user={user}
        suppliers={suppliers}
        initialOdc={initialOdc}
        persist={persist}
        submit={vi.fn()}
        onSuccess={onSuccess}
      />,
    )

    expect(screen.getByDisplayValue('Sensores GPS')).toBeTruthy()
    expect(screen.getByDisplayValue('Instalación')).toBeTruthy()
    fireEvent.click(screen.getByRole('button', { name: /quitar partida 2/i }))
    expect(screen.queryByDisplayValue('Instalación')).toBeNull()
    expect(
      screen
        .getByRole('button', { name: /quitar partida 1/i })
        .hasAttribute('disabled'),
    ).toBe(true)

    fireEvent.click(screen.getByRole('button', { name: /agregar partida/i }))
    fireEvent.change(screen.getByLabelText(/descripción partida 2/i), {
      target: { value: 'Licencias' },
    })
    fireEvent.change(screen.getByLabelText(/cantidad partida 2/i), {
      target: { value: '2' },
    })
    fireEvent.change(screen.getByLabelText(/unidad partida 2/i), {
      target: { value: 'licencia' },
    })
    fireEvent.change(screen.getByLabelText(/precio unitario partida 2/i), {
      target: { value: '25.00' },
    })
    fireEvent.click(
      screen.getByRole('button', { name: /guardar como borrador/i }),
    )

    await vi.waitFor(() => expect(persist).toHaveBeenCalled())
    expect(persist.mock.calls[0][0]).toMatchObject({
      items: [
        {
          description: 'Sensores GPS',
          quantity: 3,
          unit: 'pieza',
          unitPriceCents: 14_990,
        },
        {
          description: 'Licencias',
          quantity: 2,
          unit: 'licencia',
          unitPriceCents: 2_500,
        },
      ],
      supplier: 'Suntech',
    })
    expect(persist.mock.calls[0][0]).not.toHaveProperty('description')
    expect(onSuccess).toHaveBeenCalledWith(updated)
  })

  it('R7: preserves every line after a save failure so the user can correct and retry', async () => {
    const persist = vi
      .fn()
      .mockRejectedValueOnce(new ApiError(409, 'Conflict'))
      .mockResolvedValue(draftOdc())
    const initialOdc = {
      ...draftOdc(),
      items: [
        {
          description: 'Sensores GPS',
          quantity: 3,
          unit: 'pieza',
          unitPriceCents: 14_990,
        },
        {
          description: 'Cableado',
          quantity: 2,
          unit: 'rollo',
          unitPriceCents: 1_250,
        },
      ],
    }
    render(
      <OdcForm
        user={user}
        suppliers={suppliers}
        initialOdc={initialOdc}
        persist={persist}
        submit={vi.fn()}
        onSuccess={vi.fn()}
      />,
    )

    fireEvent.change(screen.getByLabelText(/descripción partida 2/i), {
      target: { value: 'Cableado corregido' },
    })
    fireEvent.click(
      screen.getByRole('button', { name: /guardar como borrador/i }),
    )
    expect(await screen.findByRole('alert')).toBeTruthy()
    expect(screen.getByDisplayValue('Sensores GPS')).toBeTruthy()
    expect(screen.getByDisplayValue('Cableado corregido')).toBeTruthy()
    fireEvent.click(
      screen.getByRole('button', { name: /guardar como borrador/i }),
    )
    await vi.waitFor(() => expect(persist).toHaveBeenCalledTimes(2))
    expect(persist.mock.calls[1][0].items[1].description).toBe(
      'Cableado corregido',
    )
  })
})

describe('R2,R3,R4: saved BORRADOR editing and status transition', () => {
  it('saves draft changes without submitting', async () => {
    const initialOdc = draftOdc()
    const updated = { ...initialOdc, description: 'Sensores actualizados' }
    const persist = vi.fn().mockResolvedValue(updated)
    const submit = vi.fn()
    const onSuccess = vi.fn()

    render(
      <OdcForm
        user={user}
        suppliers={suppliers}
        initialOdc={initialOdc}
        persist={persist}
        submit={submit}
        onSuccess={onSuccess}
      />,
    )

    fireEvent.change(screen.getByLabelText(/descripci/i), {
      target: { value: 'Sensores actualizados' },
    })
    fireEvent.click(
      screen.getByRole('button', { name: /guardar como borrador/i }),
    )

    await vi.waitFor(() => expect(persist).toHaveBeenCalled())
    expect(persist.mock.calls[0][0]).toMatchObject({
      description: 'Sensores actualizados',
    })
    expect(submit).not.toHaveBeenCalled()
    await vi.waitFor(() => expect(onSuccess).toHaveBeenCalledWith(updated))
  })

  it('persists draft changes before submitting them', async () => {
    const initialOdc = draftOdc()
    const updated = { ...initialOdc, description: 'Sensores actualizados' }
    const submitted = { ...updated, status: 'PENDIENTE_ADMIN' as const }
    const calls: string[] = []
    const persist = vi.fn().mockImplementation(async () => {
      calls.push('persist')
      return updated
    })
    const submit = vi.fn().mockImplementation(async () => {
      calls.push('submit')
      return submitted
    })
    const onSuccess = vi.fn()

    render(
      <OdcForm
        user={user}
        suppliers={suppliers}
        initialOdc={initialOdc}
        persist={persist}
        submit={submit}
        onSuccess={onSuccess}
      />,
    )

    fireEvent.click(
      screen.getByRole('button', { name: /enviar a administraci/i }),
    )

    await vi.waitFor(() => expect(onSuccess).toHaveBeenCalledWith(submitted))
    expect(calls).toEqual(['persist', 'submit'])
    expect(submit).toHaveBeenCalledWith('o1')
  })

  it('keeps saved draft data when submit fails', async () => {
    const initialOdc = draftOdc()
    const updated = { ...initialOdc, description: 'Guardado antes del error' }
    const persist = vi.fn().mockResolvedValue(updated)
    const submit = vi.fn().mockRejectedValue(new ApiError(409, 'Conflict'))

    render(
      <OdcForm
        user={user}
        suppliers={suppliers}
        initialOdc={initialOdc}
        persist={persist}
        submit={submit}
        onSuccess={vi.fn()}
      />,
    )

    fireEvent.click(
      screen.getByRole('button', { name: /enviar a administraci/i }),
    )

    const alert = await screen.findByRole('alert')
    expect(within(alert).getByText(/estado de la odc cambi/i)).toBeTruthy()
    expect(screen.getByDisplayValue('Guardado antes del error')).toBeTruthy()
  })
})

describe('R6,R7: adjacent field errors, blur validation and focus order', () => {
  it('validates only the blurred field and associates its stable alert', () => {
    render(
      <OdcForm
        user={user}
        suppliers={suppliers}
        persist={vi.fn()}
        submit={vi.fn()}
        onSuccess={vi.fn()}
      />,
    )

    const description = screen.getByLabelText(/descripción/i)
    fireEvent.blur(description)

    const alert = screen.getByRole('alert')
    expect(alert.id).toBe('description-error')
    expect(description.getAttribute('aria-invalid')).toBe('true')
    expect(description.getAttribute('aria-describedby')).toBe(alert.id)
    expect(screen.queryByText(/cantidad.*obligatoria/i)).toBeNull()
  })

  it('focuses the first invalid control and clears only the corrected error', () => {
    render(
      <OdcForm
        user={user}
        suppliers={suppliers}
        persist={vi.fn()}
        submit={vi.fn()}
        onSuccess={vi.fn()}
      />,
    )

    fireEvent.click(
      screen.getByRole('button', { name: /guardar como borrador/i }),
    )

    const description = screen.getByLabelText(/descripción/i)
    const quantity = screen.getByLabelText(/cantidad/i)
    expect(document.activeElement).toBe(description)
    expect(quantity.getAttribute('aria-describedby')).toBe('quantity-error')

    fireEvent.change(description, { target: { value: 'Sensores GPS' } })
    expect(description.getAttribute('aria-describedby')).toBeNull()
    expect(quantity.getAttribute('aria-describedby')).toBe('quantity-error')
  })
})

describe('R8: progressive comments, dense fields and total hierarchy', () => {
  it('keeps optional comments collapsed and preserves text across toggles', () => {
    render(
      <OdcForm
        user={user}
        suppliers={suppliers}
        persist={vi.fn()}
        submit={vi.fn()}
        onSuccess={vi.fn()}
      />,
    )

    const trigger = screen.getByRole('button', { name: /añadir comentarios/i })
    expect(trigger.getAttribute('aria-expanded')).toBe('false')
    fireEvent.click(trigger)
    const comments = screen.getByLabelText('Comentarios')
    fireEvent.change(comments, { target: { value: 'Entrega urgente' } })
    fireEvent.click(trigger)
    fireEvent.click(trigger)
    expect(
      screen.getByLabelText<HTMLTextAreaElement>('Comentarios').value,
    ).toBe('Entrega urgente')
  })

  it('opens existing comments and renders the dense grid, breakdown and footer', () => {
    const { container } = render(
      <OdcForm
        user={user}
        suppliers={suppliers}
        initialOdc={rejectedOdc()}
        persist={vi.fn()}
        submit={vi.fn()}
        onSuccess={vi.fn()}
      />,
    )

    expect(
      screen
        .getByRole('button', { name: /comentarios/i })
        .getAttribute('aria-expanded'),
    ).toBe('true')
    expect(
      container.querySelector('[data-slot="field-group"]')?.className,
    ).toMatch(/gap-4/)
    const shortFields = screen.getByLabelText(/cantidad/i).closest('.grid')
    expect(shortFields?.className).toMatch(/gap-4.*lg:grid-cols-3/)
    const breakdown = screen.getByTestId('odc-total-breakdown')
    expect(breakdown.textContent).toMatch(/3.*×.*149[.,]90/)
    expect(breakdown.className).toMatch(/text-muted-foreground/)
    const total = screen.getByTestId('odc-total')
    expect(total.parentElement?.className).toMatch(/border-t/)
    expect(total.className).toMatch(/text-2xl.*font-semibold.*tabular-nums/)
    expect(
      screen
        .getByRole('button', { name: /guardar como borrador/i })
        .closest('[data-slot="card-footer"]'),
    ).toBeTruthy()
  })
})

describe('R6: optional quotation editing', () => {
  const path = '/api/odcs/o1/quotations'
  const existing = { id: 'q1', name: 'Original.pdf' }
  const added = { id: 'q2', name: 'Oferta.png' }
  const file = new File(['png'], added.name, { type: 'image/png' })
  const picker = /añadir cotizaciones/i
  const select = (...files: File[]) =>
    fireEvent.change(screen.getByLabelText(picker), { target: { files } })

  function form(initialOdc?: Odc, actor = user) {
    const persist = vi.fn()
    const submit = vi.fn()
    const onSuccess = vi.fn()
    vi.stubGlobal('fetch', vi.fn())
    render(<OdcForm user={actor} suppliers={suppliers} initialOdc={initialOdc}
      persist={persist} submit={submit} onSuccess={onSuccess} />)
    return { persist, submit, onSuccess, request: vi.mocked(fetch) }
  }

  afterEach(() => vi.unstubAllGlobals())

  it('requires explicit saving before selection', () => {
    const { persist } = form()
    expect(screen.getByText(/guarda.*borrador.*cotizaciones/i)).toBeTruthy()
    expect(screen.queryByLabelText(picker)).toBeNull()
    expect(persist).not.toHaveBeenCalled()
  })

  it.each([
    [draftOdc(), { ...user, id: 'other' }],
    [rejectedOdc(), { ...user, role: 'ADMINISTRACION' }],
    [{ ...draftOdc(), status: 'PENDIENTE_ADMIN' }, user],
  ] as const)('hides editing outside ownership, role or state (%#)', (order, actor) => {
    form({ ...order, quotations: [existing] }, actor)
    expect(screen.queryByLabelText(picker)).toBeNull()
    expect(screen.queryByRole('button', { name: /retirar/i })).toBeNull()
  })

  it('serializes individual uploads, preserves historical VAT and reports partial failure', async () => {
    const order = { ...draftOdc(), quotations: [existing], vatRateBps: 0, vatCents: 0 }
    const { request, persist, submit, onSuccess } = form(order)
    let resolveFirst!: (response: Response) => void
    const first = new Promise<Response>((resolve) => { resolveFirst = resolve })
    request.mockReturnValueOnce(first)
      .mockResolvedValueOnce(Response.json({ message: ['invalid'] }, { status: 400 }))
    expect(screen.getByLabelText<HTMLInputElement>(picker).multiple).toBe(true)
    select(file, new File(['bad'], 'Firma.pdf', { type: 'application/pdf' }))
    await vi.waitFor(() => expect(request).toHaveBeenCalledTimes(1))
    resolveFirst(Response.json(added, { status: 201 }))
    expect((await screen.findByRole('alert')).textContent).toMatch(/Firma.pdf.*PDF/i)
    expect(screen.getByRole('link', { name: /Oferta.png/ })).toBeTruthy()
    expect(onSuccess).toHaveBeenCalledWith({ ...order, quotations: [existing, added] })
    const keys = request.mock.calls.map(([url, init]) => {
      expect(url).toBe(path)
      expect(init).toMatchObject({ method: 'POST', credentials: 'include' })
      const body = init?.body as FormData
      expect([...body.keys()].sort()).toEqual(['file', 'operationId'])
      expect(body.get('file')).toBeInstanceOf(File)
      expect(body.get('operationId')).toMatch(/^[\da-f-]{14}4[\da-f-]{21}$/i)
      return body.get('operationId')
    })
    expect(new Set(keys).size).toBe(2)
    expect(persist).not.toHaveBeenCalled()
    expect(submit).not.toHaveBeenCalled()
  })

  it('rejects empty, oversized and unsupported files locally', async () => {
    const { request } = form(draftOdc())
    select(new File([], 'vacío.pdf', { type: 'application/pdf' }),
      new File(['x'], 'texto.txt', { type: 'text/plain' }),
      new File([new ArrayBuffer(10485761)], 'grande.png', { type: 'image/png' }))
    await vi.waitFor(() => expect(screen.getAllByRole('alert')).toHaveLength(3))
    expect(request).not.toHaveBeenCalled()
  })

  it('reconciles and retries an uncertain rejected-order upload with the same key', async () => {
    const { request, persist } = form(rejectedOdc())
    request.mockRejectedValueOnce(new Error('offline'))
      .mockResolvedValueOnce(Response.json([added]))
      .mockResolvedValueOnce(Response.json(added, { status: 201 }))
    select(file)
    fireEvent.click(await screen.findByRole('button', { name: /reintentar.*Oferta.png/i }))
    await vi.waitFor(() => expect(request).toHaveBeenCalledTimes(3))
    expect(request.mock.calls[1][0]).toBe(path)
    const bodies = [0, 2].map(i => request.mock.calls[i][1]?.body as FormData)
    expect(bodies[0].get('operationId')).toBe(bodies[1].get('operationId'))
    expect(screen.getAllByRole('link', { name: /Oferta.png/ })).toHaveLength(1)
    expect(persist).not.toHaveBeenCalled()
  })

  it.each([true, false])('refreshes after removal even on response loss (%s)', async (lost) => {
    const { request, persist } = form({ ...rejectedOdc(), quotations: [existing, added] })
    if (lost) request.mockRejectedValueOnce(new Error('offline'))
    else request.mockResolvedValueOnce(new Response(null, { status: 204 }))
    request.mockResolvedValueOnce(Response.json([added]))
    fireEvent.click(screen.getByRole('button', { name: /retirar.*Original.pdf/i }))
    await vi.waitFor(() => expect(screen.queryByRole('link', { name: /Original.pdf/ })).toBeNull())
    expect(request).toHaveBeenCalledWith(path + '/q1', expect.objectContaining({ method: 'DELETE', credentials: 'include' }))
    expect(request.mock.calls[1][0]).toBe(path)
    expect(screen.getByRole('link', { name: /Oferta.png/ })).toBeTruthy()
    expect(screen.queryByRole('alert')).toBeNull()
    expect(persist).not.toHaveBeenCalled()
  })

  it('R5,R6: resumes editing and retries the same uncertain upload after rejection during reconciliation', async () => {
    const { request, onSuccess } = form(draftOdc())
    const rejected = rejectedOdc()
    const conflict = () => Response.json({}, { status: 409 })
    request.mockRejectedValueOnce(new Error('lost response'))
      .mockResolvedValueOnce(conflict())
      .mockResolvedValueOnce(Response.json({ ...draftOdc(), status: 'PENDIENTE_ADMIN' }))
      .mockResolvedValueOnce(conflict())
      .mockResolvedValueOnce(Response.json(rejected))

    select(file, new File(['pdf'], 'B.pdf', { type: 'application/pdf' }))
    const summary = within(await screen.findByRole('dialog'))
    const retry = { name: /reintentar.*Oferta.png/i }
    fireEvent.click(summary.getByRole('button', retry))
    await summary.findByText(/operación en curso/i)
    expect(request.mock.calls.map(([url]) => url)).toEqual([
      path, path, '/api/odcs/o1', path, '/api/odcs/o1',
    ])
    expect(summary.getByText('B.pdf').parentElement?.textContent).toMatch(/no admite cambios/i)
    expect(summary.queryByRole('button', retry)).toBeTruthy()
    fireEvent.click(summary.getByRole('button', { name: /ver orden/i }))
    expect(onSuccess).toHaveBeenCalledWith(rejected)
    expect(screen.queryByRole('dialog')).toBeNull()
    expect(screen.getByLabelText<HTMLInputElement>(picker).disabled).toBe(false)
    expect(screen.getByText('B.pdf').parentElement?.textContent).toMatch(/no admite cambios/i)

    request.mockResolvedValueOnce(Response.json([added]))
      .mockResolvedValueOnce(Response.json(added, { status: 201 }))
    fireEvent.click(screen.getByRole('button', retry))
    await screen.findByText('Adjuntada')
    expect(screen.queryByRole('button', retry)).toBeNull()
    expect(screen.getAllByRole('link', { name: /Oferta.png/ })).toHaveLength(1)
    expect(screen.getByText('B.pdf')).toBeTruthy()
    expect(request).toHaveBeenCalledTimes(7)
    const original = request.mock.calls[0][1]?.body as FormData
    expect(original.get('operationId')).toBeTruthy()
    for (const index of [0, 3, 6]) {
      const body = request.mock.calls[index][1]?.body as FormData
      expect(body.get('file')).toBe(file)
      expect(body.get('operationId')).toBe(original.get('operationId'))
    }
  })

  it('R5,R6: keeps every batch outcome until acknowledgement and retries only the uncertain operation after submission', async () => {
    const { request, onSuccess, persist, submit } = form(draftOdc())
    const uncertain = { id: 'q3', name: 'Incierta.pdf' }
    const current = { ...draftOdc(), status: 'PENDIENTE_ADMIN', quotations: [existing, added, uncertain] }
    const pdf = (name: string) => new File(['pdf'], name, { type: 'application/pdf' })
    request.mockResolvedValueOnce(Response.json(added, { status: 201 }))
      .mockResolvedValueOnce(Response.json({}, { status: 400 }))
      .mockRejectedValueOnce(new Error('lost response'))
      .mockResolvedValueOnce(Response.json({}, { status: 409 }))
      .mockResolvedValueOnce(Response.json(current))
    select(file, pdf('Inválida.pdf'), pdf(uncertain.name), pdf('Conflicto.pdf'), pdf('Última.pdf'))
    const summary = within(await screen.findByRole('dialog', { name: /resultado.*cotizaciones/i }))
    expect(request).toHaveBeenCalledTimes(5)
    expect(request.mock.calls[4][0]).toBe('/api/odcs/o1')
    expect(onSuccess).not.toHaveBeenCalledWith(current)
    expect(summary.getByText(/Oferta.png/).parentElement?.textContent).toMatch(/adjuntada/i)
    const errors = summary.getAllByRole('alert').map((alert) => alert.textContent)
    expect(errors).toEqual([
      expect.stringMatching(/Inválida.pdf.*inválido/i),
      expect.stringMatching(/Incierta.pdf.*confirmar/i),
      expect.stringMatching(/Conflicto.pdf.*no admite cambios/i),
      expect.stringMatching(/Última.pdf.*no procesado.*no admite cambios/i),
    ])
    expect(summary.getAllByRole('button', { name: /reintentar/i })).toHaveLength(1)
    request.mockResolvedValueOnce(Response.json(uncertain, { status: 201 }))
    fireEvent.click(summary.getByRole('button', { name: /reintentar.*Incierta.pdf/i }))
    await vi.waitFor(() => expect(summary.getAllByRole('alert')).toHaveLength(3))
    const bodies = [2, 5].map(i => request.mock.calls[i][1]?.body as FormData)
    expect(bodies[1].get('operationId')).toBe(bodies[0].get('operationId'))
    expect(bodies[1].get('file')).toEqual(bodies[0].get('file'))
    expect(summary.getByText(/Incierta.pdf/).parentElement?.textContent).toMatch(/adjuntada/i)
    expect(onSuccess).not.toHaveBeenCalledWith(current)
    fireEvent.click(summary.getByRole('button', { name: /ver orden/i }))
    await vi.waitFor(() => expect(onSuccess).toHaveBeenCalledWith(current))
    expect(screen.queryByLabelText(picker)).toBeNull()
    expect(persist).not.toHaveBeenCalled()
    expect(submit).not.toHaveBeenCalled()
  })
})
