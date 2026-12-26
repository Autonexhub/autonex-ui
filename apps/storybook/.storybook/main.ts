import tailwindcss from "@tailwindcss/vite";
import type { StorybookConfig } from "@storybook/react-vite";
import { mergeConfig } from "vite";

const src = new URL("../../../packages/react/src", import.meta.url).pathname;

const config: StorybookConfig = {
  // `public/` ships as-is into storybook-static (it carries the .htaccess with the cache rules).
  staticDirs: ["../public"],
  stories: ["../stories/**/*.mdx", "../stories/**/*.stories.@(js|jsx|ts|tsx)"],
  addons: [
    "@storybook/addon-links",
    "@storybook/addon-essentials",
    "@storybook/addon-themes",
  ],
  framework: {
    name: "@storybook/react-vite",
    options: {},
  },
  viteFinal: (config) => {
    return mergeConfig(config, {
      plugins: [tailwindcss()],
      // Se lee el código de la librería, no su `dist`: los cambios se ven al momento y sin construir antes.
      resolve: { alias: { "@autonexhub/react": `${src}/index.ts`, "@": src }, dedupe: ["react", "react-dom"] },
    });
  },
};

export default config;
