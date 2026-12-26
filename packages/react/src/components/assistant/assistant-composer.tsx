import { forwardRef, useCallback, useEffect, useImperativeHandle, useLayoutEffect, useRef, useState } from "react";
import { ArrowUpIcon, MicrophoneIcon } from "@phosphor-icons/react";
import {
  InputGroup,
  InputGroupAddon,
  InputGroupButton,
  InputGroupText,
  InputGroupTextarea,
} from "../ui/input-group";
import { cn } from "../../lib/utils";
import {
  AssistantVoiceBar,
  DEFAULT_ASSISTANT_VOICE_BAR_LABELS,
  type AssistantVoiceBarLabels,
  type AssistantVoiceController,
} from "./assistant-voice-bar";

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
 * La caja de escribir, como el Prompt Input de shadcn: crece con el texto y se envía con la flecha o con Enter
 * (Shift+Enter salta de línea). Con `voice`, micro a la izquierda de enviar: al pulsarlo la caja pasa a la barra de
 * dictado (ondas del micro, tiempo, ✕ / ✓) y el texto transcrito vuelve a la caja para revisarlo.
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

    // Con el atributo `autoFocus`, el navegador movería la página hasta la caja.
    useEffect(() => {
      if (autoFocus) textareaRef.current?.focus({ preventScroll: true });
    }, []);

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

    // `field-sizing: content`, el de shadcn, no llega a todos los navegadores: el alto se pone a mano, con tope en el CSS.
    useLayoutEffect(() => {
      const el = textareaRef.current;
      if (!el) return;
      el.style.height = "auto";
      el.style.height = `${el.scrollHeight}px`;
    }, [value]);

    const canSend = value.trim().length > 0 && !disabled;

    const submit = useCallback(() => {
      const q = value.trim();
      if (!q || disabled) return;
      onSend(q);
      setValue("");
      textareaRef.current?.focus();
    }, [value, disabled, onSend]);

    if (mode !== "idle") {
      return (
        <InputGroup className={cn("h-auto rounded-2xl p-3", className)}>
          <AssistantVoiceBar state={mode} levels={levels} seconds={seconds} onCancel={cancelDictation} onStop={() => void stopDictation()} labels={l} />
        </InputGroup>
      );
    }

    return (
      <InputGroup className={className}>
        <InputGroupTextarea
          ref={textareaRef}
          value={value}
          placeholder={placeholderText}
          aria-label={placeholderText}
          onChange={(e) => setValue(e.target.value)}
          onKeyDown={(e) => {
            if (e.key === "Enter" && !e.shiftKey && !e.nativeEvent.isComposing) {
              e.preventDefault();
              submit();
            }
          }}
          className="max-h-36 min-h-14"
        />
        <InputGroupAddon align="block-end" className="pt-1">
          {voiceError && <InputGroupText role="alert" className="text-xs text-destructive">{voiceError}</InputGroupText>}
          {voice && (
            <InputGroupButton
              size="icon-sm"
              className="ml-auto"
              aria-label={l.dictate}
              title={l.dictate}
              disabled={disabled}
              onClick={() => void startDictation()}
            >
              <MicrophoneIcon />
            </InputGroupButton>
          )}
          <InputGroupButton
            size="icon-sm"
            variant="default"
            className={cn(!voice && "ml-auto")}
            aria-label={l.send}
            disabled={!canSend}
            onClick={submit}
          >
            <ArrowUpIcon />
          </InputGroupButton>
        </InputGroupAddon>
      </InputGroup>
    );
  },
);
AssistantComposer.displayName = "AssistantComposer";
