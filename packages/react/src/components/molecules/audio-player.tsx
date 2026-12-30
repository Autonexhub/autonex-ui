import { useEffect, useImperativeHandle, useRef, useState, useSyncExternalStore, type ReactNode, type Ref } from "react"
import type WaveSurfer from "wavesurfer.js"
import { ArrowClockwiseIcon, ArrowCounterClockwiseIcon, DownloadSimpleIcon, PauseIcon, PlayIcon } from "@phosphor-icons/react"
import { formatNumber } from "../../lib/format"
import { cn } from "../../lib/utils"
import { currentTheme, watchTheme } from "../../lib/watch-theme"
import { Button } from "../ui/button"
import { Tooltip, TooltipContent, TooltipTrigger } from "../ui/tooltip"
import { LoadError } from "./load-error"
import { formatOffset } from "./quality/format"
import { AudioPlayerSkeleton } from "./skeletons"

const RATES = [0.8, 1, 1.2, 1.5, 2]
const DEFAULT_RATE = 1.2

export interface AudioPlayerLabels {
  /** Qué suena, para un lector de pantalla. */
  audio: string
  rewind: string
  forward: string
  play: string
  pause: string
  /** Recibe la velocidad ya escrita: «1,2». */
  speed: (rate: string) => string
  changeSpeed: string
  download: string
  loadError: string
  retry: string
}

export const DEFAULT_AUDIO_PLAYER_LABELS: AudioPlayerLabels = {
  audio: "Audio de la llamada",
  rewind: "Retroceder 5 segundos",
  forward: "Avanzar 10 segundos",
  play: "Reproducir",
  pause: "Pausar",
  speed: (rate) => `Velocidad: ${rate}x`,
  changeSpeed: "Cambiar la velocidad",
  download: "Descargar audio",
  loadError: "No se ha podido cargar el audio",
  retry: "Reintentar",
}

export interface AudioPlayerHandle {
  /** Lleva el audio a ese segundo y lo pone en marcha. */
  playFrom: (seconds: number) => void
}

export interface AudioPlayerProps {
  url: string
  /** Con qué nombre se descarga. Sin él, no se puede descargar. */
  filename?: string
  /** El segundo por el que va, según suena o al moverlo. */
  onTime?: (seconds: number) => void
  labels?: Partial<AudioPlayerLabels>
  /** Solo para colocarlo. */
  className?: string
  ref?: Ref<AudioPlayerHandle>
}

/** La onda se dibuja en un lienzo, que no entiende las variables del tema. Sin transparencia: la heredaría lo que ya ha sonado. */
const waveColors = (element: HTMLElement) => {
  const color = (name: string) => getComputedStyle(element).getPropertyValue(name).trim()
  return {
    waveColor: `color-mix(in srgb, ${color("--muted-foreground")} 35%, ${color("--background")})`,
    progressColor: color("--foreground"),
    cursorColor: color("--foreground"),
  }
}

/** Los segundos que salta un botón, dentro de su flecha: el número es parte del dibujo. */
const Seconds = ({ value }: { value: number }) => (
  <svg viewBox="0 0 16 16" aria-hidden className="absolute">
    <text x="8" y="8" dy="0.36em" textAnchor="middle" fontSize="8" fontWeight="600" fill="currentColor">
      {value}
    </text>
  </svg>
)

const Hint = ({ label, children }: { label: string; children: ReactNode }) => (
  <Tooltip>
    <TooltipTrigger asChild>{children}</TooltipTrigger>
    <TooltipContent>{label}</TooltipContent>
  </Tooltip>
)

/** El audio de una llamada, con su onda: se pulsa en ella para ir a ese momento. Donde no cabe en una línea, la onda va encima. */
export function AudioPlayer({ url, filename, onTime, labels, className, ref }: AudioPlayerProps) {
  const l = { ...DEFAULT_AUDIO_PLAYER_LABELS, ...labels }
  const theme = useSyncExternalStore(watchTheme, currentTheme, () => "")
  const wave = useRef<HTMLDivElement>(null)
  const player = useRef<WaveSurfer | null>(null)
  /** El segundo que se ha pedido antes de que cargue. */
  const pending = useRef<number | null>(null)
  const report = useRef(onTime)
  useEffect(() => {
    report.current = onTime
  })
  const [attempt, setAttempt] = useState(0)
  const [state, setState] = useState<"loading" | "ready" | "failed">("loading")
  const [duration, setDuration] = useState(0)
  const [time, setTime] = useState(0)
  const [playing, setPlaying] = useState(false)
  const [rate, setRate] = useState(DEFAULT_RATE)

  const playFrom = (seconds: number) => {
    const audio = player.current
    if (!audio?.getDuration()) {
      pending.current = seconds
      return
    }
    audio.setTime(Math.min(audio.getDuration(), Math.max(0, seconds)))
    if (!audio.isPlaying()) void audio.play()
  }
  useImperativeHandle(ref, () => ({ playFrom }))

  useEffect(() => {
    let gone = false
    setState("loading")
    setTime(0)
    import("wavesurfer.js").then(
      ({ default: WaveSurfer }) => {
        if (gone || !wave.current) return
        const audio = WaveSurfer.create({
          container: wave.current,
          url,
          height: 40,
          barWidth: 2,
          barGap: 1,
          barRadius: 2,
          cursorWidth: 2,
          normalize: true,
          ...waveColors(wave.current),
        })
        player.current = audio
        audio.on("ready", (seconds) => {
          setDuration(seconds)
          setState("ready")
          setRate(DEFAULT_RATE)
          audio.setPlaybackRate(DEFAULT_RATE, true)
          if (pending.current !== null) playFrom(pending.current)
          pending.current = null
        })
        audio.on("timeupdate", (seconds) => {
          setTime(seconds)
          if (seconds > 0) report.current?.(seconds)
        })
        audio.on("play", () => setPlaying(true))
        audio.on("pause", () => setPlaying(false))
        audio.on("finish", () => setPlaying(false))
        // El de un audio que ya se ha cambiado por otro no cuenta.
        audio.on("error", () => !gone && setState("failed"))
      },
      () => !gone && setState("failed"),
    )
    return () => {
      gone = true
      player.current?.destroy()
      player.current = null
    }
  }, [url, attempt])

  useEffect(() => {
    if (wave.current) player.current?.setOptions(waveColors(wave.current))
  }, [theme])

  const skip = (seconds: number) => player.current?.setTime(Math.min(duration, Math.max(0, time + seconds)))
  const changeRate = () => {
    const next = RATES[(RATES.indexOf(rate) + 1) % RATES.length]
    player.current?.setPlaybackRate(next, true)
    setRate(next)
  }
  const jump = (label: string, seconds: number, icon: ReactNode) => (
    <Hint label={label}>
      <Button variant="ghost" size="icon-sm" className="relative text-muted-foreground" aria-label={label} onClick={() => skip(seconds)}>
        {icon}
        <Seconds value={Math.abs(seconds)} />
      </Button>
    </Hint>
  )
  const clock = "w-10 text-xs font-medium text-muted-foreground tabular-nums"

  return (
    <div className={cn("@container/audio grid *:col-start-1 *:row-start-1", className)}>
      {state === "loading" && <AudioPlayerSkeleton />}
      {state === "failed" && <LoadError title={l.loadError} onRetry={() => setAttempt((n) => n + 1)} labels={{ retry: l.retry }} />}
      <div
        role="group"
        aria-label={l.audio}
        className={cn("flex min-w-0 flex-wrap items-center gap-3 @md/audio:flex-nowrap", state === "loading" && "invisible", state === "failed" && "hidden")}
      >
        {jump(l.rewind, -5, <ArrowCounterClockwiseIcon />)}
        <Hint label={playing ? l.pause : l.play}>
          <Button size="icon-lg" aria-label={playing ? l.pause : l.play} onClick={() => void player.current?.playPause()}>
            {playing ? <PauseIcon weight="fill" className="size-5" /> : <PlayIcon weight="fill" className="size-5" />}
          </Button>
        </Hint>
        {jump(l.forward, 10, <ArrowClockwiseIcon />)}
        <span className={clock}>{formatOffset(time)}</span>
        <div ref={wave} className="order-first min-w-0 basis-full @md/audio:order-none @md/audio:flex-1 @md/audio:basis-0" />
        <span className={cn(clock, "ml-auto text-right @md/audio:ml-0")}>{formatOffset(duration)}</span>
        <Hint label={l.changeSpeed}>
          <Button variant="secondary" size="xs" aria-label={l.speed(formatNumber(rate))} onClick={changeRate} className="tabular-nums">
            {formatNumber(rate)}x
          </Button>
        </Hint>
        {filename && (
          <Hint label={l.download}>
            <Button variant="ghost" size="icon-sm" className="text-muted-foreground" aria-label={l.download} asChild>
              <a href={url} download={filename}>
                <DownloadSimpleIcon />
              </a>
            </Button>
          </Hint>
        )}
      </div>
    </div>
  )
}
