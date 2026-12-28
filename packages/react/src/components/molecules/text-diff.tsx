import { Fragment, useMemo, useState } from "react"
import { formatNumber } from "../../lib/format"
import { lineDiff, wordDiff, type TextSegment } from "../../lib/text-diff"
import { cn } from "../../lib/utils"
import { RowToggle } from "./table-card"

export interface TextDiffLabels {
  changed: (lines: number) => string
  added: (lines: number) => string
  removed: (lines: number) => string
  /** Las iguales, plegadas. */
  same: (lines: number) => string
}

const count = (n: number, one: string, many: string) => `${formatNumber(n)} ${n === 1 ? one : many}`

export const DEFAULT_TEXT_DIFF_LABELS: TextDiffLabels = {
  changed: (n) => count(n, "línea cambiada", "líneas cambiadas"),
  added: (n) => count(n, "línea nueva", "líneas nuevas"),
  removed: (n) => count(n, "línea quitada", "líneas quitadas"),
  same: (n) => count(n, "línea igual", "líneas iguales"),
}

export interface TextDiffProps {
  before: string
  after: string
  /** Solo para colocarlo. */
  className?: string
  labels?: Partial<TextDiffLabels>
}

/** Hasta aquí, dos valores de una línea se leen seguidos. */
const SHORT = 240

function Segments({ segments }: { segments: TextSegment[] }) {
  return segments.map(({ kind, text }, i) => {
    if (kind === "same") return <Fragment key={i}>{text}</Fragment>
    if (kind === "del") return <del key={i} className="bg-destructive-soft text-destructive">{text}</del>
    const previous = segments[i - 1]
    return (
      <Fragment key={i}>
        {previous?.kind === "del" && !/\s$/.test(previous.text) && " "}
        <ins className="bg-success-soft text-success no-underline">{text}</ins>
      </Fragment>
    )
  })
}

function Same({ lines, label }: { lines: string[]; label: string }) {
  const [open, setOpen] = useState(false)
  return (
    <>
      <div>
        <RowToggle open={open} onClick={() => setOpen(!open)}>
          <span className="font-normal text-muted-foreground">{label}</span>
        </RowToggle>
      </div>
      {open && lines.map((line, i) => <p key={i} className="min-h-lh text-muted-foreground">{line}</p>)}
    </>
  )
}

/**
 * Qué ha cambiado en un texto: lo quitado, tachado en rojo; lo nuevo, en verde. De un texto largo salen solo las líneas que
 * cambian, con las iguales plegadas.
 */
export function TextDiff({ before, after, className, labels }: TextDiffProps) {
  const l = { ...DEFAULT_TEXT_DIFF_LABELS, ...labels }
  const short = !`${before}${after}`.includes("\n") && before.length + after.length < SHORT
  const rows = useMemo(() => (short ? [] : lineDiff(before, after)), [short, before, after])
  if (short) {
    return <p className={cn("text-sm whitespace-pre-wrap wrap-anywhere", className)}><Segments segments={wordDiff(before, after)} /></p>
  }

  const summary = (["change", "add", "del"] as const).map((kind) => [kind, rows.filter((r) => r.kind === kind).length] as const).filter(([, n]) => n > 0)
  const say = { change: l.changed, add: l.added, del: l.removed }
  return (
    <div className={cn("flex min-w-0 flex-col gap-1 text-sm whitespace-pre-wrap wrap-anywhere", className)}>
      {summary.length > 0 && <p className="text-xs text-muted-foreground">{summary.map(([kind, n]) => say[kind](n)).join(", ")}</p>}
      {rows.map((row, i) => {
        if (row.kind === "fold") return <Same key={i} lines={row.lines} label={l.same(row.lines.length)} />
        // Una línea en blanco ocupa la suya.
        return (
          <p key={i} className={cn("min-h-lh", row.kind === "same" && "text-muted-foreground")}>
            <Segments segments={row.kind === "change" ? row.segments : [row]} />
          </p>
        )
      })}
    </div>
  )
}
