import { useState } from 'react'
import { ExternalLinkIcon, FileTextIcon } from 'lucide-react'
import { Button, buttonVariants } from '@/components/ui/button'
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogTitle,
} from '@/components/ui/dialog'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { toast } from '@/components/ui/toast'
import {
  ApiError,
  getOdc,
  listQuotations,
  quotationFileUrl,
  removeQuotation,
  uploadQuotation,
} from '@/lib/api'
import type { Odc, Quotation } from '@/lib/odc'

export function QuotationList({
  id,
  quotations,
  remove,
  busy,
  uploaded,
}: {
  id: string
  quotations: Quotation[]
  remove?: (quotation: Quotation) => void
  busy?: boolean
  uploaded?: string[]
}) {
  if (!quotations.length) {
    return (
      <p className="text-sm text-muted-foreground">
        Sin documentos de cotización.
      </p>
    )
  }
  return (
    <ul className="divide-y text-sm">
      {quotations.map((document) => (
        <li
          key={document.id}
          className="flex flex-wrap items-center gap-2 py-2"
        >
          <FileTextIcon
            aria-hidden="true"
            className="size-4 text-muted-foreground"
          />
          <span className="min-w-0 flex-1 basis-36 wrap-anywhere">
            {document.name}
            {uploaded?.includes(document.id) && (
              <span className="block text-xs text-muted-foreground">
                Adjuntada
              </span>
            )}
          </span>
          <div className="flex gap-2">
            <a
              href={quotationFileUrl(id, document.id)}
              target="_blank"
              rel="noopener noreferrer"
              aria-label={`Consultar ${document.name} en otra pestaña`}
              className={buttonVariants({
                variant: 'outline',
                className: 'min-h-11',
              })}
            >
              Consultar <ExternalLinkIcon aria-hidden="true" />
            </a>
            {remove && (
              <Button
                type="button"
                variant="ghost"
                disabled={busy}
                className="min-h-11 text-destructive"
                aria-label={`Retirar ${document.name}`}
                onClick={() => remove(document)}
              >
                Retirar
              </Button>
            )}
          </div>
        </li>
      ))}
    </ul>
  )
}

type Upload = { file: File; operationId: string; uncertain?: boolean }
type Failure = Upload & { message: string; retry: boolean }

function validate(file: File) {
  if (!file.size) return 'El archivo está vacío.'
  if (file.size > 10_485_760) return 'El archivo supera los 10 MB.'
  if (!['application/pdf', 'image/jpeg', 'image/png'].includes(file.type))
    return 'Selecciona un PDF, JPG o PNG.'
}

function errorMessage(error: unknown) {
  const messages: Record<number, string> = {
    400: 'Archivo inválido. Verifica que sea un PDF, JPG o PNG válido.',
    401: 'Inicia sesión nuevamente.',
    403: 'No tienes permiso para modificar las cotizaciones.',
    404: 'La orden o el documento ya no está disponible.',
    409: 'La orden cambió o hay una operación en curso. Revisa la lista.',
    413: 'El archivo supera los 10 MB.',
    502: 'El almacenamiento no está disponible. Intenta más tarde.',
  }
  return (
    (error instanceof ApiError && messages[error.status]) ||
    'No pudimos confirmar la operación. Revisa tu conexión e inténtalo de nuevo.'
  )
}

export function QuotationEditor({
  id,
  order,
  onChange,
  busy,
  setBusy,
}: {
  id: string
  order: Odc
  onChange: (order: Odc) => void
  busy: boolean
  setBusy: (busy: boolean) => void
}) {
  const [failures, setFailures] = useState<Failure[]>([])
  const [uploaded, setUploaded] = useState<Quotation[]>([])
  const [summaryOrder, setSummaryOrder] = useState<Odc | null>(null)
  const [progress, setProgress] = useState('')
  const [removeError, setRemoveError] = useState('')

  async function upload(batch: Upload[], retry = false) {
    if (busy || !batch.length) return
    setBusy(true)
    let current = summaryOrder ?? order
    for (const [index, job] of batch.entries()) {
      const { file, operationId } = job
      const invalid = validate(file)
      if (invalid) {
        setFailures((prev) => [
          ...prev,
          { ...job, message: invalid, retry: false },
        ])
        continue
      }
      setProgress(`Adjuntando ${file.name}…`)
      try {
        if (retry && !summaryOrder) {
          current = { ...current, quotations: await listQuotations(id) }
          onChange(current)
        }
        const result = await uploadQuotation(id, file, operationId)
        if (!current.quotations.some((q) => q.id === result.id)) {
          current = { ...current, quotations: [...current.quotations, result] }
          if (summaryOrder) setSummaryOrder(current)
          else onChange(current)
        }
        setUploaded((prev) => [...prev, result])
        setFailures((prev) =>
          prev.filter((item) => item.operationId !== operationId),
        )
      } catch (error) {
        const status = error instanceof ApiError ? error.status : 0
        let message = errorMessage(error)
        const uncertain = job.uncertain || !status || status >= 500
        if (status === 409) {
          try {
            current = await getOdc(id)
            if (
              current.status !== 'BORRADOR' &&
              current.status !== 'RECHAZADA'
            ) {
              // Propagating this state unmounts the editor. Keep the batch until dismissal.
              setSummaryOrder(current)
              setFailures((prev) => [
                ...prev.filter((item) => item.operationId !== operationId),
                ...batch.slice(index).map((item, offset) => ({
                  ...item,
                  retry: !!item.uncertain,
                  message: item.uncertain
                    ? message
                    : offset === 0
                      ? 'No se adjuntó. La orden ya no admite cambios.'
                      : 'No procesado porque la orden ya no admite cambios.',
                })),
              ])
              break
            }
            if (summaryOrder) setSummaryOrder(current)
            else onChange(current)
          } catch {
            message += ' No pudimos actualizar la orden. Recarga la página.'
          }
        }
        setFailures((prev) => [
          ...prev.filter((item) => item.operationId !== operationId),
          {
            ...job,
            message,
            retry: uncertain || status === 409,
            uncertain,
          },
        ])
      }
    }
    setProgress('')
    setBusy(false)
  }

  async function remove(document: Quotation) {
    if (busy) return
    setBusy(true)
    setRemoveError('')
    let failure: unknown
    try {
      await removeQuotation(id, document.id)
    } catch (error) {
      failure = error
    }
    try {
      const current =
        failure instanceof ApiError && failure.status === 409
          ? await getOdc(id)
          : { ...order, quotations: await listQuotations(id) }
      onChange(current)
      if (current.quotations.some((q) => q.id === document.id)) {
        if (current.status !== 'BORRADOR' && current.status !== 'RECHAZADA') {
          toast.add({
            type: 'error',
            title: 'No se pudo retirar la cotización',
            description: document.name,
          })
        }
        setRemoveError(`${document.name}: ${errorMessage(failure)}`)
      }
    } catch {
      if (!failure)
        onChange({
          ...order,
          quotations: order.quotations.filter((q) => q.id !== document.id),
        })
      setRemoveError(
        `${document.name}: No pudimos actualizar la lista. Recarga la página.`,
      )
    } finally {
      setBusy(false)
    }
  }

  const alerts = failures.map((item) => (
    <div
      key={item.operationId}
      className="flex flex-wrap items-center gap-2 rounded-card bg-destructive/5 p-3"
    >
      <p
        role="alert"
        className="min-w-0 flex-1 basis-48 wrap-anywhere text-destructive"
      >
        <strong>{item.file.name}</strong> · {item.message}
      </p>
      {item.retry && (!summaryOrder || item.uncertain) && (
        <Button
          type="button"
          variant="outline"
          className="min-h-11"
          disabled={busy}
          aria-label={`Reintentar ${item.file.name}`}
          onClick={() => void upload([item], true)}
        >
          Reintentar
        </Button>
      )}
    </div>
  ))

  if (summaryOrder) {
    const dismiss = () => {
      if (busy) return
      setSummaryOrder(null)
      onChange(summaryOrder)
    }

    return (
      <Dialog
        open
        onOpenChange={(open) => {
          if (!open) dismiss()
        }}
      >
        <DialogContent
          showCloseButton={false}
          className="max-h-[85dvh] overflow-y-auto"
        >
          <DialogTitle>Resultado de las cotizaciones</DialogTitle>
          <DialogDescription>
            La orden cambió de estado. Revisa el resultado de cada archivo antes
            de continuar.
          </DialogDescription>
          <div aria-live="polite" className="min-w-0 space-y-2 wrap-anywhere">
            {progress}
            {uploaded.map((item) => (
              <p key={item.id}>
                <strong>{item.name}</strong> · Adjuntada
              </p>
            ))}
            {alerts}
          </div>
          <Button
            type="button"
            disabled={busy}
            onClick={dismiss}
          >
            Ver orden
          </Button>
        </DialogContent>
      </Dialog>
    )
  }

  return (
    <section className="min-w-0 space-y-3 border-t pt-4 text-sm">
      <Label htmlFor="quotations">Añadir cotizaciones (opcional)</Label>
      <p id="quotation-help" className="text-muted-foreground">
        Selecciona uno o varios archivos PDF, JPG o PNG de hasta 10 MB cada uno.
        Se adjuntan sin guardar otros cambios.
      </p>
      <Input
        id="quotations"
        type="file"
        multiple
        accept="application/pdf,image/jpeg,image/png"
        className="h-11 py-2 text-xs file:mr-2 file:text-xs sm:text-sm sm:file:text-sm"
        disabled={busy}
        aria-describedby="quotation-help"
        onChange={(event) => {
          const files = Array.from(event.currentTarget.files ?? [])
          event.currentTarget.value = ''
          setUploaded([])
          setFailures((prev) => prev.filter((item) => item.retry))
          void upload(
            files.map((file) => ({ file, operationId: crypto.randomUUID() })),
          )
        }}
      />
      <div aria-live="polite" className="wrap-anywhere">
        {progress}
        <QuotationList
          id={id}
          quotations={order.quotations}
          remove={remove}
          busy={busy}
          uploaded={uploaded.map((item) => item.id)}
        />
      </div>
      {removeError && (
        <p role="alert" className="wrap-anywhere text-destructive">
          {removeError}
        </p>
      )}
      {alerts}
    </section>
  )
}
