import { useEffect, useRef, useState } from "react";
import { flushSync } from "react-dom";
import { useUnsavedChanges, type UnsavedChangesLabels } from "../molecules/unsaved-changes";
import { Button } from "../ui/button";
import { Field, FieldContent, FieldDescription, FieldError, FieldGroup, FieldLabel, FieldLegend, FieldSeparator, FieldSet } from "../ui/field";
import { Input } from "../ui/input";
import { InputGroup, InputGroupAddon, InputGroupInput } from "../ui/input-group";
import { Select, SelectContent, SelectGroup, SelectItem, SelectTrigger, SelectValue } from "../ui/select";
import { Sheet, SheetContent, SheetDescription, SheetFooter, SheetHeader, SheetTitle } from "../ui/sheet";
import { Switch } from "../ui/switch";
import { Textarea } from "../ui/textarea";
import { ToggleGroup, ToggleGroupItem } from "../ui/toggle-group";
import { DEFAULT_COST_CATEGORY_LABELS, DEFAULT_FREQUENCY_LABELS } from "./fixed-costs";
import { retype } from "../../lib/retype";
import { bpToPercentText, centsToEurosText, currentMonth, monthChoices, parseIntInRange, parsePercentToBp, tidyEuros } from "./form-inputs";
import { formatMoneyCents } from "../../lib/format";
import { capFirst, formatMonthLong, parseEurosToCents, type EurosInputError } from "./format";
import { getLocale } from "../../lib/locale";
import {
  COST_CATEGORIES,
  RECURRING_FREQUENCIES,
  type CostCategory,
  type RecurringCost,
  type RecurringCostInput,
  type RecurringFrequency,
} from "./types";

export interface RecurringCostDialogLabels {
  addTitle: string;
  editTitle: string;
  description: string;
  /** Los tres apartados del formulario. */
  what: string;
  howMuch: string;
  when: string;
  name: string;
  namePlaceholder: string;
  nameRequired: string;
  category: string;
  categories: Record<CostCategory, string>;
  categoryHints: Record<CostCategory, string>;
  amount: string;
  amountDesc: string;
  amountPlaceholder: string;
  amountError: Record<EurosInputError, string>;
  vat: string;
  vatDesc: string;
  vatError: string;
  frequency: string;
  frequencies: Record<RecurringFrequency, string>;
  day: string;
  dayDesc: string;
  dayError: string;
  months: string;
  monthsDesc: string;
  monthsRequired: string;
  start: string;
  end: string;
  endNone: string;
  endBeforeStart: string;
  active: string;
  activeDesc: string;
  notes: string;
  notesPlaceholder: string;
  cancel: string;
  save: string;
  saving: string;
  /** Cuando no se ha podido guardar y no es culpa de ningún campo. */
  saveError: string;
  close: string;
  /** La pregunta al salir con algo escrito. */
  unsaved: Partial<UnsavedChangesLabels>;
}

export const DEFAULT_RECURRING_COST_DIALOG_LABELS: RecurringCostDialogLabels = {
  addTitle: "Nuevo coste fijo",
  editTitle: "Editar coste fijo",
  description: "Es un supuesto: cuenta para la previsión de caja, no para la cuenta de resultados.",
  what: "Qué es",
  howMuch: "Cuánto",
  when: "Cuándo se paga",
  name: "Nombre",
  namePlaceholder: "Ej.: Nómina de Javier",
  nameRequired: "Pon un nombre",
  category: "Categoría",
  categories: DEFAULT_COST_CATEGORY_LABELS,
  categoryHints: {
    cogs_saas: "IA, voz, telefonía e infraestructura: lo que cuesta servir las suscripciones",
    cogs_servicios: "Coste directo de implantaciones y desarrollos",
    comercial: "Publicidad, herramientas y viajes comerciales",
    id: "I+D, incluidas las APIs de las demos",
    general: "Gestoría, software de oficina, seguros, bancos",
    personal: "Nóminas, Seguridad Social y autónomos",
    tributos: "Impuestos y tasas (no el IVA)",
    financiero: "Intereses y comisiones de préstamos",
    otros: "Amortizaciones y lo demás",
  },
  amount: "Importe sin IVA",
  amountDesc: "Lo que se paga cada vez, sin IVA.",
  amountPlaceholder: "1.250,00",
  amountError: {
    empty: "Pon el importe",
    format: "Escribe el importe como 1.250,50",
    decimals: "Como mucho dos decimales",
    notPositive: "El importe tiene que ser mayor que 0",
    tooBig: "El importe es demasiado alto",
  },
  vat: "IVA soportado",
  vatDesc: "0 en nóminas y Seguridad Social.",
  vatError: "Entre 0 y 100, con dos decimales como mucho",
  frequency: "Frecuencia",
  frequencies: DEFAULT_FREQUENCY_LABELS,
  day: "Día de pago",
  dayDesc: "Día del mes en que sale del banco.",
  dayError: "Un día entre 1 y 31",
  months: "Meses en que se paga",
  monthsDesc: "Marca los meses del año en que toca.",
  monthsRequired: "Marca al menos un mes",
  start: "Desde",
  end: "Hasta",
  endNone: "Sin fecha de fin",
  endBeforeStart: "El fin no puede ser anterior al inicio",
  active: "Activo",
  activeDesc: "Si lo pausas, deja de contar sin eliminarlo.",
  notes: "Notas",
  notesPlaceholder: "Ej.: sube un 3 % en enero",
  cancel: "Cancelar",
  save: "Guardar",
  saving: "Guardando…",
  saveError: "No se ha podido guardar. Inténtalo de nuevo.",
  close: "Cerrar",
  unsaved: {},
};

const NO_END = "__none__";
const MAX_CENTS = 100_000_000_00; // 100 M€: tope de cordura, la API valida el suyo.

const monthName = (m: number) => new Intl.DateTimeFormat(getLocale(), { month: "short" }).format(new Date(2026, m - 1, 1));

interface CostForm {
  name: string;
  category: CostCategory;
  amount: string;
  vat: string;
  frequency: RecurringFrequency;
  day: string;
  months: number[];
  start: string;
  end: string | null;
  active: boolean;
  notes: string;
}

/** Con lo que se abre: el coste, o la sugerencia de un alta y lo de siempre en lo demás. */
const formOf = (cost: RecurringCost | null, initial?: Partial<RecurringCostInput> | null): CostForm => {
  const seed = cost ?? initial ?? null;
  return {
    name: seed?.name ?? "",
    category: seed?.category ?? "personal",
    amount: seed?.amount_cents !== undefined ? centsToEurosText(seed.amount_cents) : "",
    vat: cost ? bpToPercentText(cost.vat_basis_points) : "21",
    frequency: cost?.frequency ?? "monthly",
    day: String(cost?.day_of_month ?? 1),
    months: cost?.months_of_year ?? [],
    start: cost?.start_month ?? currentMonth(),
    end: cost?.end_month ?? null,
    active: cost?.active ?? true,
    notes: cost?.notes ?? "",
  };
};

/**
 * Alta y edición de un coste fijo, en un panel. Los errores por campo que devuelva la API salen en su campo, y los demás
 * encima de los botones. Al salir con algo escrito, pregunta.
 */
export function RecurringCostDialog({
  open,
  onOpenChange,
  cost,
  initial,
  onSubmit,
  labels: labelsProp,
}: {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  /** null = alta. */
  cost: RecurringCost | null;
  /** Valores de partida para un alta (p. ej. una sugerencia del histórico: proveedor, categoría e importe). */
  initial?: Partial<RecurringCostInput> | null;
  /** Si rechaza con un error que lleve `errors` (campo → mensaje; p. ej. `ApiError`), salen en su campo. */
  onSubmit: (input: RecurringCostInput) => Promise<unknown>;
  labels?: Partial<RecurringCostDialogLabels>;
}) {
  const labels: RecurringCostDialogLabels = {
    ...DEFAULT_RECURRING_COST_DIALOG_LABELS,
    ...labelsProp,
    categories: { ...DEFAULT_RECURRING_COST_DIALOG_LABELS.categories, ...labelsProp?.categories },
    categoryHints: { ...DEFAULT_RECURRING_COST_DIALOG_LABELS.categoryHints, ...labelsProp?.categoryHints },
    amountError: { ...DEFAULT_RECURRING_COST_DIALOG_LABELS.amountError, ...labelsProp?.amountError },
    frequencies: { ...DEFAULT_RECURRING_COST_DIALOG_LABELS.frequencies, ...labelsProp?.frequencies },
  };
  const [start, setStart] = useState(() => formOf(cost, initial));
  const [form, setForm] = useState(start);
  const [editing, setEditing] = useState(cost !== null);
  const [touched, setTouched] = useState(false);
  const [pending, setPending] = useState(false);
  const [apiErrors, setApiErrors] = useState<Record<string, string>>({});
  const [failed, setFailed] = useState(false);
  const box = useRef<HTMLFormElement>(null);
  const set = (change: Partial<CostForm>) => setForm((f) => ({ ...f, ...change }));
  const { tryClose, question } = useUnsavedChanges(open && JSON.stringify(form) !== JSON.stringify(start), () => onOpenChange(false), labels.unsaved);

  useEffect(() => {
    if (!open) return;
    const next = formOf(cost, initial);
    setStart(next);
    setForm(next);
    setEditing(cost !== null);
    setTouched(false);
    setApiErrors({});
    setFailed(false);
  }, [open, cost, initial]);

  const amount = parseEurosToCents(form.amount, MAX_CENTS);
  const vat = parsePercentToBp(form.vat);
  const day = parseIntInRange(form.day, 1, 31);
  const needsMonths = form.frequency !== "monthly";

  const nameError = touched && form.name.trim() === "" ? labels.nameRequired : (apiErrors.name ?? null);
  const amountError = touched && amount.error !== null ? labels.amountError[amount.error] : (apiErrors.amount_cents ?? null);
  const vatError = touched && vat === null ? labels.vatError : (apiErrors.vat_basis_points ?? null);
  const dayError = touched && day === null ? labels.dayError : (apiErrors.day_of_month ?? null);
  const monthsError = touched && needsMonths && form.months.length === 0 ? labels.monthsRequired : (apiErrors.months_of_year ?? null);
  const endError = form.end !== null && form.end < form.start ? labels.endBeforeStart : (apiErrors.end_month ?? null);

  /** El primer campo que está mal puede quedar fuera de la vista: el foco lo trae. */
  const goToError = () => box.current?.querySelector<HTMLElement>("[data-invalid=true] :is(input, button)")?.focus();

  const submit = async () => {
    if (pending) return;
    if (form.name.trim() === "" || amount.cents === null || vat === null || day === null || (needsMonths && form.months.length === 0) || endError) {
      flushSync(() => setTouched(true));
      return goToError();
    }
    setTouched(true);
    setFailed(false);
    setApiErrors({});
    setPending(true);
    try {
      await onSubmit({
        name: form.name.trim(),
        category: form.category,
        amount_cents: amount.cents,
        vat_basis_points: vat,
        frequency: form.frequency,
        day_of_month: day,
        months_of_year: needsMonths ? [...form.months].sort((a, b) => a - b) : [],
        start_month: form.start,
        end_month: form.end,
        active: form.active,
        notes: form.notes.trim(),
      });
      setPending(false);
      onOpenChange(false);
    } catch (e) {
      const errors = (e as { errors?: Record<string, string> } | null)?.errors;
      const inFields = errors && typeof errors === "object" && Object.keys(errors).length > 0;
      flushSync(() => {
        setPending(false);
        if (inFields) setApiErrors(errors);
        else setFailed(true);
      });
      if (inFields) goToError();
    }
  };

  const monthsList = monthChoices([form.start, form.end]);
  const id = (k: string) => `finance-cost-${k}`;

  return (
    <>
      <Sheet open={open} onOpenChange={(o) => !o && !pending && tryClose()} modal={false}>
        <SheetContent inline showCloseButton={!pending} closeLabel={labels.close} data-testid="recurring-cost-dialog">
          <SheetHeader>
            <SheetTitle>{editing ? labels.editTitle : labels.addTitle}</SheetTitle>
            <SheetDescription>{labels.description}</SheetDescription>
          </SheetHeader>
          <form
            ref={box}
            noValidate
            className="flex min-h-0 flex-1 flex-col"
            onSubmit={(e) => {
              e.preventDefault();
              void submit();
            }}
          >
            <FieldGroup className="relative min-h-0 flex-1 overflow-y-auto p-6">
              <FieldSet>
                <FieldLegend>{labels.what}</FieldLegend>
                <FieldGroup>
                  <Field data-invalid={nameError ? true : undefined}>
                    <FieldLabel htmlFor={id("name")}>{labels.name}</FieldLabel>
                    <Input
                      id={id("name")}
                      value={form.name}
                      maxLength={120}
                      onChange={(e) => set({ name: e.target.value })}
                      placeholder={labels.namePlaceholder}
                      disabled={pending}
                      aria-invalid={nameError ? true : undefined}
                    />
                    {nameError && <FieldError>{nameError}</FieldError>}
                  </Field>
                  <Field>
                    <FieldLabel htmlFor={id("category")}>{labels.category}</FieldLabel>
                    <Select value={form.category} onValueChange={(v) => set({ category: v as CostCategory })} disabled={pending}>
                      <SelectTrigger className="w-full" id={id("category")}>
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectGroup>
                          {COST_CATEGORIES.map((c) => (
                            <SelectItem key={c} value={c}>
                              {labels.categories[c]}
                            </SelectItem>
                          ))}
                        </SelectGroup>
                      </SelectContent>
                    </Select>
                    <FieldDescription>{labels.categoryHints[form.category]}</FieldDescription>
                  </Field>
                  <Field>
                    <FieldLabel htmlFor={id("notes")}>{labels.notes}</FieldLabel>
                    <Textarea
                      id={id("notes")}
                      value={form.notes}
                      maxLength={500}
                      rows={2}
                      onChange={(e) => set({ notes: e.target.value })}
                      placeholder={labels.notesPlaceholder}
                      disabled={pending}
                    />
                  </Field>
                </FieldGroup>
              </FieldSet>
              <FieldSeparator />
              <FieldSet>
                <FieldLegend>{labels.howMuch}</FieldLegend>
                <FieldGroup>
                  <Field data-invalid={amountError ? true : undefined}>
                    <FieldLabel htmlFor={id("amount")}>{labels.amount}</FieldLabel>
                    <InputGroup>
                      <InputGroupInput
                        id={id("amount")}
                        inputMode="decimal"
                        autoComplete="off"
                        value={form.amount}
                        onChange={(e) => set({ amount: retype(form.amount, e.target, ".,") })}
                        onBlur={() => set({ amount: tidyEuros(form.amount) })}
                        placeholder={labels.amountPlaceholder}
                        disabled={pending}
                        aria-invalid={amountError ? true : undefined}
                        className="tabular-nums"
                      />
                      <InputGroupAddon align="inline-end">€</InputGroupAddon>
                    </InputGroup>
                    {amountError ? (
                      <FieldError>{amountError}</FieldError>
                    ) : (
                      <FieldDescription aria-live="polite">{amount.cents !== null ? formatMoneyCents(amount.cents) : labels.amountDesc}</FieldDescription>
                    )}
                  </Field>
                  <Field data-invalid={vatError ? true : undefined}>
                    <FieldLabel htmlFor={id("vat")}>{labels.vat}</FieldLabel>
                    <InputGroup>
                      <InputGroupInput
                        id={id("vat")}
                        inputMode="decimal"
                        autoComplete="off"
                        value={form.vat}
                        onChange={(e) => set({ vat: e.target.value })}
                        placeholder="21"
                        disabled={pending}
                        aria-invalid={vatError ? true : undefined}
                        className="tabular-nums"
                      />
                      <InputGroupAddon align="inline-end">%</InputGroupAddon>
                    </InputGroup>
                    {vatError ? <FieldError>{vatError}</FieldError> : <FieldDescription>{labels.vatDesc}</FieldDescription>}
                  </Field>
                </FieldGroup>
              </FieldSet>
              <FieldSeparator />
              <FieldSet>
                <FieldLegend>{labels.when}</FieldLegend>
                <FieldGroup>
                  <Field>
                    <FieldLabel htmlFor={id("frequency")}>{labels.frequency}</FieldLabel>
                    <Select value={form.frequency} onValueChange={(v) => set({ frequency: v as RecurringFrequency })} disabled={pending}>
                      <SelectTrigger className="w-full" id={id("frequency")}>
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectGroup>
                          {RECURRING_FREQUENCIES.map((f) => (
                            <SelectItem key={f} value={f}>
                              {labels.frequencies[f]}
                            </SelectItem>
                          ))}
                        </SelectGroup>
                      </SelectContent>
                    </Select>
                  </Field>
                  {needsMonths && (
                    <Field data-invalid={monthsError ? true : undefined}>
                      <FieldLabel id={id("months-label")}>{labels.months}</FieldLabel>
                      <ToggleGroup
                        type="multiple"
                        variant="outline"
                        value={form.months.map(String)}
                        onValueChange={(v) => set({ months: v.map(Number) })}
                        aria-labelledby={id("months-label")}
                        className="flex-wrap"
                        disabled={pending}
                      >
                        {Array.from({ length: 12 }, (_, i) => i + 1).map((m) => (
                          <ToggleGroupItem key={m} value={String(m)} className="capitalize">
                            {monthName(m)}
                          </ToggleGroupItem>
                        ))}
                      </ToggleGroup>
                      {monthsError ? <FieldError>{monthsError}</FieldError> : <FieldDescription>{labels.monthsDesc}</FieldDescription>}
                    </Field>
                  )}
                  <Field data-invalid={dayError ? true : undefined}>
                    <FieldLabel htmlFor={id("day")}>{labels.day}</FieldLabel>
                    <Input
                      id={id("day")}
                      inputMode="numeric"
                      value={form.day}
                      onChange={(e) => set({ day: e.target.value })}
                      placeholder="1"
                      disabled={pending}
                      aria-invalid={dayError ? true : undefined}
                      className="tabular-nums"
                    />
                    {dayError ? <FieldError>{dayError}</FieldError> : <FieldDescription>{labels.dayDesc}</FieldDescription>}
                  </Field>
                  <Field>
                    <FieldLabel htmlFor={id("start")}>{labels.start}</FieldLabel>
                    <Select value={form.start} onValueChange={(v) => set({ start: v })} disabled={pending}>
                      <SelectTrigger className="w-full" id={id("start")}>
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectGroup>
                          {monthsList.map((m) => (
                            <SelectItem key={m} value={m}>
                              {capFirst(formatMonthLong(m))}
                            </SelectItem>
                          ))}
                        </SelectGroup>
                      </SelectContent>
                    </Select>
                  </Field>
                  <Field data-invalid={endError ? true : undefined}>
                    <FieldLabel htmlFor={id("end")}>{labels.end}</FieldLabel>
                    <Select value={form.end ?? NO_END} onValueChange={(v) => set({ end: v === NO_END ? null : v })} disabled={pending}>
                      <SelectTrigger className="w-full" id={id("end")}>
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectGroup>
                          <SelectItem value={NO_END}>{labels.endNone}</SelectItem>
                          {monthsList.map((m) => (
                            <SelectItem key={m} value={m}>
                              {capFirst(formatMonthLong(m))}
                            </SelectItem>
                          ))}
                        </SelectGroup>
                      </SelectContent>
                    </Select>
                    {endError && <FieldError>{endError}</FieldError>}
                  </Field>
                </FieldGroup>
              </FieldSet>
              <FieldSeparator />
              <Field orientation="horizontal">
                <FieldContent>
                  <FieldLabel htmlFor={id("active")}>{labels.active}</FieldLabel>
                  <FieldDescription>{labels.activeDesc}</FieldDescription>
                </FieldContent>
                <Switch id={id("active")} checked={form.active} onCheckedChange={(active) => set({ active })} disabled={pending} />
              </Field>
            </FieldGroup>
            <SheetFooter className="flex-wrap">
              {failed && <FieldError className="basis-full">{labels.saveError}</FieldError>}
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
