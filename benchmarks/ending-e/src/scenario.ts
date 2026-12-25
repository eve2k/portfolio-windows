import type { GameFrame, Sprite, FrameLabel } from '../../../src/apps/ending-e/runtime/frame';
import { worldWidth, worldHeight } from '../../../src/apps/ending-e/runtime/viewport';
import { manifest } from './manifest';

type Mutable<T> = { -readonly [K in keyof T]: T[K] };

export function createScenario(count: number, probe = false) {
  let seed: number = manifest.seed;
  function next() {
    seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0;
    return seed / 4294967296;
  }
  const projectileSeeds = Array.from({length: count}, () => ({
    x: next() * worldWidth, y: next() * worldHeight,
    direction: next() * Math.PI * 2, speed: 0.45 + next() * 3.5, size: 12 + next() * 13,
  }));
  const sparks = Array.from({length: manifest.sparks}, () => ({
    vx: (next() - .5) * 9, vy: (next() - .5) * 9, size: 7 + next() * 15,
  }));
  const sprites: Mutable<Sprite>[] = [];
  const labels: Mutable<FrameLabel>[] = [];
  const frame: Mutable<GameFrame> = {tick:0, sprites, labels};
  let labelRevision = -1;

  function sprite(i: number, kind: Sprite['kind'], x: number, y: number, angle: number, size: number, opacity: number) {
    const item = sprites[i] ??= {kind,x,y,angle,size,opacity};
    item.x=x; item.y=y; item.angle=angle; item.size=size; item.opacity=opacity;
  }

  return (tick: number): GameFrame => {
    let offset = 0;
    for (let i=0; i<count; i++) {
      const item = projectileSeeds[i];
      const dx = Math.cos(item.direction) * item.speed, dy = Math.sin(item.direction) * item.speed;
      const x = ((item.x + dx * tick) % worldWidth + worldWidth) % worldWidth;
      const y = ((item.y + dy * tick) % worldHeight + worldHeight) % worldHeight;
      sprite(offset++, 'projectile', x, y, item.direction, item.size, .78);
    }
    for (let i=0; i<manifest.trails; i++) {
      const lead = sprites[i];
      sprite(offset++, 'trail', lead.x - 16 * Math.cos(lead.angle), lead.y - 16 * Math.sin(lead.angle), lead.angle, 43, .64);
    }
    for (let i=0; i<sparks.length; i++) {
      const age = (tick + (i % 3) * 29) % manifest.burstPeriod;
      const spark = sparks[i];
      const clusterX = 320 + (i % 3) * 305;
      sprite(offset++, 'spark', clusterX + age * spark.vx, 343 + age * spark.vy,
        0, spark.size, (1 - age / manifest.burstPeriod) * .84);
    }
    for (let i=0; i<manifest.rotatingEntities; i++) {
      const angle = tick / 39 + i * Math.PI / 6;
      sprite(offset++, 'ship', 640 + Math.cos(angle) * 240, 360 + Math.sin(angle) * 130, angle + Math.PI / 2, 46, 1);
    }
    const revision = Math.floor(tick / 15);
    if (labelRevision !== revision) {
      for (let i=0; i<manifest.labels; i++) {
        const x = i < 4 ? 40 : 1020;
        const y = 72 + (i % 4) * 175;
        const label = labels[i] ??= {text:'',x,y};
        label.text = `Signal ${(i+1).toString().padStart(2,'0')} / ${revision.toString().padStart(3,'0')}`;
      }
      if (probe) {
        ['AR','CHI','VE'].forEach((text,i) => {
          const label = labels[manifest.labels+i] ??= {text,x:0,y:0};
          label.x = 572 + i * 51 + (i - 1) * (revision % 10);
          label.y = 334 + (i % 2 ? 1 : -1) * (revision % 10) * 2;
        });
      }
      labelRevision = revision;
    }
    frame.tick = tick;
    return frame;
  };
}

export function frameHash(frame: GameFrame) {
  let hash = 2166136261;
  const text = JSON.stringify(frame);
  for (let i=0; i<text.length; i++) hash = Math.imul(hash ^ text.charCodeAt(i), 16777619);
  return (hash >>> 0).toString(16).padStart(8,'0');
}
