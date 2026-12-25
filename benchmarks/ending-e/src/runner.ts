import { createCanvasRenderer } from '../../../src/apps/ending-e/runtime/canvas-renderer';
import type { Renderer } from '../../../src/apps/ending-e/runtime/frame';
import { fitViewport } from '../../../src/apps/ending-e/runtime/viewport';
import { manifest } from './manifest';
import { percentile, summarize } from './metrics';
import { createScenario, frameHash } from './scenario';

export type Adapter = 'canvas' | 'pixi';
const now = () => performance.now();
const nextFrame = () => new Promise<number>(resolve => requestAnimationFrame(resolve));
const memory = () => (performance as Performance & {memory?: {usedJSHeapSize:number}}).memory?.usedJSHeapSize ?? null;

async function init(adapter: Adapter, probe: boolean): Promise<Renderer & {gpu?: string}> {
  if (adapter === 'canvas') return createCanvasRenderer();
  const { createPixiRenderer } = await import('./pixi-renderer');
  return createPixiRenderer(probe);
}

export async function capture(adapter: Adapter, count: number, probe: boolean) {
  const renderer = await init(adapter, probe);
  const view = fitViewport(innerWidth,innerHeight,devicePixelRatio)!;
  document.body.append(renderer.surface);
  renderer.resize(view);
  const frame = createScenario(count,probe)(manifest.captureTick);
  renderer.draw(frame,false);
  return { hash:frameHash(frame), tick:frame.tick, viewport:view, gpu:renderer.gpu ?? null };
}

export async function run(adapter: Adapter, count: number, warmup = manifest.warmupMs as number, duration = manifest.durationMs as number) {
  const idle:number[]=[];
  let previous=await nextFrame();
  for (let i=0;i<60;i++) {
    const timestamp=await nextFrame();
    idle.push(timestamp-previous);
    previous=timestamp;
  }
  const nominal=percentile(idle,.5)!;
  const invalid:string[]=[];
  if (document.hidden) invalid.push('Document hidden at start');
  const onVisibility=()=>{ if(document.hidden) invalid.push('Document hidden during run'); };
  const onSize=()=>invalid.push('Viewport changed during run');
  document.addEventListener('visibilitychange',onVisibility);
  window.addEventListener('resize',onSize);
  const intervals:number[]=[], submit:number[]=[], produce:number[]=[], ticks:number[]=[];
  const scenario=createScenario(count);
  const before=memory();
  const initialization=now();
  const view=fitViewport(innerWidth,innerHeight,devicePixelRatio)!;
  let renderer: (Renderer & {gpu?:string})|undefined;
  let gpu:string|null=null;
  let initializeMs:number|null=null, teardownMs:number|null=null, peakHeap=before;
  try {
    renderer=await init(adapter,false);
    gpu=renderer.gpu ?? null;
    document.body.append(renderer.surface);
    renderer.resize(view);
    renderer.draw(scenario(0),false);
    initializeMs=now()-initialization;
    const warmStart=await nextFrame();
    let timestamp=warmStart;
    do {
      renderer.draw(scenario(Math.floor((timestamp-warmStart)*.06)),false);
      timestamp=await nextFrame();
    } while(timestamp-warmStart < warmup);
    const start=timestamp;
    let prior=start;
    let frameNumber=0;
    do {
      const tick=Math.floor((timestamp-start)*.06);
      const beforeProduce=now();
      const frame=scenario(tick);
      const beforeDraw=now();
      renderer.draw(frame,false);
      if (frameNumber++) intervals.push(timestamp-prior);
      ticks.push(tick);
      produce.push(beforeDraw-beforeProduce);
      submit.push(now()-beforeDraw);
      if (frameNumber%60===0) {
        const current=memory();
        if (current!==null) peakHeap=Math.max(peakHeap ?? 0,current);
      }
      prior=timestamp;
      timestamp=await nextFrame();
    } while(timestamp-start<=duration);
  } catch (error) {
    invalid.push(String(error));
  } finally {
    document.removeEventListener('visibilitychange',onVisibility);
    window.removeEventListener('resize',onSize);
    if (renderer) {
      const start=now();
      renderer.dispose();
      teardownMs=now()-start;
    }
  }
  return {
    adapter,count,view,gpu,invalid,idle,nominal, intervals,submit,produce,ticks,
    skippedPresentations:summarize(intervals,nominal).missed, droppedSimulationTicks:null,
    summary:summarize(intervals,nominal), initializeMs,teardownMs,
    memory:{before,peakHeap,after:memory()}, remainingCanvases:document.querySelectorAll('canvas').length,
    referenceHash:frameHash(scenario(manifest.captureTick)),
  };
}
