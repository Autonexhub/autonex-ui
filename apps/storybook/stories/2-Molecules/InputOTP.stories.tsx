import type { Meta, StoryObj } from '@storybook/react';
import {
  Field,
  FieldDescription,
  FieldError,
  FieldLabel,
  InputOTP,
  InputOTPGroup,
  InputOTPSeparator,
  InputOTPSlot,
} from '@autonexhub/react';

/** El código de un solo uso que llega por SMS o por correo. Se puede pegar entero. */
const meta: Meta<typeof InputOTP> = {
  title: '2-Molecules/InputOTP',
  component: InputOTP,
  tags: ['autodocs'],
};
export default meta;
type Story = StoryObj<typeof InputOTP>;

export const ConEtiqueta: Story = {
  name: 'Con etiqueta',
  render: () => (
    <Field className="w-fit">
      <FieldLabel htmlFor="codigo">Código de verificación</FieldLabel>
      <InputOTP id="codigo" maxLength={6}>
        <InputOTPGroup>
          <InputOTPSlot index={0} />
          <InputOTPSlot index={1} />
          <InputOTPSlot index={2} />
        </InputOTPGroup>
        <InputOTPSeparator />
        <InputOTPGroup>
          <InputOTPSlot index={3} />
          <InputOTPSlot index={4} />
          <InputOTPSlot index={5} />
        </InputOTPGroup>
      </InputOTP>
      <FieldDescription>Te lo hemos enviado por SMS.</FieldDescription>
    </Field>
  ),
};

export const ConError: Story = {
  name: 'Con error',
  render: () => (
    <Field data-invalid className="w-fit">
      <FieldLabel htmlFor="codigo-mal">Código de verificación</FieldLabel>
      <InputOTP id="codigo-mal" maxLength={4} defaultValue="4821">
        <InputOTPGroup>
          <InputOTPSlot index={0} aria-invalid />
          <InputOTPSlot index={1} aria-invalid />
          <InputOTPSlot index={2} aria-invalid />
          <InputOTPSlot index={3} aria-invalid />
        </InputOTPGroup>
      </InputOTP>
      <FieldError>El código no es correcto o ha caducado.</FieldError>
    </Field>
  ),
};
