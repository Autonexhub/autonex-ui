import type { Meta, StoryObj } from '@storybook/react-vite';
import { ThemeMaker } from './theme-maker';

/** Hacer la marca de alguien: se cambia a la izquierda y se ve al momento, en claro y en oscuro. */
const meta: Meta<typeof ThemeMaker> = {
  title: 'Normas/Temas',
  component: ThemeMaker,
  // La muestra ya enseña los dos: con la página en oscuro, la clara saldría mal.
  parameters: { layout: 'fullscreen', controls: { disable: true }, themes: { themeOverride: 'Claro' } },
};
export default meta;

export const Temas: StoryObj<typeof ThemeMaker> = {};
