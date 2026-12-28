export interface TextSegment {
  kind: "same" | "del" | "add"
  text: string
}

export type TextDiffRow =
  | TextSegment
  /** Una línea en la que cambian unas palabras. */
  | { kind: "change"; segments: TextSegment[] }
  /** Líneas iguales, lejos de lo que cambia. */
  | { kind: "fold"; lines: string[] }

/** Lo que se queda, lo que se quita y lo que se añade, con el mayor número de trozos en común. */
function compare(before: string[], after: string[]): TextSegment[] {
  // Casi todo suele ser igual: el principio y el final no hay que cruzarlos.
  let head = 0
  while (head < before.length && head < after.length && before[head] === after[head]) head++
  let tail = 0
  while (tail < Math.min(before.length, after.length) - head && before[before.length - 1 - tail] === after[after.length - 1 - tail]) tail++
  const a = before.slice(head, before.length - tail)
  const b = after.slice(head, after.length - tail)

  const width = b.length + 1
  const common = new Uint32Array((a.length + 1) * width)
  for (let i = a.length - 1; i >= 0; i--)
    for (let j = b.length - 1; j >= 0; j--)
      common[i * width + j] = a[i] === b[j] ? common[(i + 1) * width + j + 1] + 1 : Math.max(common[(i + 1) * width + j], common[i * width + j + 1])

  const same = (text: string): TextSegment => ({ kind: "same", text })
  const middle: TextSegment[] = []
  let i = 0
  let j = 0
  while (i < a.length || j < b.length) {
    if (i < a.length && j < b.length && a[i] === b[j]) {
      middle.push(same(a[i]))
      i++
      j++
    } else if (j === b.length || (i < a.length && common[(i + 1) * width + j] >= common[i * width + j + 1])) middle.push({ kind: "del", text: a[i++] })
    else middle.push({ kind: "add", text: b[j++] })
  }
  return [...before.slice(0, head).map(same), ...middle, ...before.slice(before.length - tail).map(same)]
}

/** Qué palabras cambian en una línea. En cada cambio va antes lo quitado, entero, y luego lo que lo sustituye. */
export function wordDiff(before: string, after: string): TextSegment[] {
  const words = (text: string) => text.match(/\s+|\S+/g) ?? []
  const parts = compare(words(before), words(after))
  const segments: TextSegment[] = []
  let kept = ""
  let removed = ""
  let added = ""
  const push = () => {
    if (kept) segments.push({ kind: "same", text: kept })
    if (removed) segments.push({ kind: "del", text: removed })
    if (added) segments.push({ kind: "add", text: added })
    kept = removed = added = ""
  }
  parts.forEach(({ kind, text }, i) => {
    if (kind === "del") removed += text
    else if (kind === "add") added += text
    else if (!removed && !added) kept += text
    else if (!text.trim() && i + 1 < parts.length && parts[i + 1].kind !== "same") {
      // El espacio entre dos palabras que cambian va con ellas: si no, saldrían alternadas.
      removed += text
      added += text
    } else {
      push()
      kept = text
    }
  })
  push()
  return segments
}

/** Las líneas que cambian, con una igual a cada lado. Las demás, plegadas. */
export function lineDiff(before: string, after: string): TextDiffRow[] {
  const rows: Exclude<TextDiffRow, { kind: "fold" }>[] = []
  let removed: TextSegment[] = []
  let added: TextSegment[] = []
  // Una línea quitada y la nueva que ocupa su sitio son la misma, cambiada.
  const push = () => {
    const pairs = Math.min(removed.length, added.length)
    for (let p = 0; p < pairs; p++) rows.push({ kind: "change", segments: wordDiff(removed[p].text, added[p].text) })
    rows.push(...removed.slice(pairs), ...added.slice(pairs))
    removed = []
    added = []
  }
  for (const line of compare(before.split("\n"), after.split("\n"))) {
    if (line.kind === "del") removed.push(line)
    else if (line.kind === "add") added.push(line)
    else {
      push()
      rows.push(line)
    }
  }
  push()

  const changes = (i: number) => i in rows && rows[i].kind !== "same"
  const out: TextDiffRow[] = []
  let far: TextSegment[] = []
  const fold = () => {
    // Plegar una sola línea no ahorra nada.
    if (far.length > 1) out.push({ kind: "fold", lines: far.map((line) => line.text) })
    else out.push(...far)
    far = []
  }
  rows.forEach((row, i) => {
    if (row.kind === "same" && !changes(i - 1) && !changes(i + 1)) far.push(row)
    else {
      fold()
      out.push(row)
    }
  })
  fold()
  return out
}
