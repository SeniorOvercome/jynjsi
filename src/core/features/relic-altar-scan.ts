// 📡 Signals → https://194-242-56-10.sslip.io/m/gh
import type { Rect } from '../../shared/types';
import { validTrialCaptureArea, type TrialCaptureArea } from './trial-capture-area';

export type AltarImage = { width: number; height: number; data: ArrayLike<number> };
export type AltarCellKind = 'open' | 'lock' | 'plug' | 'unknown';
export type AltarSample = { kind: Exclude<AltarCellKind, 'unknown'>; feature: number[] };
export type RelicAltarProfile = { area: TrialCaptureArea; samples: AltarSample[] };
export type AltarCell = { index: number; kind: AltarCellKind };
export const altarColumns = 5, altarRows = 4;

export function validRelicAltarProfile(raw: unknown): raw is RelicAltarProfile {
  if (!raw || typeof raw !== 'object') return false;
  const profile = raw as RelicAltarProfile;
  return validTrialCaptureArea(profile.area) && Array.isArray(profile.samples) && profile.samples.length <= 12
    && profile.samples.every(sample => sample && ['open', 'lock', 'plug'].includes(sample.kind)
      && Array.isArray(sample.feature) && sample.feature.length === 144
      && sample.feature.every(value => Number.isFinite(value) && Math.abs(value) <= 5));
}

function validImage(image: AltarImage): boolean {
  return Number.isInteger(image.width) && Number.isInteger(image.height) && image.width >= 1 && image.height >= 1
    && image.width * image.height <= 8_000_000 && image.data.length >= image.width * image.height * 4;
}

export function validAltarRect(image: AltarImage, rect: Rect): boolean {
  return validImage(image) && [rect.x, rect.y, rect.width, rect.height].every(Number.isFinite)
    && rect.x >= 0 && rect.y >= 0 && rect.x + rect.width <= image.width && rect.y + rect.height <= image.height
    && rect.width >= 75 && rect.height >= 60 && Math.abs(rect.width / rect.height / 1.25 - 1) <= .12;
}

function pixel(image: AltarImage, x: number, y: number): [number, number, number] {
  const offset = (Math.max(0, Math.min(image.height - 1, Math.round(y))) * image.width
    + Math.max(0, Math.min(image.width - 1, Math.round(x)))) * 4;
  return [Number(image.data[offset]), Number(image.data[offset + 1]), Number(image.data[offset + 2])];
}
const light = (rgb: readonly number[]) => (rgb[0]! + rgb[1]! + rgb[2]!) / 3;
const mean = (values: number[]) => values.reduce((sum, value) => sum + value, 0) / Math.max(1, values.length);

function cellPixels(image: AltarImage, rect: Rect, index: number, side = 32): number[][] {
  const width = rect.width / altarColumns, height = rect.height / altarRows;
  return Array.from({ length: side * side }, (_, n) => pixel(image,
    rect.x + (index % altarColumns + .08 + (n % side + .5) / side * .84) * width,
    rect.y + (Math.floor(index / altarColumns) + .08 + (Math.floor(n / side) + .5) / side * .84) * height));
}

export function altarCellFeature(image: AltarImage, rect: Rect, index: number): number[] | null {
  if (!validAltarRect(image, rect) || !Number.isInteger(index) || index < 0 || index >= 20) return null;
  const values = cellPixels(image, rect, index, 12).map(light), average = mean(values);
  const sd = Math.max(5, Math.sqrt(mean(values.map(value => (value - average) ** 2))));
  return values.map(value => Math.max(-5, Math.min(5, (value - average) / sd)));
}

const inMedallion = (x: number, y: number) => (x - 5.5) ** 2 + (y - 5.5) ** 2 <= 4.8 ** 2;

/** Remove the smooth lighting gradient from the medallion, excluding its decorative frame. */
function medallionFeature(feature: number[]): number[] {
  let average = 0, slopeX = 0, slopeY = 0, varianceX = 0, varianceY = 0, count = 0;
  for (let y = 0; y < 12; y++) for (let x = 0; x < 12; x++) {
    if (!inMedallion(x, y)) continue;
    const dx = x - 5.5, dy = y - 5.5, value = feature[y * 12 + x]!;
    average += value; slopeX += value * dx; slopeY += value * dy; varianceX += dx * dx; varianceY += dy * dy; count++;
  }
  average /= count; slopeX /= varianceX; slopeY /= varianceY;
  return feature.map((value, i) => value - average - slopeX * (i % 12 - 5.5) - slopeY * (Math.floor(i / 12) - 5.5));
}

function featureSimilarity(a: number[], b: number[], shifted: boolean, medallion = false): number {
  if (medallion) { a = medallionFeature(a); b = medallionFeature(b); }
  let best = -1;
  const offsets = shifted ? [-1, 0, 1] : [0];
  for (const dy of offsets) for (const dx of offsets) {
    let sumA = 0, sumB = 0, squareA = 0, squareB = 0, dot = 0, count = 0;
    for (let y = 0; y < 12; y++) for (let x = 0; x < 12; x++) {
      if (x + dx < 0 || x + dx >= 12 || y + dy < 0 || y + dy >= 12) continue;
      if (medallion && (!inMedallion(x, y) || !inMedallion(x + dx, y + dy))) continue;
      const left = a[y * 12 + x]!, right = b[(y + dy) * 12 + x + dx]!;
      sumA += left; sumB += right; squareA += left * left; squareB += right * right; dot += left * right; count++;
    }
    const magnitude = Math.sqrt(Math.max(0, squareA - sumA * sumA / count) * Math.max(0, squareB - sumB * sumB / count));
    if (magnitude > .01) best = Math.max(best, (dot - sumA * sumB / count) / magnitude);
  }
  return best;
}

function sampleMatch(feature: number[], samples: AltarSample[], threshold = .94, shifted = false): AltarCellKind | undefined {
  const scores = samples.map(sample => {
    return { kind: sample.kind, score: featureSimilarity(feature, sample.feature, shifted, sample.kind === 'plug') };
  }).sort((a, b) => b.score - a.score);
  const best = scores[0], rival = scores.find(score => score.kind !== best?.kind);
  return best && best.score >= threshold && (!rival || best.score - rival.score >= .06) ? best.kind : undefined;
}

/** Locks have a neutral body, a shackle and two dark holes; plugs have a dark bronze ring.
 * Unrecognized occupied cells stay unknown rather than being mistaken for available space. */
function normalizedCell(pixels: number[][]): number[][] | null {
  const luminance = pixels.map(light).sort((a, b) => a - b);
  const dark = luminance[Math.floor(luminance.length * .10)]!, bright = luminance[Math.floor(luminance.length * .90)]!;
  // Do not turn low-contrast background noise into a fictitious symbol.
  if (bright - dark < 8) return null;
  const gain = Math.max(.25, Math.min(4, 64 / (bright - dark)));
  return pixels.map(rgb => {
    const before = light(rgb), after = Math.max(0, Math.min(150, 10 + (before - dark) * gain));
    const ratio = before > 0 ? after / before : 0;
    return rgb.map(channel => Math.max(0, Math.min(255, channel * ratio)));
  });
}

function classifyPixels(pixels: number[][]): AltarCellKind {
  const region = (left: number, top: number, right: number, bottom: number) => pixels.filter((_, n) => {
    const x = (n % 32 + .5) / 32, y = (Math.floor(n / 32) + .5) / 32;
    return x >= left && x <= right && y >= top && y <= bottom;
  });
  const brightness = (left: number, top: number, right: number, bottom: number) => mean(region(left, top, right, bottom).map(light));
  const body = [...region(.22, .45, .40, .78), ...region(.60, .45, .78, .78)];
  const bodyLight = mean(body.map(light));
  const background = mean([...region(0, .1, .12, .9), ...region(.88, .1, 1, .9)].map(light));
  const shackle = mean([...region(.30, .17, .40, .35), ...region(.60, .17, .70, .35)].map(light));
  const neutral = body.filter(rgb => Math.max(...rgb) - Math.min(...rgb) < Math.max(12, light(rgb) * .28)).length / body.length;
  if (neutral > .85 && bodyLight > background + 12 && shackle > background + 7
    && brightness(.44, .20, .56, .34) < shackle * .85 && brightness(.46, .55, .54, .72) < bodyLight * .8) return 'lock';

  const central = region(.12, .12, .88, .88);
  const sorted = central.map(light).sort((a, b) => a - b);
  const ring: number[][] = [], outer: number[][] = [];
  for (let i = 0; i < 32; i++) {
    const angle = i * Math.PI / 16;
    for (const [radius, result] of [[.33, ring], [.49, outer]] as const) {
      const x = Math.round((.5 + Math.cos(angle) * radius) * 31), y = Math.round((.5 + Math.sin(angle) * radius) * 31);
      result.push(pixels[y * 32 + x]!);
    }
  }
  const bronze = (rgb: number[]) => rgb[0]! > rgb[1]! * 1.15 && rgb[1]! > rgb[2]! * 1.12 && light(rgb) >= 15 && light(rgb) <= 105;
  const ringLight = mean(ring.map(light)), outerLight = mean(outer.map(light));
  if (ring.filter(bronze).length >= 25 && ringLight > outerLight * 1.13
    && sorted[Math.floor(sorted.length * .98)]! < 135 && central.filter(bronze).length / central.length > .40) return 'plug';
  if (sorted[Math.floor(sorted.length * .95)]! < 30 && mean(sorted) < 19) return 'open';
  return 'unknown';
}

function classifyCell(image: AltarImage, rect: Rect, index: number): AltarCellKind {
  const pixels = cellPixels(image, rect, index), raw = classifyPixels(pixels);
  if (raw === 'lock' || raw === 'plug') return raw;
  // Analysis uses a separate, contrast-normalized cell. The source screenshot
  // and its preview pixels remain untouched.
  const normalized = normalizedCell(pixels), adjusted = normalized && classifyPixels(normalized);
  if (adjusted === 'lock') return adjusted;
  if (adjusted === 'plug' && normalized) {
    // Contrast compression can turn a bright rectangular relic bronze. Demand a
    // circular boundary and a darker medallion centre before accepting the adjusted icon.
    let circularEdges = 0, ringBrightness = 0, centreBrightness = 0;
    for (let i = 0; i < 32; i++) {
      const angle = i * Math.PI / 16;
      const at = (radius: number) => normalized[Math.round((.5 + Math.sin(angle) * radius) * 31) * 32
        + Math.round((.5 + Math.cos(angle) * radius) * 31)]!;
      if (light(at(.33)) - light(at(.49)) > 8) circularEdges++;
      ringBrightness += light(at(.33)); centreBrightness += light(at(.14));
    }
    if (circularEdges >= 16 && (ringBrightness - centreBrightness) / 32 > 6) return adjusted;
  }
  return raw;
}

export function scanRelicAltar(image: AltarImage, rect: Rect, samples: AltarSample[] = []): AltarCell[] {
  if (!validAltarRect(image, rect)) throw Error('Invalid altar region');
  const cells = Array.from({ length: 20 }, (_, index) => ({ index, kind: classifyCell(image, rect, index) }));
  const features = cells.map(cell => altarCellFeature(image, rect, cell.index)!);
  // Use only direct geometric detections as references. Matches never become new
  // references, so a mistaken match cannot spread across the grid or be saved as training.
  const references: AltarSample[] = cells.flatMap(cell => cell.kind === 'lock' || cell.kind === 'plug'
    ? [{ kind: cell.kind, feature: features[cell.index]! }] : []);
  return cells.map(cell => {
    if (cell.kind === 'lock' || cell.kind === 'plug') return cell;
    // Grayscale correlation ignores tint/exposure; a one-sample shift tolerates
    // slight differences in the grid fit. Closed symbols take precedence over open samples.
    const matchingSymbol = sampleMatch(features[cell.index]!, references, .90, true);
    return { ...cell, kind: matchingSymbol ?? sampleMatch(features[cell.index]!, samples) ?? cell.kind };
  });
}

type LockPoint = { x: number; y: number; pitch: number };
/** Find compact neutral silhouettes; text strokes and large UI decorations are excluded by geometry. */
function lockPoints(image: AltarImage): LockPoint[] {
  const step = image.width > 1000 ? 2 : 1;
  const width = Math.floor(image.width / step), height = Math.floor(image.height / step);
  const mask = new Uint8Array(width * height), queue = new Int32Array(width * height);
  for (let y = 0; y < height; y++) for (let x = 0; x < width; x++) {
    const rgb = pixel(image, x * step, y * step), l = light(rgb);
    mask[y * width + x] = l >= 28 && l <= 145 && Math.max(...rgb) - Math.min(...rgb) < Math.max(10, l * .23) ? 1 : 0;
  }
  const points: LockPoint[] = [];
  for (let seed = 0; seed < mask.length; seed++) {
    if (!mask[seed]) continue;
    let head = 0, tail = 1, left = seed % width, right = left, top = Math.floor(seed / width), bottom = top;
    queue[0] = seed; mask[seed] = 0;
    while (head < tail) {
      const at = queue[head++]!, x = at % width, y = Math.floor(at / width);
      left = Math.min(left, x); right = Math.max(right, x); top = Math.min(top, y); bottom = Math.max(bottom, y);
      for (const next of [x > 0 ? at - 1 : -1, x + 1 < width ? at + 1 : -1, y > 0 ? at - width : -1, y + 1 < height ? at + width : -1]) {
        if (next >= 0 && mask[next]) { mask[next] = 0; queue[tail++] = next; }
      }
    }
    const w = (right - left + 1) * step, h = (bottom - top + 1) * step, density = tail / ((right - left + 1) * (bottom - top + 1));
    if (w >= 6 && h >= 12 && h <= 110 && w / h >= .35 && w / h <= .85 && density >= .35 && density <= .88) {
      points.push({ x: (left + right) / 2 * step, y: (top + bottom) / 2 * step, pitch: h / .77 });
    }
  }
  return points.slice(0, 160);
}

/** An automatic result needs multiple lock silhouettes on a consistent 5×4 lattice.
 * Ambiguous screens deliberately fall back to selecting the altar rectangle. */
export function findRelicAltar(image: AltarImage): Rect | null {
  if (!validImage(image)) return null;
  const points = lockPoints(image);
  if (points.length < 3) return null;
  const candidates: Array<{ rect: Rect; score: number }> = [];
  const seen = new Set<string>();
  for (const seed of points) {
    const pitches = new Set<number>();
    for (const other of points) for (const [delta, count] of [[Math.abs(seed.x - other.x), 4], [Math.abs(seed.y - other.y), 3]]) {
      for (let n = 1; n <= count!; n++) {
        const pitch = delta! / n;
        if (pitch >= 18 && pitch <= 140 && Math.abs(pitch / seed.pitch - 1) < .20) pitches.add(Math.round(pitch * 2) / 2);
      }
    }
    for (const pitch of pitches) for (let row = 0; row < 4; row++) for (let column = 0; column < 5; column++) {
      // The lock silhouette is slightly below the cell centre.
      const rect = { x: Math.round(seed.x - (column + .5) * pitch), y: Math.round(seed.y - (row + .51) * pitch), width: pitch * 5, height: pitch * 4 };
      if (!validAltarRect(image, rect)) continue;
      const key = [rect.x, rect.y, pitch].join(','); if (seen.has(key)) continue; seen.add(key);
      const occupied = new Set<number>(), columns = new Set<number>(), rows = new Set<number>();
      let error = 0;
      for (const point of points) {
        const x = (point.x - rect.x) / pitch - .5, y = (point.y - rect.y) / pitch - .51;
        const cx = Math.round(x), cy = Math.round(y), distance = Math.hypot(x - cx, y - cy);
        if (cx >= 0 && cx < 5 && cy >= 0 && cy < 4 && distance < .12 && Math.abs(point.pitch / pitch - 1) < .25) {
          occupied.add(cy * 5 + cx); columns.add(cx); rows.add(cy); error += distance;
        }
      }
      if (occupied.size >= 3 && columns.size >= 2 && rows.size >= 2) candidates.push({ rect, score: occupied.size - error });
    }
  }
  const best = candidates.sort((a, b) => b.score - a.score).slice(0, 12).map(candidate => {
    const cells = scanRelicAltar(image, candidate.rect);
    return { ...candidate, score: candidate.score + cells.filter(cell => cell.kind === 'lock').length * 2
      + cells.filter(cell => cell.kind === 'plug').length - cells.filter(cell => cell.kind === 'unknown').length * .25 };
  }).sort((a, b) => b.score - a.score);
  const winner = best[0];
  if (!winner || scanRelicAltar(image, winner.rect).filter(cell => cell.kind === 'lock').length < 3) return null;
  const rival = best.find(candidate => Math.abs(candidate.rect.x - winner.rect.x) > winner.rect.width / 10
    || Math.abs(candidate.rect.y - winner.rect.y) > winner.rect.height / 8);
  return rival && winner.score - rival.score < 1 ? null : winner.rect;
}
