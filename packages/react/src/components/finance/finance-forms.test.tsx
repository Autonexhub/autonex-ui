import { useState, type ReactElement } from "react";
import { describe, expect, it, vi } from "vitest";
import { fireEvent, render, screen, waitFor } from "@testing-library/react";
import { Button } from "../ui/button";
import { Sheet, SheetContent, SheetTitle } from "../ui/sheet";
import { TooltipProvider } from "../ui/tooltip";
import { CushionEditor } from "./cushion-editor";
import { ForecastDrivers } from "./forecast-drivers";
import { MilestonesDialog } from "./milestones-dialog";
import { RecurringCostDialog } from "./recurring-cost-dialog";
import type { PlanLevers, RecurringCost } from "./types";

const wrap = (ui: ReactElement) => render(<TooltipProvider>{ui}</TooltipProvider>);
/** El control al que apunta una etiqueta que se ve. */
const labelled = (text: string) => screen.getAllByText(text, { selector: "label" }).map((l) => (l as HTMLLabelElement).control);

describe("MilestonesDialog", () => {
  const milestones = [
    { month: "2026-12", arr_cents: 35_000_000 },
    { month: "2027-06", arr_cents: 45_000_000 },
  ];

  it("la primera fila lleva las etiquetas, cada una con su control", () => {
    wrap(<MilestonesDialog open onOpenChange={() => {}} milestones={milestones} onSubmit={async () => {}} />);
    expect(labelled("Mes")).toEqual([screen.getByRole("combobox", { name: "Mes del hito 1" })]);
    expect(labelled("Ingreso anual")).toEqual([screen.getByRole("textbox", { name: "Ingreso anual del hito 1" })]);
  });

  it("guarda lo que queda después de cambiar un importe y quitar un hito", async () => {
    const onSubmit = vi.fn(async () => {});
    wrap(<MilestonesDialog open onOpenChange={() => {}} milestones={milestones} onSubmit={onSubmit} />);
    fireEvent.change(screen.getByRole("textbox", { name: "Ingreso anual del hito 2" }), { target: { value: "500000" } });
    fireEvent.click(screen.getByRole("button", { name: "Quitar el hito 1" }));
    fireEvent.submit(document.querySelector("form")!);
    await waitFor(() => expect(onSubmit).toHaveBeenCalledWith([{ month: "2027-06", arr_cents: 50_000_000 }]));
  });

  it("los importes llevan los puntos de los miles, también los que se escriben sin ellos", () => {
    wrap(<MilestonesDialog open onOpenChange={() => {}} milestones={milestones} onSubmit={async () => {}} />);
    const field = screen.getByRole("textbox", { name: "Ingreso anual del hito 1" }) as HTMLInputElement;
    expect(field.value).toBe("350.000");
    fireEvent.change(field, { target: { value: "1250000,5" } });
    expect(field.value).toBe("1.250.000,5");
    fireEvent.blur(field);
    expect(field.value).toBe("1.250.000,50");
    // Al quitar una cifra los puntos se recolocan: «1.250.000,5» sin los decimales ni el último cero.
    fireEvent.change(field, { target: { value: "1.250.00" } });
    expect(field.value).toBe("125.000");
    fireEvent.change(field, { target: { value: "mucho" } });
    fireEvent.blur(field);
    expect(field.value).toBe("mucho");
  });

  it("es un panel, y con algo cambiado pregunta antes de cerrarse", () => {
    const onOpenChange = vi.fn();
    wrap(<MilestonesDialog open onOpenChange={onOpenChange} milestones={milestones} onSubmit={async () => {}} />);
    expect(screen.getByRole("dialog", { name: "Hitos del plan" }).hasAttribute("data-inline")).toBe(true);
    fireEvent.click(screen.getByRole("button", { name: "Añadir hito" }));
    fireEvent.click(screen.getByRole("button", { name: "Cancelar" }));
    expect(onOpenChange).not.toHaveBeenCalled();
    fireEvent.click(screen.getByRole("button", { name: "Salir sin guardar" }));
    expect(onOpenChange).toHaveBeenCalledWith(false);
  });
});

describe("RecurringCostDialog", () => {
  const cost: RecurringCost = {
    id: 1, name: "Alquiler", category: "general", amount_cents: 120_000, vat_basis_points: 2100, frequency: "monthly", day_of_month: 5,
    months_of_year: [], start_month: "2026-01", end_month: null, active: true, notes: "",
  } as RecurringCost;
  const save = () => fireEvent.submit(document.querySelector("form")!);
  const name = () => screen.getByRole("textbox", { name: "Nombre" });

  it("es un panel con sus campos por secciones", () => {
    wrap(<RecurringCostDialog open onOpenChange={() => {}} cost={cost} onSubmit={async () => {}} />);
    expect(screen.getByRole("dialog", { name: "Editar coste fijo" }).hasAttribute("data-inline")).toBe(true);
    expect([...document.querySelectorAll("legend")].map((l) => l.textContent)).toEqual(["Qué es", "Cuánto", "Cuándo se paga"]);
  });

  it("sin tocar nada se cierra; con algo escrito, pregunta", () => {
    const onOpenChange = vi.fn();
    wrap(<RecurringCostDialog open onOpenChange={onOpenChange} cost={cost} onSubmit={async () => {}} />);
    fireEvent.click(screen.getByRole("button", { name: "Cancelar" }));
    expect(onOpenChange).toHaveBeenCalledTimes(1);
    fireEvent.change(name(), { target: { value: "Alquiler del local" } });
    fireEvent.click(screen.getByRole("button", { name: "Cancelar" }));
    expect(screen.getByRole("alertdialog", { name: "¿Salir sin guardar?" })).toBeTruthy();
    expect(onOpenChange).toHaveBeenCalledTimes(1);
  });

  it("cerrado sin guardar, ya no para la página cuando se abre otro panel", async () => {
    const onPage = vi.fn();
    const Page = () => {
      const [open, setOpen] = useState(true);
      return (
        <>
          <button type="button" onClick={onPage}>Otra cosa</button>
          <RecurringCostDialog open={open} onOpenChange={setOpen} cost={cost} onSubmit={async () => {}} />
          <Sheet open={!open} modal={false}>
            <SheetContent inline aria-describedby={undefined}><SheetTitle>Otro panel</SheetTitle></SheetContent>
          </Sheet>
        </>
      );
    };
    wrap(<Page />);
    fireEvent.change(name(), { target: { value: "Alquiler del local" } });
    fireEvent.click(screen.getByRole("button", { name: "Cancelar" }));
    fireEvent.click(screen.getByRole("button", { name: "Salir sin guardar" }));
    expect(await screen.findByRole("dialog", { name: "Otro panel" })).toBeTruthy();
    fireEvent.click(screen.getByText("Otra cosa"));
    expect(screen.queryByRole("alertdialog")).toBeNull();
    expect(onPage).toHaveBeenCalledTimes(1);
  });

  it("si no se puede guardar, sigue abierto y lo dice; el error de un campo sale en el suyo", async () => {
    const onOpenChange = vi.fn();
    const onSubmit = vi.fn().mockRejectedValueOnce(new Error("500")).mockRejectedValueOnce({ errors: { name: "Ya hay uno con ese nombre" } });
    wrap(<RecurringCostDialog open onOpenChange={onOpenChange} cost={cost} onSubmit={onSubmit} />);
    save();
    expect((await screen.findByRole("alert")).textContent).toBe("No se ha podido guardar. Inténtalo de nuevo.");
    save();
    await waitFor(() => expect(screen.getByRole("alert").textContent).toBe("Ya hay uno con ese nombre"));
    expect(document.activeElement).toBe(name());
    expect(onOpenChange).not.toHaveBeenCalled();
  });

  it("el importe lleva los puntos de los miles", () => {
    wrap(<RecurringCostDialog open onOpenChange={() => {}} cost={cost} onSubmit={async () => {}} />);
    const amount = screen.getByRole("textbox", { name: "Importe sin IVA" }) as HTMLInputElement;
    expect(amount.value).toBe("1.200");
    fireEvent.change(amount, { target: { value: "1.20" } });
    expect(amount.value).toBe("120");
    fireEvent.change(amount, { target: { value: "2500" } });
    expect(amount.value).toBe("2.500");
  });

  it("si falta algo, lleva al primer campo que está mal", async () => {
    wrap(<RecurringCostDialog open onOpenChange={() => {}} cost={cost} onSubmit={async () => {}} />);
    const day = screen.getByRole("textbox", { name: "Día de pago" });
    fireEvent.change(day, { target: { value: "40" } });
    save();
    await waitFor(() => expect(document.activeElement).toBe(day));
    expect(screen.getByRole("alert").textContent).toBe("Un día entre 1 y 31");
  });
});

describe("CushionEditor", () => {
  it("dice las páginas con el nombre que llevan y el importe con los puntos de los miles", () => {
    wrap(
      <CushionEditor cushionCents={1_500_000} onSave={() => {}} open>
        <Button>Colchón</Button>
      </CushionEditor>,
    );
    expect(screen.getByRole("dialog").textContent).toContain("Vale para Tesorería, Resumen y Previsión.");
    const field = screen.getByRole("textbox", { name: "Colchón mínimo de caja" }) as HTMLInputElement;
    expect(field.value).toBe("15.000");
    fireEvent.change(field, { target: { value: "15.00" } });
    expect(field.value).toBe("1.500");
    fireEvent.change(field, { target: { value: "20000" } });
    expect(field.value).toBe("20.000");
  });

  it("si no se puede guardar, sigue abierto con lo escrito y lo dice hasta que se cambia", async () => {
    const onSave = vi.fn().mockRejectedValueOnce(new Error("500")).mockResolvedValueOnce(undefined);
    wrap(
      <CushionEditor cushionCents={1_500_000} onSave={onSave}>
        <Button>Colchón</Button>
      </CushionEditor>,
    );
    fireEvent.click(screen.getByRole("button", { name: "Colchón" }));
    const field = screen.getByRole("textbox", { name: "Colchón mínimo de caja" }) as HTMLInputElement;
    fireEvent.change(field, { target: { value: "20.000" } });
    fireEvent.click(screen.getByRole("button", { name: "Guardar" }));
    expect((await screen.findByRole("alert")).textContent).toBe("No se ha podido guardar. Inténtalo de nuevo.");
    expect(field.value).toBe("20.000");
    fireEvent.change(field, { target: { value: "21.000" } });
    expect(screen.queryByRole("alert")).toBeNull();
    fireEvent.click(screen.getByRole("button", { name: "Guardar" }));
    await waitFor(() => expect(screen.queryByRole("textbox")).toBeNull());
    expect(onSave).toHaveBeenLastCalledWith(2_100_000);
  });
});

describe("ForecastDrivers", () => {
  const levers: PlanLevers = {
    new_customers_per_month: 2, arpa_new_cents: 30_000, churn_pct: 2, services_cents_per_month: 0, usage_cents_per_month: 0,
    cost_to_serve_pct: 28, dso_days: 28,
    hires: [
      { role: "Soporte", monthly_cents: 350_000, start_month: "2027-04" },
      { role: "Ventas", monthly_cents: 300_000, start_month: "2027-06" },
    ],
  };
  const props = {
    scenario: "base" as const, onScenario: () => {}, levers, dirty: false, onSave: () => {}, onReset: () => {},
    cushionCents: 0, onCushionSave: () => {}, fixedCostsMonthlyCents: 0,
  };

  it("en las contrataciones, la primera fila lleva las etiquetas, cada una con su control", () => {
    wrap(<ForecastDrivers {...props} onChange={() => {}} />);
    expect(labelled("Puesto")).toEqual([screen.getByRole("textbox", { name: "Puesto 1" })]);
    expect(labelled("Coste al mes")).toEqual([screen.getAllByRole("textbox", { name: "Coste mensual" })[0]]);
    expect(labelled("Desde")).toEqual([screen.getAllByRole("combobox", { name: "Mes de alta" })[0]]);
  });

  it("las cifras llevan los puntos de los miles, como su histórico, y se pueden escribir con ellos", () => {
    const onChange = vi.fn();
    wrap(<ForecastDrivers {...props} levers={{ ...levers, services_cents_per_month: 340_000, discoveries_per_month: 1200 }} onChange={onChange} />);
    const [services, discoveries, role] = ["Servicios al mes", "Primeras reuniones al mes", "Coste mensual"].map((name) => screen.getAllByRole("textbox", { name })[0] as HTMLInputElement);
    expect([services.value, discoveries.value, role.value]).toEqual(["3.400", "1.200", "3.500"]);
    fireEvent.change(discoveries, { target: { value: "2.400" } });
    expect(onChange).toHaveBeenLastCalledWith(expect.objectContaining({ discoveries_per_month: 2400 }));
    // Al quitar una cifra, «2.400» no pasa a dos con cuatro.
    fireEvent.change(discoveries, { target: { value: "2.40" } });
    expect(discoveries.value).toBe("240");
    expect(onChange).toHaveBeenLastCalledWith(expect.objectContaining({ discoveries_per_month: 240 }));
    for (const value of ["2", "2.", "2.4"]) fireEvent.change(discoveries, { target: { value } });
    expect(onChange).toHaveBeenLastCalledWith(expect.objectContaining({ discoveries_per_month: 2.4 }));
  });

  it("al salir del campo, lo escrito queda como las demás cifras", () => {
    const Editor = () => {
      const [value, setValue] = useState<PlanLevers>(levers);
      return <ForecastDrivers {...props} levers={value} onChange={setValue} />;
    };
    wrap(<Editor />);
    const field = screen.getByRole("textbox", { name: "Servicios al mes" }) as HTMLInputElement;
    fireEvent.change(field, { target: { value: "12500,5" } });
    expect(field.value).toBe("12.500,5");
    fireEvent.blur(field);
    expect(field.value).toBe("12.500,50");
    fireEvent.change(field, { target: { value: "doce" } });
    fireEvent.blur(field);
    expect(field.value).toBe("doce");
    expect(field.getAttribute("aria-invalid")).toBe("true");
  });

  it("los títulos de sus apartados son todos del mismo nivel", () => {
    wrap(<ForecastDrivers {...props} onChange={() => {}} />);
    expect(screen.getByRole("heading", { name: "Contrataciones", level: 2 })).toBeTruthy();
  });

  it("quita la contratación de su fila", () => {
    const onChange = vi.fn();
    wrap(<ForecastDrivers {...props} onChange={onChange} />);
    fireEvent.click(screen.getAllByRole("button", { name: "Quitar contratación" })[0]!);
    expect(onChange).toHaveBeenCalledWith({ ...levers, hires: [levers.hires[1]] });
  });
});
