// Storybook publica `sb-manager` y `sb-addons` siempre con el mismo nombre, y el hosting y los navegadores los guardan siete
// días: al publicar otra versión se mezclaban archivos viejos y nuevos, y la página salía en blanco. Aquí su carpeta lleva
// una huella de lo que contiene, como ya hace `assets`.
import { createHash } from "node:crypto";
import { readdirSync, readFileSync, renameSync, writeFileSync } from "node:fs";

const out = new URL("../storybook-static/", import.meta.url);
const index = new URL("index.html", out);
let html = readFileSync(index, "utf8");

for (const folder of ["sb-manager", "sb-addons"]) {
  const hash = createHash("sha256");
  const files = readdirSync(new URL(folder, out), { recursive: true, withFileTypes: true }).filter((file) => file.isFile());
  for (const path of files.map((file) => `${file.parentPath}/${file.name}`).sort()) hash.update(readFileSync(path));
  const versioned = `${folder}-${hash.digest("hex").slice(0, 8)}`;
  if (!html.includes(`./${folder}/`)) throw new Error(`index.html ya no carga ./${folder}/: hay que revisar este guion.`);
  html = html.replaceAll(`./${folder}/`, `./${versioned}/`);
  renameSync(new URL(folder, out), new URL(versioned, out));
}
writeFileSync(index, html);
