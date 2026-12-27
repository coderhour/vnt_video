// AMC 8 final sprint short, step 2: open one page as Sarah or Leo, shoot it (viewport + -full), tap buttons by text, shoot after each.
//   cd /home/brad/code/vnt/assets && TOKENS=demo.json OUT=dir BASE=http://localhost:4018 node …/amc8-final-sprint-page.mjs kid|parent PATH NAME [BUTTON_REGEX…]
// Used: kid /home k-aim 'Start this goal' 'Get 18 of 25'; parent /goals/ID g-<date> 'Why this plan' 'Time to plan for'. Dates: asset-audit.md of the video.
import { createRequire } from 'module'; import { readFileSync } from 'fs'; import { resolve } from 'path';
const { chromium } = createRequire(resolve(process.cwd(), 'package.json'))('playwright');
const t = JSON.parse(readFileSync(process.env.TOKENS)); const out=process.env.OUT, base=process.env.BASE || 'http://localhost:4008';
const [who, path, name, ...taps] = process.argv.slice(2);
const b = await chromium.launch(); const c = await b.newContext({ viewport:{width:430,height:932}, deviceScaleFactor:3, isMobile:true, hasTouch:true, timezoneId:'America/Los_Angeles' });
const p = await c.newPage(); p.setDefaultTimeout(10000);
await p.goto(`${base}/auth/webview/exchange?token=${t[who+'_token']}&return_to=${encodeURIComponent(path)}`, { waitUntil:'commit', timeout:40000 });
await p.waitForSelector('.phx-connected',{timeout:40000}).catch(()=>{}); await p.waitForTimeout(2000);
const snap = async (n) => { await p.addStyleTag({content:'#dev-pill{display:none!important}'}).catch(()=>{}); await p.screenshot({path:`${out}/${n}.png`}); await p.screenshot({path:`${out}/${n}-full.png`,fullPage:true}); console.log('##',n,p.url(),(await p.locator('body').innerText()).replace(/\n+/g,' / ').slice(0,1500)); };
await snap(name);
for (const [i,x] of taps.entries()) { await p.locator('button:visible,a:visible,summary:visible').filter({hasText:new RegExp(x)}).first().click().catch(e=>console.log('tap failed',x)); await p.waitForTimeout(3000); await snap(`${name}-${i+1}`); }
await b.close();
