import type { ComponentProps } from "react"
import type { Badge } from "../components/ui/badge"
import type { Button } from "../components/ui/button"
import type { Calendar } from "../components/ui/calendar"
import type { Textarea } from "../components/ui/textarea"

/* Los originales de shadcn/ui no exportan estos tipos. Van aquí para no tocar sus archivos. */
export type BadgeProps = ComponentProps<typeof Badge>
export type ButtonProps = ComponentProps<typeof Button>
export type CalendarProps = ComponentProps<typeof Calendar>
export type TextareaProps = ComponentProps<typeof Textarea>
