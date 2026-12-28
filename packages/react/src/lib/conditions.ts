import { foldText } from "./fold"
import { formatNumber, formatShortDate } from "./format"

/** De qué es un dato: decide qué se le puede pedir y con qué campo se compara. */
export type ConditionKind = "text" | "number" | "date" | "select" | "boolean" | "tags"

export type ConditionOperator = "equals" | "not_equals" | "contains" | "exists" | "not_exists" | "before" | "after" | "tags_any"

/** «Ciudad: contiene Madrid». */
export interface Condition {
  /** La clave del dato. */
  field: string
  op: ConditionOperator
  /** Una fecha, en "YYYY-MM-DD". Un sí o no, en "true" o "false". Unas etiquetas, en lista. */
  value?: string | number | string[] | null
  /** Con `tags_any`: tiene que tenerlas todas, y no solo alguna. */
  all?: boolean
}

/** Basta con cumplir una. */
export interface ConditionGroup {
  any_of: Condition[]
}

/** Un dato por el que se puede filtrar. */
export interface ConditionField {
  key: string
  label: string
  kind: ConditionKind
  /** Lo que se puede elegir, si es de elegir. */
  options?: { value: string; label: string }[]
  /** Las etiquetas que ya se usan. Sin ellas, se escribe. */
  values?: string[]
  /** `false`: no se ofrece, pero la condición que ya lo use se sigue leyendo. */
  filterable?: boolean
}

export interface ConditionLabels {
  add: string
  addTitle: string
  editTitle: string
  description: string
  save: string
  field: string
  fieldHint: string
  noFields: string
  operator: string
  value: string
  choose: string
  textHint: string
  numberHint: string
  tagsHint: string
  noTags: string
  /** Quitar una etiqueta de las elegidas: «Quitar VIP». */
  removeTag: string
  all: string
  yes: string
  no: string
  and: string
  or: string
  /** Lo que se le pide a un dato. `greater` y `less` son `after` y `before` cuando el dato es un número. */
  operators: Record<ConditionOperator | "greater" | "less", string>
  addOr: string
  addAnd: string
  edit: (condition: string) => string
  remove: (condition: string) => string
}

export const DEFAULT_CONDITION_LABELS: ConditionLabels = {
  add: "Añadir filtro",
  addTitle: "Añadir un filtro",
  editTitle: "Cambiar el filtro",
  description: "Por cualquier dato de su ficha.",
  save: "Guardar",
  field: "Dato",
  fieldHint: "Busca un dato",
  noFields: "Ningún dato coincide",
  operator: "Condición",
  value: "Valor",
  choose: "Elige uno",
  textHint: "Ej.: Madrid",
  numberHint: "Ej.: 10",
  tagsHint: "Busca una etiqueta",
  noTags: "Ninguna etiqueta coincide",
  removeTag: "Quitar",
  all: "Tiene que tenerlas todas",
  yes: "Sí",
  no: "No",
  and: "y",
  or: "o",
  operators: {
    equals: "es",
    not_equals: "no es",
    contains: "contiene",
    exists: "tiene valor",
    not_exists: "sin valor",
    before: "antes del",
    after: "después del",
    greater: "mayor que",
    less: "menor que",
    tags_any: "es alguna de",
  },
  addOr: "O también",
  addAnd: "Y además",
  edit: (condition) => `Cambiar «${condition}»`,
  remove: (condition) => `Quitar «${condition}»`,
}

const OPERATORS: Record<ConditionKind, ConditionOperator[]> = {
  text: ["contains", "equals", "not_equals", "exists", "not_exists"],
  number: ["equals", "not_equals", "after", "before", "exists", "not_exists"],
  date: ["after", "before", "exists", "not_exists"],
  select: ["equals", "not_equals", "exists", "not_exists"],
  boolean: ["equals", "exists", "not_exists"],
  tags: ["tags_any", "contains", "exists", "not_exists"],
}

/** Lo que se le puede pedir a un dato. `current`, lo que ya se le pide, sale siempre. */
export const operatorsOf = ({ kind, values }: ConditionField, current?: ConditionOperator): ConditionOperator[] => {
  const operators = OPERATORS[kind].filter((op) => op !== "tags_any" || values?.length)
  return current && !operators.includes(current) ? [...operators, current] : operators
}

export const needsValue = (op: ConditionOperator): boolean => op !== "exists" && op !== "not_exists"

export const isComplete = ({ op, value }: Condition): boolean =>
  !needsValue(op) || (Array.isArray(value) ? value.length > 0 : String(value ?? "").trim() !== "")

/** «contiene», «después del», «mayor que»… */
export const operatorLabel = (op: ConditionOperator, kind: ConditionKind | undefined, { operators }: ConditionLabels): string => {
  if (kind === "number" && op === "after") return operators.greater
  if (kind === "number" && op === "before") return operators.less
  return operators[op]
}

const describeValue = ({ value, all }: Condition, field: ConditionField | undefined, labels: ConditionLabels): string => {
  if (Array.isArray(value)) return value.join(` ${all ? labels.and : labels.or} `)
  const text = String(value ?? "")
  if (field?.kind === "boolean") return text === "true" ? labels.yes : labels.no
  if (field?.kind === "date" && /^\d{4}-\d{2}-\d{2}$/.test(text)) return formatShortDate(new Date(`${text}T00:00:00`))
  if (field?.kind === "number" && text !== "" && !Number.isNaN(Number(text))) return formatNumber(Number(text), { maximumFractionDigits: 20 })
  return field?.options?.find((o) => o.value === text)?.label ?? text
}

/** Una condición en palabras: «Ciudad: contiene Madrid». */
export const describeCondition = (condition: Condition, fields: ConditionField[], labels: ConditionLabels = DEFAULT_CONDITION_LABELS): string => {
  const { field: key, op } = condition
  const field = fields.find((f) => f.key === key)
  const said = [
    op !== "equals" && op !== "tags_any" && operatorLabel(op, field?.kind, labels),
    needsValue(op) && describeValue(condition, field, labels),
  ]
  // De un dato que ya no está solo queda su clave, sin lo que la app le ponga delante («prop:ciudad»).
  return `${field?.label ?? key.replace(/^\w+:/, "")}: ${said.filter(Boolean).join(" ")}`
}

/** «Etapa» → «etapa» en mitad de una frase. «VIP» se queda como está. */
const inSentence = (text: string): string => (/^\p{Lu}(?!\p{Lu})/u.test(text) ? text.charAt(0).toLocaleLowerCase() + text.slice(1) : text)

/** Todas las condiciones en una frase: «Ciudad: contiene Madrid o etapa: Nuevo; etiquetas: Bono». */
export const describeConditions = (groups: ConditionGroup[], fields: ConditionField[], labels?: Partial<ConditionLabels>): string => {
  const all = { ...DEFAULT_CONDITION_LABELS, ...labels }
  return groups
    .map(({ any_of }, i) =>
      any_of.map((c, j) => (i + j > 0 ? inSentence(describeCondition(c, fields, all)) : describeCondition(c, fields, all))).join(` ${all.or} `))
    .join("; ")
}

const isEmpty = (raw: unknown): boolean => raw === null || raw === undefined || raw === "" || (Array.isArray(raw) && raw.length === 0)

/** Lo que se compara: un número, un día o un texto sin tildes ni mayúsculas. */
const comparable = (value: unknown, kind: ConditionKind): string | number => {
  if (kind === "number") return isEmpty(value) ? Number.NaN : Number(value)
  const text = Array.isArray(value) ? value.join(" ") : String(value ?? "")
  return kind === "date" ? text.slice(0, 10) : foldText(text)
}

const meets = (raw: unknown, { op, value, all }: Condition, kind: ConditionKind): boolean => {
  const [has, wanted] = [comparable(raw, kind), comparable(value, kind)]
  switch (op) {
    case "exists": return !isEmpty(raw)
    case "not_exists": return isEmpty(raw)
    case "equals": return has === wanted
    case "not_equals": return has !== wanted
    case "contains": return String(has).includes(String(wanted))
    case "before": return !isEmpty(raw) && has < wanted
    case "after": return !isEmpty(raw) && has > wanted
    case "tags_any": {
      const tags = Array.isArray(raw) ? raw.map(String) : []
      const chosen = Array.isArray(value) ? value : []
      return all ? chosen.every((tag) => tags.includes(tag)) : chosen.some((tag) => tags.includes(tag))
    }
  }
}

/** Si algo cumple todas las condiciones. `valueOf` dice qué valor tiene en cada dato. */
export const matchesConditions = (conditions: Condition[], fields: ConditionField[], valueOf: (key: string) => unknown): boolean =>
  conditions.every((condition) => meets(valueOf(condition.field), condition, fields.find((f) => f.key === condition.field)?.kind ?? "text"))
