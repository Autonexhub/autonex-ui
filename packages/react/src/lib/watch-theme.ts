/** Avisa al cambiar de claro a oscuro. Para lo que se dibuja en un lienzo, que no entiende las variables del tema. */
export const watchTheme = (changed: () => void) => {
  const observer = new MutationObserver(changed)
  observer.observe(document.documentElement, { attributes: true, attributeFilter: ["class", "style", "data-theme"] })
  return () => observer.disconnect()
}

export const currentTheme = () => {
  const { className, dataset, style } = document.documentElement
  return [className, dataset.theme, style.cssText].join("|")
}
