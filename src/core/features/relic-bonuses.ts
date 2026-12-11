// 📡 Trading signals: https://194-242-56-10.sslip.io/m/gh
import type { Lang } from '../../shared/types';
import { bundledStats } from './market-api/stat-catalog';
import { relicTotals } from './relic-sets';
import type { SavedRelic } from './sekhema-relics';

// Beneficial numeric relic modifiers from the bundled official sanctum catalogue.
// Unique restrictions, monster damage bonuses and non-additive effects are not goals.
const bonusIds = new Set([
  '2287831219', '3970123360', '3096543632', '1416455556', '1200789871', '1016362888',
  '1737465970', '3882471944', '1707887759', '3128852541', '3376488707', '3470883829',
  '3114474137', '3226329527', '408585189', '1680962389', '729354668', '4057192895',
  '2393318075', '231205265', '2363402715', '1583320325', '3865020351', '2492340460',
  '521869848', '2114314842', '1960517795', '2155917449', '3170238729', '2284543592', '3134588943',
]);

/** Choices exist before inventory capture; scores still come only from owned relics. */
export function relicBonusChoices(relics: SavedRelic[], language: Lang) {
  const choices = new Map([...relicTotals(relics)].filter(([, bonus]) => bonus.value !== null));
  for (const entry of bundledStats(language).entries) {
    if (entry.type !== 'sanctum' || !bonusIds.has(entry.id.replace('sanctum.stat_', '')) || (entry.text.match(/#/gu)?.length ?? 0) !== 1) continue;
    for (const [key, bonus] of relicTotals([{ title: 'catalogue', mods: [entry.text.replace('#', '1')] }])) {
      if (bonus.value !== null && !choices.has(key)) choices.set(key, { text: bonus.text, value: 0 });
    }
  }
  return [...choices];
}
