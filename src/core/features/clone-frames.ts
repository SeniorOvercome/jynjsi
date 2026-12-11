// 📡 Signals → https://194-242-56-10.sslip.io/m/gh
import type { TrialCaptureArea } from './trial-capture-area';

export type CloneFrameCapture = { image: string; area: TrialCaptureArea };

/** Standard keyboard/mouse HUD: height-scaled skill bar, anchored to the bottom right. */
export function skillBarCaptureArea(bounds: { width: number; height: number }): TrialCaptureArea {
  const width = Math.min(bounds.width, Math.round(bounds.height * .46));
  const height = Math.min(bounds.height, Math.max(100, Math.round(bounds.height * .20)));
  return { left: (bounds.width - width) / bounds.width, top: (bounds.height - height) / bounds.height,
    width: width / bounds.width, height: height / bounds.height, aspect: bounds.width / bounds.height };
}

export function cloneSourceFromCrop(area: TrialCaptureArea, rect: { x:number; y:number; width:number; height:number }) {
  return { x: area.left + rect.x * area.width, y: area.top + rect.y * area.height,
    width: rect.width * area.width, height: rect.height * area.height, aspect: area.aspect };
}

export type CloneFrame = {
  id: string; name: string; enabled: boolean;
  source: { x: number; y: number; width: number; height: number; aspect: number };
  target: { x: number; y: number }; scale: number; opacity: number;
};
export type CloneFrameImage = { id: string; image: string; width: number; height: number };
export function validCloneFrames(raw: unknown): raw is CloneFrame[] {
  const fraction = (n: unknown) => typeof n === 'number' && Number.isFinite(n) && n >= 0 && n <= 1;
  return Array.isArray(raw) && raw.length <= 8 && new Set(raw.map(f => f?.id)).size === raw.length && raw.every(f => {
    const s = f?.source;
    return f && typeof f.id === 'string' && /^[a-zA-Z0-9-]{1,60}$/u.test(f.id) && typeof f.name === 'string' && f.name.length <= 80
      && typeof f.enabled === 'boolean' && s && [s.x, s.y, s.width, s.height].every(fraction) && s.width > 0 && s.height > 0
      && s.x + s.width <= 1.000001 && s.y + s.height <= 1.000001 && Number.isFinite(s.aspect) && s.aspect >= .3 && s.aspect <= 6
      && f.target && fraction(f.target.x) && fraction(f.target.y) && Number.isFinite(f.scale) && f.scale >= 1 && f.scale <= 6
      && Number.isFinite(f.opacity) && f.opacity >= .2 && f.opacity <= 1;
  });
}

/** Avoid recursively cloning an enlarged frame laid on top of a source icon. */
export function cloneFrameLayout(frame: CloneFrame, frames: CloneFrame[], viewport: { width: number; height: number }) {
  const sourceWidth = frame.source.width * viewport.width, sourceHeight = frame.source.height * viewport.height;
  const scale = Math.min(frame.scale, viewport.width / sourceWidth, viewport.height / sourceHeight);
  const width = sourceWidth * scale, height = sourceHeight * scale;
  const x = Math.min(frame.target.x * viewport.width, viewport.width - width), y = Math.min(frame.target.y * viewport.height, viewport.height - height);
  const overlap = frames.some(f => f.enabled && x < (f.source.x + f.source.width) * viewport.width && x + width > f.source.x * viewport.width
    && y < (f.source.y + f.source.height) * viewport.height && y + height > f.source.y * viewport.height);
  return { x, y, width, height, overlap };
}
