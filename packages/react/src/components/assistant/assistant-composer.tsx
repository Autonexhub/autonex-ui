import { forwardRef, useCallback, useEffect, useImperativeHandle, useLayoutEffect, useRef, useState } from "react";
import { ArrowUpIcon, MicrophoneIcon } from "@phosphor-icons/react";
import { cn } from "../../lib/utils";
import { Button } from "../ui/button";
import { Textarea } from "../ui/textarea";
import {
  AssistantVoiceBar,
  DEFAULT_ASSISTANT_VOICE_BAR_LABELS,
  type AssistantVoiceBarLabels,
  type AssistantVoiceController,
} from "./assistant-voice-bar";

const MAX_LINES = 4;

export interface AssistantComposerHandle {
  focus: () => void;
  /** Añade texto al final de lo escrito (con un espacio) y enfoca la caja. */
  insertText: (text: string) => void;
}

export type AssistantComposerLabels = AssistantVoiceBarLabels & {
  placeholder: string;
  send: string;
  dictate: string;
};

export const DEFAULT_ASSISTANT_COMPOSER_LABELS: AssistantComposerLabels = {
  ...DEFAULT_ASSISTANT_VOICE_BAR_LABELS,
  placeholder: "¿En qué te puedo ayudar hoy?",
  send: "Enviar pregunta",
  dictate: "Dictar",
};

const SAMPLE_MS = 70;

export interface AssistantComposerProps {
  onSend: (question: string) => void;
  /** Deshabilita el envío mientras el asistente responde. */
  disabled?: boolean;
  /** Atajo para `labels.placeholder`. */
  placeholder?: string;
  autoFocus?: boolean;
  labels?: Partial<AssistantComposerLabels>;
  /** Dictado: micro dentro de la caja (junto a enviar); al hablar, ondas + tiempo; el texto vuelve a la caja. */
  voice?: AssistantVoiceController;
  className?: string;
}

/**
 * Caja de chat del asistente: `Textarea` auto-crecible de 1 a 4 líneas dentro de
 * un contenedor `rounded-2xl border bg-card shadow-elev`, con el botón de enviar
 * redondo `bg-primary` (ArrowUp) abajo a la derecha, activo solo con texto.
 * Enter envía; Shift+Enter salta línea. Con `voice`, micro a la izquierda de enviar: al pulsarlo la caja pasa a
 * la barra de dictado (ondas del micro, tiempo, ✕ / ✓) y el texto transcrito vuelve a la caja para revisarlo.
 */
export const AssistantComposer = forwardRef<AssistantComposerHandle, AssistantComposerProps>(
  ({ onSend, disabled = false, placeholder, autoFocus = false, labels, voice, className }, ref) => {
    const l = { ...DEFAULT_ASSISTANT_COMPOSER_LABELS, ...labels };
    const placeholderText = placeholder ?? l.placeholder;
    const [value, setValue] = useState("");
    const textareaRef = useRef<HTMLTextAreaElement>(null);

    const insertText = useCallback((text: string) => {
      const t = text.trim();
      if (t) setValue((v) => (v.trim() ? `${v.trimEnd()} ${t}` : t));
      requestAnimationFrame(() => textareaRef.current?.focus());
    }, []);

    useImperativeHandle(ref, () => ({ focus: () => textareaRef.current?.focus(), insertText }), [insertText]);

    // Dictado: reposo → grabando (ondas + tiempo) → transcribiendo → texto en la caja.
    const [mode, setMode] = useState<"idle" | "recording" | "transcribing">("idle");
    const [levels, setLevels] = useState<number[]>([]);
    const [seconds, setSeconds] = useState(0);
    const [voiceError, setVoiceError] = useState("");
    const run = useRef(0); // invalida resultados de una grabación cancelada
    const stopRef = useRef<() => void>(() => undefined);

    const stopDictation = useCallback(async () => {
      if (!voice) return;
      const id = run.current;
      setMode("transcribing");
      try {
        const text = await voice.stop();
        if (run.current !== id) return;
        setMode("idle");
        insertText(text);
      } catch (e) {
        if (run.current !== id) return;
        setMode("idle");
        setVoiceError((e as Error).message || "No se ha podido transcribir el audio.");
      }
    }, [voice, insertText]);
    stopRef.current = () => void stopDictation();

    const startDictation = useCallback(async () => {
      if (!voice) return;
      setVoiceError("");
      run.current += 1;
      try {
        await voice.start();
        setLevels([]);
        setSeconds(0);
        setMode("recording");
      } catch (e) {
        setVoiceError((e as Error).message || "No hay acceso al micrófono.");
      }
    }, [voice]);

    const cancelDictation = useCallback(() => {
      run.current += 1;
      voice?.cancel();
      setMode("idle");
      textareaRef.current?.focus();
    }, [voice]);

    useEffect(() => {
      if (mode !== "recording" || !voice) return;
      const started = Date.now();
      const max = (voice.maxSeconds ?? 60) * 1000;
      const t = window.setInterval(() => {
        setLevels((ls) => [...ls.slice(-79), voice.level()]);
        const ms = Date.now() - started;
        setSeconds(Math.floor(ms / 1000));
        if (ms >= max) stopRef.current();
      }, SAMPLE_MS);
      return () => window.clearInterval(t);
    }, [mode, voice]);

    // Si se desmonta grabando o transcribiendo, se suelta el micro.
    const modeRef = useRef(mode);
    modeRef.current = mode;
    useEffect(() => () => { if (modeRef.current !== "idle") voice?.cancel(); }, [voice]);

    // Auto-crecimiento explícito (field-sizing:content no llega a todos los
    // navegadores): alto = contenido, con tope de 4 líneas y scroll interno.
    useLayoutEffect(() => {
      const el = textareaRef.current;
      if (!el) return;
      el.style.height = "auto";
      const lineHeight = parseFloat(getComputedStyle(el).lineHeight) || 24;
      const max = Math.round(lineHeight * MAX_LINES);
      el.style.height = `${Math.min(el.scrollHeight, max)}px`;
      el.style.overflowY = el.scrollHeight > max ? "auto" : "hidden";
    }, [value]);

    const canSend = value.trim().length > 0 && !disabled;

    const submit = useCallback(() => {
      const q = value.trim();
      if (!q || disabled) return;
      onSend(q);
      setValue("");
      textareaRef.current?.focus();
    }, [value, disabled, onSend]);

    return (
      <div
        data-slot="assistant-composer"
        className={cn(
          "flex w-full flex-col gap-2 rounded-2xl border border-border bg-card px-4 pt-3 pb-3 shadow-elev transition-[border-color,box-shadow]",
          "has-[textarea:focus-visible]:border-ring has-[textarea:focus-visible]:ring-2 has-[textarea:focus-visible]:ring-ring/30",
          className,
        )}
      >
        {mode !== "idle" ? (
          <AssistantVoiceBar state={mode} levels={levels} seconds={seconds} onCancel={cancelDictation} onStop={() => void stopDictation()} labels={l} />
        ) : (
          <>
            <Textarea
              ref={textareaRef}
              value={value}
              rows={1}
              autoFocus={autoFocus}
              placeholder={placeholderText}
              aria-label={placeholderText}
              onChange={(e) => setValue(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === "Enter" && !e.shiftKey && !e.nativeEvent.isComposing) {
                  e.preventDefault();
                  submit();
                }
              }}
              className="min-h-6 rounded-none border-0 bg-transparent p-0 leading-6 shadow-none ring-0 focus-visible:border-transparent focus-visible:ring-0"
            />
            <div className="flex items-center justify-end gap-1">
              {voiceError && <p role="alert" className="mr-auto truncate text-xs text-destructive">{voiceError}</p>}
              {voice && (
                <Button
                  type="button"
                  size="icon-sm"
                  variant="ghost"
                  aria-label={l.dictate}
                  title={l.dictate}
                  disabled={disabled}
                  onClick={() => void startDictation()}
                  className="rounded-full text-muted-foreground"
                >
                  <MicrophoneIcon className="h-4 w-4" />
                </Button>
              )}
              <Button
                type="button"
                size="icon-sm"
                aria-label={l.send}
                disabled={!canSend}
                onClick={submit}
                className="rounded-full"
              >
                <ArrowUpIcon className="h-4 w-4" weight="bold" />
              </Button>
            </div>
          </>
        )}
      </div>
    );
  },
);
AssistantComposer.displayName = "AssistantComposer";
