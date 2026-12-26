/** Lo que se lee de un paso mientras lo da, cuando lo ha dado y si no ha podido. */
export interface StepText {
  running: string;
  done: string;
  error: string;
}

/** Verbos que no hacen el participio en -ado o -ido. */
export const PARTICIPLES: Record<string, string> = {
  abrir: "abierto", cubrir: "cubierto", decir: "dicho", escribir: "escrito", hacer: "hecho", poner: "puesto",
  resolver: "resuelto", ver: "visto", volver: "vuelto",
};

/** Un paso en palabras a partir de su infinitivo: «mirar las clases» → «Mirando las clases», «Ha mirado las clases»… */
export function stepText(action: string): StepText {
  const [verb = "", ...object] = action.split(" ");
  const root = verb.slice(0, -2);
  const [gerund, participle] = verb.endsWith("ar") ? ["ando", "ado"] : ["iendo", "ido"];
  const say = (start: string) => [start, ...object].join(" ");
  return {
    running: say(`${root.charAt(0).toUpperCase()}${root.slice(1)}${gerund}`),
    done: say(`Ha ${PARTICIPLES[verb] ?? root + participle}`),
    error: `No ha podido ${action}`,
  };
}
