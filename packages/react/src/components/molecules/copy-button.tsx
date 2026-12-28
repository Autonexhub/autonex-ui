import { useEffect, useState, type ComponentProps } from "react"
import { CheckIcon, CopyIcon, WarningCircleIcon } from "@phosphor-icons/react"
import { cn } from "../../lib/utils"
import { Button } from "../ui/button"
import { InputGroupButton } from "../ui/input-group"
import { Tooltip, TooltipContent, TooltipTrigger } from "../ui/tooltip"

export interface CopyButtonLabels {
  copy: string
  copied: string
  failed: string
}

export const DEFAULT_COPY_BUTTON_LABELS: CopyButtonLabels = {
  copy: "Copiar",
  copied: "Copiado",
  failed: "No se ha podido copiar",
}

export interface CopyButtonProps extends Omit<ComponentProps<typeof Button>, "value" | "asChild" | "type" | "aria-label"> {
  /** Lo que se copia. */
  value: string
  /** Qué copia: «Copiar el enlace». Sale en el globo. Si el texto va a la vista, va dentro del botón. */
  label?: string
  labels?: Partial<CopyButtonLabels>
}

/** Lo que tarda en volver a ofrecer copiar, como `CodeBlockCopyButton`. */
const SAID_MS = 2000

/**
 * Copia un dato y lo dice en el mismo sitio, sin aviso abajo. Junto al dato, solo el icono; dentro de un campo, con
 * `size="icon-xs"`; y con un texto dentro, un botón como los demás.
 */
export function CopyButton({ value, label, labels, children, variant = children ? "outline" : "ghost", size = children ? "default" : "icon-sm", onClick, ...props }: CopyButtonProps) {
  const l = { ...DEFAULT_COPY_BUTTON_LABELS, ...labels }
  const [result, setResult] = useState<"copied" | "failed" | null>(null)
  const [near, setNear] = useState(false)

  useEffect(() => {
    if (!result) return
    const wait = setTimeout(() => setResult(null), SAID_MS)
    return () => clearTimeout(wait)
  }, [result])

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(value)
      setResult("copied")
    } catch {
      setResult("failed")
    }
  }

  // Con el texto a la vista lo dice el propio botón, y el globo solo sale si falla.
  const open = children ? result === "failed" : near || result !== null
  const text = result ? l[result] : (label ?? l.copy)
  // Al cerrarse, el globo se va con lo último que dijo.
  const [said, setSaid] = useState(text)
  if (open && said !== text) setSaid(text)

  const button: Omit<ComponentProps<typeof Button>, "size"> = {
    type: "button",
    variant,
    "aria-label": children ? undefined : text,
    ...props,
    // El globo de Radix se cierra al pulsar, y aquí es cuando tiene algo que decir.
    onPointerDown: (event) => event.preventDefault(),
    onClick: (event) => {
      onClick?.(event)
      event.preventDefault()
      void copy()
    },
  }
  const copied = result === "copied"
  const inside = (
    <>
      {result === "failed" ? (
        <WarningCircleIcon weight="fill" data-icon={children ? "inline-start" : undefined} className="text-destructive" />
      ) : copied ? (
        <CheckIcon data-icon={children ? "inline-start" : undefined} />
      ) : (
        <CopyIcon data-icon={children ? "inline-start" : undefined} />
      )}
      {children && (
        // Los dos textos en el mismo hueco: el botón no cambia de ancho.
        <span className="grid text-start *:[grid-area:1/1]">
          <span aria-hidden={copied} className={cn(copied && "invisible")}>
            {children}
          </span>
          <span aria-hidden={!copied} className={cn(!copied && "invisible")}>
            {l.copied}
          </span>
        </span>
      )}
    </>
  )

  return (
    <>
      <Tooltip open={open} onOpenChange={setNear}>
        <TooltipTrigger asChild>
          {size === "icon-xs" ? (
            <InputGroupButton size="icon-xs" {...button}>
              {inside}
            </InputGroupButton>
          ) : (
            <Button size={size} {...button}>
              {inside}
            </Button>
          )}
        </TooltipTrigger>
        <TooltipContent onPointerDownOutside={(event) => event.preventDefault()}>{said}</TooltipContent>
      </Tooltip>
      <span role="status" className="sr-only">
        {result && l[result]}
      </span>
    </>
  )
}
