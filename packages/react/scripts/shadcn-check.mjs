// Compara cada componente de src/components/ui con el original de shadcn/ui.
//
//   pnpm shadcn:check          escribe SHADCN.md con el estado de cada uno
//   pnpm shadcn:check button   enseña las diferencias de un componente
//
// Los originales los descarga la herramienta oficial con nuestro components.json
// (mismo estilo e iconos) y se les ponen los textos en español de shadcn-texts.json,
// así que solo aparece lo que hemos cambiado nosotros.
// Falla si un componente difiere y no lleva ningún comentario `Autonex:`.
import { execFileSync, spawnSync } from "node:child_process";
import { existsSync, mkdirSync, mkdtempSync, readFileSync, readdirSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { fileURLToPath } from "node:url";

const root = fileURLToPath(new URL("..", import.meta.url));
const ours = join(root, "src/components/ui");
const only = process.argv[2];
const texts = JSON.parse(readFileSync(join(root, "scripts/shadcn-texts.json"), "utf8"));

const tmp = mkdtempSync(join(tmpdir(), "shadcn-"));
const theirs = join(tmp, "src/components/ui");
try {
  mkdirSync(join(tmp, "src"));
  const config = JSON.parse(readFileSync(join(root, "components.json"), "utf8"));
  config.tailwind.css = "src/index.css";
  writeFileSync(join(tmp, "components.json"), JSON.stringify(config));
  writeFileSync(join(tmp, "src/index.css"), '@import "tailwindcss";\n');
  writeFileSync(join(tmp, "vite.config.ts"), "export default {}\n");
  writeFileSync(
    join(tmp, "package.json"),
    JSON.stringify({ private: true, dependencies: { react: "^19" }, devDependencies: { tailwindcss: "^4", vite: "^6" } }),
  );
  writeFileSync(
    join(tmp, "tsconfig.json"),
    JSON.stringify({ compilerOptions: { baseUrl: ".", paths: { "@/*": ["./src/*"] } } }),
  );
  execFileSync("npx", ["--yes", "shadcn@latest", "add", only ?? "--all", "--yes", "--overwrite"], {
    cwd: tmp,
    stdio: ["ignore", "ignore", "inherit"],
  });
  for (const [name, pairs] of Object.entries(texts)) {
    const file = join(theirs, `${name}.tsx`);
    if (!existsSync(file)) continue;
    let source = readFileSync(file, "utf8");
    for (const [from, to] of pairs) {
      if (!source.includes(from)) console.error(`${name}: el original ya no tiene ${from}; revisa shadcn-texts.json`);
      source = source.replaceAll(from, to);
    }
    writeFileSync(file, source);
  }

  if (only) {
    spawnSync("git", ["diff", "--no-index", join(theirs, `${only}.tsx`), join(ours, `${only}.tsx`)], { stdio: "inherit" });
  } else {
    const rows = [];
    const unexplained = [];
    for (const file of readdirSync(ours).sort()) {
      const name = file.replace(".tsx", "");
      const mine = readFileSync(join(ours, file), "utf8");
      if (!existsSync(join(theirs, file))) {
        rows.push([name, "Sin original", reasons(mine)]);
      } else if (readFileSync(join(theirs, file), "utf8") === mine) {
        rows.push([name, "Idéntico", ""]);
      } else {
        rows.push([name, "Con cambios", reasons(mine)]);
        if (!mine.includes("Autonex:")) unexplained.push(name);
      }
    }
    const missing = readdirSync(theirs)
      .filter((file) => !existsSync(join(ours, file)))
      .map((file) => file.replace(".tsx", ""));
    const count = (state) => rows.filter((row) => row[1] === state).length;
    writeFileSync(
      join(root, "SHADCN.md"),
      [
        "# Componentes base frente a shadcn/ui",
        "",
        "Generado por `pnpm --filter @autonexhub/react shadcn:check`. No editar a mano.",
        "",
        `${count("Idéntico")} idénticos, ${count("Con cambios")} con cambios y ${count("Sin original")} sin original.`,
        "",
        "| Componente | Estado | Qué cambia |",
        "|---|---|---|",
        ...rows.map((row) => `| ${row.join(" | ")} |`),
        "",
        `Están en shadcn/ui y no aquí: ${missing.join(", ")}.`,
        "",
      ].join("\n"),
    );
    if (unexplained.length) {
      console.error(`Difieren del original sin un comentario «Autonex:»: ${unexplained.join(", ")}`);
      process.exitCode = 1;
    }
  }
} finally {
  rmSync(tmp, { recursive: true, force: true });
}

/** Junta los comentarios `Autonex:` del archivo (pueden ocupar varias líneas). */
function reasons(source) {
  const found = [];
  let open = false;
  for (const raw of source.split("\n")) {
    const comment = raw.trim().match(/^(?:\/\/|\/\*\*?|\{\/\*|\*(?!\/))\s*(.*?)\s*(?:\*\/\}?)?$/);
    const start = comment?.[1].match(/^Autonex:\s*(.*)/);
    if (start) found.push(start[1]);
    else if (comment && open) found[found.length - 1] += ` ${comment[1]}`;
    open = Boolean(comment) && (Boolean(start) || open);
  }
  return found.map((text) => text.trim().replace(/\.$/, "").replaceAll("|", "\\|")).join("; ");
}
