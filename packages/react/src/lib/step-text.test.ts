import { afterEach, describe, expect, it } from "vitest"
import { assistantStepText } from "../components/assistant/assistant-steps"
import { toolStepText } from "../components/molecules/quality/tool-call-timeline"
import { setLocale } from "./locale"
import { stepText } from "./step-text"

afterEach(() => setLocale("es-ES"))

const inEach = <T>(say: () => T) =>
  ["es-ES", "ca-ES", "en-US"].map((tag) => {
    setLocale(tag)
    return say()
  })

describe("stepText", () => {
  it("un paso, mientras lo da, cuando lo ha dado, si no ha podido y si lo ha intentado, en cada idioma", () => {
    const step = { es: "mirar las clases", ca: "mirar les classes", en: "look at the classes" }
    expect(inEach(() => stepText(step))).toEqual([
      { running: "Mirando las clases", done: "Ha mirado las clases", error: "No ha podido mirar las clases", tried: "Ha intentado mirar las clases" },
      { running: "Mirant les classes", done: "Ha mirat les classes", error: "No ha pogut mirar les classes", tried: "Ha intentat mirar les classes" },
      { running: "Looking at the classes", done: "Looked at the classes", error: "Could not look at the classes", tried: "Tried to look at the classes" },
    ])
  })

  it("los verbos que no siguen la regla", () => {
    expect(stepText({ es: "hacer una copia", ca: "fer una còpia", en: "prepare a copy" }).done).toBe("Ha hecho una copia")
    expect(inEach(() => stepText({ es: "resolver la duda", ca: "fer servir la web", en: "send a copy" }).running)).toEqual([
      "Resolviendo la duda", "Fent servir la web", "Sending a copy",
    ])
    expect(inEach(() => stepText({ es: "decir que no", ca: "cancel·lar la cita", en: "prepare the change" }).done)).toEqual([
      "Ha dicho que no", "Ha cancel·lat la cita", "Prepared the change",
    ])
  })

  it("en un idioma que no tiene, en español", () => {
    setLocale("pt-PT")
    expect(stepText({ es: "reservar", ca: "reservar", en: "book" }).done).toBe("Ha reservado")
  })
})

describe("lo que hace el agente en una conversación", () => {
  it("la misma herramienta en cada idioma", () => {
    expect(inEach(() => toolStepText("create_booking"))).toEqual(["Ha reservado", "Ha reservat", "Booked"])
    expect(inEach(() => toolStepText("kb_search", true))).toEqual([
      "Ha intentado consultar la información del centro",
      "Ha intentat consultar la informació del centre",
      "Tried to check the centre’s information",
    ])
  })

  it("con el nombre en español, en español se lee de él y en los demás se traduce", () => {
    expect(inEach(() => toolStepText("consultar_disponibilidad"))).toEqual([
      "Ha consultado disponibilidad", "Ha mirat les hores lliures", "Checked the free slots",
    ])
    expect(inEach(() => toolStepText("cancelar_cita", true))).toEqual([
      "Ha intentado cancelar cita", "Ha intentat cancel·lar la reserva", "Tried to cancel the booking",
    ])
    expect(toolStepText("enviar_nota_recepcion")).toBe("Left a note for the team")
  })

  it("si no la conoce, no se inventa nada: dice cuál ha usado", () => {
    expect(inEach(() => toolStepText("sync_crm"))).toEqual(["Ha usado «sync crm»", "Ha fet servir «sync crm»", "Used “sync crm”"])
    expect(inEach(() => toolStepText("cancelar_recordatorio"))).toEqual([
      "Ha cancelado recordatorio", "Ha fet servir «cancelar recordatorio»", "Used “cancelar recordatorio”",
    ])
  })
})

describe("los pasos de Rambo", () => {
  it("en cada idioma", () => {
    expect(inEach(() => assistantStepText("ops_worker_free").running)).toEqual([
      "Mirando quién está libre", "Mirant qui està lliure", "Checking who is free",
    ])
    expect(inEach(() => assistantStepText("update_incident_preview").done)).toEqual([
      "Ha preparado el cambio", "Ha preparat el canvi", "Prepared the change",
    ])
    expect(inEach(() => assistantStepText("whatever").error)).toEqual([
      "No ha podido consultar datos", "No ha pogut consultar dades", "Could not look up the data",
    ])
  })
})
