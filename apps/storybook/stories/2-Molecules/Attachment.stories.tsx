import type { Meta, StoryObj } from '@storybook/react';
import {
  Attachment,
  AttachmentAction,
  AttachmentActions,
  AttachmentContent,
  AttachmentDescription,
  AttachmentGroup,
  AttachmentMedia,
  AttachmentTitle,
  AttachmentTrigger,
  Spinner,
} from '@autonexhub/react';
import { DownloadSimple, FilePdf, FileXls, ImageSquare, WarningCircle, X } from '@phosphor-icons/react';

const meta: Meta<typeof Attachment> = {
  title: '2-Molecules/Attachment',
  component: Attachment,
  tags: ['autodocs'],
  argTypes: {
    state: { control: 'select', options: ['idle', 'uploading', 'processing', 'error', 'done'] },
    size: { control: 'inline-radio', options: ['default', 'sm', 'xs'] },
    orientation: { control: 'inline-radio', options: ['horizontal', 'vertical'] },
  },
  parameters: {
    docs: {
      description: {
        component:
          'Un archivo adjunto, en un mensaje o al escribirlo: icono o miniatura, nombre, tipo y tamaño. Con `AttachmentTrigger` se abre al pulsar toda la tarjeta (con `asChild` y un enlace, en otra pestaña) y los botones siguen funcionando aparte.',
      },
    },
  },
};
export default meta;
type Story = StoryObj<typeof Attachment>;

export const Default: Story = {
  name: 'Para abrir',
  render: () => (
    <Attachment>
      <AttachmentMedia><FilePdf /></AttachmentMedia>
      <AttachmentContent>
        <AttachmentTitle>presupuesto-2026.pdf</AttachmentTitle>
        <AttachmentDescription>PDF, 2,4 MB</AttachmentDescription>
      </AttachmentContent>
      <AttachmentActions>
        <AttachmentAction aria-label="Descargar presupuesto-2026.pdf"><DownloadSimple /></AttachmentAction>
      </AttachmentActions>
      <AttachmentTrigger asChild>
        <a href="#presupuesto" target="_blank" rel="noopener noreferrer" aria-label="Abrir presupuesto-2026.pdf" />
      </AttachmentTrigger>
    </Attachment>
  ),
};

export const Estados: Story = {
  render: () => (
    <div className="flex flex-col items-start gap-3">
      <Attachment state="uploading">
        <AttachmentMedia><Spinner aria-label="Subiendo" /></AttachmentMedia>
        <AttachmentContent>
          <AttachmentTitle>tarifas.xlsx</AttachmentTitle>
          <AttachmentDescription>Subiendo, 64 %</AttachmentDescription>
        </AttachmentContent>
      </Attachment>
      <Attachment state="error">
        <AttachmentMedia><WarningCircle /></AttachmentMedia>
        <AttachmentContent>
          <AttachmentTitle>video-centro.mov</AttachmentTitle>
          <AttachmentDescription>Pesa más de 25 MB</AttachmentDescription>
        </AttachmentContent>
        <AttachmentActions><AttachmentAction aria-label="Quitar video-centro.mov"><X /></AttachmentAction></AttachmentActions>
      </Attachment>
      <Attachment state="done">
        <AttachmentMedia><FileXls /></AttachmentMedia>
        <AttachmentContent>
          <AttachmentTitle>tarifas.xlsx</AttachmentTitle>
          <AttachmentDescription>Excel, 80 KB</AttachmentDescription>
        </AttachmentContent>
        <AttachmentActions><AttachmentAction aria-label="Quitar tarifas.xlsx"><X /></AttachmentAction></AttachmentActions>
      </Attachment>
    </div>
  ),
};

export const Tamanos: Story = {
  name: 'Tamaños',
  render: () => (
    <div className="flex flex-col items-start gap-3">
      {(['default', 'sm', 'xs'] as const).map((size) => (
        <Attachment key={size} size={size}>
          <AttachmentMedia><FilePdf /></AttachmentMedia>
          <AttachmentContent>
            <AttachmentTitle>contrato.pdf</AttachmentTitle>
            {size !== 'xs' && <AttachmentDescription>PDF, 120 KB</AttachmentDescription>}
          </AttachmentContent>
        </Attachment>
      ))}
    </div>
  ),
};

export const Imagenes: Story = {
  name: 'Varios en fila',
  render: () => (
    <AttachmentGroup className="w-96">
      {['fachada.jpg', 'recepcion.jpg', 'sala-1.jpg', 'sala-2.jpg'].map((n) => (
        <Attachment key={n} orientation="vertical">
          <AttachmentMedia><ImageSquare /></AttachmentMedia>
          <AttachmentContent>
            <AttachmentTitle>{n}</AttachmentTitle>
            <AttachmentDescription>JPG, 900 KB</AttachmentDescription>
          </AttachmentContent>
        </Attachment>
      ))}
    </AttachmentGroup>
  ),
};
