import { useState } from 'react';
import type { Meta, StoryObj } from '@storybook/react-vite';
import {
  CodeBlock,
  CodeBlockActions,
  CodeBlockContent,
  CodeBlockCopyButton,
  CodeBlockHeader,
  CodeBlockLine,
  CodeBlockTitle,
  CodeEditor,
  useHighlightedCode,
} from '@autonexhub/react';

const JSON_EJEMPLO = `{
  "contacto": "Clara",
  "centro": "Chamberí",
  "hora": "2026-12-28T10:00:00+01:00",
  "avisar": true
}`;

const meta: Meta<typeof CodeBlock> = {
  title: 'Formularios/RichTextEditor',
  component: CodeBlock,
  tags: ['autodocs'],
  parameters: {
    layout: 'padded',
    docs: {
      description: {
        component:
          'Texto técnico: la respuesta de una herramienta, un JSON o un error. Con `useHighlightedCode` se colorea y con `CodeBlockCopyButton` se copia. ' +
          'Para escribirlo, `CodeEditor` en el sitio de `CodeBlockContent`: se ve igual. El alto lo da el `CodeBlock`.',
      },
    },
  },
};
export default meta;
type Story = StoryObj<typeof CodeBlock>;

function Respuesta() {
  const lineas = useHighlightedCode(JSON_EJEMPLO, 'json');
  return (
    <CodeBlock className="max-w-lg">
      <CodeBlockHeader>
        <CodeBlockTitle>Reserva enviada</CodeBlockTitle>
        <CodeBlockActions><CodeBlockCopyButton value={JSON_EJEMPLO} /></CodeBlockActions>
      </CodeBlockHeader>
      <CodeBlockContent>{lineas.map((l, i) => <CodeBlockLine key={i}>{l}</CodeBlockLine>)}</CodeBlockContent>
    </CodeBlock>
  );
}

export const CodeBlockConCabecera: Story = { name: 'CodeBlock: con cabecera, copiar y colores', render: () => <Respuesta /> };

export const CodeBlockError: Story = {
  name: 'CodeBlock: error',
  render: () => (
    <CodeBlock variant="destructive" size="sm" className="max-w-lg">
      <CodeBlockContent wrap>{'Error 409: ese hueco ya está ocupado.'}</CodeBlockContent>
    </CodeBlock>
  ),
};

export const CodeBlockCambios: Story = {
  name: 'CodeBlock: cambios',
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

const PYTHON = `def horas_libres(citas, abre=9, cierra=20):
    """Las horas sin ninguna cita, en orden."""
    ocupadas = {cita["hora"] for cita in citas}
    return [h for h in range(abre, cierra) if h not in ocupadas]


# De 9 a 20, menos las 10 y las 12
print(horas_libres([{"hora": 10}, {"hora": 12}]))
`;

function Escribir() {
  const [codigo, setCodigo] = useState(PYTHON);
  return (
    <CodeBlock className="h-80 max-w-xl">
      <CodeBlockHeader>
        <CodeBlockTitle>Código de partida</CodeBlockTitle>
        <CodeBlockActions><CodeBlockCopyButton value={codigo} /></CodeBlockActions>
      </CodeBlockHeader>
      <CodeEditor aria-label="Código de partida" language="python" value={codigo} onChange={setCodigo} />
    </CodeBlock>
  );
}

/**
 * Con los colores de su `language`. El tabulador pasa al campo siguiente; donde no hay más que código, `indentWithTab` lo hace
 * sangrar. Sin `onChange` solo se lee.
 */
export const CodeEditorEscribir: Story = { name: 'CodeEditor: para escribir código', render: () => <Escribir /> };
