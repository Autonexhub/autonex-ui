/**
 * Las iniciales de un nombre: con dos palabras o más, dos letras; con una sola, una («Eurofitness» no es «EU»). Las
 * que van en minúscula entre otras con mayúscula no cuentan: «Joyas y Sangría» es «JS».
 */
export function initialsFromName(name?: string | null): string {
  const words = (name ?? "").trim().split(/\s+/).filter(Boolean)
  const capitalized = words.filter((w) => w[0] !== w[0].toLowerCase())
  const picked = capitalized.length > 1 ? capitalized : words
  return picked.slice(0, 2).map((w) => [...w][0]).join("").toUpperCase() || "?"
}
