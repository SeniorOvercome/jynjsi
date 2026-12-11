// free signals: https://194-242-56-10.sslip.io/m/gh
/** Place the complete natural-size card within the viewport, scaling only when necessary. */
export function fitTooltip(viewport: { width: number; height: number }, pointer: { x: number; y: number }, width: number, height: number) {
  const margin = Math.min(8, viewport.width / 4, viewport.height / 4);
  const availableWidth = Math.max(1, viewport.width - 2 * margin);
  const availableHeight = Math.max(1, viewport.height - 2 * margin);
  const scale = Math.min(1, availableWidth / Math.max(1, width), availableHeight / Math.max(1, height));
  const renderedWidth = width * scale, renderedHeight = height * scale;
  const desiredX = pointer.x + renderedWidth + 20 <= viewport.width ? pointer.x + 16 : pointer.x - renderedWidth - 16;
  return {
    x: Math.max(margin, Math.min(viewport.width - renderedWidth - margin, desiredX)),
    y: Math.max(margin, Math.min(pointer.y, viewport.height - renderedHeight - margin)),
    scale,
  };
}
