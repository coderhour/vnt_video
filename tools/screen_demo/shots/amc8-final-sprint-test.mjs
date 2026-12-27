// AMC 8 final sprint short, step 3: Leo opens the baseline AMC 8 mock test (family flag mini_app_ai_sdk on): intro page, questions 1-4.
//   cd /home/brad/code/vnt/assets && TOKENS=demo.json OUT=dir TASK=<mock test task id> BASE=http://localhost:4018 node …/amc8-final-sprint-test.mjs
import { createRequire } from 'module'; import { readFileSync } from 'fs'; import { resolve } from 'path';
const { chromium } = createRequire(resolve(process.cwd(), 'package.json'))('playwright');
const t = JSON.parse(readFileSync(process.env.TOKENS)); const out=process.env.OUT, base=process.env.BASE || 'http://localhost:4008';
const b = await chromium.launch(); const c = await b.newContext({ viewport:{width:430,height:932}, deviceScaleFactor:3, isMobile:true, hasTouch:true, timezoneId:'America/Los_Angeles' });
const p = await c.newPage(); p.setDefaultTimeout(12000);
await p.goto(`${base}/auth/webview/exchange?token=${t.kid_token}&return_to=/tasks/${process.env.TASK}/execute`, { waitUntil:'commit' }); await p.waitForSelector('.phx-connected'); await p.waitForTimeout(2000);
const s = async (n) => { await p.addStyleTag({content:'#dev-pill{display:none!important}'}).catch(()=>{}); await p.screenshot({path:`${out}/${n}.png`}); console.log(n,p.url()); };
const f = p.frameLocator('iframe').first();
await f.getByText(/Let.s start|Start/).first().waitFor({timeout:25000}); await p.waitForTimeout(1000); await s('q-intro'); console.log((await f.locator('body').innerText()).slice(0,500));
await f.getByText(/Let.s start|Start/).last().click(); await p.waitForTimeout(3500); await s('q-1'); console.log((await f.locator('body').innerText()).slice(0,600));
for (let i=2;i<=4;i++){ await f.locator('button:visible').filter({hasText:/^\s*C\s/}).first().click().catch(()=>{}); await f.getByRole('button',{name:/^Next/}).last().click().catch(()=>{}); await p.waitForTimeout(1500); await s(`q-${i}`); }
await b.close();
