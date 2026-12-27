/** Cómo se ve un texto con formato, se escriba en el editor o venga de otro servicio. */
export const prose = [
  "prose prose-sm max-w-none dark:prose-invert",
  "prose-headings:font-semibold prose-headings:tracking-tight",
  "prose-h2:mt-4 prose-h2:mb-2 prose-h2:text-lg",
  "prose-h3:mt-3 prose-h3:mb-1 prose-h3:text-base",
  "prose-p:my-2 prose-p:leading-relaxed",
  // La negrita, solo la que escribe alguien: `prose` la pone también en el código y en la cabecera de las tablas.
  "prose-strong:font-semibold prose-code:font-normal prose-th:font-medium",
  "prose-ol:my-2 prose-ul:my-2 prose-li:my-0.5",
  "prose-a:underline",
  "prose-code:rounded-md prose-code:px-1 prose-code:py-0.5",
  "prose-pre:rounded-xl prose-pre:p-3 prose-pre:text-foreground",
  // Solo lo que hay escrito: `prose` añade comillas a las citas y acentos al código.
  "prose-code:before:content-none prose-code:after:content-none [&_blockquote_p]:before:content-none [&_blockquote_p]:after:content-none",
  "[&>:first-child]:mt-0 [&>:last-child]:mb-0",
]
