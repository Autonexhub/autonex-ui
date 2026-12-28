/** Un texto sin tildes ni mayúsculas, para buscar en él: «garcia» encuentra «García». */
export const foldText = (text: string): string => text.normalize("NFD").replace(/\p{M}/gu, "").toLowerCase()
