import type {
  AssistantChatListItem,
  AssistantStep,
  AssistantThreadBotMessage,
  AssistantThreadMessage,
  AssistantThreadResult,
} from '@autonexhub/react';

const CONVERSACIONES: AssistantThreadResult[] = [
  {
    type: 'conversation',
    id: 'conv_9f2a',
    title: 'Laura Martí, WhatsApp',
    subtitle: 'Ayer 18:42',
    url: '/conversations?conversation=conv_9f2a',
  },
  {
    type: 'conversation',
    id: 'conv_51d0',
    title: 'Marc Vila, Web',
    subtitle: 'Hace 2 días',
    url: '/conversations?conversation=conv_51d0',
  },
];

type Turno = [pregunta: string, respuesta: Omit<AssistantThreadBotMessage, 'id' | 'role' | 'question'>];

/** Un turno por cada cosa que sabe hacer. Los usan las stories fijas y la interactiva. */
export const TURNOS = {
  busca: [
    '¿Qué conversaciones hablan de horarios?',
    {
      content: 'Hay 2 esta semana. Las dos son de clientes que quieren cambiar la hora de una clase.',
      results: CONVERSACIONES,
      steps: [{ tool: 'search_conversations' }, { tool: 'schedule' }],
    },
  ],
  cubre: [
    '¿Quién puede cubrir a Marta el jueves?',
    {
      content: 'Carlos Ruiz. Está libre a las 18:00 y ya ha dado Natación otras veces.',
      results: [],
      steps: [{ tool: 'schedule' }, { tool: 'worker_free' }, { tool: 'worker_hours' }],
    },
  ],
  cambia: [
    'Pon a Carlos en su clase',
    {
      content: '',
      results: [],
      steps: [{ tool: 'schedule' }, { tool: 'worker_free' }, { tool: 'session_move_preview' }],
      proposal: { id: 7, title: '¿Pongo a Carlos Ruiz en Natación?', description: 'Jueves a las 18:00, en lugar de Marta López' },
    },
  ],
  duda: [
    'Cámbiale la clase a Marta',
    {
      content: 'Hay dos personas que se llaman Marta. ¿A cuál te refieres?',
      results: [],
      options: [
        { label: 'Marta López, Serrano', value: '12' },
        { label: 'Marta Gil, Retiro', value: '31' },
      ],
    },
  ],
  falla: [
    '¿Cuántas llamadas hubo ayer?',
    { content: 'No he podido responder ahora mismo. Inténtalo de nuevo.', results: [], error: true },
  ],
} satisfies Record<string, Turno>;

/** Una conversación ya hecha con esos turnos. */
export const hilo = (...turnos: Turno[]): AssistantThreadMessage[] =>
  turnos.flatMap(([content, respuesta], i): AssistantThreadMessage[] => [
    { id: `u${i}`, role: 'user', content },
    { id: `a${i}`, role: 'assistant', question: content, revealed: true, ...respuesta },
  ]);

const espera = (ms: number) => new Promise((r) => setTimeout(r, ms));

/** Responde con el turno que toca según lo que se escriba y va diciendo los pasos, uno cada 0,9 s. */
export async function responde(question: string, onStep: (step: AssistantStep) => void): Promise<Turno[1]> {
  const q = question.toLowerCase();
  const [, respuesta]: Turno =
    /llamada|error/.test(q) ? TURNOS.falla
    : /cubr|libre/.test(q) ? TURNOS.cubre
    : /^pon |carlos/.test(q) ? TURNOS.cambia
    : /marta/.test(q) && !/lópez|gil/.test(q) ? TURNOS.duda
    : /lópez|gil/.test(q) ? TURNOS.cubre
    : TURNOS.busca;
  await espera(900);
  for (const step of respuesta.steps ?? []) {
    onStep(step);
    await espera(900);
  }
  return respuesta;
}

export const MOCK_CHATS: AssistantChatListItem[] = [
  { id: 'chat_1', title: 'Conversaciones sobre horarios', author: 'Persona Ejemplo', date: 'hace 35 min' },
  { id: 'chat_2', title: 'Métricas de voz de la semana', author: 'Marta Recepción', date: 'ayer' },
  { id: 'chat_3', title: 'Altas nuevas del mes', author: 'Persona Ejemplo', date: 'hace 4 días' },
];
