import { describe, expect, it, vi } from 'vitest';
import { fireEvent, render, screen, within } from '@testing-library/react';
import { groupTranscript, MeetingRecordingCard, TranscriptView } from './meeting-recording';
import { SafeMarkdown } from './safe-markdown';

describe('SafeMarkdown', () => {
  it('pinta títulos, listas, negritas y enlaces; el HTML ajeno es texto y javascript: no enlaza', () => {
    const { container } = render(<SafeMarkdown text={'## Resumen\n\n- **Buen** nivel & ganas\n- [Minuto 3](https://fathom.video/x)\n\n[malo](javascript:alert(1)) <img src=x onerror=alert(1)>\n\n<script>alert(1)</script>'} />);
    expect(container.querySelectorAll('li')).toHaveLength(2);
    expect(container.querySelector('strong')?.textContent).toBe('Buen');
    expect(container.textContent).toContain('nivel & ganas');
    expect([...container.querySelectorAll('a')].map((a) => a.getAttribute('href'))).toEqual(['https://fathom.video/x']);
    expect(container.querySelector('script, img')).toBeNull();
    expect(container.textContent).toContain('malo');
  });
});

describe('TranscriptView', () => {
  const lines = [
    { speaker: 'Ana', text: 'Hola.', timestamp: '00:00:01' }, { speaker: 'Ana', text: '¿Qué tal?', timestamp: '00:00:03' },
    { speaker: 'Zoe', text: 'Programé en Python.', timestamp: '00:00:05' }, { speaker: null, text: '  ' },
  ];
  it('une las líneas seguidas de la misma persona y quita las vacías', () => {
    expect(groupTranscript(lines)).toEqual([
      { speaker: 'Ana', text: 'Hola. ¿Qué tal?', timestamp: '00:00:01' }, { speaker: 'Zoe', text: 'Programé en Python.', timestamp: '00:00:05' }]);
    expect(lines[0]!.text).toBe('Hola.');
  });
  it('busca sin tildes ni mayúsculas y marca lo encontrado', () => {
    const { container } = render(<TranscriptView lines={lines} />);
    fireEvent.change(screen.getByRole('searchbox'), { target: { value: 'PROGRAME' } });
    expect(container.querySelectorAll('li')).toHaveLength(1);
    expect(container.querySelector('mark')?.textContent).toBe('Programé');
    expect(screen.getByRole('status').textContent).toBe('1 intervención');
    fireEvent.change(screen.getByRole('searchbox'), { target: { value: 'zzz' } });
    expect(screen.getByText('Nada coincide con la búsqueda.')).toBeTruthy();
  });
  it('la lista se recorre con el teclado y tiene su propio nombre', () => {
    render(<TranscriptView lines={lines} />);
    expect(screen.getByRole('list', { name: 'Transcripción' }).tabIndex).toBe(0);
  });
});

describe('MeetingRecordingCard', () => {
  it('pide la transcripción al abrirla, una sola vez; si falla deja reintentar', async () => {
    const load = vi.fn().mockRejectedValueOnce(new Error('x')).mockResolvedValue([{ speaker: 'Zoe', text: 'Hola' }]);
    render(<MeetingRecordingCard title="Entrevista" loadTranscript={load} />);
    expect(load).not.toHaveBeenCalled();
    fireEvent.click(screen.getByRole('button', { name: 'Ver transcripción' }));
    fireEvent.click(await screen.findByRole('button', { name: 'Reintentar' }));
    expect(await screen.findByText('Hola')).toBeTruthy();
    fireEvent.click(screen.getByRole('button', { name: 'Ocultar transcripción' }));
    fireEvent.click(screen.getByRole('button', { name: 'Ver transcripción' }));
    expect(load).toHaveBeenCalledTimes(2);
  });
  it('un resumen largo se pliega con «Ver más»', () => {
    render(<MeetingRecordingCard title="Entrevista" summary={'Texto largo. '.repeat(80)} />);
    fireEvent.click(screen.getByRole('button', { name: 'Ver más' }));
    expect(screen.getByRole('button', { name: 'Ver menos' })).toBeTruthy();
    expect(screen.queryByRole('button', { name: 'Ver transcripción' })).toBeNull();
  });
  it('cada tarea dice si está hecha sin depender del color, y el fallo avisa', async () => {
    render(
      <MeetingRecordingCard
        title="Entrevista"
        actions={[{ description: 'Confirmar el rango salarial', completed: true }, { description: 'Enviar la prueba técnica', assignee: 'Ana' }]}
        loadTranscript={() => Promise.reject(new Error('sin red'))}
      />,
    );
    const [first, second] = screen.getAllByRole('listitem');
    expect(within(first!).getByRole('img', { name: 'Hecha' })).toBeTruthy();
    expect(within(second!).getByRole('img', { name: 'Pendiente' })).toBeTruthy();
    fireEvent.click(screen.getByRole('button', { name: 'Ver transcripción' }));
    expect((await screen.findByRole('alert')).textContent).toContain('No se pudo cargar la transcripción.');
  });
});
