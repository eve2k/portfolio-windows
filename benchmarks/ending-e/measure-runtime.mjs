import { chromium } from 'playwright-core';
import { writeFile } from 'node:fs/promises';

const url = process.env.ENDING_E_PORTFOLIO_URL ?? 'http://127.0.0.1:4182';
const output = process.argv[2];
if (!output) throw new Error('Provide a path for the end-to-end JSON result');
const browser = await chromium.launch({channel:'chrome', headless:false, args:['--window-size=1920,1080']});
try {
  const page = await browser.newPage({viewport:{width:1366,height:768},deviceScaleFactor:1,locale:'en-US'});
  await page.addInitScript(() => {
    const fill = CanvasRenderingContext2D.prototype.fillRect;
    window.runtimeProbe = { draws:[], firstDraw:null, start:null };
    CanvasRenderingContext2D.prototype.fillRect = function (...args) {
      if (this.canvas.classList.contains('ending-e-surface')) {
        const at = performance.now();
        window.runtimeProbe.firstDraw ??= at;
        window.runtimeProbe.draws.push(at);
      }
      return fill.apply(this,args);
    };
  });
  const requests=[];
  page.on('request',request=>requests.push(new URL(request.url()).pathname));
  await page.goto(url);
  await page.locator('.lock-unlock').click();
  await page.getByRole('button',{name:'Sign in',exact:true}).click();
  await page.locator('.desktop-shortcuts').getByRole('button',{name:'Ending E',exact:true}).dblclick();
  const window=page.locator('#ending-e-window');
  const start=window.getByRole('button',{name:'Start',exact:true});
  await start.waitFor();
  const beforeStart=[...requests];
  await start.evaluate(element=>element.addEventListener('click',()=>{
    globalThis.runtimeProbe.start=performance.now();
  },{once:true}));
  await start.click();
  const surface=window.locator('.ending-e-surface');
  await surface.waitFor();
  await page.waitForFunction(()=>runtimeProbe.firstDraw!==null);
  await page.waitForTimeout(10000);
  await page.evaluate(()=>{runtimeProbe.draws=[];});
  const rect=await surface.boundingBox();
  await page.mouse.move(rect.x+rect.width*.7,rect.y+rect.height*.4);
  await page.mouse.down();
  await page.waitForTimeout(30000);
  await page.mouse.up();
  const measurement=await page.evaluate(()=>runtimeProbe);
  const draws=measurement.draws;
  const intervals=draws.slice(1).map((value,index)=>value-draws[index]);
  const close=window.getByRole('button',{name:'Exit game',exact:true});
  await surface.evaluate(el=>{globalThis.closedSurface=el;});
  const closeStarted=Date.now();
  await close.click();
  await window.waitFor({state:'detached'});
  const closed=await page.evaluate(()=>({
    attached:closedSurface.isConnected,width:closedSurface.width,height:closedSurface.height,
  }));
  await writeFile(output,JSON.stringify({
    mode:'Normal portfolio, minimal runtime fixture, distinct from renderer-only matrix',
    browser:browser.version(), viewport:{width:1366,height:768,dpr:1}, beforeStart, requests,
    firstDrawMs:measurement.firstDraw-measurement.start,
    hostCloseObservedMs:Date.now()-closeStarted, closed,
    intervalKind:'Canvas draw-call timestamps; includes browser scheduling, excludes actual GPU completion',
    intervals,
  },null,2));
} finally {
  await browser.close();
}
