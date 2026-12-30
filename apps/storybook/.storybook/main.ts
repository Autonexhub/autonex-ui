import tailwindcss from "@tailwindcss/vite";
import type { StorybookConfig } from "@storybook/react-vite";
import remarkGfm from "remark-gfm";
import { mergeConfig } from "vite";

const src = new URL("../../../packages/react/src", import.meta.url).pathname;
const brand = new URL("../../../packages/tokens/src/brand/index.ts", import.meta.url).pathname;

/**
 * El orden del menú: los apartados, por el número de su carpeta. Dentro, por orden alfabético, con «Reglas» delante; y en cada
 * página, primero la pieza que le da nombre.
 */
const place = ({ importPath, title, type }: { importPath: string; title: string; type: string }) => {
  const [, folder, file] = importPath.match(/stories\/([^/]+)\/([^.]+)/) ?? [];
  const page = title.split("/").pop() ?? "";
  return [folder, page === "Reglas" ? "" : page, type === "docs" ? "" : "1", file === page ? "" : file].join("/");
};

const config: StorybookConfig = {
  storySorts: [(a, b) => place(a).localeCompare(place(b), "es")],
  // `public/` ships as-is into storybook-static (it carries the .htaccess with the cache rules).
  staticDirs: ["../public"],
  stories: ["../stories/**/*.mdx", "../stories/**/*.stories.@(js|jsx|ts|tsx)"],
  addons: [
    "@storybook/addon-links",
    // Sin remark-gfm las tablas de los .mdx salen como texto.
    { name: "@storybook/addon-docs", options: { mdxPluginOptions: { mdxCompileOptions: { remarkPlugins: [remarkGfm] } } } },
    "@storybook/addon-themes",
  ],
  features: {
    // El modo nuevo da una sola tabla de opciones por página, y aquí varias piezas comparten la suya. Storybook 12 quita este.
    docgenServer: false,
    componentsManifest: false,
  },
  framework: {
    name: "@storybook/react-vite",
    options: {},
  },
  viteFinal: (config) => {
    return mergeConfig(config, {
      plugins: [tailwindcss()],
      // Se lee el código de la librería, no su `dist`: los cambios se ven al momento y sin construir antes.
      resolve: { alias: { "@autonexhub/tokens/brand": brand, "@autonexhub/react": `${src}/index.ts`, "@": src }, dedupe: ["react", "react-dom"] },
    });
  },
};

export default config;
