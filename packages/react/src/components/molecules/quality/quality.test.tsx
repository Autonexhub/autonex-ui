import { afterEach, describe, expect, it, vi } from "vitest";
import { createRef } from "react";
import { fireEvent, render, screen } from "@testing-library/react";
import {
  DimensionBars, FindingCard, GateBadge, GateRow, RapVerdictBadge, SeverityBadge, ToolCallTimeline,
  TranscriptEvidence, formatOffset, rapVerdictState, type TranscriptEvidenceHandle,
} from "./index";
import { setLocale } from "../../../lib/locale";

describe("formatOffset", () => {
  it("m:ss, h:mm:ss y guion", () => {
    expect(formatOffset(0)).toBe("0:00");
    expect(formatOffset(65.7)).toBe("1:05");
    expect(formatOffset(3725)).toBe("1:02:05");
    expect(formatOffset(null)).toBe("—");
  });
});

describe("GateBadge", () => {
  it("abierta, cerrada y sin medir", () => {
    const { rerender, container } = render(<GateBadge state={true} />);
    expect(screen.getByText("Abierta")).toBeTruthy();
    rerender(<GateBadge state={false} />);
    expect(screen.getByText("Cerrada")).toBeTruthy();
    rerender(<GateBadge state={null} />);
    expect(screen.getByText("Sin medir")).toBeTruthy();
    expect(container.querySelector("[data-state=unmeasured]")).toBeTruthy();
  });
  it("con poca confianza lo dice en texto, no en un icono ni al pasar el ratón", () => {
    const { container } = render(<GateBadge state={false} lowConfidence />);
    expect(screen.getByText("Dato poco fiable")).toBeTruthy();
    expect(container.querySelector("svg, [title]")).toBeNull();
  });
});

describe("RapVerdictBadge", () => {
  it("aprobada y no aprobada, sin nada más", () => {
    const { container } = render(<><RapVerdictBadge verdict="pass" /><RapVerdictBadge verdict="fail" /></>);
    expect(container.textContent).toBe("AprobadaNo aprobada");
  });
  it("lo que no se pudo evaluar es un solo estado, con el motivo en texto", () => {
    const { rerender, container } = render(<RapVerdictBadge verdict="indeterminate" />);
    expect(container.textContent).toBe("Sin evaluarFaltan datos por medir");
    rerender(<RapVerdictBadge verdict="no_basis" />);
    expect(container.textContent).toBe("Sin evaluarConversación demasiado corta");
    rerender(<RapVerdictBadge verdict={null} />);
    expect(container.textContent).toBe("Sin evaluar");
    rerender(<RapVerdictBadge verdict="no_basis" detail="none" />);
    expect(container.textContent).toBe("Sin evaluar");
  });
  it("rapVerdictState agrupa para filtrar y ordenar", () => {
    expect(["pass", "fail", "indeterminate", "no_basis", null, "otro"].map(rapVerdictState)).toEqual(
      ["pass", "fail", "unrated", "unrated", "unrated", "unrated"],
    );
  });
});

describe("SeverityBadge", () => {
  it("cuatro gravedades en español; lo desconocido se enseña tal cual y sin valor es un guion", () => {
    const { container } = render(<>{["critical", "high", "medium", "low", "clean", null].map((s) => <SeverityBadge key={String(s)} severity={s} />)}</>);
    expect([...container.children].map((c) => c.textContent)).toEqual(["Crítica", "Alta", "Media", "Baja", "clean", "—"]);
  });
});

describe("GateRow", () => {
  it("cada cita salta a su momento: al segundo o, si no se sabe, al turno", () => {
    const onSeek = vi.fn();
    const q = { quote: "Abre de 7 a 22", reason: "lo confirma", turnIndex: 1, tOffsetS: 63 };
    render(<GateRow label="Resolución probada" state={true} evidence={[q, { quote: "otra", turnIndex: 4 }]} onSeek={onSeek} />);
    fireEvent.click(screen.getByRole("button", { name: "Ir al momento 1:03" }));
    expect(onSeek).toHaveBeenCalledWith(q);
    expect(screen.getByRole("button", { name: "Ir al momento turno 4" })).toBeTruthy();
    expect(screen.getByText("«Abre de 7 a 22»")).toBeTruthy();
    expect(screen.getByText("lo confirma")).toBeTruthy();
  });
  it("sin onSeek se lee la cita, sin botón", () => {
    render(<GateRow label="Resolución probada" state={true} evidence={[{ quote: "Abre de 7 a 22", tOffsetS: 63 }]} />);
    expect(screen.getByText("«Abre de 7 a 22»")).toBeTruthy();
    expect(screen.queryByRole("button")).toBeNull();
  });
  it("el aviso de poca confianza va antes de la etiqueta, para que las etiquetas queden alineadas", () => {
    const { container } = render(<GateRow label="Sin recontacto" state={false} lowConfidence />);
    expect(container.textContent).toBe("Sin recontactoDato poco fiableCerrada");
  });
});

describe("DimensionBars", () => {
  it("la nota con coma, y sin nota «Sin evaluar», sin barra que leer: nunca un cero", () => {
    render(<DimensionBars values={{ ve: 80, pr: null, co: 62.54 }} showWeights />);
    expect(screen.getAllByText("Sin evaluar").length).toBe(2);
    expect(screen.getByText("62,5")).toBeTruthy();
    expect(screen.getByText("peso 32")).toBeTruthy();
    expect(screen.getByRole("meter", { name: "Veracidad" }).getAttribute("aria-valuenow")).toBe("80");
    expect(screen.getAllByRole("meter").length).toBe(2);
    expect(screen.queryByRole("progressbar")).toBeNull();
  });
});

describe("FindingCard", () => {
  it("de un vistazo: qué ha pasado, dónde y lo seguro que es", () => {
    const onGoTo = vi.fn();
    render(<FindingCard patternCode="A13" patternLabel="Bucle de herramienta" severity="high" dimension="ve" quote="Lo vuelvo a comprobar" tOffsetS={41.5} confidence={0.82} penalty={-18} verdict="confirmed" onGoTo={onGoTo} actions={<button>Deshacer</button>} />);
    for (const texto of ["Bucle de herramienta", "A13", "Alta", "Veracidad", "82 % de confianza", "−18 puntos", "Confirmado", "Deshacer"]) {
      expect(screen.getByText(texto)).toBeTruthy();
    }
    fireEvent.click(screen.getByRole("button", { name: "Ir al momento 0:41" }));
    expect(onGoTo).toHaveBeenCalled();
  });
  it("sin nombre se titula con su código, una sola vez, y sin onGoTo no hay botón", () => {
    render(<FindingCard patternCode="T01" severity="low" dimension="te" quote="Hola" turnIndex={3} />);
    expect(screen.getAllByText("T01").length).toBe(1);
    expect(screen.getByText("Técnica")).toBeTruthy();
    expect(screen.queryByRole("button")).toBeNull();
  });
});

describe("TranscriptEvidence", () => {
  const turns = [
    { index: 0, role: "user", text: "Horario de la piscina", t: 1.2 },
    { index: 1, role: "assistant", text: "Abre de 7 a 22", t: 3 },
    { index: 2, role: "system", text: "Llamada pasada a recepción" },
    { index: 3, role: "agent", text: "Hola, te atiende recepción" },
  ];
  const turno = (i: number) => document.querySelector(`[data-turn-index="${i}"]`)!;

  it("es una conversación: el cliente a un lado, el agente y la persona al otro", () => {
    render(<TranscriptEvidence turns={turns} />);
    expect([0, 1, 3].map((i) => turno(i).querySelector('[data-slot="message"]')!.getAttribute("data-align"))).toEqual(["start", "end", "end"]);
    expect([0, 1, 3].map((i) => turno(i).querySelector('[data-slot="bubble"]')!.getAttribute("data-variant"))).toEqual(["muted", "agent", "tinted"]);
    for (const quien of ["Cliente", "Agente", "Persona"]) expect(screen.getByText(quien)).toBeTruthy();
    expect(turno(2).querySelector('[data-slot="marker"]')!.textContent).toBe("Llamada pasada a recepción");
  });

  it("los turnos con un hallazgo lo dicen y el elegido se lleva a la vista", () => {
    // Sin maquetación en los tests: cada turno ocupa 100 px, uno debajo de otro.
    const rect = vi.spyOn(HTMLElement.prototype, "getBoundingClientRect").mockImplementation(function (this: HTMLElement) {
      return new DOMRect(0, Number(this.dataset.turnIndex ?? 0) * 100, 100, this.dataset.turnIndex ? 100 : 0);
    });
    const scrollTo = vi.spyOn(HTMLElement.prototype, "scrollTo").mockImplementation(() => {});
    const ref = createRef<TranscriptEvidenceHandle>();
    const { rerender } = render(<TranscriptEvidence ref={ref} turns={turns} highlightIndexes={[1]} />);
    expect([0, 1].map((i) => turno(i).textContent!.includes("Hallazgo"))).toEqual([false, true]);
    expect(scrollTo).not.toHaveBeenCalled();
    rerender(<TranscriptEvidence ref={ref} turns={turns} highlightIndexes={[1]} highlightIndex={1} />);
    expect(turno(1).getAttribute("aria-current")).toBe("true");
    expect(scrollTo).toHaveBeenLastCalledWith({ top: 150, behavior: "smooth" });
    ref.current!.scrollToTurn(3);
    expect(scrollTo).toHaveBeenLastCalledWith({ top: 350, behavior: "smooth" });
    scrollTo.mockRestore();
    rect.mockRestore();
  });

  it("la hora de cada turno lleva a ese segundo del audio", () => {
    const onSeek = vi.fn();
    render(<TranscriptEvidence turns={turns} onSeek={onSeek} />);
    fireEvent.click(screen.getByRole("button", { name: "Ir al momento 0:03" }));
    expect(onSeek).toHaveBeenCalledWith(3, turns[1]);
  });

  it("con lo que duró, dice dónde empieza y dónde acaba la llamada, cada uno con su icono", () => {
    render(<TranscriptEvidence turns={turns} duration={90} />);
    const [inicio, fin] = ["Inicio de la llamada", "Fin de la llamada, 1:30"].map((t) => screen.getByText(t).closest('[data-slot="marker"]')!);
    for (const m of [inicio, fin]) {
      expect(m.getAttribute("data-variant")).toBe("separator");
      expect(m.querySelector('[data-slot="marker-icon"] svg')).toBeTruthy();
    }
    expect(inicio.compareDocumentPosition(turno(0))).toBe(Node.DOCUMENT_POSITION_FOLLOWING);
    expect(fin.compareDocumentPosition(turno(3))).toBe(Node.DOCUMENT_POSITION_PRECEDING);
  });

  it("sin saber lo que duró, no los pone", () => {
    render(<TranscriptEvidence turns={turns} />);
    expect(screen.queryByText(/de la llamada/)).toBeNull();
  });

  it("vacía", () => {
    render(<TranscriptEvidence turns={[]} />);
    expect(screen.getByText("Sin transcripción")).toBeTruthy();
  });
});

describe("ToolCallTimeline", () => {
  const paso = (name: string, extra = {}) => ({ name, input: { q: "piscina" }, ...extra });
  const titulos = () => [...document.querySelectorAll('[data-slot="trace-title"]')].map((t) => t.textContent);

  it("dice en palabras lo que ha hecho; el nombre técnico y los datos, al abrir el paso", () => {
    render(<ToolCallTimeline calls={[paso("kb_search", { durationMs: 320, output: '{"bloques":2}' })]} />);
    expect(titulos()).toEqual(["Ha consultado la información del centro"]);
    expect(screen.getByText("0,3 s")).toBeTruthy();
    expect(screen.queryByText("kb_search")).toBeNull();
    fireEvent.click(screen.getByRole("button", { name: /Ha consultado/ }));
    expect(screen.getByText("kb_search")).toBeTruthy();
    expect(screen.getByText(/piscina/)).toBeTruthy();
    expect(screen.getByText(/"bloques": 2/)).toBeTruthy();
  });

  it("si falla dice lo que ha intentado y qué ha pasado", () => {
    render(<ToolCallTimeline calls={[
      { name: "create_booking", error: "timeout", durationMs: 10200 },
      { name: "crear_reserva", error: true },
      { name: "enviar_whatsapp", status: "failed", error: "HTTP 500" },
    ]} />);
    expect(titulos()).toEqual(["Ha intentado reservar", "Ha intentado crear reserva", "Ha intentado enviar un WhatsApp"]);
    expect(screen.getByText("No ha respondido")).toBeTruthy();
    expect(screen.getByText("10,2 s")).toBeTruthy();
    expect(screen.getAllByText("Ha fallado").length).toBe(2);
    fireEvent.click(screen.getByRole("button", { name: /WhatsApp/ }));
    expect(screen.getByText("HTTP 500")).toBeTruthy();
  });

  it("una herramienta que no conoce se lee con su propio nombre, o con el que le da la app", () => {
    const calls = ["buscar_hueco", "hacer_ficha", "avisar_queja", "transfer_to_reception", "sync_crm"].map((name) => ({ name }));
    const { rerender } = render(<ToolCallTimeline calls={calls} />);
    expect(titulos()).toEqual(["Ha buscado hueco", "Ha hecho ficha", "Ha avisado al equipo", "Ha pasado la llamada", "Ha usado «sync crm»"]);
    rerender(<ToolCallTimeline calls={calls.slice(4)} labels={{ step: (name, failed) => `${name} ${failed}` }} />);
    expect(titulos()).toEqual(["sync_crm false"]);
  });

  it("la hora de cada paso lleva a ese segundo del audio", () => {
    const onSeek = vi.fn();
    render(<ToolCallTimeline calls={[paso("reservar", { tOffsetS: 2 })]} onSeek={onSeek} />);
    fireEvent.click(screen.getByRole("button", { name: "Ir al momento 0:02" }));
    expect(onSeek).toHaveBeenCalledWith(2);
  });

  it("corta los datos a los 2.000 caracteres", () => {
    render(<ToolCallTimeline calls={[{ name: "reservar", output: "x".repeat(3000) }]} />);
    fireEvent.click(screen.getByRole("button", { name: /Ha reservado/ }));
    expect(screen.getByText(/^x+…$/).textContent!.length).toBe(2001);
  });
});

describe("los textos del RAP en otro idioma", () => {
  afterEach(() => setLocale("es-ES"));

  it("salen en el de la app, y `labels` sigue mandando", () => {
    setLocale("ca-ES");
    const { rerender } = render(<RapVerdictBadge verdict="no_basis" />);
    expect(document.body.textContent).toBe("Sense avaluarConversa massa curta");
    rerender(<GateBadge state={false} />);
    expect(document.body.textContent).toBe("Tancada");
    rerender(<SeverityBadge severity="medium" />);
    expect(document.body.textContent).toBe("Mitjana");
    rerender(<SeverityBadge severity="medium" labels={{ medium: "Moderada" }} />);
    expect(document.body.textContent).toBe("Moderada");
    rerender(<DimensionBars values={{ ve: 80 }} showWeights />);
    expect(screen.getByRole("meter", { name: "Veracitat" })).toBeTruthy();
    expect(screen.getByText("pes 30")).toBeTruthy();
    expect(screen.getAllByText("Sense avaluar")).toHaveLength(3);
  });

  it("también la cita, el hallazgo, la transcripción y los pasos", () => {
    setLocale("en-US");
    const { rerender } = render(<GateRow label="Transfer" state={null} evidence={[{ quote: "Bye", turnIndex: 4 }]} onSeek={() => {}} />);
    expect(screen.getByText("Not measured")).toBeTruthy();
    expect(screen.getByRole("button", { name: "Go to moment turn 4" })).toBeTruthy();
    rerender(<FindingCard patternCode="VE-1" severity="high" dimension="ve" verdict="confirmed" confidence={0.9} penalty={-3} />);
    for (const text of ["High", "Confirmed", "Truthfulness", "90% confidence", "−3 points"]) expect(screen.getByText(text)).toBeTruthy();
    rerender(<TranscriptEvidence turns={[{ index: 0, role: "user", text: "Hi", t: 2 }]} duration={60} highlightIndexes={[0]} onSeek={() => {}} />);
    for (const text of ["Customer", "Finding", "Start of the call", "End of the call, 1:00"]) expect(screen.getByText(text)).toBeTruthy();
    rerender(<TranscriptEvidence turns={[]} />);
    expect(document.body.textContent).toBe("No transcript");
    rerender(<ToolCallTimeline calls={[]} />);
    expect(document.body.textContent).toBe("No tools used");
    rerender(<ToolCallTimeline calls={[{ name: "create_booking", error: "timeout" }]} />);
    expect(screen.getByText("Tried to book")).toBeTruthy();
    expect(screen.getByText("No response")).toBeTruthy();
  });
});
