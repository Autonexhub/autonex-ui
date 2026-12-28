import { useEffect, useId, useRef, useState, type ComponentProps, type MouseEvent, type ReactNode } from "react"
import { PencilSimpleIcon } from "@phosphor-icons/react"
import { formatNumber, parseNumber } from "../../lib/format"
import { retype } from "../../lib/retype"
import { cn } from "../../lib/utils"
import { Button } from "../ui/button"
import { FieldError } from "../ui/field"
import { Input } from "../ui/input"
import { Tooltip, TooltipContent, TooltipTrigger } from "../ui/tooltip"
import { inlinePickerClass } from "./picker-trigger"

export interface EditableTextLabels {
  /** Si falla sin decir por qué. */
  error: string
  /** Con `type="number"`, lo escrito no es un número. */
  number: string
}

export const DEFAULT_EDITABLE_TEXT_LABELS: EditableTextLabels = {
  error: "No se ha podido guardar. Vuelve a intentarlo.",
  number: "Escribe un número, como 1250,50.",
}

export interface EditableTextProps extends Pick<ComponentProps<"input">, "placeholder" | "maxLength" | "autoComplete"> {
  value: string | null
  /** Un número (`number`) se escribe como se lee, «1.250,50», y se recibe y se guarda como «1250.5». */
  type?: "text" | "email" | "tel" | "url" | "number"
  /** Recibe lo escrito, o `null` si se ha vaciado. Si falla, el mensaje de su error sale debajo y se puede corregir. Sin él, solo se lee. */
  onSave?: (value: string | null) => void | Promise<unknown>
  /** Qué se cambia: «Cambiar el nombre». */
  ariaLabel: string
  /** Cómo se lee, si no es tal cual: con su moneda, en un enlace. */
  children?: ReactNode
  /** Lo cambia un lápiz a su lado: para un teléfono o un correo, que al pulsarlos llevan a otro sitio. */
  pencil?: boolean
  /** No puede quedarse vacío: si se vacía, vuelve el que había. */
  required?: boolean
  emptyLabel?: string
  /** Solo para colocarlo. */
  className?: string
  labels?: Partial<EditableTextLabels>
}

/**
 * Un texto que se cambia en su sitio, como `PropSelect` con lo que se elige: al pulsarlo se escribe ahí mismo. Se guarda con
 * Intro o al salir, y Escape lo deja como estaba. Toma la letra de donde está, también la de un título.
 */
export function EditableText({
  value,
  type = "text",
  onSave,
  ariaLabel,
  children,
  pencil = false,
  required = false,
  emptyLabel = "—",
  className,
  labels,
  ...input
}: EditableTextProps) {
  const l = { ...DEFAULT_EDITABLE_TEXT_LABELS, ...labels }
  const id = useId()
  const field = useRef<HTMLInputElement>(null)
  const trigger = useRef<HTMLButtonElement>(null)
  const refocus = useRef(false)
  const [draft, setDraft] = useState<string | null>(null)
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const editing = draft !== null

  useEffect(() => {
    if (!editing) {
      if (refocus.current) trigger.current?.focus()
      refocus.current = false
      return
    }
    // En una ventana, Escape deja el texto como estaba y no la cierra.
    const hold = (e: KeyboardEvent) => {
      if (e.key === "Escape" && e.target === field.current) e.preventDefault()
    }
    window.addEventListener("keydown", hold, true)
    return () => window.removeEventListener("keydown", hold, true)
  }, [editing])

  const number = type === "number"
  const saved = value?.trim() || null
  const written = number && saved ? formatNumber(Number(saved), { maximumFractionDigits: 6 }) : (saved ?? "")
  const open = (e: MouseEvent) => {
    // Dentro de una fila pulsable, no pulsa la fila.
    e.stopPropagation()
    setDraft(written)
  }
  const close = () => {
    // Si no se ha ido a otro sitio, el foco vuelve al dato.
    refocus.current = document.activeElement === field.current
    setDraft(null)
    setError(null)
  }
  const save = async () => {
    if (saving) return
    let next = draft?.trim() || null
    if ((next ?? "") === written || (required && !next)) return close()
    if (number && next) {
      const read = parseNumber(next)
      if (read === null) return setError(l.number)
      next = String(read)
      if (read === Number(saved)) return close()
    }
    setSaving(true)
    try {
      await onSave?.(next)
      close()
    } catch (reason) {
      setError(reason instanceof Error && reason.message ? reason.message : l.error)
    } finally {
      setSaving(false)
    }
  }

  if (editing) {
    return (
      <span className={cn("flex min-w-0 flex-col gap-1", className)} onClick={(e) => e.stopPropagation()}>
        <Input
          {...input}
          // El campo de números del navegador lee la coma según su idioma: en inglés, «990,5» serían 9905.
          type={number ? "text" : type}
          inputMode={number ? "decimal" : undefined}
          ref={field}
          autoFocus
          value={draft}
          readOnly={saving}
          aria-label={ariaLabel}
          aria-busy={saving || undefined}
          aria-invalid={error !== null || undefined}
          aria-describedby={error !== null ? id : undefined}
          onFocus={(e) => e.currentTarget.select()}
          onChange={(e) => {
            setDraft(number ? retype(draft, e.target) : e.target.value)
            setError(null)
          }}
          onBlur={() => {
            // Al ir a otra ventana el navegador también avisa, pero el campo sigue siendo el que tiene el foco.
            if (document.activeElement !== field.current && error === null) void save()
          }}
          onKeyDown={(e) => {
            if (e.nativeEvent.isComposing) return
            if (e.key === "Escape") close()
            if (e.key === "Enter") {
              // No envía el formulario en el que esté.
              e.preventDefault()
              void save()
            }
          }}
          // El texto se queda donde estaba, con su letra; en el móvil, de 16 px como poco: con menos, el iPhone acerca la página.
          className={cn(
            "-mx-2 -my-0.75 field-sizing-content h-auto w-auto max-w-[calc(100%+1rem)] rounded-2xl px-[calc(--spacing(2)-1px)] text-[length:max(1em,1rem)] aria-busy:opacity-50 md:text-[length:inherit]",
            saved ? "min-w-12" : "min-w-24",
          )}
        />
        {error !== null && <FieldError id={id}>{error}</FieldError>}
      </span>
    )
  }

  const empty = !saved
  const shown = empty ? <span className="text-muted-foreground">{emptyLabel}</span> : (children ?? value)
  if (!onSave) return shown
  if (pencil && !empty) {
    return (
      <>
        {shown}
        <Tooltip>
          <TooltipTrigger asChild>
            <Button ref={trigger} variant="ghost" size="icon-sm" aria-label={ariaLabel} onClick={open}>
              <PencilSimpleIcon />
            </Button>
          </TooltipTrigger>
          <TooltipContent>{ariaLabel}</TooltipContent>
        </Tooltip>
      </>
    )
  }
  return (
    <>
      <button
        ref={trigger}
        type="button"
        aria-label={empty ? ariaLabel : undefined}
        aria-describedby={empty ? undefined : id}
        onClick={open}
        className={cn(inlinePickerClass, "rounded-2xl text-clip whitespace-normal wrap-anywhere", className)}
      >
        {shown}
      </button>
      {!empty && <span id={id} hidden>{ariaLabel}</span>}
    </>
  )
}
