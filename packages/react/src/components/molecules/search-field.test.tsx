import { fireEvent, render, screen, waitFor } from "@testing-library/react";
import { useState } from "react";
import { describe, expect, it, vi } from "vitest";
import { SearchField } from "./search-field";

const services = [
  { value: "1", label: "Fisioterapia" },
  { value: "2", label: "Pilates", hint: "Sala 2" },
  { value: "3", label: "Yoga", hint: "Sin plazas", disabled: true },
];

function Example({ onChange, ...props }: Partial<Parameters<typeof SearchField>[0]>) {
  const [value, setValue] = useState(props.value ?? null);
  return <SearchField aria-label="Servicio" options={services} {...props} value={value} onChange={(v) => { setValue(v); onChange?.(v); }} />;
}

const field = () => screen.getByRole<HTMLInputElement>("combobox", { name: "Servicio" });
const search = (text: string) => {
  fireEvent.mouseDown(field());
  fireEvent.change(field(), { target: { value: text } });
};

describe("SearchField", () => {
  it("escribir deja solo lo que coincide, y elegir avisa con su valor", async () => {
    const onChange = vi.fn();
    render(<Example onChange={onChange} />);
    search("pil");
    const option = await screen.findByRole("option", { name: /Pilates/ });
    expect(screen.getAllByRole("option")).toHaveLength(1);
    expect(option.textContent).toContain("Sala 2");
    fireEvent.click(option);
    expect(onChange).toHaveBeenCalledWith("2");
    await waitFor(() => expect(field().value).toBe("Pilates"));
  });

  it("lo que no se puede elegir está, apagado y con su motivo", async () => {
    render(<Example />);
    search("yo");
    const option = await screen.findByRole("option", { name: /Yoga/ });
    expect(option.getAttribute("aria-disabled")).toBe("true");
    expect(option.textContent).toContain("Sin plazas");
  });

  it("si nada coincide lo dice, con su texto o con el de cada sitio", async () => {
    const { unmount } = render(<Example />);
    search("zzz");
    expect(await screen.findByText("Sin resultados")).toBeTruthy();
    unmount();
    render(<Example emptyText="Ningún servicio coincide" />);
    search("zzz");
    expect(await screen.findByText("Ningún servicio coincide")).toBeTruthy();
  });

  it("se puede vaciar, y entonces avisa con el valor vacío", () => {
    const onChange = vi.fn();
    render(<Example value="1" clearable clearLabel="Quitar el servicio" onChange={onChange} />);
    expect(field().value).toBe("Fisioterapia");
    fireEvent.click(screen.getByRole("button", { name: "Quitar el servicio" }));
    expect(onChange).toHaveBeenCalledWith("");
  });
});
