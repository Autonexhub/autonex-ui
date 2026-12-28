import { fireEvent, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import { TimeGrid, layoutLanes, type TimeGridSpan } from "./time-grid";

type Ev = { id: string; start: string; end: string; title: string };
const span = (e: Ev): TimeGridSpan => e;
const ev = (id: string, start: string, end: string): Ev => ({ id, start, end, title: `T${id}` });

describe("layoutLanes", () => {
  it("overlapping items share lanes; separate clusters start again at one lane", () => {
    const out = layoutLanes([ev("a", "09:00", "10:00"), ev("b", "09:30", "10:30"), ev("c", "11:00", "12:00")], span);
    expect(out.map((o) => [o.item.id, o.lane, o.lanes])).toEqual([["a", 0, 2], ["b", 1, 2], ["c", 0, 1]]);
  });
  it("seconds are fine and a block starting when another ends does not overlap", () => {
    const out = layoutLanes([ev("a", "09:00:00", "10:00:00"), ev("b", "10:00:00", "11:00:00")], span);
    expect(out.map((o) => o.lanes)).toEqual([1, 1]);
  });
});

describe("TimeGrid", () => {
  const cols = [{ key: "mon", label: "Lunes", sub: "22 dic" }, { key: "tue", label: "Martes", highlight: true }];
  const items: Record<string, Ev[]> = { mon: [ev("a", "09:00", "10:00")], tue: [] };

  it("renders columns, hours and each item where its time is (1.3 px per minute)", () => {
    render(<TimeGrid columns={cols} itemsOf={(k) => items[k] ?? []} span={span} startMin={8 * 60} endMin={12 * 60}
      renderItem={(e) => <span>{e.title}</span>} />);
    expect(screen.getByText("Lunes")).toBeTruthy();
    expect(screen.getByText("22 dic")).toBeTruthy();
    expect(screen.getByText("09:00")).toBeTruthy();
    const block = screen.getByText("Ta").parentElement as HTMLElement;
    expect(block.style.top).toBe("78px"); // 60 min after 08:00
    expect(block.style.height).toBe("76px"); // 60 * 1.3 - 2
  });

  it("el color de un bloque es una barra dentro de él: como borde, la esquina redonda la torcería", () => {
    render(<TimeGrid columns={cols} itemsOf={(k) => items[k] ?? []} span={span} startMin={480} endMin={720}
      itemColor={(e) => (e.id === "a" ? "rgb(29, 105, 255)" : undefined)} renderItem={(e) => <span>{e.title}</span>} />);
    const block = screen.getByText("Ta").parentElement as HTMLElement;
    const bar = block.querySelector("[aria-hidden]") as HTMLElement;
    expect(bar.style.background).toBe("rgb(29, 105, 255)");
    expect(bar.className).toContain("rounded-full");
    expect(block.style.borderLeft).toBe("");
  });

  it("background areas are drawn per column with their class", () => {
    const { container } = render(<TimeGrid columns={cols} itemsOf={() => []} span={span} startMin={480} endMin={720}
      renderItem={() => null} areasOf={(k) => (k === "mon" ? [{ start: "09:00", end: "13:00", className: "bg-available" }] : [])} />);
    const area = container.querySelector(".bg-available") as HTMLElement;
    expect(area).toBeTruthy();
    expect(area.style.top).toBe("78px");
  });

  it("dragging on the empty grid selects a range in 15-minute steps", () => {
    const onSelectRange = vi.fn();
    const { container } = render(<TimeGrid columns={cols} itemsOf={() => []} span={span} startMin={480} endMin={720}
      renderItem={() => null} onSelectRange={onSelectRange} />);
    const col = container.querySelector('[data-column="tue"]') as HTMLElement;
    // jsdom: the column's rect top is 0, so clientY / 1.3 = minutes after 08:00
    fireEvent.pointerDown(col, { button: 0, clientY: 78, pointerId: 1 });   // 09:00
    fireEvent.pointerMove(col, { clientY: 117, pointerId: 1 });              // 09:30
    expect(screen.getByTestId("time-grid-selection").textContent).toBe("09:00–09:30");
    fireEvent.pointerUp(col, { pointerId: 1 });
    expect(onSelectRange).toHaveBeenCalledWith("tue", 540, 570);
  });

  it("without onSelectRange the grid does not select", () => {
    const { container } = render(<TimeGrid columns={cols} itemsOf={() => []} span={span} startMin={480} endMin={720} renderItem={() => null} />);
    const col = container.querySelector('[data-column="mon"]') as HTMLElement;
    fireEvent.pointerDown(col, { button: 0, clientY: 78, pointerId: 1 });
    expect(screen.queryByTestId("time-grid-selection")).toBeNull();
  });

  it("una anulada se dice, se tacha y no se arrastra", () => {
    render(<TimeGrid columns={cols} itemsOf={(k) => items[k] ?? []} span={span} startMin={480} endMin={720} onDropAt={vi.fn()}
      itemColor={() => "rgb(29, 105, 255)"} isCancelled={(e) => e.id === "a"} renderItem={(e, { time }) => <>{time}<span>{e.title}</span></>} />);
    const block = screen.getByText("Ta").parentElement as HTMLElement;
    expect(block.textContent).toBe("Anulada, 09:00–10:00Ta");
    expect(block.getAttribute("draggable")).toBe("false");
    expect((block.querySelector("[aria-hidden]") as HTMLElement).style.background).toBe("");
  });

  it("la hora se escribe sin segundos", () => {
    render(<TimeGrid columns={cols} itemsOf={(k) => (k === "mon" ? [ev("b", "09:00:00", "10:30:00")] : [])} span={span} startMin={480} endMin={720}
      renderItem={(_, { time }) => <div data-testid="hora">{time}</div>} />);
    expect(screen.getByTestId("hora").textContent).toBe("09:00–10:30");
  });

  it("con el teclado también se abre", () => {
    const onSelect = vi.fn();
    const { rerender } = render(<TimeGrid columns={cols} itemsOf={(k) => items[k] ?? []} span={span} startMin={480} endMin={720} onSelect={onSelect}
      renderItem={(e) => <><span>{e.title}</span><button>Anular</button></>} />);
    const block = screen.getByRole("button", { name: /^Ta/ });
    expect(block.tabIndex).toBe(0);
    fireEvent.keyDown(block, { key: "Enter" });
    fireEvent.keyDown(block, { key: " " });
    expect(onSelect).toHaveBeenCalledTimes(2);
    expect(onSelect).toHaveBeenCalledWith(items.mon![0], "mon");
    // En un botón de dentro, la tecla es de ese botón.
    fireEvent.keyDown(screen.getByRole("button", { name: "Anular" }), { key: "Enter" });
    expect(onSelect).toHaveBeenCalledTimes(2);
    rerender(<TimeGrid columns={cols} itemsOf={(k) => items[k] ?? []} span={span} startMin={480} endMin={720} renderItem={(e) => e.title} />);
    expect(screen.queryByRole("button")).toBeNull();
  });

  it("donde se puede reservar va en blanco, y el resto en gris, también el día que no tiene horas", () => {
    render(<TimeGrid columns={cols} itemsOf={() => [] as Ev[]} span={span} startMin={480} endMin={720} renderItem={() => null}
      areasOf={(k) => (k === "mon" ? [{ start: "09:00", end: "11:00", kind: "available", title: "Disponible" }, { start: "10:00", end: "10:30", kind: "blocked", title: "Bloqueado" }] : [])} />);
    const columns = [...document.querySelectorAll("[data-column]")];
    expect(columns.map((c) => c.classList.contains("bg-muted"))).toEqual([true, true]);
    expect(screen.getByTitle("Disponible").classList).toContain("bg-background");
    expect(screen.getByTitle("Bloqueado").classList).toContain("bg-muted");
  });

  it("si nadie dice qué horas están libres, las columnas no van en gris", () => {
    render(<TimeGrid columns={cols} itemsOf={() => [] as Ev[]} span={span} startMin={480} endMin={720} renderItem={() => null}
      areasOf={() => [{ start: "09:00", end: "10:00", kind: "blocked", title: "Bloqueado" }]} />);
    expect(document.querySelector("[data-column]")!.classList).not.toContain("bg-muted");
  });
});

describe("una cita se amplía y se recoge poco a poco", () => {
  const REST = { left: 110, width: 50, height: 39 };
  const OPEN = { left: 110, width: 90, height: 70 };
  const own = Object.getOwnPropertyDescriptor(HTMLElement.prototype, "animate");
  /** La columna empieza en 100. Ampliada, la cita mide más: el navegador de las pruebas no coloca nada. */
  const setUp = () => {
    const moves: Array<{ el: Element; frames: Keyframe[]; options: KeyframeAnimationOptions }> = [];
    HTMLElement.prototype.animate = function (frames, options) {
      moves.push({ el: this, frames: frames as Keyframe[], options: options as KeyframeAnimationOptions });
      return { cancel: () => undefined } as Animation;
    };
    vi.spyOn(HTMLElement.prototype, "getBoundingClientRect").mockImplementation(function (this: HTMLElement) {
      const box = this.dataset.column ? { left: 100, width: 100, height: 312 } : this.style.height === "auto" ? OPEN : REST;
      return box as DOMRect;
    });
    render(<TimeGrid columns={[{ key: "mon", label: "Lun" }]} itemsOf={() => [ev("a", "09:00", "09:30")]} span={span} startMin={480} endMin={720} onSelect={() => undefined}
      renderItem={(e) => <span>{e.title}</span>} />);
    const block = screen.getByRole("button", { name: /^Ta/ });
    return { block, ofBlock: () => moves.filter((m) => m.el === block).map((m) => ({ from: m.frames[0], to: m.frames[1], ...m.options })) };
  };
  afterEach(() => {
    vi.restoreAllMocks();
    if (own) Object.defineProperty(HTMLElement.prototype, "animate", own);
    else delete (HTMLElement.prototype as Partial<HTMLElement>).animate;
  });

  it("de lo que medía a lo que pasa a medir, y a la vuelta al revés", () => {
    const { block, ofBlock } = setUp();
    expect(ofBlock()).toEqual([]);

    fireEvent.mouseEnter(block);
    expect(ofBlock()).toHaveLength(1);
    expect(ofBlock()[0]).toMatchObject({ from: { left: "10px", width: "50px", height: "39px" }, to: { left: "10px", width: "90px", height: "70px" }, duration: 180, delay: 80 });

    fireEvent.mouseLeave(block);
    expect(ofBlock()).toHaveLength(2);
    expect(ofBlock()[1]).toMatchObject({ from: { width: "90px", height: "70px" }, to: { width: "50px", height: "39px" }, duration: 150 });
  });

  it("si el sistema pide menos movimiento, de golpe", () => {
    const { block, ofBlock } = setUp();
    vi.spyOn(window, "matchMedia").mockImplementation((query) => ({ matches: query.includes("reduced-motion") }) as MediaQueryList);
    fireEvent.mouseEnter(block);
    expect(block.style.height).toBe("auto");
    expect(ofBlock()).toEqual([]);
  });
});
