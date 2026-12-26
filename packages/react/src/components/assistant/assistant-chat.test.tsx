import { act, fireEvent, render, screen, within } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";
import { TooltipProvider } from "../ui/tooltip";
import { AssistantChat, type AssistantChatProps } from "./assistant-chat";
import type { AssistantThreadBotMessage, AssistantThreadMessage } from "./types";

const noop = () => undefined;
const pregunta: AssistantThreadMessage = { id: "u1", role: "user", content: "¿Quién puede cubrir a Marta el jueves?" };
const respuesta = (extra: Partial<AssistantThreadBotMessage> = {}): AssistantThreadBotMessage => ({
  id: "a1", role: "assistant", content: "Carlos Ruiz está libre.", results: [], revealed: true, ...extra,
});
const chat = (props: Partial<AssistantChatProps> = {}) => (
  <TooltipProvider>
    <AssistantChat messages={[pregunta]} onSend={noop} onReset={noop} {...props} />
  </TooltipProvider>
);
const lineas = () => [...document.querySelectorAll('[data-slot="trace-collapsible-content"] [data-slot="trace-line"]')]
  .map((l) => [l.textContent, l.getAttribute("data-status")]);

describe("los pasos mientras trabaja", () => {
  it("sin pasos todavía, solo dice que está pensando", () => {
    render(chat({ pending: true, thinkingWord: "Pensando" }));
    expect(screen.getByText("Pensando").closest('[data-slot="trace-line"]')!.getAttribute("data-status")).toBe("running");
  });

  it("con pasos, los enseña abiertos y en palabras: los de antes hechos y el último en marcha", () => {
    render(chat({ pending: true, steps: [{ tool: "schedule" }, { tool: "worker_free" }] }));
    expect(screen.getByRole("button", { name: "Buscando la respuesta" }).getAttribute("aria-expanded")).toBe("true");
    expect(lineas()).toEqual([["Ha mirado las clases", null], ["Mirando quién está libre", "running"]]);
  });

  it("una herramienta que no conoce sale como «Consultando datos», nunca con su nombre técnico", () => {
    render(chat({ pending: true, steps: [{ tool: "x_ping_v2" }] }));
    expect(lineas()).toEqual([["Consultando datos", "running"]]);
  });

  it("si repite una herramienta, no repite la línea", () => {
    render(chat({ pending: true, steps: [{ tool: "schedule" }, { tool: "worker_free" }, { tool: "schedule" }] }));
    expect(lineas()).toEqual([["Mirando las clases", "running"], ["Ha mirado quién está libre", null]]);
  });

  it("preparar un cambio da título a los pasos y no sale además como línea", () => {
    render(chat({ pending: true, steps: [{ tool: "schedule" }, { tool: "session_move_preview" }] }));
    expect(screen.getByRole("button", { name: "Preparando el cambio" })).toBeTruthy();
    expect(lineas()).toEqual([["Ha mirado las clases", null]]);
  });

  it("la app puede dar la frase del paso y marcar el que falla", () => {
    render(chat({ pending: true, steps: [{ title: "Comprobando sus horas" }, { tool: "schedule", status: "error" }] }));
    expect(lineas()).toEqual([["Comprobando sus horas", null], ["No ha podido mirar las clases", "error"]]);
  });

  it("al llegar la respuesta se pliegan en el mismo sitio, para que se vea la animación", () => {
    const steps = [{ tool: "schedule" }, { tool: "worker_free" }];
    const { rerender } = render(chat({ pending: true, steps }));
    const linea = screen.getByRole("button", { name: "Buscando la respuesta" });
    rerender(chat({ messages: [pregunta, respuesta({ steps })] }));
    const hecha = screen.getByRole("button", { name: "Ha hecho 2 consultas" });
    expect(hecha).toBe(linea);
    expect(hecha.getAttribute("aria-expanded")).toBe("false");
    expect(screen.getByText("Carlos", { exact: false })).toBeTruthy();
  });
});

describe("un cambio que pide permiso", () => {
  const proposal = { id: 7, title: "¿Pongo a Carlos Ruiz en Natación?", description: "Jueves a las 18:00, en lugar de Marta López" };

  it("se enseña con Cancelar y Confirmar", () => {
    const onProposal = vi.fn();
    render(chat({ messages: [pregunta, respuesta({ proposal })], onProposal }));
    const item = screen.getByText(proposal.title).closest('[data-slot="item"]') as HTMLElement;
    expect(within(item).getByText(proposal.description)).toBeTruthy();
    fireEvent.click(within(item).getByRole("button", { name: "Cancelar" }));
    fireEvent.click(within(item).getByRole("button", { name: "Confirmar" }));
    expect(onProposal.mock.calls).toEqual([[proposal, false], [proposal, true]]);
  });

  it.each([
    ["confirmed", "Cambio confirmado", null],
    ["cancelled", "Cambio cancelado", null],
    ["running", "Haciendo el cambio", "running"],
    ["error", "No se ha podido hacer el cambio", "error"],
  ] as const)("contestado (%s) queda en una línea, sin botones", (status, texto, marca) => {
    render(chat({ messages: [pregunta, respuesta({ proposal: { ...proposal, status } })], onProposal: noop }));
    expect(screen.getByText(texto).closest('[data-slot="trace-line"]')!.getAttribute("data-status")).toBe(marca);
    expect(screen.queryByRole("button", { name: "Confirmar" })).toBeNull();
  });
});

describe("una duda con opciones", () => {
  const options = [{ label: "Marta López, Serrano", value: "12" }, { label: "Marta Gil, Retiro", value: "31" }];

  it("salen como botones y el elegido se envía como respuesta", () => {
    const onSend = vi.fn();
    render(chat({ messages: [pregunta, respuesta({ options })], onSend }));
    fireEvent.click(screen.getByRole("button", { name: "Marta Gil, Retiro" }));
    expect(onSend).toHaveBeenCalledWith("Marta Gil, Retiro");
  });

  it("si la app quiere el valor, lo recibe en vez de enviarse el texto", () => {
    const onSend = vi.fn();
    const onOption = vi.fn();
    render(chat({ messages: [pregunta, respuesta({ options })], onSend, onOption }));
    fireEvent.click(screen.getByRole("button", { name: "Marta Gil, Retiro" }));
    expect(onOption).toHaveBeenCalledWith(options[1]);
    expect(onSend).not.toHaveBeenCalled();
  });

  it("dejan de salir cuando la conversación sigue", () => {
    render(chat({ messages: [pregunta, respuesta({ options }), { id: "u2", role: "user", content: "Marta Gil" }] }));
    expect(screen.queryByRole("button", { name: "Marta Gil, Retiro" })).toBeNull();
  });
});

describe("lo que ha usado para responder", () => {
  const conversacion = { type: "conversation" as const, id: "c1", title: "Laura Martí, WhatsApp", subtitle: "Ayer 18:42", url: "/conversations?conversation=c1" };

  it("va plegado bajo la respuesta y al abrirlo son enlaces", () => {
    const onOpenResult = vi.fn();
    const results = [conversacion, { ...conversacion, id: "c2", title: "Marc Vila, Web", url: "/conversations?conversation=c2" }];
    render(chat({ messages: [pregunta, respuesta({ results })], onOpenResult }));
    expect(screen.queryByRole("link")).toBeNull();
    fireEvent.click(screen.getByRole("button", { name: "Ha usado 2 conversaciones" }));
    const [primero] = screen.getAllByRole("link");
    expect(primero!.getAttribute("href")).toBe(conversacion.url);
    expect(fireEvent.click(primero!)).toBe(false);
    expect(onOpenResult).toHaveBeenCalledWith(conversacion);
  });

  it("si no son conversaciones, habla de fuentes", () => {
    render(chat({ messages: [pregunta, respuesta({ results: [{ type: "metrics", title: "Métricas de voz", url: "/metrics" }] })] }));
    expect(screen.getByRole("button", { name: "Ha usado 1 fuente" })).toBeTruthy();
  });

  it("un resultado que no lleva a ninguna página sigue siendo un botón a la vista", () => {
    const onOpenResult = vi.fn();
    const boton = { type: "metrics" as const, id: 7, title: "Confirmar", url: "action:confirm:7" };
    render(chat({ messages: [pregunta, respuesta({ results: [boton, conversacion] })], onOpenResult }));
    fireEvent.click(screen.getByRole("button", { name: "Confirmar" }));
    expect(onOpenResult).toHaveBeenCalledWith(boton);
    expect(screen.getByRole("button", { name: "Ha usado 1 conversación" })).toBeTruthy();
  });
});

describe("las acciones de la respuesta", () => {
  it("copia el texto y lo dice", async () => {
    const writeText = vi.spyOn(navigator.clipboard, "writeText").mockResolvedValue();
    render(chat({ messages: [pregunta, respuesta()] }));
    await act(async () => { fireEvent.click(screen.getByRole("button", { name: "Copiar" })); });
    expect(writeText).toHaveBeenCalledWith("Carlos Ruiz está libre.");
    expect(screen.getByRole("button", { name: "Copiado" })).toBeTruthy();
  });

  it("solo la última respuesta se puede reintentar", () => {
    const onRetry = vi.fn();
    render(chat({
      messages: [pregunta, respuesta({ question: "primera" }), { id: "u2", role: "user", content: "Otra" }, respuesta({ id: "a2", question: "Otra" })],
      onRetry,
    }));
    const botones = screen.getAllByRole("button", { name: "Reintentar" });
    expect(botones).toHaveLength(1);
    fireEvent.click(botones[0]!);
    expect(onRetry).toHaveBeenCalledWith("Otra");
  });

  it("si no ha podido responder, solo queda Reintentar", () => {
    render(chat({ messages: [pregunta, respuesta({ content: "No he podido responder.", error: true, question: "Otra" })], onRetry: noop }));
    expect(screen.getByRole("button", { name: "Reintentar" }).textContent).toBe("Reintentar");
    expect(screen.queryByRole("button", { name: "Copiar" })).toBeNull();
  });

  it("los pulgares solo salen si la app los guarda, y se quitan al volver a pulsar", () => {
    const { rerender } = render(chat({ messages: [pregunta, respuesta()] }));
    expect(screen.queryByRole("button", { name: "Buena respuesta" })).toBeNull();
    const onFeedback = vi.fn();
    const m = respuesta();
    rerender(chat({ messages: [pregunta, m], onFeedback }));
    const si = screen.getByRole("button", { name: "Buena respuesta" });
    fireEvent.click(si);
    expect(si.getAttribute("aria-pressed")).toBe("true");
    fireEvent.click(si);
    expect(si.getAttribute("aria-pressed")).toBe("false");
    expect(onFeedback.mock.calls).toEqual([[m, "like"], [m, null]]);
  });
});

describe("la entrada de los mensajes", () => {
  it("solo entra con movimiento la pregunta que se acaba de enviar", () => {
    const abierta = [pregunta, respuesta()];
    const { rerender } = render(chat({ messages: abierta }));
    const fila = (texto: string) => screen.getByText(texto).closest('[data-slot="message-scroller-item"]')!;
    expect(fila(pregunta.content).className).not.toContain("animate-in");
    rerender(chat({ messages: [...abierta, { id: "u2", role: "user", content: "Pon a Carlos" }], pending: true }));
    expect(fila("Pon a Carlos").className).toContain("animate-in");
    expect(fila(pregunta.content).className).not.toContain("animate-in");
  });
});

it("al abrirse se puede escribir sin que la página se mueva", () => {
  const focus = vi.spyOn(HTMLElement.prototype, "focus");
  render(chat());
  expect(document.activeElement).toBe(screen.getByRole("textbox"));
  expect(focus).toHaveBeenCalledWith({ preventScroll: true });
  focus.mockRestore();
});
