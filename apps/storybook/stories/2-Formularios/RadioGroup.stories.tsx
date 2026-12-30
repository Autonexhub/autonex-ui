import type { Meta, StoryObj } from '@storybook/react-vite';
import {
  Field,
  FieldContent,
  FieldDescription,
  FieldLabel,
  FieldLegend,
  FieldSet,
  FieldTitle,
  RadioGroup,
  RadioGroupItem,
} from '@autonexhub/react';

/** Elegir una sola opción entre pocas que conviene ver todas. Con más de cinco, `Select`. */
const meta: Meta<typeof RadioGroup> = {
  title: 'Formularios/RadioGroup',
  component: RadioGroup,
  tags: ['autodocs'],
};

export default meta;
type Story = StoryObj<typeof RadioGroup>;

export const Default: Story = {
  name: 'Por defecto',
  render: () => (
    <FieldSet className="max-w-xs">
      <FieldLegend variant="label">Canal de los avisos</FieldLegend>
      <RadioGroup defaultValue="email">
        <Field orientation="horizontal" data-disabled>
          <RadioGroupItem value="phone" id="aviso-telefono" disabled />
          <FieldLabel htmlFor="aviso-telefono" className="font-normal">Teléfono</FieldLabel>
        </Field>
        <Field orientation="horizontal">
          <RadioGroupItem value="whatsapp" id="aviso-whatsapp" />
          <FieldLabel htmlFor="aviso-whatsapp" className="font-normal">WhatsApp</FieldLabel>
        </Field>
        <Field orientation="horizontal">
          <RadioGroupItem value="email" id="aviso-email" />
          <FieldLabel htmlFor="aviso-email" className="font-normal">Correo</FieldLabel>
        </Field>
      </RadioGroup>
    </FieldSet>
  ),
};

/** Cuando cada opción necesita explicarse: la tarjeta entera se pulsa. */
export const EnTarjetas: Story = {
  name: 'En tarjetas',
  render: () => (
    <RadioGroup defaultValue="pro" aria-label="Plan" className="max-w-sm">
      {[
        { value: 'basico', title: 'Básico', text: '500 minutos al mes y un agente.' },
        { value: 'pro', title: 'Pro', text: '2.000 minutos al mes y tres agentes.' },
      ].map(({ value, title, text }) => (
        <FieldLabel key={value} htmlFor={`plan-${value}`}>
          <Field orientation="horizontal">
            <FieldContent>
              <FieldTitle>{title}</FieldTitle>
              <FieldDescription>{text}</FieldDescription>
            </FieldContent>
            <RadioGroupItem value={value} id={`plan-${value}`} />
          </Field>
        </FieldLabel>
      ))}
    </RadioGroup>
  ),
};
