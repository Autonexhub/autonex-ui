import { describe, expect, it } from "vitest"
import { describeConditions, isComplete, matchesConditions, operatorsOf, type Condition, type ConditionField } from "./conditions"

const FIELDS: ConditionField[] = [
  { key: "name", label: "Nombre", kind: "text" },
  { key: "amount", label: "Importe", kind: "number" },
  { key: "created", label: "Creado", kind: "date" },
  { key: "stage", label: "Etapa", kind: "select", options: [{ value: "new", label: "Nuevo" }] },
  { key: "vip", label: "Es VIP", kind: "boolean" },
  { key: "prop:tags", label: "Etiquetas", kind: "tags", values: ["Bono", "Baja"] },
]
const said = (...any_of: Condition[]) => describeConditions([{ any_of }], FIELDS)

describe("una condición en palabras", () => {
  it.each<[Condition, string]>([
    [{ field: "name", op: "contains", value: "Ana" }, "Nombre: contiene Ana"],
    [{ field: "stage", op: "equals", value: "new" }, "Etapa: Nuevo"],
    [{ field: "stage", op: "not_equals", value: "new" }, "Etapa: no es Nuevo"],
    [{ field: "vip", op: "equals", value: "true" }, "Es VIP: Sí"],
    [{ field: "amount", op: "after", value: "1200" }, "Importe: mayor que 1.200"],
    [{ field: "created", op: "before", value: "2024-11-03" }, "Creado: antes del 3 nov 2024"],
    [{ field: "name", op: "not_exists" }, "Nombre: sin valor"],
    [{ field: "prop:tags", op: "tags_any", value: ["Bono", "Baja"] }, "Etiquetas: Bono o Baja"],
    [{ field: "prop:tags", op: "tags_any", value: ["Bono", "Baja"], all: true }, "Etiquetas: Bono y Baja"],
  ])("%j", (condition, text) => expect(said(condition)).toBe(text))

  it("de un dato que ya no está, su clave sin lo que la app le ponga delante", () => {
    expect(said({ field: "prop:ciudad", op: "exists" })).toBe("ciudad: tiene valor")
  })

  it("varias, en una frase: basta con una de cada bloque y hay que cumplir todos", () => {
    const groups = [
      { any_of: [{ field: "name", op: "contains", value: "Ana" } as const, { field: "stage", op: "equals", value: "new" } as const] },
      { any_of: [{ field: "vip", op: "exists" } as const] },
    ]
    expect(describeConditions(groups, FIELDS)).toBe("Nombre: contiene Ana o etapa: Nuevo; es VIP: tiene valor")
  })
})

describe("qué cumple una condición", () => {
  const rows = [
    { name: "Ana", amount: "100.00", created: "2026-11-03 10:00:00", "prop:tags": ["Bono"] },
    { name: "Berta", amount: 20, created: "2026-11-20", "prop:tags": ["Bono", "Baja"] },
    { name: null, amount: null, created: null, "prop:tags": [] },
  ]
  const names = (...conditions: Condition[]) =>
    rows.filter((row) => matchesConditions(conditions, FIELDS, (key) => row[key as keyof typeof row])).map((row) => row.name)

  it("los números, como números", () => {
    expect(names({ field: "amount", op: "after", value: "30" })).toEqual(["Ana"])
    expect(names({ field: "amount", op: "equals", value: "100" })).toEqual(["Ana"])
  })
  it("las fechas, por días: después del 3 no incluye el 3", () => {
    expect(names({ field: "created", op: "before", value: "2026-11-10" })).toEqual(["Ana"])
    expect(names({ field: "created", op: "after", value: "2026-11-03" })).toEqual(["Berta"])
  })
  it("un texto, sin mirar las mayúsculas", () => {
    expect(names({ field: "name", op: "equals", value: "ana" })).toEqual(["Ana"])
    expect(names({ field: "name", op: "not_equals", value: "ana" })).toEqual(["Berta", null])
  })
  it("una etiqueta o todas", () => {
    expect(names({ field: "prop:tags", op: "tags_any", value: ["Bono", "Baja"] })).toEqual(["Ana", "Berta"])
    expect(names({ field: "prop:tags", op: "tags_any", value: ["Bono", "Baja"], all: true })).toEqual(["Berta"])
  })
  it("con valor y sin valor", () => {
    expect(names({ field: "name", op: "exists" })).toEqual(["Ana", "Berta"])
    expect(names({ field: "prop:tags", op: "not_exists" })).toEqual([null])
  })
  it("varias, todas a la vez", () => {
    expect(names({ field: "name", op: "contains", value: "a" }, { field: "amount", op: "before", value: 50 })).toEqual(["Berta"])
    // Como en el buscador: las tildes no cuentan.
    expect(names({ field: "name", op: "contains", value: "bértA" })).toEqual(["Berta"])
  })
})

it("sin etiquetas que elegir, no se ofrece elegirlas", () => {
  expect(operatorsOf({ key: "t", label: "T", kind: "tags" })).not.toContain("tags_any")
  expect(operatorsOf(FIELDS[5])[0]).toBe("tags_any")
})

it("a medias no vale", () => {
  expect(isComplete({ field: "name", op: "contains", value: " " })).toBe(false)
  expect(isComplete({ field: "prop:tags", op: "tags_any", value: [] })).toBe(false)
  expect(isComplete({ field: "name", op: "exists" })).toBe(true)
})
