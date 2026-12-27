// Vantee Day short "Put screens away on time" (2026-12-26-vantee-day-screens-away), Day host, fresh family (seed.exs OUT <new key>
// + day-screens-away.exs). Parent: "What should Vantee solve first?" -> Put screens away on time -> the rules (60 min a day, 30 a
// sitting, screens off by 9:00 PM, ask for 5 more minutes: with a parent). Kid: My Day -> Relax -> Entertainment Apps, 30 min -> the plan.
// ONLY=ask (after day-screens-away-ask.exs): the parent's "asked for 5 min" card. The parent run was shot on a family WITHOUT the
// PIN / policy block of the .exs (the PIN may gate it), kid + ask on a second family with it; not re-run on one family.
// PHONE=1: iPhone (430x932 @3x, the short uses these); unset = iPad.
//   cd /home/brad/code/vnt/assets && PHONE=1 BASE=http://day.localhost:4008 node …/shots/day-screens-away.mjs TOKENS.json OUT
import { createRequire } from 'module';
import { readFileSync, mkdirSync } from 'fs';
import { resolve } from 'path';
const { chromium } = createRequire(resolve(process.cwd(), 'package.json'))('playwright');
const [tokens, out] = process.argv.slice(2);
const t = JSON.parse(readFileSync(tokens, 'utf8'));
mkdirSync(out, { recursive: true });
const base = process.env.BASE || 'http://day.localhost:4008';
const phone = !!process.env.PHONE;
const UA = `Mozilla/5.0 (${phone ? 'iPhone; CPU iPhone OS' : 'iPad; CPU OS'} 18_1 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Mobile/15E148 VanteeDay/iOS`;
const DEV = phone ? { viewport: { width: 430, height: 932 }, deviceScaleFactor: 3, isMobile: true } : { viewport: { width: 1180, height: 820 }, deviceScaleFactor: 2 };
const b = await chromium.launch();
const open = async (tok, path) => {
  const p = await (await b.newContext({ ...DEV, hasTouch: true, userAgent: UA })).newPage();
  p.setDefaultTimeout(12000);
  await p.goto(`${base}/auth/webview/exchange?token=${tok}&return_to=${encodeURIComponent(path)}`, { waitUntil: 'commit', timeout: 60000 });
  await p.waitForSelector('.phx-connected', { timeout: 60000 }).catch(() => {}); await p.waitForTimeout(1200);
  return p;
};
const shot = async (p, name, fullPage = false) => {
  await p.waitForTimeout(900); await p.addStyleTag({ content: '#dev-pill{display:none!important}' }).catch(() => {});
  await p.screenshot({ path: `${out}/${name}.png`, fullPage }); console.log('shot', name, p.url().replace(base, '').slice(0, 80));
};
const step = async (who, p, fn) => { try { await fn(p); } catch (e) { console.log(who, 'FAILED', e.message.split('\n').slice(0, 3).join(' | ')); await shot(p, `${who}-failed`, true).catch(() => {}); } };
const visible = (p, text) => p.locator(`text=${text} >> visible=true`).first();

const parentRun = async (p) => {
  await shot(p, 'p-solutions');
  await visible(p, 'Put screens away on time').click(); await shot(p, 'p-picked');
  await p.locator('#scenario-next').click(); await p.waitForURL(/setup/); await p.waitForTimeout(1200);
  await shot(p, 'p-setup');
  await p.locator('#day-onboarding-scenario-continue').click(); await p.waitForSelector('input[name$="[daily_minutes]"]'); await p.waitForTimeout(800);
  await p.fill('input[name$="[daily_minutes]"]', '60'); await p.fill('input[name$="[sitting_minutes]"]', '30');
  await p.fill('input[name$="[screens_off]"]', '21:00'); await p.locator('h1').first().click().catch(() => {});
  await shot(p, 'p-limits');
};
const btn = (p, re) => p.getByRole('button', { name: re }).last();
const names = async (p) => console.log('  btn:', (await p.locator('button:visible, a:visible').allInnerTexts()).map((x) => x.trim().replace(/\n/g, '/')).filter(Boolean).join(' | '));
const kidRun = async (p) => {
  await shot(p, 'k-home');
  await btn(p, /Plan my day/).click(); await p.waitForTimeout(1200);
  await btn(p, /^Continue/).click(); await p.waitForTimeout(1200); // must-dos kept
  await p.locator('#day-wizard-extras-add').click(); await p.waitForTimeout(1000);
  const d = p.locator('#day-wizard-extra-dialog');
  await d.locator('select').first().selectOption({ label: 'Fun time' }); await p.waitForTimeout(1200);
  await shot(p, 'k-fun-empty');
  await d.locator('input[type=text]:visible').first().fill('Game time');
  await d.locator('[id^=day-wizard-extra-icons] label:visible, [id^=day-wizard-extra-icons] button:visible').nth(1).click().catch(() => console.log('no icon'));
  await d.locator('input:visible').last().fill('30'); await p.waitForTimeout(800);
  await shot(p, 'k-fun');
  await d.getByRole('button', { name: /^Add/ }).last().click(); await p.waitForTimeout(1500);
  await shot(p, 'k-extras');
  for (let i = 0; i < 4; i++) {
    const c = p.locator('#day-planning-wizard button:visible').filter({ hasText: /^\s*(Continue|Save|Looks good|Start)/ }).last();
    if (!(await c.count())) break;
    await c.click(); await p.waitForTimeout(2000); await shot(p, `k-step${i}`); await names(p);
  }
  await p.goto(base + '/planner', { waitUntil: 'commit' }); await p.waitForTimeout(2500);
  await shot(p, 'k-plan'); await shot(p, 'k-plan-full', true);
};
// Parent Dashboard (after day-screens-away-ask.exs): Account -> Parent Dashboard -> PIN -> the "asked for 5 min" card.
const askRun = async (p) => {
  await p.locator('a:visible, button:visible').filter({ hasText: 'Account' }).last().click(); await p.waitForTimeout(1500);
  await shot(p, 'a-account'); await names(p);
  await visible(p, 'Parent Dashboard').click(); await p.waitForTimeout(1500);
  const pin = p.locator('input:visible');
  if ((await pin.count()) > 1) for (const [i, x] of [...'2580'].entries()) await pin.nth(i).fill(x); else await pin.first().fill('2580');
  await shot(p, 'a-pin'); await names(p);
  if (!p.url().includes('/parent/mode')) await p.locator('button:visible').filter({ hasText: /Unlock|Continue|Open|Enter/ }).last().click().catch(() => {});
  await p.waitForSelector('#day-parent-unlock-requests'); await p.waitForTimeout(800);
  await shot(p, 'a-ask');
  await p.locator('[data-role=screen-unlock-approve]').click(); await p.waitForTimeout(1500);
  await shot(p, 'a-approved');
};
const only = process.env.ONLY; // parent | kid | ask (unset = parent + kid)
const run = { parent: [t.parent_token, `/parent/solutions?kid=${t.kid_id}`, parentRun], kid: [t.kid_token, '/planner', kidRun], ask: [t.parent_token, '/planner', askRun] };
await Promise.all((only ? [only] : ['parent', 'kid']).map(async (k) => step(k, await open(run[k][0], run[k][1]), run[k][2])));
await b.close();
