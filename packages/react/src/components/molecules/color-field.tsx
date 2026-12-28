import type { ComponentProps } from "react"
import { InputGroup, InputGroupAddon, InputGroupInput } from "../ui/input-group"

export interface ColorFieldLabels {
  /** La muestra, que abre el selector del navegador. */
  pick: string
}

export const DEFAULT_COLOR_FIELD_LABELS: ColorFieldLabels = { pick: "Elegir un color" }

export interface ColorFieldProps extends Pick<ComponentProps<"input">, "id" | "disabled" | "aria-label" | "aria-invalid" | "aria-describedby"> {
  /** En hexadecimal, o vacío. */
  value: string
  onChange: (color: string) => void
  /** El que se usa si se deja vacío: sale en gris y en la muestra. */
  placeholder?: string
  /** Solo para colocarlo. */
  className?: string
  labels?: Partial<ColorFieldLabels>
}

/** «ABC» y «#aabbcc» son el mismo color: siempre entero, en minúsculas y con su almohadilla. */
function toHex(text: string): string | null {
  const code = /^#?([0-9a-f]{3}|[0-9a-f]{6})$/i.exec(text.trim())?.[1].toLowerCase()
  return code ? `#${code.length === 3 ? code.replace(/./g, "$&$&") : code}` : null
}

/** Un color cualquiera, el de una marca: se escribe su código o se elige en la muestra. */
export function ColorField({ value, onChange, placeholder = "#000000", disabled, className, labels, ...props }: ColorFieldProps) {
  const { pick } = { ...DEFAULT_COLOR_FIELD_LABELS, ...labels }
  const hex = toHex(value)
  return (
    <InputGroup className={className}>
      <InputGroupInput
        {...props}
        value={value}
        placeholder={placeholder}
        disabled={disabled}
        maxLength={16}
        spellCheck={false}
        autoComplete="off"
        onChange={(e) => onChange(e.target.value)}
        onBlur={() => hex && hex !== value && onChange(hex)}
      />
      <InputGroupAddon>
        <input
          type="color"
          aria-label={pick}
          value={hex ?? toHex(placeholder) ?? "#000000"}
          disabled={disabled}
          onChange={(e) => onChange(e.target.value)}
          // Lo que rodea al campo le da el foco, y aquí cerraría el selector.
          onClick={(e) => e.stopPropagation()}
          className="size-5 cursor-pointer appearance-none rounded-full border-0 bg-transparent p-0 ring-1 ring-border outline-none focus-visible:ring-3 focus-visible:ring-ring/50 disabled:cursor-default [&::-moz-color-swatch]:rounded-full [&::-moz-color-swatch]:border-0 [&::-webkit-color-swatch]:rounded-full [&::-webkit-color-swatch]:border-0 [&::-webkit-color-swatch-wrapper]:p-0"
        />
      </InputGroupAddon>
    </InputGroup>
  )
}
