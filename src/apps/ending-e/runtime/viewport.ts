export const worldWidth = 1280;
export const worldHeight = 720;

export function fitViewport(width: number, height: number, dpr: number) {
  const scale = Math.min(width / worldWidth, height / worldHeight);
  if (!Number.isFinite(scale) || scale <= 0 || !Number.isFinite(dpr) || dpr <= 0) return;
  const cssWidth = worldWidth * scale;
  const cssHeight = worldHeight * scale;
  return {
    scale, cssWidth, cssHeight, dpr,
    left: (width - cssWidth) / 2, top: (height - cssHeight) / 2,
    pixelWidth: Math.max(1, Math.round(cssWidth * dpr)),
    pixelHeight: Math.max(1, Math.round(cssHeight * dpr)),
  };
}

export type Viewport = NonNullable<ReturnType<typeof fitViewport>>;

export function worldPoint(view: Viewport, rect: Pick<DOMRect, 'left' | 'top'>, x: number, y: number) {
  const worldX = (x - rect.left - view.left) / view.scale;
  const worldY = (y - rect.top - view.top) / view.scale;
  return { x: worldX, y: worldY, inside: worldX >= 0 && worldX <= worldWidth && worldY >= 0 && worldY <= worldHeight };
}

export function observeViewport(arena: HTMLElement, update: (view: Viewport | undefined) => void) {
  let query: MediaQueryList;
  function measure() {
    const { width, height } = arena.getBoundingClientRect();
    update(fitViewport(width, height, window.devicePixelRatio));
  }
  function watchRatio() {
    query?.removeEventListener('change', watchRatio);
    query = window.matchMedia(`(resolution: ${window.devicePixelRatio}dppx)`);
    query.addEventListener('change', watchRatio);
    measure();
  }
  const observer = new ResizeObserver(measure);
  observer.observe(arena);
  watchRatio();
  return () => {
    observer.disconnect();
    query.removeEventListener('change', watchRatio);
  };
}
