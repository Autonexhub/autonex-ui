# Autonex UI

Los componentes de las aplicaciones de Autonex. La base es [shadcn/ui](https://ui.shadcn.com) copiado tal cual; lo nuestro es el tema, los textos en español y las piezas que hacen falta en cada pantalla.

Se ven todos en [storybook.autonexhub.es](https://storybook.autonexhub.es). La página «Reglas» dice con qué pieza se hace cada cosa.

| Paquete | Qué trae |
|---------|----------|
| `@autonexhub/react` | Los componentes |
| `@autonexhub/tokens` | El tema para Tailwind 4: colores, letra, esquinas y sombras, en claro y en oscuro |

## Usarla en una aplicación

Hacen falta React 19 y Tailwind 4.

1. En el `.npmrc` del proyecto, el registro de GitHub Packages. `GITHUB_TOKEN` es un [token](https://github.com/settings/tokens) con permiso `read:packages`:

   ```
   @autonexhub:registry=https://npm.pkg.github.com
   //npm.pkg.github.com/:_authToken=${GITHUB_TOKEN}
   ```

2. Los dos paquetes y la letra:

   ```bash
   pnpm add @autonexhub/react @autonexhub/tokens @fontsource-variable/inter
   ```

3. En el CSS, el tema y dónde están las clases de la librería:

   ```css
   @import "tailwindcss";
   @import "@autonexhub/tokens/theme.css";
   @source "../node_modules/@autonexhub/react/dist";
   ```

4. Al arrancar, una sola vez:

   ```tsx
   import "@fontsource-variable/inter"
   import { setLocale, Toaster, TooltipProvider } from "@autonexhub/react"

   // El idioma de las cifras, las fechas y los calendarios. De serie, español.
   setLocale("es-ES")

   root.render(
     <TooltipProvider>
       <App />
       <Toaster />
     </TooltipProvider>,
   )
   ```

El modo oscuro es la clase `dark` en `<html>`. Los textos de cada componente vienen en español y se cambian con `labels`.

### Con otra marca

Sin hacer nada, la app lleva la cara de Autonex. La de otra marca se hace en la página «Temas» de Storybook, se copia y se pone así:

```ts
import { checkTheme, FONTS, parseTheme, themeCss } from "@autonexhub/tokens/brand"

const read = parseTheme(copiado)        // rechaza lo que no sea un tema
if (read.ok) {
  checkTheme(read.theme)                // qué no se lee, y con qué color sí; vacío si está bien
  themeCss(read.theme, "mi-marca")      // el CSS, para un <style>
  FONTS[read.theme.font ?? "inter"]     // el paquete de su letra, que carga la app
}
```

```html
<html data-brand="mi-marca" class="dark">
```

No usa React ni el navegador: vale también en un servidor. El logotipo y los nombres no van en el tema: se pasan a cada componente (`logo`, `labels`). Este repositorio es público, así que aquí no se guarda el tema de ningún cliente.

## Trabajar en la librería

Con Node 24 (`nvm use`) y pnpm 12.

```bash
pnpm install
pnpm storybook     # http://localhost:6006, con los cambios al momento
pnpm typecheck
pnpm test
pnpm build
```

| Carpeta | Qué hay |
|---------|---------|
| `packages/react/src/components/ui` | Los componentes de shadcn/ui |
| `packages/react/src/components` | Los nuestros, hechos con ellos |
| `packages/tokens/src` | El tema |
| `apps/storybook/stories` | Un ejemplo de cada estado, y las reglas |

### Partir siempre del original

Antes de crear un componente se busca en shadcn/ui, que tiene [servidor MCP](https://ui.shadcn.com/docs/mcp) (`.mcp.json`) y skill (`.claude/skills/shadcn`) ya puestos en este repositorio.

```bash
cd packages/react
npx shadcn@latest add <nombre>
pnpm shadcn:check            # compara todos con el original y escribe SHADCN.md
pnpm shadcn:check <nombre>   # enseña las diferencias de uno
```

- En `components/ui` solo hay originales. Lo que se cambie lleva un comentario `Autonex:` que dice por qué; sin él, `shadcn:check` falla.
- Los textos que ellos traen en inglés se traducen en `scripts/shadcn-texts.json`.
- [SHADCN.md](packages/react/SHADCN.md) dice cuáles son idénticos y qué cambia en los demás.

## Publicar

1. Subir la versión en los dos `package.json`, siempre la misma, y contar los cambios en los dos `CHANGELOG.md`.
2. Si sube `marked`, la app que lo configure (`marked.use`) sube a la misma versión: la librería y ella comparten el suyo.
3. Al entrar en `main` se publican los paquetes y se actualiza Storybook.
