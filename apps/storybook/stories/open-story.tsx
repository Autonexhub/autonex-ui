import { useEffect, useRef, type ReactNode } from 'react';
import type { StoryObj } from '@storybook/react-vite';

/** Al montarse pulsa lo primero que abre algo, o el botón que se llama `name`. */
function Opened({ name, children }: { name?: string; children: ReactNode }) {
  const ref = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const triggers = [...(ref.current?.querySelectorAll<HTMLElement>(`[aria-haspopup], [role=combobox]${name ? ', button' : ''}`) ?? [])];
    const trigger = name ? triggers.find((t) => t.textContent?.startsWith(name)) : triggers[0];
    // Un campo con lista y un menú se abren al apretar el ratón. Sin darles el foco: en Docs movería la página.
    if (trigger instanceof HTMLInputElement) trigger.dispatchEvent(new MouseEvent('mousedown', { bubbles: true, cancelable: true }));
    else if (trigger?.ariaHasPopup === 'menu') trigger.dispatchEvent(new PointerEvent('pointerdown', { bubbles: true, cancelable: true }));
    else trigger?.click();
  }, [name]);
  return (
    <div ref={ref} className="contents">
      {children}
    </div>
  );
}

/**
 * Una historia que sale con su lista o su menú ya abiertos. En Docs va en su propio marco, de `height` de alto: así no
 * se cierran unas a otras.
 */
export const opened = (height: string, name?: string): Pick<StoryObj, 'decorators' | 'parameters'> => ({
  decorators: [
    (Story) => (
      <Opened name={name}>
        <Story />
      </Opened>
    ),
  ],
  parameters: { layout: 'padded', docs: { story: { inline: false, height } } },
});

/** Como si el ratón estuviera encima de la sección `name` del menú: su lista sale suelta, encima de la página. */
function Hovered({ name, children }: { name: string; children: ReactNode }) {
  const ref = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const sections = [...(ref.current?.querySelectorAll('[data-sidebar=menu-button]') ?? [])];
    sections.find((s) => s.textContent === name)?.dispatchEvent(new MouseEvent('mouseover', { bubbles: true }));
  }, [name]);
  return (
    <div ref={ref} className="contents">
      {children}
    </div>
  );
}

/** Una historia de la app con el ratón encima de una sección del menú. */
export const hovered = (name: string): Pick<StoryObj, 'decorators'> => ({
  decorators: [
    (Story) => (
      <Hovered name={name}>
        <Story />
      </Hovered>
    ),
  ],
});
