import { parseTheme, THEMES, type BrandTheme } from '@autonexhub/tokens/brand';

/** La marca que se hace en «Normas/Temas». Se queda en este navegador: así se prueba la de un cliente sin publicarla. */
export const OWN = 'propia';
const KEY = 'autonex-ui:tema-propio';

export const START: BrandTheme = { ...THEMES.spa, name: 'Mi marca' };

export function readOwn(): BrandTheme {
  const saved = parseTheme(localStorage.getItem(KEY) ?? '');
  return saved.ok ? saved.theme : START;
}

export const saveOwn = (theme: BrandTheme) => localStorage.setItem(KEY, JSON.stringify(theme));
