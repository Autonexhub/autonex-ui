import type { Meta, StoryObj } from '@storybook/react-vite';
import { SafeMarkdown } from '@autonexhub/react';

/** Texto con formato que viene de otro servicio, con la misma letra que `RichTextEditor`. El HTML que traiga sale como texto y solo se enlaza a páginas y correos. */
const meta: Meta<typeof SafeMarkdown> = {
  title: 'Formularios/RichTextEditor',
  component: SafeMarkdown,
  tags: ['autodocs'],
  parameters: { layout: 'padded' },
};
export default meta;

const text = `## Puntos clave
La candidata encaja con el puesto. Queda **una prueba técnica** y [ver el minuto 12](https://example.com/grabacion).

- Cuatro años con React y TypeScript.
- Ha mantenido una API en Node, con \`Postgres\`.

1. Presentación y trayectoria.
2. Dudas sobre el trabajo en remoto.

- [x] Enviar la prueba técnica
- [ ] Confirmar el rango salarial

> Lo que más me gusta es quitar trabajo repetido.

| Bloque | Nota |
| --- | --- |
| Técnica | 8 |
| Comunicación | 9 |

El HTML ajeno no se ejecuta: <b>sale como texto</b>.`;

export const SafeMarkdownConTodo: StoryObj<typeof SafeMarkdown> = {
  name: 'SafeMarkdown',
  args: { text, className: 'max-w-2xl' },
};
