import type { Meta, StoryObj } from '@storybook/react-vite';
import {
  Button,
  Field,
  FieldContent,
  FieldDescription,
  FieldError,
  FieldGroup,
  FieldLabel,
  FieldLegend,
  FieldSeparator,
  FieldSet,
  Input,
  Select,
  SelectContent,
  SelectGroup,
  SelectItem,
  SelectTrigger,
  SelectValue,
  ServiceIcon,
  Textarea,
} from '@autonexhub/react';

/**
 * Un campo de formulario: su nombre, el control, una ayuda y el error. Los formularios se hacen siempre con él, sea cual
 * sea el control de dentro. `FieldLabel` es `Label` con el hueco de un campo: suelta, `Label` solo hace falta fuera de uno.
 *
 * ```
 * FieldGroup
 * └── Field
 *     ├── FieldLabel
 *     ├── Input, Select, Checkbox…
 *     ├── FieldDescription
 *     └── FieldError
 * ```
 */
const meta: Meta<typeof Field> = {
  title: 'Formularios/Field',
  component: Field,
  tags: ['autodocs'],
};
export default meta;
type Story = StoryObj<typeof Field>;

/** El error va con `data-invalid` en el campo y `aria-invalid` en el control. Dice qué hay que hacer. */
export const AyudaYError: Story = {
  name: 'Con ayuda y con error',
  render: () => (
    <FieldGroup className="w-80">
      <Field>
        <FieldLabel htmlFor="nombre">Nombre</FieldLabel>
        <Input id="nombre" placeholder="Ej.: Lucía Martín" />
        <FieldDescription>Como quieres que la llame el agente.</FieldDescription>
      </Field>
      <Field data-invalid>
        <FieldLabel htmlFor="telefono">Teléfono</FieldLabel>
        <Input id="telefono" type="tel" defaultValue="61234" aria-invalid aria-describedby="telefono-error" />
        <FieldError id="telefono-error">Faltan cifras: escribe las nueve.</FieldError>
      </Field>
    </FieldGroup>
  ),
};

/** Para una lista de ajustes: con `orientation="responsive"`, el control pasa debajo cuando no cabe al lado. */
export const Ajustes: Story = {
  name: 'Con el control al lado',
  parameters: { layout: 'padded' },
  render: () => (
    <FieldSet className="max-w-xl">
      <FieldLegend>Avisos</FieldLegend>
      <FieldDescription>Cuándo y cómo te avisamos de lo que pasa.</FieldDescription>
      <FieldGroup>
        <Field orientation="responsive">
          <FieldContent>
            <FieldLabel htmlFor="canal">Canal</FieldLabel>
            <FieldDescription>Por dónde llegan los avisos.</FieldDescription>
          </FieldContent>
          <Select defaultValue="correo">
            <SelectTrigger id="canal" className="w-40">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectGroup>
                <SelectItem value="correo">Correo</SelectItem>
                <SelectItem value="whatsapp">WhatsApp</SelectItem>
              </SelectGroup>
            </SelectContent>
          </Select>
        </Field>
        <FieldSeparator />
        <Field orientation="responsive">
          <FieldContent>
            <FieldLabel htmlFor="resumen">Resumen</FieldLabel>
            <FieldDescription>Lo que han hablado tus clientes, por la mañana.</FieldDescription>
          </FieldContent>
          <Select defaultValue="dia">
            <SelectTrigger id="resumen" className="w-40">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectGroup>
                <SelectItem value="dia">Cada día</SelectItem>
                <SelectItem value="semana">Cada lunes</SelectItem>
              </SelectGroup>
            </SelectContent>
          </Select>
        </Field>
      </FieldGroup>
    </FieldSet>
  ),
};

/** El formulario entero. Va dentro de un `Dialog`, un `Sheet` o una `Card`, con los botones en su pie. */
export const Formulario: Story = {
  parameters: { layout: 'padded' },
  render: () => (
    <form className="max-w-md" onSubmit={(e) => e.preventDefault()}>
      <FieldGroup>
        <Field>
          <FieldLabel htmlFor="contacto-nombre">Nombre y apellidos</FieldLabel>
          <Input id="contacto-nombre" autoComplete="off" placeholder="Ej.: Marta Vidal" />
        </Field>
        <div className="grid gap-4 sm:grid-cols-2">
          <Field>
            <FieldLabel htmlFor="contacto-telefono">Teléfono</FieldLabel>
            <Input id="contacto-telefono" type="tel" placeholder="Ej.: 612 345 678" />
          </Field>
          <Field>
            <FieldLabel htmlFor="contacto-centro">Centro</FieldLabel>
            <Select>
              <SelectTrigger id="contacto-centro">
                <SelectValue placeholder="Elige uno" />
              </SelectTrigger>
              <SelectContent>
                <SelectGroup>
                  <SelectItem value="norte">Centro Norte</SelectItem>
                  <SelectItem value="sur">Centro Sur</SelectItem>
                </SelectGroup>
              </SelectContent>
            </Select>
          </Field>
        </div>
        <Field>
          <FieldLabel htmlFor="contacto-notas">Notas</FieldLabel>
          <Textarea id="contacto-notas" placeholder="Ej.: prefiere que le llamen por la tarde" />
          <FieldDescription>Solo las ve el equipo.</FieldDescription>
        </Field>
        <Field orientation="horizontal" className="justify-end">
          <Button type="button" variant="outline">Cancelar</Button>
          <Button type="submit">Guardar</Button>
        </Field>
      </FieldGroup>
    </form>
  ),
};

/** `FieldSeparator` con un texto separa dos maneras de hacer lo mismo. */
export const DosManeras: Story = {
  name: 'Con dos maneras de hacerlo',
  render: () => (
    <form className="w-80" onSubmit={(e) => e.preventDefault()}>
      <FieldGroup>
        <Field>
          <Button type="button" variant="outline">
            <ServiceIcon service="google" size="sm" data-icon="inline-start" />
            Entrar con Google
          </Button>
        </Field>
        <FieldSeparator>o con tu correo</FieldSeparator>
        <Field>
          <FieldLabel htmlFor="correo">Correo electrónico</FieldLabel>
          <Input id="correo" type="email" autoComplete="email" placeholder="Ej.: lucia@ejemplo.com" />
        </Field>
        <Field>
          <Button type="submit">Continuar</Button>
        </Field>
      </FieldGroup>
    </form>
  ),
};
