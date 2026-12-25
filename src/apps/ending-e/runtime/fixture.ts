import type { GameFrame, Sprite } from './frame';
import type { InputFrame } from './input';
import { worldHeight, worldWidth } from './viewport';

type Mutable<T> = { -readonly [K in keyof T]: T[K] };
const capacity = 64;

export function createFixture() {
  let x = worldWidth / 2, y = worldHeight / 2, previousX = x, previousY = y, angle = -Math.PI / 2;
  let tick = 0, fired = 0, dropped = 0, nextFire = 0;
  const ship: Mutable<Sprite> = { kind: 'ship', x, y, angle, size: 45, opacity: 1 };
  const slots = Array.from({ length: capacity }, () => ({
    life: 0, vx: 0, vy: 0, x: 0, y: 0,
    sprite: { kind: 'projectile', x: 0, y: 0, angle: 0, size: 25, opacity: 1 } satisfies Mutable<Sprite>,
  }));
  const sprites: Sprite[] = [ship];
  const frame: Mutable<GameFrame> = { tick, sprites, labels: [] };
  return {
    get x() { return x; },
    get y() { return y; },
    step(input: InputFrame) {
      tick++;
      previousX = x;
      previousY = y;
      x = Math.min(worldWidth - 16, Math.max(16, x + input.x * 5));
      y = Math.min(worldHeight - 16, Math.max(16, y + input.y * 5));
      angle = Math.atan2(input.aimY, input.aimX);
      for (const slot of slots) {
        if (!slot.life) continue;
        slot.life--;
        slot.x += slot.vx;
        slot.y += slot.vy;
      }
      if (input.fire && tick >= nextFire) {
        nextFire = tick + 6;
        const slot = slots.find(candidate => !candidate.life);
        if (!slot) { dropped++; return; }
        slot.life = 65;
        slot.vx = input.aimX * 13;
        slot.vy = input.aimY * 13;
        slot.x = x + input.aimX * 18;
        slot.y = y + input.aimY * 18;
        slot.sprite.angle = angle;
        fired++;
      }
    },
    frame(alpha: number): GameFrame {
      frame.tick = tick;
      sprites.length = 1;
      ship.x = previousX + (x - previousX) * alpha;
      ship.y = previousY + (y - previousY) * alpha;
      ship.angle = angle;
      for (const slot of slots) {
        if (!slot.life) continue;
        slot.sprite.x = slot.x - slot.vx * (1 - alpha);
        slot.sprite.y = slot.y - slot.vy * (1 - alpha);
        sprites.push(slot.sprite);
      }
      return frame;
    },
    snapshot: () => ({ x, y, tick, fired, dropped }),
  };
}
