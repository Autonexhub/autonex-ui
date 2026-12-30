import type { Meta, StoryObj } from '@storybook/react-vite';
import { useEffect, useRef, useState } from 'react';
import { UploadSimple } from '@phosphor-icons/react';
import {
  Button,
  Card,
  CardAction,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
  Field,
  FieldError,
  FieldGroup,
  FieldLabel,
  FileUpload,
  type UploadFile,
} from '@autonexhub/react';

const meta: Meta<typeof FileUpload> = {
  title: 'Formularios/Input',
  component: FileUpload,
  tags: ['autodocs'],
  parameters: {
    layout: 'padded',
    docs: {
      description: {
        component:
          'Subir archivos, arrastrándolos o eligiéndolos. La zona es un `Empty` con borde y cada archivo, un `Attachment`. ' +
          'Mira el tipo (`accept`) y lo que pesa (`maxSize`), y lo que no vale lo dice en rojo. No sube nada: da los archivos en `onFiles`, y la app dice en `files` cómo va cada uno. ' +
          'Si se sueltan fuera por error, la página no se pierde.',
      },
    },
  },
};
export default meta;
type Story = StoryObj<typeof FileUpload>;

const MB = 1024 ** 2;

/** Lo que hará la app: aquí la subida es de mentira. */
function useSubidas(inicial: UploadFile[]) {
  const [files, setFiles] = useState(inicial);
  const siguiente = useRef(0);
  const relojes = useRef<number[]>([]);
  useEffect(() => () => relojes.current.forEach(clearInterval), []);
  const subir = (file: UploadFile) => {
    const reloj = window.setInterval(() => {
      setFiles((all) =>
        all.map((f) => {
          if (f.id !== file.id) return f;
          const progress = Math.min(100, (f.progress ?? 0) + 12);
          if (progress === 100) clearInterval(reloj);
          return progress === 100 ? { ...f, state: 'done', progress: undefined } : { ...f, state: 'uploading', progress };
        }),
      );
    }, 250);
    relojes.current.push(reloj);
  };
  return {
    files,
    onFiles: (nuevos: File[]) =>
      nuevos.forEach(({ name, size, type }) => {
        const file: UploadFile = { id: `nuevo-${siguiente.current++}`, name, size, type, state: 'uploading', progress: 0 };
        setFiles((all) => [...all, file]);
        subir(file);
      }),
    onRemove: (file: UploadFile) => setFiles((all) => all.filter((f) => f.id !== file.id)),
    onRetry: (file: UploadFile) => subir(file),
  };
}

export const FileUploadVarios: Story = {
  name: 'FileUpload: varios archivos',
  render: function Render() {
    const subidas = useSubidas([
      { id: 1, name: 'Tarifas 2027.xlsx', size: 81_920, state: 'uploading', progress: 64 },
      { id: 2, name: 'Horario de verano.pdf', size: 1.2 * MB, type: 'application/pdf' },
      { id: 3, name: 'Plano de la sala.pdf', type: 'application/pdf', state: 'error', error: 'Se ha cortado la conexión' },
    ]);
    return (
      <div className="max-w-xl">
        <FileUpload multiple accept=".pdf,.docx,.xlsx" maxSize={25 * MB} hint="PDF, Word o Excel, hasta 25 MB cada uno" {...subidas} />
      </div>
    );
  },
};

const LOGO = `data:image/svg+xml,${encodeURIComponent('<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 40 40"><rect width="40" height="40" fill="#2FA39A"/><circle cx="20" cy="20" r="9" fill="#fff"/></svg>')}`;

/** Con `size="sm"`, una fila igual de alta que el archivo que la sustituye: al elegirlo, el formulario no se mueve. */
export const FileUploadEnFormulario: Story = {
  name: 'FileUpload: en un formulario',
  render: function Render() {
    const [cv, setCv] = useState<File | null>(null);
    const [parte, setParte] = useState<UploadFile | null>({ name: 'Justificante médico.pdf', size: 340_000 });
    const [logo, setLogo] = useState<UploadFile | null>({ name: 'logo.png', size: 18_000, type: 'image/png', preview: LOGO });
    return (
      <FieldGroup className="max-w-md">
        <Field>
          <FieldLabel htmlFor="cv">Currículum</FieldLabel>
          <FileUpload
            id="cv"
            size="sm"
            accept=".pdf,.doc,.docx"
            maxSize={10 * MB}
            hint="PDF o Word, hasta 10 MB"
            files={cv ? [cv] : []}
            onFiles={([file]) => setCv(file)}
            onRemove={() => setCv(null)}
          />
        </Field>
        <Field>
          <FieldLabel htmlFor="justificante">Justificante</FieldLabel>
          <FileUpload id="justificante" size="sm" hint="PDF o foto" files={parte ? [parte] : []} onFiles={([file]) => setParte(file)} onRemove={() => setParte(null)} />
        </Field>
        <Field>
          <FieldLabel htmlFor="logo">Logo</FieldLabel>
          <FileUpload
            id="logo"
            size="sm"
            accept="image/*"
            hint="PNG o JPG, hasta 1 MB"
            files={logo ? [logo] : []}
            onFiles={([file]) => setLogo({ name: file.name, size: file.size, type: file.type, preview: URL.createObjectURL(file) })}
            onRemove={() => setLogo(null)}
          />
        </Field>
        <Field data-invalid>
          <FieldLabel htmlFor="contrato">Contrato</FieldLabel>
          <FileUpload id="contrato" size="sm" hint="PDF" aria-invalid aria-describedby="contrato-error" onFiles={() => {}} />
          <FieldError id="contrato-error">Falta el contrato firmado</FieldError>
        </Field>
      </FieldGroup>
    );
  },
};

/** Hace como si alguien llevara un archivo encima. */
function ConArchivoEncima({ children }: { children: React.ReactNode }) {
  const ref = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const dataTransfer = new DataTransfer();
    dataTransfer.items.add(new File([''], 'foto.jpg'));
    ref.current?.querySelector('[data-slot="file-upload"]')?.dispatchEvent(new DragEvent('dragover', { bubbles: true, cancelable: true, dataTransfer }));
  }, []);
  return <div ref={ref}>{children}</div>;
}

/** Con algo dentro, se suelta encima de toda la página. `choose` abre el selector desde el botón que se quiera. */
export const FileUploadEncimaDeUnaPagina: Story = {
  name: 'FileUpload: encima de una página',
  render: () => (
    <ConArchivoEncima>
      <FileUpload multiple onFiles={() => {}} hint="Se guardan en «Contratos»">
        {(choose) => (
          <Card>
            <CardHeader>
              <CardTitle>Contratos</CardTitle>
              <CardDescription>12 archivos</CardDescription>
              <CardAction>
                <Button onClick={choose}>
                  <UploadSimple data-icon="inline-start" /> Subir archivos
                </Button>
              </CardAction>
            </CardHeader>
            <CardContent className="h-56" />
          </Card>
        )}
      </FileUpload>
    </ConArchivoEncima>
  ),
};
