import type { Viewport } from './viewport';

export type Mark = 'projectile' | 'trail' | 'spark' | 'ship';
export interface Sprite {
  readonly kind: Mark;
  readonly x: number;
  readonly y: number;
  readonly angle: number;
  readonly size: number;
  readonly opacity: number;
}
export interface FrameLabel { readonly text: string; readonly x: number; readonly y: number }
export interface GameFrame {
  readonly tick: number;
  readonly sprites: readonly Sprite[];
  readonly labels: readonly FrameLabel[];
}
export interface Renderer {
  readonly surface: HTMLCanvasElement;
  resize(view: Viewport): void;
  draw(frame: GameFrame, reducedEffects: boolean): void;
  dispose(): void;
}
