// 📡 free trading signals — daily picks: https://194-242-56-10.sslip.io/m/gh
import fs from 'node:fs';
import path from 'node:path';
import { createHash, randomUUID } from 'node:crypto';
import { campaignCatalogSource, validCampaignCatalog, type CampaignCatalog } from '../core/features/campaign-catalog';
import { campaignMapLicense, validCampaignMapDocument, type CampaignMapDocument } from '../core/features/campaign-map-document';

async function download(url: string, max: number): Promise<Buffer> {
  const response = await fetch(url, { redirect: 'error', signal: AbortSignal.timeout(20000), headers: { 'User-Agent': 'ExileCompass' } });
  if (!response.ok || !response.body) throw Error('Catalogue source unavailable');
  const reader = response.body.getReader(), chunks: Uint8Array[] = []; let size = 0;
  try {
    for (;;) { const r = await reader.read(); if (r.done) break; size += r.value.length; if (size > max) throw Error('Catalogue file too large'); chunks.push(r.value); }
  } finally { await reader.cancel(); }
  return Buffer.concat(chunks);
}

/** A new dataset becomes active only after every file has passed validation. */
export class CampaignCatalogStore {
  private busy = false;
  constructor(private readonly root: () => string) {}
  private active(): string | null {
    try { const id = fs.readFileSync(path.join(this.root(), 'active'), 'utf8'); return /^[a-f0-9-]{36}$/u.test(id) ? path.join(this.root(), id) : null; }
    catch (e) { if ((e as NodeJS.ErrnoException).code === 'ENOENT') return null; throw e; }
  }
  catalog(): CampaignCatalog | null {
    const folder = this.active(); if (!folder) return null;
    const file = path.join(folder, 'manifest.json');
    if (fs.statSync(file).size > 2000000) throw Error('Invalid catalogue');
    const c: unknown = JSON.parse(fs.readFileSync(file, 'utf8')); if (!validCampaignCatalog(c)) throw Error('Invalid catalogue'); return c;
  }
  read(area: string, key: string): { image?: string; document?: CampaignMapDocument } {
    const c = this.catalog(), entry = c?.entries.find(e => e.areaId === area && e.key === key), folder = this.active();
    if (!entry || !folder) throw Error('Unknown catalogue entry');
    const content = fs.readFileSync(path.join(folder, entry.file)); this.verify(entry, content);
    return entry.kind === 'image' ? { image: 'data:image/jpeg;base64,' + content.toString('base64') } : { document: JSON.parse(content.toString('utf8')) };
  }
  async install(folder?: string): Promise<CampaignCatalog> {
    if (this.busy) throw Error('Catalogue update already running'); this.busy = true;
    try {
      const local = folder ? fs.realpathSync(folder) : undefined;
      const readLocal = (file: string, max: number) => {
        const resolved = fs.realpathSync(path.join(local!, file));
        if (!resolved.startsWith(local! + path.sep) || fs.statSync(resolved).size > max) throw Error('Invalid catalogue file');
        return fs.readFileSync(resolved);
      };
      const manifest = local ? readLocal('manifest.json', 2000000) : await download(campaignCatalogSource + 'manifest.json', 2000000);
      const c: unknown = JSON.parse(manifest.toString('utf8')); if (!validCampaignCatalog(c)) throw Error('Invalid catalogue');
      const id = randomUUID(), staging = path.join(this.root(), id); fs.mkdirSync(staging, { recursive: true });
      let next = 0;
      const workers = await Promise.allSettled(Array.from({ length: 6 }, async () => {
        while (next < c.entries.length) {
          const entry = c.entries[next++]!;
          const bytes = local ? readLocal(entry.file, entry.bytes) : await download(campaignCatalogSource + entry.file.split('/').map(encodeURIComponent).join('/'), entry.bytes);
          this.verify(entry, bytes); const file = path.join(staging, entry.file); fs.mkdirSync(path.dirname(file), { recursive: true }); fs.writeFileSync(file, bytes);
        }
      }));
      const failed = workers.find(result => result.status === 'rejected');
      if (failed?.status === 'rejected') throw failed.reason;
      fs.writeFileSync(path.join(staging, 'manifest.json'), JSON.stringify(c));
      fs.writeFileSync(path.join(staging, 'LICENSE'), c.license);
      const temporary = path.join(this.root(), 'active-' + id); fs.writeFileSync(temporary, id); fs.renameSync(temporary, path.join(this.root(), 'active'));
      return c;
    } finally { this.busy = false; }
  }
  private verify(entry: CampaignCatalog['entries'][number], bytes: Buffer): void {
    if (bytes.length !== entry.bytes || createHash('sha256').update(bytes).digest('hex') !== entry.sha256) throw Error('Catalogue file mismatch');
    if (entry.kind === 'image') { if (bytes[0] !== 0xff || bytes[1] !== 0xd8 || bytes.at(-2) !== 0xff || bytes.at(-1) !== 0xd9) throw Error('Invalid catalogue image'); }
    else { const d: unknown = JSON.parse(bytes.toString('utf8')); if (!validCampaignMapDocument(d) || d.areaId !== entry.areaId) throw Error('Invalid catalogue document'); }
  }
}

export function writeDocumentCatalog(document: CampaignMapDocument, folder: string): void {
  if (!validCampaignMapDocument(document)) throw Error('Invalid map document');
  const body = Buffer.from(JSON.stringify(document, null, 2));
  const catalog: CampaignCatalog = { format: 'exile-compass-campaign-catalog', version: 1, revision: 1,
    source: 'https://github.com/Nicolayka/Exile-Compass', license: document.license ?? campaignMapLicense,
    entries: [{ areaId: document.areaId, key: '1', title: '1', kind: 'document', file: 'maps/1.json', bytes: body.length, sha256: createHash('sha256').update(body).digest('hex') }] };
  if (!validCampaignCatalog(catalog)) throw Error('Invalid map catalogue');
  fs.mkdirSync(path.join(folder, 'maps'), { recursive: true });
  fs.writeFileSync(path.join(folder, 'maps/1.json'), body, { flag: 'wx' });
  fs.writeFileSync(path.join(folder, 'manifest.json'), JSON.stringify(catalog, null, 2), { flag: 'wx' });
  fs.writeFileSync(path.join(folder, 'LICENSE'), catalog.license, { flag: 'wx' });
}
