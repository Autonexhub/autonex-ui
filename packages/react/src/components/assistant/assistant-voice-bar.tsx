import { CheckIcon, XIcon } from "@phosphor-icons/react";
import { cn } from "../../lib/utils";
import { InputGroupButton } from "../ui/input-group";
import { Trace, TraceIcon, TraceLine, TraceTitle } from "../ui/trace";
import { StepIcon } from "./assistant-steps";

/**
 * Lo que la app aporta para dictar en la caja del asistente (micro dentro de la caja, estilo ChatGPT/Claude).
 * La caja lleva el estado (reposo → grabando → transcribiendo → texto en la caja); la app graba y transcribe.
 */
export interface AssistantVoiceController {
  /** Empieza a grabar. Rechaza con un `Error` legible (p. ej. sin permiso de micro). */
  start: () => Promise<void>;
  /** Para y transcribe: resuelve con el texto (va a la caja para revisarlo). Rechaza con un `Error` legible. */
  stop: () => Promise<string>;
  /** Descarta la grabación en curso. */
  cancel: () => void;
  /** Volumen actual del micro, 0–1 (se lee ~15 veces por segundo para las ondas). */
  level: () => number;
  /** Corte automático en segundos (por defecto 60). */
  maxSeconds?: number;
}

export interface AssistantVoiceBarLabels {
  cancelDictation: string;
  stopDictation: string;
  transcribing: string;
}

export const DEFAULT_ASSISTANT_VOICE_BAR_LABELS: AssistantVoiceBarLabels = {
  cancelDictation: "Cancelar dictado",
  stopDictation: "Listo",
  transcribing: "Transcribiendo",
};

export interface AssistantVoiceBarProps {
  state: "recording" | "transcribing";
  /** Volúmenes recientes, 0–1, del más antiguo al más nuevo (se pintan los últimos `bars`). */
  levels: number[];
  seconds: number;
  onCancel: () => void;
  onStop: () => void;
  bars?: number;
  labels?: Partial<AssistantVoiceBarLabels>;
  className?: string;
}

const clock = (s: number) => `${Math.floor(s / 60)}:${String(Math.floor(s % 60)).padStart(2, "0")}`;

/**
 * Barra de dictado que ocupa la caja mientras se habla: ondas con el volumen real del micro (entran por la
 * derecha), el tiempo, ✕ para descartar y ✓ para transcribir. Transcribiendo: solo ✕.
 */
export function AssistantVoiceBar({ state, levels, seconds, onCancel, onStop, bars = 40, labels, className }: AssistantVoiceBarProps) {
  const l = { ...DEFAULT_ASSISTANT_VOICE_BAR_LABELS, ...labels };
  const shown = levels.slice(-bars);
  const padded = [...Array(Math.max(0, bars - shown.length)).fill(0), ...shown] as number[];
  const recording = state === "recording";

  return (
    <div data-slot="assistant-voice-bar" className={cn("flex h-8 w-full items-center gap-3", className)}>
      {recording ? (
        <>
          <div aria-hidden className="flex h-6 min-w-0 flex-1 items-center justify-end gap-[3px] overflow-hidden">
            {padded.map((v, i) => (
              <span
                key={i}
                className="w-[3px] shrink-0 rounded-full bg-foreground transition-[height] duration-75"
                style={{ height: `${Math.max(3, Math.round(Math.min(1, v) * 24))}px` }}
              />
            ))}
          </div>
          <span className="shrink-0 text-xs tabular-nums text-muted-foreground">{clock(seconds)}</span>
        </>
      ) : (
        <Trace role="status">
          <TraceLine status="running">
            <TraceIcon><StepIcon status="running" /></TraceIcon>
            <TraceTitle>{l.transcribing}</TraceTitle>
          </TraceLine>
        </Trace>
      )}
      <InputGroupButton size="icon-sm" aria-label={l.cancelDictation} onClick={onCancel}>
        <XIcon />
      </InputGroupButton>
      {recording && (
        <InputGroupButton size="icon-sm" variant="default" aria-label={l.stopDictation} onClick={onStop}>
          <CheckIcon />
        </InputGroupButton>
      )}
    </div>
  );
}
