/** Una llamada inventada: un murmullo en cada turno, para que la onda tenga forma y se oiga por dónde va. */
export function callAudio(turns: { role: string; text: string; t?: number }[], seconds: number) {
  const rate = 8000;
  const samples = new Int16Array(rate * seconds);
  const spoken = turns.filter((turn) => turn.t !== undefined);
  spoken.forEach((turn, i) => {
    const start = turn.t!;
    const end = Math.min(start + turn.text.length * 0.065, (spoken[i + 1]?.t ?? seconds) - 0.4);
    const pitch = turn.role === 'user' ? 125 : 195;
    for (let n = Math.round(start * rate); n < end * rate; n++) {
      const t = n / rate;
      const syllable = Math.floor(t * 4.5);
      const strength = 0.35 + 0.65 * Math.abs(Math.sin(syllable * 12.9898 + i));
      const envelope = Math.sin(Math.PI * ((t * 4.5) % 1)) ** 1.5 * strength;
      const voice = Math.sin(2 * Math.PI * pitch * t) + 0.5 * Math.sin(4 * Math.PI * pitch * t) + 0.25 * Math.sin(6 * Math.PI * pitch * t);
      samples[n] = voice * envelope * 5000;
    }
  });
  const header = new DataView(new ArrayBuffer(44));
  const text = (at: number, value: string) => [...value].forEach((c, i) => header.setUint8(at + i, c.charCodeAt(0)));
  text(0, 'RIFF');
  header.setUint32(4, 36 + samples.byteLength, true);
  text(8, 'WAVEfmt ');
  header.setUint32(16, 16, true);
  header.setUint16(20, 1, true);
  header.setUint16(22, 1, true);
  header.setUint32(24, rate, true);
  header.setUint32(28, rate * 2, true);
  header.setUint16(32, 2, true);
  header.setUint16(34, 16, true);
  text(36, 'data');
  header.setUint32(40, samples.byteLength, true);
  return URL.createObjectURL(new Blob([header, samples], { type: 'audio/wav' }));
}
