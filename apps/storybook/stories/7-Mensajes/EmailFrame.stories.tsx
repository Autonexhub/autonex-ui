import type { Meta, StoryObj } from '@storybook/react-vite';
import { DataList, DataRow, EmailFrame } from '@autonexhub/react';

/** Un correo entero dentro de la app, con su propio diseño. Va sobre blanco también en oscuro, que es como lo recibe quien lo abre. */
const meta: Meta<typeof EmailFrame> = {
  title: 'Mensajes y Rambo/Message',
  component: EmailFrame,
  parameters: { layout: 'padded' },
};
export default meta;
type Story = StoryObj<typeof EmailFrame>;

const HTML = `<!doctype html>
<html lang="es">
  <body style="margin:0;background:#f4f4f5;font-family:Helvetica,Arial,sans-serif;font-size:16px;line-height:24px;color:#1f2937">
    <table role="presentation" width="100%" cellpadding="0" cellspacing="0">
      <tr>
        <td align="center" style="padding:32px 0">
          <table role="presentation" width="600" cellpadding="0" cellspacing="0" style="background:#ffffff;text-align:left">
            <tr><td style="padding:24px;background:#0f766e;color:#ffffff;font-size:20px">Clínica Alameda</td></tr>
            <tr>
              <td style="padding:32px 24px">
                <p style="margin:0 0 16px">Hola, Clara:</p>
                <p style="margin:0 0 24px">Tu revisión es el jueves, 7 de enero, a las 10:00, con la doctora Vidal.</p>
                <a href="https://example.com" style="display:inline-block;padding:12px 24px;background:#0f766e;color:#ffffff;text-decoration:none">Cambiar la cita</a>
              </td>
            </tr>
            <tr><td style="padding:16px 24px;border-top:1px solid #e5e7eb;color:#6b7280;font-size:13px">Calle Mayor 12, Madrid</td></tr>
          </table>
        </td>
      </tr>
    </table>
  </body>
</html>`;

export const EmailFrameDefault: Story = {
  name: 'EmailFrame: un correo',
  render: () => (
    <div className="flex max-w-lg flex-col gap-4">
      <DataList>
        <DataRow label="De">Clínica Alameda</DataRow>
        <DataRow label="Para">clara@example.com</DataRow>
        <DataRow label="Asunto">Tu cita del jueves</DataRow>
      </DataList>
      <EmailFrame html={HTML} title="Contenido del correo" />
    </div>
  ),
};
