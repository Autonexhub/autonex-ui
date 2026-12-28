import { getLanguage, type Language } from "./locale";

/** Lo que se lee de un paso mientras lo da, cuando lo ha dado y si no ha podido. */
export interface StepText {
  running: string;
  done: string;
  error: string;
}

/** Lo que hace un paso, en infinitivo y en cada idioma: el verbo va delante. */
export type Action = Record<Language, string>;

/** Gerundio y participio de los verbos que no siguen la regla de su idioma. */
const IRREGULAR: Record<Language, Record<string, [gerund: string, participle: string]>> = {
  es: {
    abrir: ["abriendo", "abierto"], cubrir: ["cubriendo", "cubierto"], decir: ["diciendo", "dicho"],
    escribir: ["escribiendo", "escrito"], hacer: ["haciendo", "hecho"], obtener: ["obteniendo", "obtenido"],
    poner: ["poniendo", "puesto"], resolver: ["resolviendo", "resuelto"], ver: ["viendo", "visto"], volver: ["volviendo", "vuelto"],
  },
  ca: { fer: ["fent", "fet"] },
  en: {
    cancel: ["cancelling", "cancelled"], leave: ["leaving", "left"], let: ["letting", "let"], send: ["sending", "sent"],
    transfer: ["transferring", "transferred"],
  },
};

const RULE: Record<Language, (verb: string) => [string, string]> = {
  es: (verb) => (verb.endsWith("ar") ? [`${verb.slice(0, -2)}ando`, `${verb.slice(0, -2)}ado`] : [`${verb.slice(0, -2)}iendo`, `${verb.slice(0, -2)}ido`]),
  ca: (verb) => [`${verb.slice(0, -1)}nt`, `${verb.slice(0, -1)}t`],
  en: (verb) => [`${verb.replace(/e$/, "")}ing`, `${verb.replace(/e$/, "")}ed`],
};

/** Las de una herramienta con nombre en español se leen de él: hay que saber si empieza por un verbo. */
export const isVerb = (word: string): boolean => /[ai]r$/.test(word) || word in IRREGULAR.es;

const capital = (text: string) => text.charAt(0).toUpperCase() + text.slice(1);

/** Un paso en palabras, en el idioma de la app: «mirar las clases» → «Mirando las clases», «Ha mirado las clases»… */
export function stepText(action: Action): StepText & { tried: string } {
  const language = getLanguage();
  const [verb = "", ...object] = action[language].split(" ");
  const [gerund, participle] = IRREGULAR[language][verb] ?? RULE[language](verb);
  const say = (start: string) => [start, ...object].join(" ");
  const running = say(capital(gerund));
  if (language === "en") {
    return { running, done: say(capital(participle)), error: say(`Could not ${verb}`), tried: say(`Tried to ${verb}`) };
  }
  const [could, tried] = language === "ca" ? ["No ha pogut", "Ha intentat"] : ["No ha podido", "Ha intentado"];
  return { running, done: say(`Ha ${participle}`), error: say(`${could} ${verb}`), tried: say(`${tried} ${verb}`) };
}
