import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it } from "vitest";
import { SidebarProvider } from "../ui/sidebar";
import { QuotaCard } from "./quota-card";

afterEach(cleanup);

describe("QuotaCard", () => {
  it("dice lo consumido con los números en español, en total y por organización", () => {
    render(
      <SidebarProvider>
        <QuotaCard
          view={{
            pack_minutes: 6200,
            minutes_used: 2480.4,
            extra_minutes: 1060,
            pack_name: null,
            per_org: [{ id: 1, name: "Clínica Centro", minutes_used: 1247.3, pack_minutes: 2000, pack_name: null }],
          }}
        />
      </SidebarProvider>,
    );
    fireEvent.click(screen.getByRole("button", { name: "1.060 minutos sobre el plan" }));
    expect(screen.getByText("2.480 de 6.200 min, 40 %")).toBeTruthy();
    expect(screen.getByText("1.247 de 2.000 min, 62 %")).toBeTruthy();
    expect(screen.getAllByRole("progressbar").map((p) => p.getAttribute("aria-label"))).toEqual(["Consumido", "Clínica Centro"]);
  });
});
