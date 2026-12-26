import { withThemeByClassName } from "@storybook/addon-themes";
import type { Preview } from "@storybook/react";
import { TooltipProvider } from "@autonexhub/react";
import "../src/index.css";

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
  },
};

export default preview;
