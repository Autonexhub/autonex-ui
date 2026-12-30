import { useState, type ReactNode } from 'react';
import { ClipboardTextIcon, EnvelopeSimpleIcon, FlaskIcon, LightningIcon, PaperPlaneTiltIcon, TrashIcon, UsersIcon } from '@phosphor-icons/react';
import type { Meta, StoryObj } from '@storybook/react-vite';
import {
  Button,
  Checkbox,
  EmailsField,
  Field,
  FieldContent,
  FieldDescription,
  FieldLabel,
  Input,
  PanelBlock,
  PanelBlocks,
  PanelRow,
  Sheet,
  SheetContent,
  SheetDescription,
  SheetFooter,
  SheetHeader,
  SheetTitle,
  SortableHandle,
  SortableItem,
  SortableList,
  Switch,
  Textarea,
} from '@autonexhub/react';
import { Behind } from '../behind';

const meta: Meta<typeof PanelBlocks> = {
  title: 'Avisos y ventanas/Sheet',
  component: PanelBlocks,
  tags: ['autodocs'],
  parameters: {
    layout: 'fullscreen',
    docs: { story: { inline: false, height: '760px' } },
  },
};

export default meta;
type Story = StoryObj<typeof PanelBlocks>;

const LongPanel = ({ page, title, description, children }: { page: string; title: string; description: string; children: ReactNode }) => (
  <Behind title={page}>
    <Sheet defaultOpen modal={false}>
      <SheetContent inline size="lg" onOpenAutoFocus={(e) => e.preventDefault()}>
        <SheetHeader>
          <SheetTitle>{title}</SheetTitle>
          <SheetDescription>{description}</SheetDescription>
        </SheetHeader>
        <div className="relative min-h-0 flex-1 overflow-y-auto p-6">{children}</div>
        <SheetFooter>
          <Button variant="outline">Cancelar</Button>
          <Button>Guardar</Button>
        </SheetFooter>
      </SheetContent>
    </Sheet>
  </Behind>
);

const DATA: Record<string, { name: string; kind: string; required: boolean }> = {
  nombre: { name: 'Nombre', kind: 'Texto', required: true },
  telefono: { name: 'Teléfono', kind: 'Número de la llamada', required: true },
  zona: { name: 'Zona', kind: 'Una de sus opciones', required: false },
};

function Tool() {
  const [ids, setIds] = useState(Object.keys(DATA));
  const [emails, setEmails] = useState<string[]>([]);
  return (
    <LongPanel page="Herramientas" title="Avería en una instalación" description="Identificador: averia_instalacion">
      <PanelBlocks variant="steps">
        <PanelBlock icon={<LightningIcon />} title="Criterios de uso" summary="Algo del centro no funciona" description="Cuándo debe utilizar el agente esta herramienta.">
          <Field>
            <FieldLabel htmlFor="criterio">Instrucciones para el agente</FieldLabel>
            <Textarea id="criterio" defaultValue="Algo del centro no funciona: una ducha, una luz o una máquina." />
          </Field>
        </PanelBlock>
        <PanelBlock
          icon={<ClipboardTextIcon />}
          title="Datos solicitados"
          summary={ids.map((id) => DATA[id].name).join(', ')}
          description="En este orden, más el resumen de la conversación."
          defaultOpen
        >
          <SortableList ids={ids} onReorder={setIds}>
            {ids.map((id) => (
              <SortableItem key={id} id={id}>
                <PanelRow
                  handle={<SortableHandle label={`Mover ${DATA[id].name}`} />}
                  title={DATA[id].name}
                  description={DATA[id].kind}
                  defaultOpen={id === 'telefono'}
                  actions={
                    <>
                      <Field orientation="horizontal">
                        <Checkbox id={`${id}-obligatorio`} defaultChecked={DATA[id].required} />
                        <FieldLabel htmlFor={`${id}-obligatorio`}>Obligatorio</FieldLabel>
                      </Field>
                      <Button variant="ghost" size="icon-sm" aria-label={`Eliminar ${DATA[id].name}`}>
                        <TrashIcon />
                      </Button>
                    </>
                  }
                >
                  <Field>
                    <FieldLabel htmlFor={`${id}-nombre`}>Nombre</FieldLabel>
                    <Input id={`${id}-nombre`} defaultValue={DATA[id].name} />
                    <FieldDescription>Visible en el correo y en la incidencia.</FieldDescription>
                  </Field>
                  <Field>
                    <FieldLabel htmlFor={`${id}-identificador`}>Identificador</FieldLabel>
                    <Input id={`${id}-identificador`} defaultValue={id} />
                  </Field>
                </PanelRow>
              </SortableItem>
            ))}
          </SortableList>
        </PanelBlock>
        <PanelBlock
          icon={<EnvelopeSimpleIcon />}
          title="Correo al equipo"
          summary={emails.join(', ') || 'Falta al menos un destinatario'}
          description="Se envía al crear la incidencia."
          pending={emails.length === 0}
        >
          <Field>
            <FieldLabel htmlFor="correo">Destinatarios</FieldLabel>
            <EmailsField id="correo" value={emails} onChange={setEmails} />
          </Field>
        </PanelBlock>
      </PanelBlocks>
    </LongPanel>
  );
}

/**
 * `variant="steps"`: partes que pasan una detrás de otra, unidas por una línea. Cerrado, un bloque dice lo que lleva puesto o
 * lo que falta («Pendiente»); abierto, para qué es. Los campos de un dato se abren en su misma fila (`PanelRow`).
 */
export const PanelBlocksPasos: Story = { name: 'PanelBlocks: pasos unidos por una línea', render: () => <Tool /> };

function Notices() {
  const [copies, setCopies] = useState(['direccion@gimnasio-ejemplo.es']);
  return (
    <LongPanel page="Herramientas" title="Ajustes de avisos" description="Comunes a todas las herramientas.">
      <PanelBlocks variant="topics">
        <PanelBlock icon={<FlaskIcon />} title="Entorno" summary="Pruebas, sin destinatarios" description="A quién llegan los avisos: pruebas o producción." pending>
          <Field>
            <FieldLabel htmlFor="pruebas">Destinatarios de prueba</FieldLabel>
            <EmailsField id="pruebas" value={[]} onChange={() => undefined} />
          </Field>
        </PanelBlock>
        <PanelBlock icon={<UsersIcon />} title="Destinatarios" summary={copies.join(', ') || 'Sin copias'} description="Reciben una copia de todos los avisos." defaultOpen>
          <Field>
            <FieldLabel htmlFor="copia">En copia</FieldLabel>
            <EmailsField id="copia" value={copies} onChange={setCopies} />
          </Field>
        </PanelBlock>
        <PanelBlock icon={<PaperPlaneTiltIcon />} title="Opciones de envío" summary="Reintento activado" description="Qué ocurre cuando un correo no llega.">
          <Field orientation="horizontal">
            <FieldContent>
              <FieldLabel htmlFor="reintento">Reintento automático</FieldLabel>
              <FieldDescription>Hasta tres veces en una hora.</FieldDescription>
            </FieldContent>
            <Switch id="reintento" defaultChecked />
          </Field>
        </PanelBlock>
      </PanelBlocks>
    </LongPanel>
  );
}

/** `variant="topics"`: temas sin orden, en tarjetas sueltas. */
export const PanelBlocksTemas: Story = { name: 'PanelBlocks: temas en tarjetas sueltas', render: () => <Notices /> };
