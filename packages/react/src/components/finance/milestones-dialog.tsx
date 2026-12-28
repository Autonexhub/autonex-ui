import { useEffect, useId, useState } from "react";
import { Plus, Trash } from "@phosphor-icons/react";
import { cn } from "../../lib/utils";
import { Button } from "../ui/button";
import { Field, FieldError, FieldGroup, FieldLabel } from "../ui/field";
import { InputGroup, InputGroupAddon, InputGroupInput } from "../ui/input-group";
import { Select, SelectContent, SelectGroup, SelectItem, SelectTrigger, SelectValue } from "../ui/select";
import { Sheet, SheetContent, SheetDescription, SheetFooter, SheetHeader, SheetTitle } from "../ui/sheet";
import { useUnsavedChanges, type UnsavedChangesLabels } from "../molecules/unsaved-changes";
import { milestonesError, milestonesServerError } from "./forecast-view";
import { retype } from "../../lib/retype";
import { centsToEurosText, monthChoices, tidyEuros } from "./form-inputs";
import { capFirst, formatMonthAxis, formatMonthLong, parseEurosToCents } from "./format";
import type { PlanMilestone } from "./types";

export interface MilestonesDialogLabels {
  title: string;
  description: string;
  month: string;
  arr: string;
  monthN: (n: number) => string;
  arrN: (n: number) => string;
  remove: (n: number) => string;
  add: string;
  save: string;
  cancel: string;
  saving: string;
  close: string;
  errors: {
    count: string;
    months: string;
    arr: string;
    /** «Importe no válido en octubre de 2026.» */
    amount: (month: string) => string;
    server: string;
  };
  /** La pregunta al salir con algo cambiado. */
  unsaved: Partial<UnsavedChangesLabels>;
}

export const DEFAULT_MILESTONES_DIALOG_LABELS: MilestonesDialogLabels = {
  title: "Hitos del plan",
  description: "Lo que se quiere ingresar al año a final de cada mes. Se guardan por orden de mes y cada uno tiene que ser mayor que el anterior.",
  month: "Mes",
  arr: "Ingreso anual",
  monthN: (n) => `Mes del hito ${n}`,
  arrN: (n) => `Ingreso anual del hito ${n}`,
  remove: (n) => `Quitar el hito ${n}`,
  add: "Añadir hito",
  save: "Guardar hitos",
  cancel: "Cancelar",
  saving: "Guardando…",
  close: "Cerrar",
  errors: {
    count: "Hace falta entre 1 y 24 hitos.",
    months: "Hay dos hitos en el mismo mes.",
    arr: "El ingreso tiene que ser mayor que 0 y subir de un hito al siguiente.",
    amount: (month) => `Importe no válido en ${month}.`,
    server: "No se han podido guardar los hitos. Inténtalo de nuevo.",
  },
  unsaved: {},
};

type Draft = { month: string; arr: string; label?: string | null };
const MAX_CENTS = 100_000_000_000;
const draftsOf = (milestones: PlanMilestone[]): Draft[] => milestones.map((m) => ({ month: m.month, arr: centsToEurosText(m.arr_cents), label: m.label ?? null }));

/**
 * Los hitos del plan, en un panel: un mes y lo que se quiere ingresar al año en cada fila. Lo que falle sale encima de los
 * botones, y al salir con algo cambiado pregunta.
 */
export function MilestonesDialog({
  open,
  onOpenChange,
  milestones,
  onSubmit,
  labels: labelsProp,
}: {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  milestones: PlanMilestone[];
  onSubmit: (rows: PlanMilestone[]) => Promise<unknown>;
  labels?: Partial<MilestonesDialogLabels>;
}) {
  const labels: MilestonesDialogLabels = { ...DEFAULT_MILESTONES_DIALOG_LABELS, ...labelsProp, errors: { ...DEFAULT_MILESTONES_DIALOG_LABELS.errors, ...labelsProp?.errors } };
  const id = useId();
  const [rows, setRows] = useState<Draft[]>([]);
  const [error, setError] = useState<string | null>(null);
  const [pending, setPending] = useState(false);

  useEffect(() => {
    if (!open) return;
    setRows(draftsOf(milestones));
    setError(null);
  }, [open, milestones]);

  const dirty = JSON.stringify(rows) !== JSON.stringify(draftsOf(milestones));
  const { tryClose, question } = useUnsavedChanges(open && dirty, () => onOpenChange(false), labels.unsaved);
  const set = (i: number, d: Partial<Draft>) => setRows((r) => r.map((x, j) => (j === i ? { ...x, ...d } : x)));

  const submit = async () => {
    const parsed: PlanMilestone[] = [];
    for (const r of rows) {
      const p = parseEurosToCents(r.arr.trim().replace(/[\s€]/g, ""), MAX_CENTS);
      if (p.error) {
        setError(labels.errors.amount(formatMonthLong(r.month)));
        return;
      }
      parsed.push({ month: r.month, arr_cents: p.cents, ...(r.label ? { label: r.label } : {}) });
    }
    parsed.sort((a, b) => a.month.localeCompare(b.month));
    const err = milestonesError(parsed);
    if (err) {
      setError(labels.errors[err]);
      return;
    }
    setPending(true);
    setError(null);
    try {
      await onSubmit(parsed);
      onOpenChange(false);
    } catch (e) {
      setError(labels.errors[milestonesServerError((e as Error).message ?? "")]);
    } finally {
      setPending(false);
    }
  };

  const last = rows[rows.length - 1]?.month;
  return (
    <>
      <Sheet open={open} onOpenChange={(o) => !o && !pending && tryClose()} modal={false}>
        <SheetContent inline showCloseButton={!pending} closeLabel={labels.close} data-testid="milestones-dialog">
          <SheetHeader>
            <SheetTitle>{labels.title}</SheetTitle>
            <SheetDescription>{labels.description}</SheetDescription>
          </SheetHeader>
          <form
            noValidate
            className="flex min-h-0 flex-1 flex-col"
            onSubmit={(e) => {
              e.preventDefault();
              void submit();
            }}
          >
            <div className="relative flex min-h-0 flex-1 flex-col gap-4 overflow-y-auto p-6">
              <FieldGroup className="gap-4">
                {rows.map((r, i) => (
                  // Si no cabe todo en una línea, el importe baja a la suya.
                  <div key={i} className={cn("grid grid-cols-[1fr_auto] items-end gap-x-2 @2xs/field-group:grid-cols-[2fr_3fr_auto]", i === 0 ? "gap-y-4" : "gap-y-2")}>
                    <Field>
                      {i === 0 && <FieldLabel htmlFor={`${id}-month-0`}>{labels.month}</FieldLabel>}
                      <Select value={r.month} onValueChange={(v) => set(i, { month: v })}>
                        <SelectTrigger id={`${id}-month-${i}`} aria-label={labels.monthN(i + 1)}>
                          <SelectValue />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectGroup>
                            {monthChoices([r.month]).map((m) => (
                              <SelectItem key={m} value={m}>
                                {capFirst(formatMonthAxis(m))}
                              </SelectItem>
                            ))}
                          </SelectGroup>
                        </SelectContent>
                      </Select>
                    </Field>
                    <Field className="@max-2xs/field-group:col-span-2 @max-2xs/field-group:row-start-2">
                      {i === 0 && <FieldLabel htmlFor={`${id}-arr-0`}>{labels.arr}</FieldLabel>}
                      <InputGroup>
                        <InputGroupInput
                          id={`${id}-arr-${i}`}
                          inputMode="decimal"
                          className="text-right tabular-nums"
                          aria-label={labels.arrN(i + 1)}
                          value={r.arr}
                          onChange={(e) => set(i, { arr: retype(r.arr, e.target, ".,") })}
                          onBlur={() => set(i, { arr: tidyEuros(r.arr) })}
                        />
                        <InputGroupAddon align="inline-end">€</InputGroupAddon>
                      </InputGroup>
                    </Field>
                    <Button
                      type="button"
                      variant="ghost"
                      size="icon"
                      disabled={rows.length <= 1}
                      onClick={() => setRows((x) => x.filter((_, j) => j !== i))}
                      aria-label={labels.remove(i + 1)}
                    >
                      <Trash />
                    </Button>
                  </div>
                ))}
              </FieldGroup>
              <Button
                type="button"
                variant="outline"
                size="sm"
                className="self-start"
                disabled={rows.length >= 24}
                onClick={() => {
                  const next = monthChoices().find((m) => !last || m > last) ?? last ?? "";
                  setRows((x) => [...x, { month: next, arr: "" }]);
                }}
              >
                <Plus data-icon="inline-start" />
                {labels.add}
              </Button>
            </div>
            <SheetFooter className="flex-wrap">
              {error && <FieldError className="basis-full">{error}</FieldError>}
              <Button type="button" variant="outline" onClick={tryClose} disabled={pending}>
                {labels.cancel}
              </Button>
              <Button type="submit" disabled={pending}>
                {pending ? labels.saving : labels.save}
              </Button>
            </SheetFooter>
          </form>
        </SheetContent>
      </Sheet>
      {question}
    </>
  );
}
