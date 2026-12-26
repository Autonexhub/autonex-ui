import type { Meta, StoryObj } from '@storybook/react';
import {
  CodeBlock,
  CodeBlockActions,
  CodeBlockContent,
  CodeBlockCopyButton,
  CodeBlockHeader,
  CodeBlockLine,
  CodeBlockTitle,
  useHighlightedCode,
} from '@autonexhub/react';

const JSON_EJEMPLO = `{
  "contacto": "Clara",
  "centro": "Chamberí",
  "hora": "2026-12-28T10:00:00+01:00",
  "avisar": true
}`;

const meta: Meta<typeof CodeBlock> = {
  title: '2-Molecules/CodeBlock',
  component: CodeBlock,
  tags: ['autodocs'],
  argTypes: {
    variant: { control: 'inline-radio', options: ['default', 'destructive'] },
    size: { control: 'inline-radio', options: ['default', 'sm'] },
  },
  parameters: {
    layout: 'padded',
    docs: {
      description: {
        component:
          'Texto técnico: la respuesta de una herramienta, un JSON o un error. Con `useHighlightedCode` se colorea y con `CodeBlockCopyButton` se copia.',
      },
    },
  },
};
export default meta;
type Story = StoryObj<typeof CodeBlock>;

export const Default: Story = {
  name: 'Con cabecera y copiar',
  render: () => (
    <CodeBlock className="max-w-lg">
      <CodeBlockHeader>
        <CodeBlockTitle>Reserva enviada</CodeBlockTitle>
        <CodeBlockActions><CodeBlockCopyButton value={JSON_EJEMPLO} /></CodeBlockActions>
      </CodeBlockHeader>
      <CodeBlockContent>{JSON_EJEMPLO}</CodeBlockContent>
    </CodeBlock>
  ),
};

function Coloreado() {
  const lineas = useHighlightedCode(JSON_EJEMPLO, 'json');
  return (
    <CodeBlock className="max-w-lg">
      <CodeBlockContent>{lineas.map((l, i) => <CodeBlockLine key={i}>{l}</CodeBlockLine>)}</CodeBlockContent>
    </CodeBlock>
  );
}

export const ConColores: Story = { name: 'Con colores', render: () => <Coloreado /> };

export const Error: Story = {
  render: () => (
    <CodeBlock variant="destructive" size="sm" className="max-w-lg">
      <CodeBlockContent wrap>{'Error 409: ese hueco ya está ocupado.'}</CodeBlockContent>
    </CodeBlock>
  ),
};

export const Cambios: Story = {
  render: () => (
    <CodeBlock className="max-w-lg">
      <CodeBlockContent>
        <CodeBlockLine>{'{'}</CodeBlockLine>
        <CodeBlockLine variant="removed">{'  "hora": "10:00"'}</CodeBlockLine>
        <CodeBlockLine variant="added">{'  "hora": "17:30"'}</CodeBlockLine>
        <CodeBlockLine>{'}'}</CodeBlockLine>
      </CodeBlockContent>
    </CodeBlock>
  ),
};
