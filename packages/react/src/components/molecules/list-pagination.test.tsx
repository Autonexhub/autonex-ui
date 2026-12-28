import { fireEvent, render, screen } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";
import { ListPagination, pagesToShow } from "./list-pagination";

describe("ListPagination", () => {
  it("dice por cuáles va y pasa a otra página sin cambiar la dirección", () => {
    const onChange = vi.fn();
    render(<ListPagination page={2} pageSize={25} total={1240} onChange={onChange} />);
    expect(screen.getByText("26–50 de 1.240")).toBeTruthy();
    expect(screen.getByRole("link", { current: "page" }).textContent).toBe("2");
    // `fireEvent` devuelve `false` si se ha cancelado: el enlace no navega.
    expect(fireEvent.click(screen.getByRole("link", { name: "3" }))).toBe(false);
    expect(onChange).toHaveBeenLastCalledWith(3);
    fireEvent.click(screen.getByRole("link", { name: "Ir a la página anterior" }));
    expect(onChange).toHaveBeenLastCalledWith(1);
  });

  it("con una sola página no sale", () => {
    const { container } = render(<ListPagination page={1} pageSize={25} total={25} onChange={vi.fn()} />);
    expect(container.textContent).toBe("");
  });

  it("en la última, el rango acaba en el total y «Siguiente» no se puede pulsar", () => {
    render(<ListPagination page={3} pageSize={25} total={60} onChange={vi.fn()} labels={{ range: ({ from, to, total }) => `${from} a ${to} de ${total}` }} />);
    expect(screen.getByText("51 a 60 de 60")).toBeTruthy();
    expect(screen.getByRole("link", { name: "Ir a la página siguiente" }).closest("li")!.className).toContain("invisible");
    expect(screen.getByRole("link", { name: "Ir a la página anterior" }).closest("li")!.className).not.toContain("invisible");
  });
});

describe("pagesToShow", () => {
  it("la primera, la última y las de al lado de la abierta; un hueco de una sola página se rellena", () => {
    expect(pagesToShow(1, 3)).toEqual([1, 2, 3]);
    expect(pagesToShow(5, 10)).toEqual([1, null, 4, 5, 6, null, 10]);
    expect(pagesToShow(4, 10)).toEqual([1, 2, 3, 4, 5, null, 10]);
    expect(pagesToShow(10, 10)).toEqual([1, null, 9, 10]);
  });
});
