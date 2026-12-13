// Vantee Day landing video (2026-12-11-vantee-day-intro), on the Day host (day.localhost) of local dev, fresh family
// (seed.exs OUT <new key> + day-intro.exs; the parent flow only runs once per family, so use a new key every run). Parent: "What should Vantee solve first?" -> 3 presets, each setup page;
// kid: Plan my day with Vantee (Vantee's suggested times kept: moving Homework to 2:40 PM got "An activity no longer fits at that time") -> the saved agenda ("Do first").
//   cd /home/brad/code/vnt/assets && node …/shots/day-intro.mjs TOKENS.json OUT
import { createRequire } from 'module';
import { readFileSync, mkdirSync } from 'fs';
import { resolve } from 'path';
const { chromium } = createRequire(resolve(process.cwd(), 'package.json'))('playwright');
const [tokens, out] = process.argv.slice(2);
const t = JSON.parse(readFileSync(tokens, 'utf8'));
mkdirSync(out, { recursive: true });
const base = 'http://day.localhost:4008';
// PHONE=1: iPhone size (430x932 @3x = 1290x2796) for the App Store preview videos; unset = iPad.
const UA = process.env.PHONE
  ? 'Mozilla/5.0 (iPhone; CPU iPhone OS 18_1 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Mobile/15E148 VanteeDay/iOS'
  : 'Mozilla/5.0 (iPad; CPU OS 18_1 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Mobile/15E148 VanteeDay/iOS';
const DEV = process.env.PHONE ? { viewport: { width: 430, height: 932 }, deviceScaleFactor: 3, isMobile: true } : { viewport: { width: 1180, height: 820 }, deviceScaleFactor: 2 };
const b = await chromium.launch();
const open = async (tok, path, ready) => {
  const c = await b.newContext({ ...DEV, hasTouch: true, userAgent: UA });
  const p = await c.newPage();
  await p.goto(`${base}/auth/webview/exchange?token=${tok}&return_to=${encodeURIComponent(path)}`, { waitUntil: 'commit', timeout: 90000 });
  await p.waitForSelector(ready, { timeout: 90000 });
  return p;
};
const shot = async (p, name) => { await p.waitForLoadState().catch(() => {}); await p.waitForTimeout(1200); await p.addStyleTag({ content: '#dev-pill{display:none!important}' }).catch(() => {}); await p.screenshot({ path: `${out}/${name}.png` }); console.log('shot', name); };
const btn = (p, re) => p.getByRole('button', { name: re }).last();
const dlg = (p, text) => p.locator('[role=dialog] :visible').getByText(text, { exact: true }).last();

const parent = await open(t.parent_token, '/parent/solutions', 'text=What should Vantee solve first?');
await shot(parent, 'p-solutions');
for (const s of ['Homework before screens', 'Put screens away on time', 'Build good habits']) await parent.getByText(s).click();
await shot(parent, 'p-picked');
await btn(parent, /^Continue/).click(); await parent.waitForURL(/setup/, { timeout: 60000 }); await parent.waitForTimeout(1500);
for (let i = 1; i < 12 && parent.url().includes('/setup'); i++) {
  await shot(parent, `p-setup-${i}`);
  await btn(parent, /^(Next|Review|Start)/).click(); await parent.waitForTimeout(1800);
}
await shot(parent, 'p-screen-time');

const kid = await open(t.kid_token, '/planner', 'text=Plan my day');
await shot(kid, 'k-empty');
await btn(kid, /Plan my day/).click(); await kid.waitForTimeout(1200);
await btn(kid, /Plan with Vantee/).click(); await kid.waitForTimeout(1500);
await shot(kid, 'k-time');
await btn(kid, /^Continue/).click(); await kid.waitForTimeout(1500);
for (const a of ['Homework', 'Practice piano', 'Read for 20 minutes']) { await dlg(kid, a).click(); await kid.waitForTimeout(500); }
await shot(kid, 'k-pick');
await btn(kid, /^Continue/).click(); await kid.waitForTimeout(1800);
await shot(kid, 'k-build');
await btn(kid, /^Continue/).click(); await kid.waitForTimeout(1800);
await shot(kid, 'k-confirm');
await btn(kid, /Save plan/).click(); await kid.waitForTimeout(2500);
await shot(kid, 'k-agenda');
await kid.screenshot({ path: `${out}/k-agenda-full.png`, fullPage: true });
await b.close();
