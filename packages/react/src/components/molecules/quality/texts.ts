import { formatNumber } from "../../../lib/format";
import { getLanguage, type Language } from "../../../lib/locale";

const spanish = {
  gates: { open: "Abierta", closed: "Cerrada", unmeasured: "Sin medir" },
  lowConfidence: "Dato poco fiable",
  verdict: {
    states: { pass: "Aprobada", fail: "No aprobada", unrated: "Sin evaluar" },
    details: { indeterminate: "Faltan datos por medir", no_basis: "Conversación demasiado corta" },
  },
  severity: { critical: "Crítica", high: "Alta", medium: "Media", low: "Baja" },
  dimensions: { ve: "Veracidad", pr: "Proceso", co: "Conducción", te: "Técnica" },
  unevaluated: "Sin evaluar",
  weight: (w: number) => `peso ${w}`,
  goTo: "Ir al momento",
  turn: (index: number) => `turno ${index}`,
  finding: {
    confirmed: "Confirmado",
    rejected: "Rechazado",
    /** De 0 a 100. */
    confidence: (pct: number) => `${pct} % de confianza`,
    penalty: (points: number) => `${formatNumber(points, { signDisplay: "exceptZero" })} puntos`,
  },
  transcript: {
    roles: { user: "Cliente", contact: "Cliente", assistant: "Agente", bot: "Agente", agent: "Persona" } as Record<string, string>,
    empty: "Sin transcripción",
    evidence: "Hallazgo",
    start: "Inicio de la llamada",
    end: "Fin de la llamada",
  },
  tools: { timeout: "No ha respondido", failed: "Ha fallado", error: "Error", input: "Entrada", output: "Salida" },
  noTools: "No ha usado ninguna herramienta",
};

export type RapTexts = typeof spanish;

/** Los textos del RAP en los tres idiomas. Cada pieza deja cambiar los suyos con sus props. */
export const RAP_TEXTS: Record<Language, RapTexts> = {
  es: spanish,
  ca: {
    gates: { open: "Oberta", closed: "Tancada", unmeasured: "Sense mesurar" },
    lowConfidence: "Dada poc fiable",
    verdict: {
      states: { pass: "Aprovada", fail: "No aprovada", unrated: "Sense avaluar" },
      details: { indeterminate: "Falten dades per mesurar", no_basis: "Conversa massa curta" },
    },
    severity: { critical: "Crítica", high: "Alta", medium: "Mitjana", low: "Baixa" },
    dimensions: { ve: "Veracitat", pr: "Procés", co: "Conducció", te: "Tècnica" },
    unevaluated: "Sense avaluar",
    weight: (w) => `pes ${w}`,
    goTo: "Ves al moment",
    turn: (index) => `torn ${index}`,
    finding: {
      confirmed: "Confirmat",
      rejected: "Rebutjat",
      confidence: (pct) => `${pct} % de confiança`,
      penalty: (points) => `${formatNumber(points, { signDisplay: "exceptZero" })} punts`,
    },
    transcript: {
      roles: { user: "Client", contact: "Client", assistant: "Agent", bot: "Agent", agent: "Persona" },
      empty: "Sense transcripció",
      evidence: "Troballa",
      start: "Inici de la trucada",
      end: "Fi de la trucada",
    },
    tools: { timeout: "No ha respost", failed: "Ha fallat", error: "Error", input: "Entrada", output: "Sortida" },
    noTools: "No ha fet servir cap eina",
  },
  en: {
    gates: { open: "Open", closed: "Closed", unmeasured: "Not measured" },
    lowConfidence: "Unreliable data",
    verdict: {
      states: { pass: "Passed", fail: "Not passed", unrated: "Not evaluated" },
      details: { indeterminate: "Some data is missing", no_basis: "Conversation too short" },
    },
    severity: { critical: "Critical", high: "High", medium: "Medium", low: "Low" },
    dimensions: { ve: "Truthfulness", pr: "Process", co: "Conduct", te: "Technical" },
    unevaluated: "Not evaluated",
    weight: (w) => `weight ${w}`,
    goTo: "Go to moment",
    turn: (index) => `turn ${index}`,
    finding: {
      confirmed: "Confirmed",
      rejected: "Rejected",
      confidence: (pct) => `${pct}% confidence`,
      penalty: (points) => `${formatNumber(points, { signDisplay: "exceptZero" })} points`,
    },
    transcript: {
      roles: { user: "Customer", contact: "Customer", assistant: "Agent", bot: "Agent", agent: "Person" },
      empty: "No transcript",
      evidence: "Finding",
      start: "Start of the call",
      end: "End of the call",
    },
    tools: { timeout: "No response", failed: "Failed", error: "Error", input: "Input", output: "Output" },
    noTools: "No tools used",
  },
};

export const rapTexts = (): RapTexts => RAP_TEXTS[getLanguage()];
