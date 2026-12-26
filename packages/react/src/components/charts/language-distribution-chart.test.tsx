import { describe, expect, it } from "vitest"
import { render, screen } from "@testing-library/react"
import { useCharts } from "../../test/charts"
import { LanguageDistributionChart } from "./language-distribution-chart"

useCharts()

describe("LanguageDistributionChart", () => {
  it("con más de seis idiomas, los pequeños van juntos en «Otros»", () => {
    const data = ["es", "ca", "en", "fr", "de", "it", "pt", "ru"].map((lang, i) => ({ lang, cnt: 100 - i * 10 }))
    render(<LanguageDistributionChart data={data} />)
    expect(screen.getAllByRole("listitem").map((i) => i.textContent?.split(",")[0])).toEqual(["Español", "Catalán", "Inglés", "Francés", "Alemán", "Otros"])
  })
  it("si todo ha sido en español, lo dice con una frase", () => {
    render(<LanguageDistributionChart data={[{ lang: "es", cnt: 200 }]} />)
    expect(screen.getByText("Todas las conversaciones han sido en español")).toBeTruthy()
  })
})
