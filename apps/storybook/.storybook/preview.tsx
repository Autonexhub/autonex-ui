/// <reference types="vite/client" />
import { withThemeByClassName } from "@storybook/addon-themes";
import { Canvas, Controls, Description, DocsContext, Heading, Markdown, Subheading, Title } from "@storybook/blocks";
import type { Preview, ReactRenderer } from "@storybook/react";
import { Fragment, useContext, useLayoutEffect } from "react";
import { themes } from "storybook/internal/theming";
import type { PreparedStory as Prepared } from "storybook/internal/types";
import { TooltipProvider } from "@autonexhub/react";
import report from "../../../packages/react/SHADCN.md?raw";
// Las letras que puede llevar una marca; el navegador baja solo la que se usa. Una app carga nada más la suya.
import "@fontsource-variable/dm-sans";
import "@fontsource-variable/figtree";
import "@fontsource-variable/inter";
import "@fontsource-variable/manrope";
import "@fontsource-variable/montserrat";
import "@fontsource-variable/nunito-sans";
import "../src/index.css";
import { BRANDS, followBrand, showBrand, startingGlobals } from "./brands";

type PreparedStory = Prepared<ReactRenderer>;

/** De cada componente base, qué cambia respecto al original; vacío si es idéntico. Lo escribe `pnpm shadcn:check`. */
const changesOf = new Map([...report.matchAll(/^\| ([\w-]+) \| (?:Idéntico|Con cambios) \| (.*) \|$/gm)].map(([, name, changes]) => [name, changes]));

/** «../stories/3-Datos/PersonAvatar.stories.tsx» es la pieza `PersonAvatar`. */
const pieceOf = (story: PreparedStory) => String(story.parameters.fileName).split("/").pop()!.replace(".stories.tsx", "");

/** En un componente base: si es igual que el de shadcn/ui, y el enlace para compararlos. */
function Original({ piece }: { piece: string }) {
  const name = piece.replace(/([a-z])([A-Z])/g, "$1-$2").toLowerCase();
  const changes = changesOf.get(name);
  if (changes === undefined) return null;
  const original = `[original de shadcn/ui](https://ui.shadcn.com/docs/components/radix/${name})`;
  return <Markdown>{changes ? `Es el ${original}, con esto distinto: ${changes}.` : `Es el ${original}, sin cambios.`}</Markdown>;
}

/** Una pieza de la página: qué es, sus ejemplos y sus opciones. La que da nombre a la página no repite su título. */
function Piece({ piece, main, stories }: { piece: string; main: boolean; stories: PreparedStory[] }) {
  const about = stories[0].parameters.docs?.description?.component;
  return (
    <>
      {!main && <Heading>{piece}</Heading>}
      {about && <Markdown>{about}</Markdown>}
      <Original piece={piece} />
      {stories.map((story) => {
        const name = story.name.replace(`${piece}: `, "");
        return (
          <Fragment key={story.id}>
            {name !== piece && <Subheading>{name.charAt(0).toUpperCase() + name.slice(1)}</Subheading>}
            <Description of={story.moduleExport} />
            <Canvas of={story.moduleExport} withToolbar={false} />
          </Fragment>
        );
      })}
      {!stories[0].parameters.controls?.disable && Object.keys(stories[0].argTypes).length > 0 && <Controls of={stories[0].moduleExport} />}
    </>
  );
}

/** La página de Docs. Cada pieza tiene su fichero, y los que llevan el mismo `title` salen juntos: primero el que se llama como la página. */
function Page() {
  const stories = useContext(DocsContext).componentStories();
  const page = stories[0].title.split("/").pop();
  const pieces = [...new Set(stories.map(pieceOf))].sort((a, b) => Number(b === page) - Number(a === page));
  return (
    <>
      <Title />
      {pieces.map((piece) => (
        <Piece key={piece} piece={piece} main={piece === page} stories={stories.filter((s) => pieceOf(s) === piece)} />
      ))}
    </>
  );
}

followBrand();

const preview: Preview = {
  globalTypes: {
    brand: { description: "La marca con la que se ve todo", toolbar: { title: "Marca", icon: "starhollow", items: BRANDS, dynamicTitle: true } },
  },
  initialGlobals: startingGlobals(),
  decorators: [
    (Story) => (
      <TooltipProvider>
        <Story />
      </TooltipProvider>
    ),
    // La marca, como claro u oscuro: con el botón de la barra de arriba.
    (Story, { globals }) => {
      useLayoutEffect(() => showBrand(globals.brand), [globals.brand]);
      return <Story />;
    },
    // El botón de la barra de arriba pone cualquier historia en claro o en oscuro: ninguna necesita la suya.
    withThemeByClassName({ themes: { Claro: "", Oscuro: "dark" }, defaultTheme: "Claro" }),
  ],
  parameters: {
    // El fondo es el del tema.
    backgrounds: { disable: true },
    layout: "centered",
    options: {
      // Los apartados, por el número de su carpeta. Dentro, por orden alfabético, con «Reglas» y las normas delante; y en
      // cada página, primero la pieza que le da nombre. Storybook lee esta función suelta: no puede usar nada de fuera ni
      // llevar tipos.
      // @ts-expect-error sin tipos
      storySort: (a, b) => {
        // @ts-expect-error sin tipos
        const key = (e) => {
          const [, folder, file] = e.importPath.match(/stories\/([^/]+)\/([^.]+)/) ?? [];
          const page = e.title.split("/").pop() ?? "";
          return [folder, page === "Reglas" ? "" : page, e.type === "docs" ? "" : "1", file === page ? "" : file].join("/");
        };
        return key(a).localeCompare(key(b), "es");
      },
    },
    docs: {
      theme: { ...themes.light, fontBase: '"Inter Variable", system-ui, sans-serif' },
      // La que trae Storybook enseña la primera historia dos veces: arriba y otra vez en la lista.
      page: Page,
    },
  },
};

export default preview;
