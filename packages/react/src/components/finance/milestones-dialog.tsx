import { useEffect, useState } from "react";
import { Plus, Trash } from "@phosphor-icons/react";
import { flushTable } from "../molecules/table-card";
import { Button } from "../ui/button";
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from "../ui/dialog";
import { FieldError } from "../ui/field";
import { InputGroup, InputGroupAddon, InputGroupInput } from "../ui/input-group";
import { Select, SelectContent, SelectGroup, SelectItem, SelectTrigger, SelectValue } from "../ui/select";
import { Table, TableBody, TableCaption, TableCell, TableHead, TableHeader, TableRow } from "../ui/table";
import { milestonesError, milestonesServerError } from "./forecast-view";
import { centsToEurosText, monthChoices } from "./form-inputs";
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
  errors: {
    count: string;
    months: string;
    arr: string;
    /** «Importe no válido en Octubre de 2026.» */
    amount: (month: string) => string;
    server: string;
  };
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
  errors: {
    count: "Hace falta entre 1 y 24 hitos.",
    months: "Hay dos hitos en el mismo mes.",
    arr: "El ingreso tiene que ser mayor que 0 y subir de un hito al siguiente.",
    amount: (month) => `Importe no válido en ${month}.`,
    server: "No se han podido guardar los hitos. Inténtalo de nuevo.",
  },
};

type Draft = { month: string; arr: string; label?: string | null };
const MAX_CENTS = 100_000_000_000;

/** Los hitos del plan: un mes y lo que se quiere ingresar al año en cada fila. Los errores de la API salen en el diálogo. */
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
  const [rows, setRows] = useState<Draft[]>([]);
  const [error, setError] = useState<string | null>(null);
  const [pending, setPending] = useState(false);

  useEffect(() => {
    if (!open) return;
    setRows(milestones.map((m) => ({ month: m.month, arr: centsToEurosText(m.arr_cents), label: m.label ?? null })));
    setError(null);
  }, [open, milestones]);

  const set = (i: number, d: Partial<Draft>) => setRows((r) => r.map((x, j) => (j === i ? { ...x, ...d } : x)));

  const submit = async () => {
    const parsed: PlanMilestone[] = [];
    for (const r of rows) {
      const p = parseEurosToCents(r.arr.trim().replace(/[\s€]/g, ""), MAX_CENTS);
      if (p.error) {
        setError(labels.errors.amount(capFirst(formatMonthLong(r.month))));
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
    <Dialog open={open} onOpenChange={(o) => !o && !pending && onOpenChange(false)}>
      <DialogContent className="sm:max-w-lg" showCloseButton={!pending} data-testid="milestones-dialog">
        <DialogHeader>
          <DialogTitle>{labels.title}</DialogTitle>
          <DialogDescription>{labels.description}</DialogDescription>
        </DialogHeader>
        <form
          id="finance-milestones-form"
          className="-mx-6 flex max-h-[60dvh] scroll-fade-y scroll-fade-6 flex-col gap-4 overflow-y-auto px-6 pb-1"
          onSubmit={(e) => {
            e.preventDefault();
            void submit();
          }}
        >
          <Table className={flushTable}>
            <TableCaption className="sr-only">{labels.title}</TableCaption>
            <TableHeader>
              <TableRow>
                <TableHead>{labels.month}</TableHead>
                <TableHead>{labels.arr}</TableHead>
                <TableHead className="w-0" />
              </TableRow>
            </TableHeader>
            <TableBody>
              {rows.map((r, i) => (
                <TableRow key={i}>
                  <TableCell>
                    <Select value={r.month} onValueChange={(v) => set(i, { month: v })}>
                      <SelectTrigger className="w-full" aria-label={labels.monthN(i + 1)}>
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
                  </TableCell>
                  <TableCell>
                    <InputGroup>
                      <InputGroupInput
                        inputMode="decimal"
                        className="text-right tabular-nums"
                        aria-label={labels.arrN(i + 1)}
                        value={r.arr}
                        onChange={(e) => set(i, { arr: e.target.value })}
                      />
                      <InputGroupAddon align="inline-end">€</InputGroupAddon>
                    </InputGroup>
                  </TableCell>
                  <TableCell>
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
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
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
          {error && <FieldError>{error}</FieldError>}
        </form>
        <DialogFooter>
          <Button variant="outline" onClick={() => onOpenChange(false)} disabled={pending}>
            {labels.cancel}
          </Button>
          <Button type="submit" form="finance-milestones-form" disabled={pending}>
            {pending ? labels.saving : labels.save}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
