import { fireEvent, render, screen } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";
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
});
