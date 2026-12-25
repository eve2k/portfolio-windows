import { afterEach, expect, it, vi } from 'vitest';
import { createCanvasRenderer } from '../src/apps/ending-e/runtime/canvas-renderer';
import { fitViewport } from '../src/apps/ending-e/runtime/viewport';

afterEach(() => vi.unstubAllGlobals());

it('uses physical backing dimensions once and disposes all surfaces', () => {
  const ctx = Object.fromEntries(['setTransform','fillRect','save','restore','translate','rotate','drawImage','fillText',
    'scale','moveTo','lineTo','beginPath','closePath','fill','stroke'].map(key => [key, vi.fn()]));
  Object.assign(ctx, {createRadialGradient: () => ({addColorStop() {}})});
  const surfaces: Array<{width:number;height:number}> = [];
  vi.stubGlobal('document', {createElement() {
    const canvas = {width:0,height:0,style:{},getContext:()=>ctx,remove:vi.fn()};
    surfaces.push(canvas);
    return canvas;
  }});
  const renderer = createCanvasRenderer();
  renderer.resize(fitViewport(1920,1080,2)!);
  renderer.draw({tick:0,sprites:[{kind:'projectile',x:1,y:1,angle:0,size:20,opacity:1}],labels:[]},false);
  expect(renderer.surface.width).toBe(3840);
  expect(ctx.setTransform).toHaveBeenCalledWith(3,0,0,3,0,0);
  expect(ctx.drawImage).toHaveBeenCalledTimes(1);
  renderer.dispose();
  renderer.dispose();
  expect(surfaces.every(surface=>surface.width===0 && surface.height===0)).toBe(true);
});
it('reports a missing drawing context', () => {
  vi.stubGlobal('document', {createElement: () => ({ getContext: () => null })});
  expect(createCanvasRenderer).toThrow('Canvas 2D unavailable');
});
