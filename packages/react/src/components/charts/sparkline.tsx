import { cn } from "../../lib/utils"

/** Lo que se separa del borde para que no se corten ni la línea ni el punto final. */
const EDGE = 3

export interface SparklineProps {
  /** Un `null` es un día sin datos: corta la línea. */
  values: (number | null)[]
  width?: number
  height?: number
  color?: string
  /** Relleno suave bajo la línea. */
  fill?: boolean
  /** Para el lector de pantalla. Sin él, la línea es un adorno de la cifra que acompaña. */
  ariaLabel?: string
  className?: string
}

/** La tendencia de una cifra, sin ejes ni números: acompaña a la cifra en una tarjeta o en una celda. */
export function Sparkline({ values, width = 96, height = 28, color = "var(--chart-1)", fill = false, ariaLabel, className }: SparklineProps) {
  const known = values.filter((v) => v !== null)
  const [low, high] = [Math.min(...known), Math.max(...known)]
  const x = (i: number) => EDGE + (i * (width - EDGE * 2)) / Math.max(1, values.length - 1)
  const y = (v: number) => (high === low ? height / 2 : EDGE + ((high - v) / (high - low)) * (height - EDGE * 2))
  const round = (n: number) => Math.round(n * 100) / 100

  const runs: [number, number][][] = [[]]
  values.forEach((v, i) => (v === null ? runs.push([]) : runs[runs.length - 1].push([round(x(i)), round(y(v))])))
  const drawn = runs.filter((run) => run.length > 0)
  const end = drawn[drawn.length - 1]?.slice(-1)[0]

  return (
    <svg
      data-slot="sparkline"
      width={width}
      height={height}
      viewBox={`0 0 ${width} ${height}`}
      {...(ariaLabel ? { role: "img", "aria-label": ariaLabel } : { "aria-hidden": true })}
      className={cn("shrink-0", className)}
    >
      {drawn.map((run) => (
        <g key={run[0][0]}>
          {fill && <polygon points={[[run[0][0], height], ...run, [run[run.length - 1][0], height]].join(" ")} fill={color} opacity={0.12} />}
          <path d={`M${run.join("L")}h0`} fill="none" stroke={color} strokeWidth={2} strokeLinejoin="round" strokeLinecap="round" />
        </g>
      ))}
      {end && <circle cx={end[0]} cy={end[1]} r={EDGE} fill={color} />}
    </svg>
  )
}
