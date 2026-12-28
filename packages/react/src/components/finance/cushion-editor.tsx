import { useEffect, useState, type ReactNode } from "react";
import { Button } from "../ui/button";
import { Field, FieldError } from "../ui/field";
import { InputGroup, InputGroupAddon, InputGroupInput } from "../ui/input-group";
import { Popover, PopoverContent, PopoverDescription, PopoverHeader, PopoverTitle, PopoverTrigger } from "../ui/popover";
import { parseCushion } from "./finance-data";
import { retype } from "../../lib/retype";
import { centsToEurosText, tidyEuros } from "./form-inputs";

export interface CushionEditorLabels {
  title: string;
  description: string;
  error: string;
  saveError: string;
  cancel: string;
  save: string;
  saving: string;
}

export const DEFAULT_CUSHION_EDITOR_LABELS: CushionEditorLabels = {
  title: "Colchón mínimo de caja",
  description: "Si el saldo previsto baja de aquí, se marca. Vale para Tesorería, Resumen y Previsión.",
  error: "Importe no válido (ej.: 5.000)",
  saveError: "No se ha podido guardar. Inténtalo de nuevo.",
  cancel: "Cancelar",
  save: "Guardar",
  saving: "Guardando…",
};

/** Edita el colchón mínimo al lado de lo que cambia: en el gráfico de caja o en las hipótesis del plan. */
export function CushionEditor({
  cushionCents,
  onSave,
  children,
  open,
  onOpenChange,
  labels: labelsProp,
}: {
  cushionCents: number;
  /** Si falla, sigue abierto con lo escrito y lo dice. */
  onSave: (cents: number) => Promise<unknown> | void;
  /** Lo que lo abre: un botón con el importe o «Editar». */
  children: ReactNode;
  open?: boolean;
  onOpenChange?: (open: boolean) => void;
  labels?: Partial<CushionEditorLabels>;
}) {
  const labels = { ...DEFAULT_CUSHION_EDITOR_LABELS, ...labelsProp };
  const [inner, setInner] = useState(false);
  const isOpen = open ?? inner;
  const setOpen = onOpenChange ?? setInner;
  const [text, setText] = useState(centsToEurosText(cushionCents));
  const [saving, setSaving] = useState(false);
  const [failed, setFailed] = useState(false);
  const write = (next: string) => {
    setText(next);
    setFailed(false);
  };
  useEffect(() => {
    if (isOpen) write(centsToEurosText(cushionCents));
  }, [isOpen, cushionCents]);
  const cents = parseCushion(text);
  const error = cents === null ? labels.error : failed ? labels.saveError : null;

  const save = async () => {
    if (cents === null) return;
    setSaving(true);
    setFailed(false);
    try {
      await onSave(cents);
      setOpen(false);
    } catch {
      setFailed(true);
    } finally {
      setSaving(false);
    }
  };

  return (
    <Popover open={isOpen} onOpenChange={setOpen}>
      <PopoverTrigger asChild>{children}</PopoverTrigger>
      <PopoverContent className="w-72" align="end">
        <form
          className="flex flex-col gap-4"
          onSubmit={(e) => {
            e.preventDefault();
            void save();
          }}
        >
          <PopoverHeader>
            <PopoverTitle>{labels.title}</PopoverTitle>
            <PopoverDescription>{labels.description}</PopoverDescription>
          </PopoverHeader>
          <Field data-invalid={cents === null || undefined}>
            <InputGroup>
              <InputGroupInput
                autoFocus
                inputMode="decimal"
                aria-label={labels.title}
                value={text}
                onChange={(e) => write(retype(text, e.target, ".,"))}
                onBlur={() => setText(tidyEuros)}
                aria-invalid={cents === null || undefined}
              />
              <InputGroupAddon align="inline-end">€</InputGroupAddon>
            </InputGroup>
            {error && <FieldError>{error}</FieldError>}
          </Field>
          <div className="flex justify-end gap-2">
            <Button type="button" variant="outline" size="sm" onClick={() => setOpen(false)}>
              {labels.cancel}
            </Button>
            <Button type="submit" size="sm" disabled={cents === null || saving}>
              {saving ? labels.saving : labels.save}
            </Button>
          </div>
        </form>
      </PopoverContent>
    </Popover>
  );
}
