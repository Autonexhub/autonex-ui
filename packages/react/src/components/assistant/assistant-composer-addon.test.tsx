import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { TooltipProvider } from "../ui/tooltip";
import { AssistantChat } from "./assistant-chat";
import { AssistantSidePanel } from "./assistant-side-panel";

const noop = () => undefined;
const addon = <button type="button">Hablar</button>;

describe("composerAddon", () => {
  it("AssistantSidePanel: below the box at rest and with a thread", () => {
    const base = { orgName: "Org", messages: [], onSend: noop, onReset: noop, onClose: noop, composerAddon: addon };
    const { rerender } = render(<TooltipProvider><AssistantSidePanel {...base} active={false} /></TooltipProvider>);
    expect(screen.getByRole("button", { name: "Hablar" })).toBeTruthy();
    rerender(<TooltipProvider><AssistantSidePanel {...base} active messages={[{ id: "1", role: "user", content: "Hola" }]} /></TooltipProvider>);
    expect(screen.getByRole("button", { name: "Hablar" })).toBeTruthy();
  });
  it("AssistantChat: nothing extra without it", () => {
    const { container } = render(<TooltipProvider><AssistantChat messages={[]} onSend={noop} onReset={noop} /></TooltipProvider>);
    expect(container.querySelector('[data-slot="assistant-composer-addon"]')).toBeNull();
  });
});
