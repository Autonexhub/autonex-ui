import { ArchiveIcon, FileCodeIcon, FileTextIcon, ImageIcon, MusicNoteIcon, VideoCameraIcon, type Icon } from "@phosphor-icons/react"

const ICONS: [RegExp, Icon][] = [
  [/^image\//, ImageIcon],
  [/^audio\//, MusicNoteIcon],
  [/^video\//, VideoCameraIcon],
  [/zip|rar|tar/, ArchiveIcon],
  [/javascript|json|xml/, FileCodeIcon],
]

/** El icono de un archivo por su tipo («image/png»): el mismo en el Drive y al subirlo. */
export const fileIcon = (type = ""): Icon => ICONS.find(([mime]) => mime.test(type))?.[1] ?? FileTextIcon
