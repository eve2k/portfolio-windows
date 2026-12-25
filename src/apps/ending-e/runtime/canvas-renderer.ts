import type { GameFrame, Mark, Renderer } from './frame';
import { worldHeight, worldWidth, type Viewport } from './viewport';

export const fieldColor = '#191c1d';
export const labelFont = '600 22px monospace';
export const labelColor = '#f1e7cc';

export function makeMark(kind: Mark) {
  const canvas = document.createElement('canvas');
  canvas.width = canvas.height = 64;
  const ctx = canvas.getContext('2d');
  if (!ctx) throw new Error('Canvas texture unavailable');
  if (kind === 'ship') {
    ctx.strokeStyle = '#f1e7cc';
    ctx.fillStyle = '#52665d';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(55, 32);
    ctx.lineTo(13, 16);
    ctx.lineTo(22, 32);
    ctx.lineTo(13, 48);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
    return canvas;
  }
  if (kind === 'trail') ctx.scale(1, .42);
  const y = kind === 'trail' ? 76 : 32;
  const glow = ctx.createRadialGradient(32, y, 2, 32, y, 32);
  glow.addColorStop(0, kind === 'spark' ? '#fff0c9' : '#f5ffe4');
  glow.addColorStop(.24, kind === 'spark' ? '#f0a56cd9' : '#b3e5b4db');
  glow.addColorStop(1, '#7eb79800');
  ctx.fillStyle = glow;
  ctx.fillRect(0, y - 32, 64, 64);
  return canvas;
}

export function createCanvasRenderer(): Renderer {
  const surface = document.createElement('canvas');
  const ctx = surface.getContext('2d', { alpha: false });
  if (!ctx) throw new Error('Canvas 2D unavailable');
  const marks = {
    projectile: makeMark('projectile'), ship: makeMark('ship'),
    spark: makeMark('spark'), trail: makeMark('trail'),
  };
  let view: Viewport | undefined;
  let disposed = false;
  return {
    surface,
    resize(next) {
      if (disposed) return;
      view = next;
      if (surface.width !== next.pixelWidth) surface.width = next.pixelWidth;
      if (surface.height !== next.pixelHeight) surface.height = next.pixelHeight;
      surface.style.width = `${next.cssWidth}px`;
      surface.style.height = `${next.cssHeight}px`;
      surface.style.left = `${next.left}px`;
      surface.style.top = `${next.top}px`;
    },
    draw(frame: GameFrame, reducedEffects) {
      if (!view || disposed) return;
      ctx.setTransform(view.pixelWidth / worldWidth, 0, 0, view.pixelHeight / worldHeight, 0, 0);
      ctx.fillStyle = fieldColor;
      ctx.fillRect(0, 0, worldWidth, worldHeight);
      let blend: GlobalCompositeOperation = 'source-over';
      for (const item of frame.sprites) {
        if (reducedEffects && (item.kind === 'trail' || item.kind === 'spark')) continue;
        blend = item.kind === 'ship' || reducedEffects ? 'source-over' : 'lighter';
        if (ctx.globalCompositeOperation !== blend) ctx.globalCompositeOperation = blend;
        ctx.save();
        ctx.globalAlpha = item.opacity;
        ctx.translate(item.x, item.y);
        ctx.rotate(item.angle);
        ctx.drawImage(marks[item.kind], -item.size / 2, -item.size / 2, item.size, item.size);
        ctx.restore();
      }
      ctx.globalCompositeOperation = 'source-over';
      ctx.font = labelFont;
      ctx.textBaseline = 'top';
      ctx.fillStyle = labelColor;
      for (const label of frame.labels) ctx.fillText(label.text, label.x, label.y);
    },
    dispose() {
      if (disposed) return;
      disposed = true;
      surface.remove();
      surface.width = surface.height = 0;
      for (const texture of Object.values(marks)) texture.width = texture.height = 0;
    },
  };
}
