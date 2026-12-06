import type { ReactElement } from "react";
import { describe, expect, it } from "vitest";
import { fireEvent, render, screen, within } from "@testing-library/react";
import { TooltipProvider } from "../ui/tooltip";
import { ReceivablesPanel, depositedNoteText } from "./receivables-panel";
import { receivableRows } from "./receivables";
import type { AgingDeposit, AgingDocument, FinanceAging } from "./types";

const wrap = (ui: ReactElement) => render(<TooltipProvider>{ui}</TooltipProvider>);
const NBSP = /[  ]/g;
const text = () => document.body.textContent?.replace(NBSP, " ") ?? "";

const deposit: AgingDeposit = {
  arrival_date: "2026-11-24",
  amount_cents: 142674,
  fee_cents: 105,
  movement_description: "Payment From Stripe",
  lines: [{ document_number: "F-9", client_name: "Fitzgerald", label: null, gross_cents: 142779 }],
};

const doc = (p: Partial<AgingDocument> & { number: string; contact_name: string }): AgingDocument => ({
  holded_id: p.number, date: "2026-11-01", due_date: "2026-11-15", total_cents: 10000, pending_cents: 10000,
  days_overdue: 0, bucket: "por_vencer", payment_method: null, flags: [], ...p,
});

const aging: FinanceAging = {
  total_cents: 152779,
  estimated_real_cents: 10000,
  deposited_cents: 142779,
  dso_days: null,
  buckets: [],
  documents: [
    doc({ number: "F-9", contact_name: "Fitzgerald", pending_cents: 142779, days_overdue: 10, flags: ["cobrado_en_banco"], deposit }),
    doc({ number: "F-1", contact_name: "Valencia", days_overdue: 0, due_date: "2026-12-31" }),
  ],
  by_contact: [
    { contact_id: "f", contact_name: "Fitzgerald", pending_cents: 142779, overdue_cents: 0, oldest_number: "F-9", oldest_date: "2026-11-01", max_days_overdue: 0, count: 1 },
    { contact_id: "v", contact_name: "Valencia", pending_cents: 10000, overdue_cents: 0, oldest_number: "F-1", oldest_date: "2026-11-01", max_days_overdue: 0, count: 1 },
  ],
};

const contacts = () => screen.getAllByRole("rowheader").map((th) => within(th).getByText(/Fitzgerald|Valencia/).textContent);

describe("receivableRows · deposited", () => {
  it("un cliente con todo en el banco es `deposited` y va al final", () => {
    const rows = receivableRows(aging);
    expect(rows.map((r) => [r.contact_name, r.status])).toEqual([["Valencia", "on_time"], ["Fitzgerald", "deposited"]]);
  });

  it("si le queda algo sin cobrar, el estado sale de lo que queda", () => {
    const mixed: FinanceAging = {
      ...aging,
      documents: [...aging.documents, doc({ number: "F-10", contact_name: "Fitzgerald", due_date: null })],
    };
    expect(receivableRows(mixed).find((r) => r.contact_name === "Fitzgerald")?.status).toBe("no_due");
  });
});

describe("ReceivablesPanel · cobradas en banco", () => {
  it("estado «en el banco», ordenado tras las vencidas, y la nota que pasa la app", () => {
    wrap(<ReceivablesPanel aging={aging} kind="receivable" formatDate={(d) => d ?? "—"} note={depositedNoteText(aging)} />);
    expect(contacts()).toEqual(["Valencia", "Fitzgerald"]);
    expect(text()).toContain("en el banco");
    expect(text()).toContain("1.428 € ya están en el banco y solo falta conciliarlos en Holded");
    // La cobrada en banco no cuenta como vencida.
    expect(text()).toContain("nada vencido");
    fireEvent.click(screen.getByRole("button", { name: /^Estado$/ }));
    expect(contacts()).toEqual(["Valencia", "Fitzgerald"]);
    fireEvent.click(screen.getByRole("button", { name: /^Estado$/ }));
    expect(contacts()).toEqual(["Fitzgerald", "Valencia"]);
  });

  it("el documento desplegado lleva la etiqueta con la fecha del ingreso y el detalle del slot", () => {
    wrap(
      <ReceivablesPanel
        aging={aging}
        kind="receivable"
        formatDate={(d) => d ?? "—"}
        renderDocumentDetail={(d) => (d.deposit ? <p>Detalle {d.deposit.movement_description}</p> : null)}
      />,
    );
    fireEvent.click(screen.getByRole("button", { name: /Fitzgerald/ }));
    expect(text()).toContain("Cobrada · en el banco el 2026-11-24, falta conciliar en Holded");
    expect(screen.getByText("Detalle Payment From Stripe")).toBeTruthy();
    // Cobrada: no se pinta como retraso.
    expect(text()).not.toContain("días de retraso");
  });

  it("sin `note` no hay nota aunque haya deposited_cents (la app de 11.2 ya pinta la suya)", () => {
    wrap(<ReceivablesPanel aging={aging} kind="receivable" />);
    expect(aging.deposited_cents).toBeGreaterThan(0);
    expect(text()).not.toContain("ya están en el banco");
  });

  it("`note` pinta lo que se pase; depositedNoteText da el texto o null", () => {
    wrap(<ReceivablesPanel aging={aging} kind="receivable" note={<span>Nota propia</span>} />);
    expect(screen.getByText("Nota propia")).toBeTruthy();
    expect(depositedNoteText({ deposited_cents: 0 })).toBeNull();
    expect(depositedNoteText({ deposited_cents: 142779 }, (a) => `en banco ${a}`)?.replace(NBSP, " ")).toBe("en banco 1.428 €");
  });

  it("sin deposit la etiqueta va sin fecha", () => {
    const noDate: FinanceAging = { ...aging, documents: [{ ...aging.documents[0], deposit: null }, aging.documents[1]] };
    wrap(<ReceivablesPanel aging={noDate} kind="receivable" />);
    fireEvent.click(screen.getByRole("button", { name: /Fitzgerald/ }));
    expect(text()).toContain("Cobrada · en el banco, falta conciliar en Holded");
  });
});

describe("ReceivablesPanel · compatibilidad de labels", () => {
  it("acepta grupos de textos de 11.2 (sin `deposited`, `depositedNote` ni `depositedFlag`) y completa los nuevos", () => {
    wrap(
      <ReceivablesPanel
        aging={aging}
        kind="receivable"
        labels={{
          ar: { pending: "Por cobrar", holdedNote: (a) => a, matchedNote: (a) => a, tip: () => "", caption: "c", contact: "Cliente", empty: "-" },
          status: { overdue: "vencida", unreconciled: "u", test_amount: "t", no_due: "n", on_time: "en plazo" },
        }}
      />,
    );
    expect(text()).toContain("en el banco");
  });
});
