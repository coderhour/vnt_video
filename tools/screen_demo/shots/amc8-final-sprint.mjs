// Vantee Learn short "AMC 8 final sprint" (2026-12-26-learn-amc8-final-sprint): parent Sarah taps "Prepare for AMC 8" for Leo on
// the real Create page (/create), answers its questions, and the preview says how the plan changes near the test (vnt
// contest-test-phases). iPhone, 430x932 @3x. Every step is shot as NN-<h1>.png; full pages for the preview and the goal page.
//   cd /home/brad/code/vnt/assets && BASE=http://localhost:4018 node …/shots/amc8-final-sprint.mjs TOKENS.json OUT
import { createRequire } from 'module';
import { readFileSync, mkdirSync } from 'fs';
import { resolve } from 'path';
const { chromium } = createRequire(resolve(process.cwd(), 'package.json'))('playwright');
const [tokens, out] = process.argv.slice(2);
const t = JSON.parse(readFileSync(tokens, 'utf8'));
mkdirSync(out, { recursive: true });
const base = process.env.BASE || 'http://localhost:4008';
const b = await chromium.launch();
const c = await b.newContext({ viewport: { width: 430, height: 932 }, deviceScaleFactor: 3, isMobile: true, hasTouch: true, timezoneId: 'America/Los_Angeles',
  userAgent: 'Mozilla/5.0 (iPhone; CPU iPhone OS 18_1 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/18.1 Mobile/15E148 Safari/604.1' });
const p = await c.newPage(); p.setDefaultTimeout(15000);
const shot = async (name, fullPage = false) => { await p.waitForTimeout(900); await p.addStyleTag({ content: '#dev-pill{display:none!important}' }).catch(() => {}); await p.screenshot({ path: `${out}/${name}.png`, fullPage }); console.log('shot', name, p.url().replace(base, '')); };
const text = () => p.locator('body').innerText();
const btns = async () => (await p.locator('button:visible').allInnerTexts()).map((x) => x.trim().replace(/\n/g, '/')).filter(Boolean).join(' | ');
await p.goto(`${base}/auth/webview/exchange?token=${t.parent_token}&return_to=${encodeURIComponent('/create')}`, { waitUntil: 'commit', timeout: 60000 });
await p.waitForSelector('.phx-connected', { timeout: 60000 }); await p.waitForTimeout(1500);
await shot('00-create'); console.log((await text()).slice(0, 900)); console.log('BTN', await btns());
await p.locator('button:visible', { hasText: 'Prepare for AMC 8' }).first().click(); await p.waitForTimeout(800); await shot('01-goal');
if (await p.locator('button:visible', { hasText: /^\s*Continue/ }).first().isEnabled().catch(() => false)) await p.locator('button:visible', { hasText: /^\s*Continue/ }).first().click().catch(() => {});
for (let i = 2; i < 16; i++) {
  await p.waitForTimeout(1500);
  await p.waitForFunction(() => !document.querySelector('[data-flow-line-pending], .loading-spinner, [data-preview-pending]'), null, { timeout: 25000 }).catch(() => console.log('still pending'));
  const n = String(i).padStart(2, '0');
  await shot(`${n}-step`, true);
  console.log(`--- ${n}`, (await text()).replace(/\n+/g, ' / ').slice(0, 1500)); console.log('BTN', await btns());
  if (await p.locator('#goal-entry-start:enabled').count()) break;
  if (process.env.STOP === n) break;
  if (process.env.HTML) { console.log((await p.locator('main').innerHTML()).replace(/<svg[\s\S]*?<\/svg>/g, '').replace(/class="[^"]*"/g, '').slice(0, 5000)); break; }
  const pick = p.locator('label:visible:has(input[type=radio])');
  if (await pick.count() && !(await p.locator('input[type=radio]:checked').count())) { await pick.first().click(); await p.waitForTimeout(500); }
  const next = p.locator('button:visible').filter({ hasText: /^\s*(Continue|Next|Build path|Skip|Yes)/ }).last();
  await next.click({ timeout: 4000 }).catch((e) => { console.log('next failed', e.message.split('\n')[0]); process.exit(1); });
}
// The preview, opened up, then sent to Leo.
const tap = async (re) => { await p.locator('button:visible, summary:visible, a:visible').filter({ hasText: re }).first().click(); await p.waitForTimeout(900); };
await shot('preview');
await tap(/See all \d steps/); await shot('preview-steps', true);
for (const [n, re] of [['why', /Why this plan/], ['time', /Time to plan for/]]) { await tap(re).catch(() => console.log('no', n)); await shot(`preview-${n}`, true); }
console.log((await text()).replace(/\n+/g, ' / ').slice(0, 4000));
await p.reload({ waitUntil: 'commit' }); await p.waitForSelector('#goal-entry-start:enabled'); await p.waitForTimeout(1500);
await p.click('#goal-entry-start'); await p.waitForTimeout(5000); await shot('sent', true);
console.log('SENT', p.url(), (await text()).replace(/\n+/g, ' / ').slice(0, 900));
await b.close();
