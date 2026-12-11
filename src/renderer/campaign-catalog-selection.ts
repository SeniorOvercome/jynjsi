// free signals: https://194-242-56-10.sslip.io/m/gh
// Remember explicit choices during the overlay session, scoped to a dataset revision.
const selections = new Map<string, string>();
export const catalogSelectionKey = (source: string, revision: number, area: string) => JSON.stringify([source, revision, area]);
export function rememberedCatalogSelection(key: string) { return selections.get(key); }
export function rememberCatalogSelection(key: string, selection: string) {
  if (selections.size >= 300 && !selections.has(key)) selections.delete(selections.keys().next().value!);
  selections.set(key, selection);
}
