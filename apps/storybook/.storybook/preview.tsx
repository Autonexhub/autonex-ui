/// <reference types="vite/client" />
import { withThemeByClassName } from "@storybook/addon-themes";
import { Controls, Description, Markdown, Stories, Title, useOf } from "@storybook/blocks";
import type { Preview } from "@storybook/react";
import { themes } from "storybook/internal/theming";
import { TooltipProvider } from "@autonexhub/react";
import report from "../../../packages/react/SHADCN.md?raw";
// La misma letra que la app: sin ella, cada ordenador pondría la suya.
import "@fontsource-variable/inter";
import "../src/index.css";

/** De cada componente base, qué cambia respecto al original; vacío si es idéntico. Lo escribe `pnpm shadcn:check`. */
const changesOf = new Map([...report.matchAll(/^\| ([\w-]+) \| (?:Idéntico|Con cambios) \| (.*) \|$/gm)].map(([, name, changes]) => [name, changes]));

/** En un componente base: si es igual que el de shadcn/ui, y el enlace para compararlos. */
function Original() {
  const { preparedMeta } = useOf("meta", ["meta"]);
  const name = preparedMeta.title.split("/").pop()!.replace(/([a-z])([A-Z])/g, "$1-$2").toLowerCase();
  const changes = changesOf.get(name);
  if (changes === undefined) return null;
  const original = `[original de shadcn/ui](https://ui.shadcn.com/docs/components/radix/${name})`;
  return <Markdown>{changes ? `Es el ${original}, con esto distinto: ${changes}.` : `Es el ${original}, sin cambios.`}</Markdown>;
}

const preview: Preview = {
  decorators: [
    (Story) => (
      <TooltipProvider>
        <Story />
      </TooltipProvider>
    ),
    // El botón de la barra de arriba pone cualquier historia en claro o en oscuro: ninguna necesita la suya.
    withThemeByClassName({ themes: { Claro: "", Oscuro: "dark" }, defaultTheme: "Claro" }),
  ],
  parameters: {
    // El fondo es el del tema.
    backgrounds: { disable: true },
    layout: "centered",
    docs: {
      theme: { ...themes.light, fontBase: '"Inter Variable", system-ui, sans-serif' },
      // La página que trae Storybook enseña la primera historia dos veces: arriba y otra vez en la lista.
      page: () => (
        <>
          <Title />
          <Description />
          <Original />
          <Stories title={<></>} />
          <Controls />
        </>
      ),
    },
  },
};

export default preview;
