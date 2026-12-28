import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { cleanup, render, screen } from "@testing-library/react";
import { ContactRecordSkeleton } from "../skeletons";
import { RecordColumns } from "./record-columns";

const columns = () => [...document.querySelectorAll<HTMLElement>("[data-slot=resizable-panel]")];
/** El tanto por ciento de cada una. */
const widths = () => {
  const grow = columns().map((column) => Number(column.style.flexGrow));
  const all = grow.reduce((sum, one) => sum + one, 0);
  return grow.map((one) => Math.round((one / all) * 100));
};

beforeEach(() => localStorage.clear());
afterEach(() => {
  cleanup();
  vi.restoreAllMocks();
});

describe("RecordColumns", () => {
  it("pone las tres columnas en su orden, y cada línea que se arrastra tiene nombre", () => {
    render(<RecordColumns left={<p>Quién es</p>} center={<p>Qué ha pasado</p>} right={<p>Lo suyo</p>} />);
    expect(columns().map((column) => column.textContent)).toEqual(["Quién es", "Qué ha pasado", "Lo suyo"]);
    expect(screen.getAllByRole("separator", { name: "Cambiar el ancho de las columnas" })).toHaveLength(2);
  });

  it("recuerda el ancho que se le dio en ese navegador, y no lo mezcla con el de otra ficha", () => {
    localStorage.setItem("react-resizable-panels:contact", JSON.stringify({ "record-left": 20, "record-center": 55, "record-right": 25 }));
    const { unmount } = render(<RecordColumns storageKey="contact" left="a" center="b" right="c" />);
    expect(widths()).toEqual([20, 55, 25]);
    unmount();
    render(<RecordColumns storageKey="deal" left="a" center="b" right="c" />);
    expect(widths()).not.toEqual([20, 55, 25]);
  });

  it("sale igual si el navegador no deja guardar nada", () => {
    vi.spyOn(Storage.prototype, "getItem").mockImplementation(() => {
      throw new Error("bloqueado");
    });
    render(<RecordColumns storageKey="contact" left="a" center="b" right="c" />);
    expect(columns()).toHaveLength(3);
  });

  it("la silueta va en las mismas columnas, con el ancho que se les dio", () => {
    localStorage.setItem("react-resizable-panels:contact", JSON.stringify({ "record-left": 20, "record-center": 55, "record-right": 25 }));
    const { container } = render(<ContactRecordSkeleton storageKey="contact" />);
    expect(widths()).toEqual([20, 55, 25]);
    expect(container.querySelector("[aria-busy=true]")).not.toBeNull();
  });
});
