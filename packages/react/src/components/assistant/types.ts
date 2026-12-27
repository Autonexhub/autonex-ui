export type AssistantThreadResultType = "conversation" | "metrics";

/** Conversación o dato que ha usado para responder: enlace plegado bajo la respuesta. */
export interface AssistantThreadResult {
  type: AssistantThreadResultType;
  id?: string | number;
  title: string;
  subtitle?: string;
  url: string;
}

/** Un paso del asistente: basta con la herramienta que usa, en el orden en que la usa. */
export interface AssistantStep {
  /** Nombre técnico; en pantalla sale su frase («Ha mirado las clases»), nunca el nombre. */
  tool?: string;
  /** Frase propia, si la app ya la tiene. */
  title?: string;
  /** Solo si ha fallado: el que está en marcha es el último mientras se espera la respuesta. */
  status?: "error";
}

/** Un cambio que el asistente ha preparado y no hace sin permiso. */
export interface AssistantProposal {
  id: string | number;
  /** La pregunta: «¿Pongo a Carlos Ruiz en Natación?». */
  title: string;
  description?: string;
  /** Sin él, espera respuesta. Contestado, queda en una línea. */
  status?: "running" | "confirmed" | "cancelled" | "error";
}

/** Una de las respuestas posibles cuando el asistente tiene una duda. */
export interface AssistantOption {
  label: string;
  value: string;
}

export interface AssistantThreadUserMessage {
  id: string;
  role: "user";
  content: string;
}

export interface AssistantThreadBotMessage {
  id: string;
  role: "assistant";
  content: string;
  results: AssistantThreadResult[];
  scope?: "ok" | "unsupported";
  /** `true` si es el mensaje de error ("No he podido responder…"). */
  error?: boolean;
  /** Pregunta que originó este mensaje (para Reintentar). */
  question?: string;
  /** `true` una vez terminado el revelado por palabras (no se vuelve a animar). */
  revealed?: boolean;
  /** Lo que ha hecho para responder: queda plegado encima de la respuesta. */
  steps?: AssistantStep[];
  proposal?: AssistantProposal;
  options?: AssistantOption[];
  /** Pulgar ya guardado. */
  feedback?: AssistantFeedback;
}

export type AssistantThreadMessage = AssistantThreadUserMessage | AssistantThreadBotMessage;

export type AssistantFeedback = "like" | "dislike";

/** Fila de la lista de chats guardados (el texto de fecha llega ya formateado). */
export interface AssistantChatListItem {
  id: string | number;
  title: string;
  /** Quién lo creó; sin él se usa `labels.unknownAuthor`. */
  author?: string | null;
  /** Fecha ya formateada ("hace 5 min"). */
  date?: string | null;
}
