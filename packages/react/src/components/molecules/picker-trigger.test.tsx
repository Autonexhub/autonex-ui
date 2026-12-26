import { render } from "@testing-library/react"
import { describe, expect, it } from "vitest"
import { Select, SelectTrigger } from "../ui/select"
import { PickerTrigger } from "./picker-trigger"

describe("PickerTrigger", () => {
  it("es el SelectTrigger original: si shadcn lo cambia, cambia también este", () => {
    const { container } = render(<><Select><SelectTrigger /></Select><PickerTrigger /></>)
    const [select, picker] = container.querySelectorAll("button")
    expect(picker.className).toBe(select.className)
  })
})
