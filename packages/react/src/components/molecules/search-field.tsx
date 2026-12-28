import type { Ref } from "react";
import { Combobox, ComboboxContent, ComboboxEmpty, ComboboxInput, ComboboxItem, ComboboxList } from "../ui/combobox";

export interface SearchFieldOption {
  value: string;
  label: string;
  /** Lo que ayuda a elegirla, o por qué no se puede: en gris, al final. */
  hint?: string;
  disabled?: boolean;
}

export interface SearchFieldProps {
  options: SearchFieldOption[];
  /** `null` o vacío: nada elegido. */
  value: string | null;
  /** El valor elegido, o vacío al quitarlo. */
  onChange: (value: string) => void;
  placeholder?: string;
  /** Deja quitar lo elegido. */
  clearable?: boolean;
  clearLabel?: string;
  /** Lo que se lee cuando la búsqueda no encuentra nada. */
  emptyText?: string;
  disabled?: boolean;
  id?: string;
  ref?: Ref<HTMLInputElement>;
  "aria-label"?: string;
  "aria-describedby"?: string;
  "aria-invalid"?: boolean;
}

/** Elegir de una lista larga escribiendo, en un formulario: `Combobox` con todo en su sitio. Con pocas opciones, `Select`. */
export function SearchField({
  options, value, onChange, placeholder, clearable = false, clearLabel, emptyText = "Sin resultados", disabled = false, ...input
}: SearchFieldProps) {
  return (
    <Combobox
      items={options}
      value={options.find((o) => o.value === value) ?? null}
      onValueChange={(o: SearchFieldOption | null) => onChange(o?.value ?? "")}
      disabled={disabled}
      autoHighlight
    >
      <ComboboxInput placeholder={placeholder} showClear={clearable} clearLabel={clearLabel} disabled={disabled} {...input} />
      <ComboboxContent>
        <ComboboxEmpty>{emptyText}</ComboboxEmpty>
        <ComboboxList>
          {(o: SearchFieldOption) => (
            <ComboboxItem key={o.value} value={o} disabled={o.disabled}>
              <span className="min-w-0 flex-1 truncate">{o.label}</span>
              {o.hint && <span className="text-xs text-muted-foreground">{o.hint}</span>}
            </ComboboxItem>
          )}
        </ComboboxList>
      </ComboboxContent>
    </Combobox>
  );
}
