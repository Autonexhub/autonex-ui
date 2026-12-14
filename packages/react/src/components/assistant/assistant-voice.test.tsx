import { act, fireEvent, render, screen } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";
import { TooltipProvider } from "../ui/tooltip";
import { AssistantComposer } from "./assistant-composer";
import { AssistantSidePanel } from "./assistant-side-panel";
import type { AssistantVoiceController } from "./assistant-voice-bar";

const noop = () => undefined;
const ctl = (over: Partial<AssistantVoiceController> = {}): AssistantVoiceController => ({
  start: vi.fn(async () => undefined), stop: vi.fn(async () => "cancela la clase de Bruno"), cancel: vi.fn(), level: () => 0.5, ...over,
});
const flush = () => act(async () => { await Promise.resolve(); await Promise.resolve(); });

describe("dictado en la caja", () => {
  it("sin voice no hay micro", () => {
    render(<AssistantComposer onSend={noop} />);
    expect(screen.queryByRole("button", { name: "Dictar" })).toBeNull();
  });

  it("micro → barra (ondas, ✕ ✓) → ✓ transcribe → el texto vuelve a la caja, sin enviar", async () => {
    const v = ctl();
    const onSend = vi.fn();
    render(<AssistantComposer onSend={onSend} voice={v} />);
    fireEvent.change(screen.getByRole("textbox"), { target: { value: "Oye," } });
    fireEvent.click(screen.getByRole("button", { name: "Dictar" }));
    await flush();
    expect(screen.queryByRole("textbox")).toBeNull();
    expect(screen.getByRole("button", { name: "Cancelar dictado" })).toBeTruthy();
    fireEvent.click(screen.getByRole("button", { name: "Listo" }));
    await flush();
    expect(v.stop).toHaveBeenCalled();
    expect((screen.getByRole("textbox") as HTMLTextAreaElement).value).toBe("Oye, cancela la clase de Bruno");
    expect(onSend).not.toHaveBeenCalled();
  });

  it("✕ descarta; los errores se ven en la caja", async () => {
    const v = ctl({ start: vi.fn(async () => { throw new Error("No hay acceso al micrófono."); }) });
    render(<AssistantComposer onSend={noop} voice={v} />);
    fireEvent.click(screen.getByRole("button", { name: "Dictar" }));
    await flush();
    expect(screen.getByRole("alert").textContent).toBe("No hay acceso al micrófono.");

    const w = ctl();
    render(<AssistantComposer onSend={noop} voice={w} />);
    fireEvent.click(screen.getAllByRole("button", { name: "Dictar" })[1]!);
    await flush();
    fireEvent.click(screen.getByRole("button", { name: "Cancelar dictado" }));
    expect(w.cancel).toHaveBeenCalled();
    expect(w.stop).not.toHaveBeenCalled();
  });

  it("panel lateral: micro en reposo y con hilo", () => {
    const base = { orgName: "Org", onSend: noop, onReset: noop, onClose: noop, voice: ctl() };
    const { rerender } = render(<TooltipProvider><AssistantSidePanel {...base} messages={[]} active={false} /></TooltipProvider>);
    expect(screen.getByRole("button", { name: "Dictar" })).toBeTruthy();
    rerender(<TooltipProvider><AssistantSidePanel {...base} active messages={[{ id: "1", role: "user", content: "Hola" }]} /></TooltipProvider>);
    expect(screen.getByRole("button", { name: "Dictar" })).toBeTruthy();
  });
});
