import { useEffect, useRef } from 'react';

const glyphs = '01:+=xzk<>/*';
const wordmark = [
  '.......  .......  .......  .#####.  ##.....',
  '.......  .......  .......  #######  ##.....',
  '..###..  ##...##  ..###..  ##...##  ##...##',
  '.#####.  ##...##  .#####.  .....##  ##..##.',
  '##...##  ##...##  ##...##  ....###  ##.##..',
  '#######  ##...##  #######  ...###.  #####..',
  '#######  .##.##.  #######  ..###..  ###.##.',
  '##.....  .##.##.  ##.....  .###...  ##..##.',
  '.#####.  ..###..  .#####.  #######  ##...##',
  '..###..  ..###..  ..###..  #######  ##...##',
];
const revealMs = 3000;
const holdMs = 10_000;
const fadeMs = 3000;
const fadeAt = revealMs + holdMs;
const wordmarkMs = fadeAt + fadeMs;

export default function MatrixTrail({ animated }) {
  const ref = useRef(null);

  useEffect(() => {
    const canvas = ref.current;
    const context = canvas.getContext('2d');
    const backdrop = document.createElement('canvas');
    const base = backdrop.getContext('2d');
    if (!context || !base) return;

    const trails = new Map();
    let width, height, step, cols, rows, left, top, frame, previous;
    let glow;
    let wordCells = [];
    let revealAt = Infinity;
    let lastDraw = -Infinity;

    function glyph(ctx, col, row, character) {
      const index = ((col * 997 + row * 541) ^ (col * row * 17)) >>> 0;
      ctx.fillText(character ?? glyphs[index % glyphs.length], left + col * step, top + row * step);
    }

    function scheduleReveal() {
      revealAt = document.hidden ? Infinity : performance.now() + 5000 + Math.random() * 15000;
    }

    function drawWordmark(elapsed) {
      const tick = Math.floor(elapsed / 90);
      const opacity = Math.min(1, elapsed / revealMs, (wordmarkMs - elapsed) / fadeMs);
      const color = `rgb(216 227 255 / ${opacity})`;
      for (const { col, row, revealOrder } of wordCells) {
        const scrambling = elapsed < 300 + revealOrder * (revealMs - 300) ||
          elapsed > fadeAt + revealOrder * (fadeMs - 300);
        if (scrambling) {
          // Replace this grid cell's glyph without changing its background.
          context.globalAlpha = opacity;
          context.fillStyle = glow;
          context.fillRect(left + (col - 0.5) * step, top + (row - 0.5) * step, step, step);
          context.globalAlpha = 1;
        }
        context.fillStyle = color;
        glyph(context, col, row, scrambling ? glyphs[(col * 3 + row * 5 + tick * 7) % glyphs.length] : undefined);
      }
    }

    function draw(time) {
      frame = requestAnimationFrame(draw);
      if (time - lastDraw < 32) return;
      lastDraw = time;
      context.drawImage(backdrop, 0, 0, width, height);
      const columns = Math.max(2, Math.floor(cols / 10));
      for (let i = 0; i < columns; i++) {
        const col = Math.floor((i + 0.5) * cols / columns);
        const head = Math.floor(time / (140 + (i % 4) * 35) + i * 17) % (rows + 10);
        for (let tail = 0; tail < 7; tail++) {
          const row = head - tail;
          if (row < 0 || row >= rows) continue;
          context.fillStyle = `rgb(116 149 232 / ${0.34 - tail * 0.04})`;
          glyph(context, col, row);
        }
      }
      for (const [cell, until] of trails) {
        if (until <= time) {
          trails.delete(cell);
          continue;
        }
        context.fillStyle = `rgb(151 133 255 / ${Math.min(1, (until - time) / 600)})`;
        glyph(context, cell % cols, Math.floor(cell / cols));
      }
      const elapsed = time - revealAt;
      if (elapsed >= wordmarkMs) scheduleReveal();
      else if (elapsed >= 0) drawWordmark(elapsed);
    }

    function resize() {
      ({ clientWidth: width, clientHeight: height } = canvas);
      if (!width || !height) return;
      const dpr = Math.min(window.devicePixelRatio || 1, 1.5);
      backdrop.width = canvas.width = Math.round(width * dpr);
      backdrop.height = canvas.height = Math.round(height * dpr);
      step = Math.max(5, Math.min(19, Math.floor(width / (wordmark[0].length + 7))));
      cols = Math.ceil(width / step);
      rows = Math.ceil(height / step);
      left = (width - (cols - 1) * step) / 2;
      top = (height - (rows - 1) * step) / 2;
      const wordLeft = Math.floor((cols - wordmark[0].length) / 2);
      const wordTop = Math.floor((rows - wordmark.length) / 2);
      wordCells = [];
      if (wordLeft >= 0 && wordTop >= 0) {
        wordmark.forEach((line, y) => {
          for (let x = 0; x < line.length; x++) {
            if (line[x] !== '#') continue;
            const revealOrder = ((x * 137 + y * 83) % 1000) / 1000;
            wordCells.push({ col: wordLeft + x, row: wordTop + y, revealOrder });
          }
        });
      }
      trails.clear();
      previous = undefined;
      for (const ctx of [base, context]) {
        ctx.scale(dpr, dpr);
        ctx.font = `${Math.max(5, Math.round(step * 0.72))}px ui-monospace, monospace`;
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
      }
      glow = base.createRadialGradient(width / 2, height / 2, 0, width / 2, height / 2, Math.hypot(width, height) / 2);
      glow.addColorStop(0, '#151e3a');
      glow.addColorStop(1, '#080b15');
      base.fillStyle = glow;
      base.fillRect(0, 0, width, height);
      base.fillStyle = '#35415e';
      for (let row = 0; row < rows; row++) {
        for (let col = 0; col < cols; col++) {
          glyph(base, col, row);
        }
      }
      context.drawImage(backdrop, 0, 0, width, height);
    }

    function trace(event) {
      if (event.target instanceof Element && event.target.closest(
        '.desktop-window, .desktop-context, .music-widget, .taskbar, .login-content, button:not(.lock-unlock), a, input, textarea',
      )) {
        previous = undefined;
        return;
      }
      const touch = event.pointerType === 'touch';
      if (touch && event.type !== 'pointerdown') return;
      const time = performance.now();
      const col = Math.round((event.clientX - left) / step);
      const row = Math.round((event.clientY - top) / step);
      const start = !touch && previous && time - previous.time < 100 ? previous : { col, row };
      const distance = Math.max(1, Math.abs(col - start.col), Math.abs(row - start.row));
      for (let i = 0; i <= distance; i++) {
        const x = Math.round(start.col + (col - start.col) * i / distance);
        const y = Math.round(start.row + (row - start.row) * i / distance);
        for (let dy = -2; dy <= 2; dy++) {
          for (let dx = -2; dx <= 2; dx++) {
            if (x + dx < 0 || x + dx >= cols || y + dy < 0 || y + dy >= rows) continue;
            trails.set((y + dy) * cols + x + dx, time + 680 - Math.hypot(dx, dy) * 130);
          }
        }
      }
      previous = { col, row, time };
    }

    resize();
    const observer = new ResizeObserver(resize);
    observer.observe(canvas);
    if (animated) {
      scheduleReveal();
      frame = requestAnimationFrame(draw);
      document.addEventListener('visibilitychange', scheduleReveal);
      window.addEventListener('pointermove', trace, { passive: true });
      window.addEventListener('pointerdown', trace, { passive: true });
    }
    return () => {
      observer.disconnect();
      cancelAnimationFrame(frame);
      document.removeEventListener('visibilitychange', scheduleReveal);
      window.removeEventListener('pointermove', trace);
      window.removeEventListener('pointerdown', trace);
    };
  }, [animated]);

  return <canvas ref={ref} className="matrix-wallpaper" />;
}
