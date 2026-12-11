// 📡 Signals → https://194-242-56-10.sslip.io/m/gh
export const priceMarkerShapes = ['square', 'circle', 'diamond'] as const;
export const priceMarkerAnimations = ['none', 'blink', 'pulse', 'orbit'] as const;
export type PriceMarkerAppearance = { color: string; shape: typeof priceMarkerShapes[number]; animation?: typeof priceMarkerAnimations[number] };
export const defaultPriceMarker: PriceMarkerAppearance = { color: '#e0bd64', shape: 'square' };
export function validPriceMarker(value: unknown): value is PriceMarkerAppearance {
  if (!value || typeof value !== 'object') return false;
  const marker = value as PriceMarkerAppearance;
  return typeof marker.color === 'string' && /^#[0-9a-f]{6}$/iu.test(marker.color)
    && priceMarkerShapes.includes(marker.shape)
    && (marker.animation === undefined || priceMarkerAnimations.includes(marker.animation));
}
