import type { Meta, StoryObj } from '@storybook/react';
import {
  Button,
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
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
  Switch,
  Textarea,
} from '@autonexhub/react';

/**
 * Un campo de formulario: su nombre, el control, una ayuda y el error. Los formularios se hacen siempre con él, sea cual
 * sea el control de dentro.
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
  title: '2-Molecules/Field',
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
        <Field orientation="horizontal">
          <FieldContent>
            <FieldLabel htmlFor="resumen">Resumen diario</FieldLabel>
            <FieldDescription>Las conversaciones de ayer, cada mañana a las 9:00.</FieldDescription>
          </FieldContent>
          <Switch id="resumen" defaultChecked />
        </Field>
      </FieldGroup>
    </FieldSet>
  ),
};

/** El formulario entero en una tarjeta. En una ventana es igual, con `Dialog` en vez de `Card`. */
export const Formulario: Story = {
  parameters: { layout: 'padded' },
  render: () => (
    <Card className="max-w-md">
      <CardHeader>
        <CardTitle>Contacto nuevo</CardTitle>
        <CardDescription>Se une solo a las conversaciones que ya tenga con ese teléfono.</CardDescription>
      </CardHeader>
      <CardContent>
        <form id="contacto" onSubmit={(e) => e.preventDefault()}>
          <FieldGroup>
            <Field>
              <FieldLabel htmlFor="contacto-nombre">Nombre y apellidos</FieldLabel>
              <Input id="contacto-nombre" autoComplete="off" />
            </Field>
            <div className="grid gap-4 sm:grid-cols-2">
              <Field>
                <FieldLabel htmlFor="contacto-telefono">Teléfono</FieldLabel>
                <Input id="contacto-telefono" type="tel" placeholder="612 345 678" />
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
              <Textarea id="contacto-notas" placeholder="Prefiere que le llamen por la tarde" />
              <FieldDescription>Solo las ve el equipo.</FieldDescription>
            </Field>
          </FieldGroup>
        </form>
      </CardContent>
      <CardFooter className="justify-end gap-2">
        <Button variant="outline">Cancelar</Button>
        <Button type="submit" form="contacto">
          Guardar
        </Button>
      </CardFooter>
    </Card>
  ),
};
