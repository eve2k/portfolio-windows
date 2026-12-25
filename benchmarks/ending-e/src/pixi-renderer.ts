import { BlurFilter, Container, Sprite, Text, Texture, WebGLRenderer } from 'pixi.js';
import { fieldColor, labelColor, makeMark } from '../../../src/apps/ending-e/runtime/canvas-renderer';
import type { Renderer } from '../../../src/apps/ending-e/runtime/frame';
import { worldHeight, worldWidth } from '../../../src/apps/ending-e/runtime/viewport';

export async function createPixiRenderer(probe = false): Promise<Renderer & { gpu: string }> {
  const renderer = new WebGLRenderer();
  await renderer.init({ backgroundColor: fieldColor, antialias: false, resolution: 1 });
  const stage = new Container();
  const effectLayer = new Container();
  const filter = probe ? new BlurFilter({ strength: 2, quality: 2 }) : undefined;
  if (filter) effectLayer.filters = [filter];
  stage.addChild(effectLayer);
  const source = {
    projectile: makeMark('projectile'), trail: makeMark('trail'), spark: makeMark('spark'), ship: makeMark('ship'),
  };
  const textures = {
    projectile: Texture.from(source.projectile), trail: Texture.from(source.trail),
    spark: Texture.from(source.spark), ship: Texture.from(source.ship),
  };
  const sprites: Sprite[] = [];
  const labels: Text[] = [];
  let disposed = false;
  const gl = renderer.gl;
  const debug = gl.getExtension('WEBGL_debug_renderer_info');
  const gpu = String(gl.getParameter(debug?.UNMASKED_RENDERER_WEBGL ?? gl.RENDERER));
  const surface = renderer.canvas as HTMLCanvasElement;

  return {
    gpu, surface,
    resize(view) {
      renderer.resize(view.pixelWidth, view.pixelHeight, 1);
      stage.scale.set(view.pixelWidth / worldWidth, view.pixelHeight / worldHeight);
      Object.assign(surface.style,{
        width: `${view.cssWidth}px`, height: `${view.cssHeight}px`, left: `${view.left}px`, top: `${view.top}px`,
      });
    },
    draw(frame, reducedEffects) {
      if (gl.isContextLost()) throw new Error('WebGL context lost');
      for (let i=0; i<frame.sprites.length; i++) {
        const item = frame.sprites[i];
        let sprite = sprites[i];
        if (!sprite) {
          sprite = new Sprite(textures[item.kind]);
          sprite.anchor.set(.5);
          effectLayer.addChild(sprite);
          sprites[i] = sprite;
        }
        if (sprite.texture !== textures[item.kind]) sprite.texture = textures[item.kind];
        sprite.visible = !(reducedEffects && (item.kind === 'trail' || item.kind === 'spark'));
        sprite.position.set(item.x,item.y);
        sprite.rotation=item.angle;
        sprite.scale.set(item.size/64);
        sprite.alpha=item.opacity;
        sprite.blendMode=item.kind==='ship'||reducedEffects?'normal':'add';
      }
      for (let i=frame.sprites.length; i<sprites.length; i++) sprites[i].visible=false;
      for (let i=0; i<frame.labels.length; i++) {
        const label=frame.labels[i];
        let text=labels[i];
        if (!text) {
          text = new Text({ text:label.text, style: { fontFamily:'monospace', fontWeight:'600', fontSize:22, fill:labelColor } });
          stage.addChild(text);
          labels[i]=text;
        }
        text.visible=true;
        if (text.text!==label.text) text.text=label.text;
        text.position.set(label.x,label.y);
      }
      for(let i=frame.labels.length;i<labels.length;i++) labels[i].visible=false;
      renderer.render(stage);
    },
    dispose() {
      if (disposed) return;
      disposed=true;
      stage.destroy({children:true});
      filter?.destroy();
      Object.values(textures).forEach(texture=>texture.destroy(true));
      Object.values(source).forEach(canvas=>{canvas.width=canvas.height=0;});
      renderer.destroy({removeView:true});
    },
  };
}
