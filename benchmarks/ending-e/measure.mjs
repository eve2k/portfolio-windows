import { chromium } from 'playwright-core';
import { mkdir, readFile, writeFile, readdir } from 'node:fs/promises';
import { resolve, join } from 'node:path';
import { gzipSync } from 'node:zlib';
import { createHash } from 'node:crypto';
import { execFileSync } from 'node:child_process';

const out = resolve(process.env.ENDING_E_RESULTS ?? '../../specs/004-ending-e-runtime/evidence');
const url = process.env.ENDING_E_BENCH_URL ?? 'http://127.0.0.1:4183';
const quick = process.argv.includes('--smoke');
const browser = await chromium.launch({
  channel: 'chrome',
  headless: process.env.ENDING_E_HEADLESS === '1',
  args: ['--window-size=1920,1080'],
});
await mkdir(out, { recursive: true });
const cdp = await browser.newBrowserCDPSession();
function command(name, args) {
  try { return execFileSync(name, args, {encoding:'utf8',stdio:['ignore','pipe','ignore']}).trim(); }
  catch { return null; }
}
try {
  const environment = {
    remap: 'Viewport/DPR emulated through Chrome; physical mode recorded separately',
    runMode: quick ? 'smoke, excluded from official matrix' : 'approved matrix',
    timestamp: new Date().toISOString(), browser: browser.version(), revision:command('git',['rev-parse','HEAD']),
    sourceStatus:command('git',['status','--short']),
    node:process.version, headless: process.env.ENDING_E_HEADLESS === '1',
    cpu:command('lscpu',[]), ram:command('free',['-b']), gpu:command('lspci',[])?.split('\n').filter(l=>/VGA|3D|Display/.test(l)),
    os:command('cat',['/etc/os-release']), display:command('xrandr',['--current']),
    power:command('cat',['/sys/class/power_supply/ADP1/online','/sys/class/power_supply/BAT1/status',
      '/sys/devices/system/cpu/cpu0/cpufreq/scaling_governor']),
    graphics:await cdp.send('SystemInfo.getInfo').catch(()=>null),
  };
  await writeFile(join(out,'environment.json'),JSON.stringify(environment,null,2));
  const assets = await readdir(new URL('./dist/assets/',import.meta.url));
  await writeFile(join(out,'benchmark-bundles.json'),JSON.stringify(await Promise.all(assets.map(async asset=>{
    const bytes=await readFile(new URL(`./dist/assets/${asset}`,import.meta.url));
    return {asset,raw:bytes.length,gzip:gzipSync(bytes).length,sha256:createHash('sha256').update(bytes).digest('hex')};
  })),null,2));

  const rawPath = join(out,'runs');
  const capturePath = join(out,'captures');
  await mkdir(rawPath,{recursive:true});
  await mkdir(capturePath,{recursive:true});

  async function usePage(width,height,dpr, callback) {
    const context=await browser.newContext({viewport:{width,height},deviceScaleFactor:dpr});
    try {
      const page=await context.newPage();
      await page.bringToFront();
      await page.goto(url);
      await page.waitForFunction(()=>window.endingEBenchmark);
      let timeout;
      try {
        return await Promise.race([
          callback(page),
          new Promise((_,reject)=>{ timeout=setTimeout(()=>reject(new Error('Browser run exceeded the 75-second watchdog')),75_000); }),
        ]);
      } finally { clearTimeout(timeout); }
    } finally { await context.close(); }
  }

  const manifest=await usePage(1366,768,1,page=>page.evaluate(()=>window.endingEBenchmark.manifest));
  await writeFile(join(out,'manifest.json'),JSON.stringify(manifest,null,2));

  const configurations=(quick?[2000]:[2000,500,1000,5000]).flatMap(count=>
    (quick?[[1366,768]]:manifest.viewports).flatMap(([width,height])=>
      (quick?[1]:manifest.dprs).map(dpr=>({width,height,dpr,count}))));
  const summary=[];
  for (const [index,{width,height,dpr,count}] of configurations.entries()) {
    const mode=`${width}x${height}-dpr${dpr}-${count}`;
    for (const probe of [false,true].filter(flag=>!flag||count===2000)) {
      const captures=[];
      for (const adapter of ['canvas','pixi']) {
        const result=await usePage(width,height,dpr,async page=>{
          const data=await page.evaluate(({adapter,count,probe})=>window.endingEBenchmark.capture(adapter,count,probe),{adapter,count,probe});
          const path=`${mode}-${adapter}${probe?'-probe':''}.png`;
          await page.screenshot({path:join(capturePath,path)});
          return data;
        }).catch(error=>({invalid:String(error)}));
        captures.push({adapter,...result});
      }
      const equivalent=!!captures[0].hash && captures[0].hash===captures[1].hash;
      await writeFile(join(capturePath,`${mode}${probe?'-probe':''}.json`),JSON.stringify({equivalent,captures},null,2));
      if (!equivalent && !probe) console.error(mode,'capture mismatch or renderer unavailable');
    }
    for(let repetition=0;repetition<(quick?1:manifest.repetitions);repetition++) {
      const order=(index+repetition)%2===0?['canvas','pixi']:['pixi','canvas'];
      for (const adapter of order) {
        const id=`${mode}-r${repetition+1}-${adapter}`;
        const params={adapter,count,warmup:quick?250:manifest.warmupMs,duration:quick?1000:manifest.durationMs};
        const result=await usePage(width,height,dpr,page=>page.evaluate(({adapter,count,warmup,duration})=>
          window.endingEBenchmark.run(adapter,count,warmup,duration),params))
          .catch(error=>({adapter,count,invalid:[String(error)]}));
        const raw={id,mode,repetition:repetition+1,...params,...result};
        await writeFile(join(rawPath,id+'.json.gz'),gzipSync(JSON.stringify(raw)));
        const { intervals,submit,produce,ticks,idle,...row }=raw;
        summary.push(row);
        await writeFile(join(out,'summary.json'),JSON.stringify(summary,null,2));
        console.log(id, row.invalid?.length ? row.invalid : row.summary);
      }
    }
  }
} finally {
  await browser.close();
}
