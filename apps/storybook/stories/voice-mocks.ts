import type { AssistantVoiceController } from '@autonexhub/react';

/** Dictado de mentira para las stories: ondas que suben y bajan como una voz y, al parar, un texto tras 1,2 s. */
export function fakeVoice(text = 'Cancela la clase de pilates de mañana a las 9 y avisa a Bruno', fail?: 'start' | 'stop'): AssistantVoiceController {
  let t0 = 0;
  return {
    start: async () => { if (fail === 'start') throw new Error('No hay acceso al micrófono. Permítelo en el navegador.'); t0 = Date.now(); },
    stop: () => new Promise((ok, ko) => setTimeout(() => (fail === 'stop' ? ko(new Error('No he oído nada. Prueba otra vez, más cerca del micro.')) : ok(text)), 1200)),
    cancel: () => undefined,
    level: () => {
      const s = (Date.now() - t0) / 1000;
      const syllable = Math.abs(Math.sin(s * 9)) * (0.55 + 0.45 * Math.sin(s * 1.7));
      return Math.max(0.05, Math.min(1, syllable + Math.random() * 0.15));
    },
  };
}
