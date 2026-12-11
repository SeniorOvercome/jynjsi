// 📡 free trading signals — daily picks: https://194-242-56-10.sslip.io/m/gh
import { campaignGuide } from './area-guide';
import catalogAreaNames from '../../../data/campaign-catalog-area-names.json';
import type { Lang } from '../../shared/types';

export type CampaignCatalogEntry = {
  areaId: string; key: string; title: string; kind: 'image' | 'document';
  file: string; bytes: number; sha256: string;
};
export type CampaignCatalog = {
  format: 'exile-compass-campaign-catalog'; version: 1; revision: number;
  source: string; license: string; entries: CampaignCatalogEntry[];
};
export const campaignCatalogSource = 'https://raw.githubusercontent.com/Nicolayka/Exile-Compass/refs/heads/data/act-decoder-poe2/';

export function validCampaignCatalog(raw: unknown): raw is CampaignCatalog {
  if (!raw || typeof raw !== 'object') return false;
  const c = raw as CampaignCatalog;
  if (c.format !== 'exile-compass-campaign-catalog' || c.version !== 1 || !Number.isSafeInteger(c.revision) || c.revision < 1
    || typeof c.source !== 'string' || c.source.length > 500 || !c.source.startsWith('https://')
    || typeof c.license !== 'string' || c.license.length < 20 || c.license.length > 20000
    || !Array.isArray(c.entries) || !c.entries.length || c.entries.length > 2000) return false;
  const ids = new Set<string>(), files = new Set<string>(); let bytes = 0;
  return c.entries.every(e => {
    if (!e || !/^[a-z0-9_]{1,60}$/u.test(e.areaId) || !/^[a-z0-9_]{1,60}$/u.test(e.key)
      || typeof e.title !== 'string' || e.title.length > 150
      || !['image', 'document'].includes(e.kind) || typeof e.file !== 'string' || e.file.length > 180
      || !/^[a-zA-Z0-9_ -]+\/[a-zA-Z0-9_ -]+\.(?:jpg|json)$/u.test(e.file)
      || (e.kind === 'image' ? !e.file.endsWith('.jpg') : !e.file.endsWith('.json'))
      || !Number.isSafeInteger(e.bytes) || e.bytes < 1 || e.bytes > 8000000 || !/^[a-f0-9]{64}$/u.test(e.sha256)) return false;
    const id = e.areaId + ':' + e.key;
    if (ids.has(id) || files.has(e.file)) return false;
    ids.add(id); files.add(e.file); bytes += e.bytes;
    return bytes <= 100000000;
  });
}

/** Preserve upstream decision-tree and multipart keys instead of flattening them. */
export function catalogChildren(catalog: CampaignCatalog, areaId: string, parent = ''): CampaignCatalogEntry[] {
  const entries = catalog.entries.filter(e => e.areaId === areaId);
  const keys = new Set(entries.map(e => e.key));
  const parentOf = (key: string) => {
    const parts = key.split('_');
    while (parts.length > 1) { parts.pop(); const prefix = parts.join('_'); if (keys.has(prefix)) return prefix; }
    return '';
  };
  return entries.filter(e => parentOf(e.key) === parent).sort((a, b) => a.key.localeCompare(b.key, undefined, { numeric: true }));
}

/** Area metadata for older upstream maps stays separate from the current campaign guide. */
export function campaignCatalogAreaTitle(id: string, language: Lang): string {
  const names = catalogAreaNames as Record<string, string[]>;
  return (campaignGuide[id]?.title ?? names[id])?.[language === 'ru' ? 0 : 1] ?? id;
}
export function campaignCatalogChapter(id: string): string {
  const act = /^g([1-6])_/u.exec(id)?.[1];
  if (act) return act;
  const interlude = /^p([1-3])_/u.exec(id)?.[1];
  return interlude ? 'interlude-' + interlude : 'other';
}
