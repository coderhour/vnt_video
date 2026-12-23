// Vantee Day App Store preview (2026-12-20-vantee-day-appstore), Day host of local dev, fresh family (seed.exs OUT <new key>
// + day-appstore.exs). STAGE=parent: "What should Vantee solve first?" -> 3 presets -> setup pages (screen rules).
// STAGE=kid: My Day before -> Plan with Vantee (steps) -> saved plan -> a task done -> progress -> screen time.
// PHONE=1: iPhone (430x932 @3x); unset = iPad (1180x820 @2x).
//   cd /home/brad/code/vnt/assets && [PHONE=1] node …/shots/day-appstore.mjs TOKENS.json OUT
import { createRequire } from 'module';
import { readFileSync, mkdirSync } from 'fs';
import { resolve } from 'path';
const { chromium } = createRequire(resolve(process.cwd(), 'package.json'))('playwright');
const [tokens, out] = process.argv.slice(2);
const t = JSON.parse(readFileSync(tokens, 'utf8'));
mkdirSync(out, { recursive: true });
const base = 'http://day.localhost:4008';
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
  await p.waitForSelector('.phx-connected', { timeout: 90000 }).catch(() => {}); await p.waitForTimeout(800);
  return p;
};
const shot = async (p, name, full) => { await p.waitForLoadState().catch(() => {}); await p.waitForTimeout(1200); await p.addStyleTag({ content: '#dev-pill{display:none!important}' }).catch(() => {}); await p.screenshot({ path: `${out}/${name}.png`, fullPage: !!full }); console.log('shot', name); };
const btn = (p, re) => p.getByRole('button', { name: re }).last();
const dlg = (p, text) => p.locator('[role=dialog] :visible').getByText(text, { exact: true }).last();
const STAGE = process.env.STAGE;

const visible = (p, text) => p.locator(`text=${text} >> visible=true`).first();
const gotIt = async (p) => { const g = p.getByRole('button', { name: /^Got it/ }); if (await g.count()) { await g.last().click(); await p.waitForTimeout(1500); } };
const top = async (p) => { await p.evaluate(() => scrollTo(0, 0)); await p.waitForTimeout(400); };
const doTask = async (kid, name, pre) => {
  await visible(kid, name).click(); await kid.waitForTimeout(1500);
  await btn(kid, /Start now/).click(); await kid.waitForTimeout(2500);
  await btn(kid, /I'm done/).click(); await kid.waitForTimeout(2500);
  if (pre) await shot(kid, pre);
  await gotIt(kid);
};
const addPlay = async (kid) => {
  await visible(kid, 'Edit timeline').click(); await kid.waitForTimeout(1200);
  await visible(kid, 'Add to plan').click(); await kid.waitForTimeout(1500);
  await btn(kid, /^Relax/).click(); await kid.waitForTimeout(1800);
};

// TAIL=1 resumes at "Schedule screen time" (a family whose plan is already finished).
const TAIL = !!process.env.TAIL;
const parent = await open(t.parent_token, '/parent/solutions', 'body');
const kid = await open(t.kid_token, '/planner', 'text=My Day');
const ACTS = ['Homework', 'Practice piano', 'Read for 20 minutes', 'Soccer practice', 'Feed the dog'];
if (!TAIL) {
// Parent: presets -> setup pages.
for (const s of ['Homework before screens', 'Put screens away on time', 'Build good habits']) await parent.getByText(s).click();
await shot(parent, 'p-picked');
await btn(parent, /^Continue/).click(); await parent.waitForURL(/setup/, { timeout: 60000 }); await parent.waitForTimeout(1500);
for (let i = 1; i < 12 && parent.url().includes('/setup'); i++) {
  await shot(parent, `p-setup-${i}`);
  await btn(parent, /^(Next|Review|Start)/).click(); await parent.waitForTimeout(1800);
}

// Kid: Plan with Vantee.
await gotIt(kid);
await shot(kid, 'k-home');
await btn(kid, /Plan my day/).click(); await kid.waitForTimeout(1200);
await shot(kid, 'k-choose');
await btn(kid, /Plan with Vantee/).click(); await kid.waitForTimeout(1500);
await shot(kid, 'k-time');
await btn(kid, /^Continue/).click(); await kid.waitForTimeout(1500);
for (const a of ACTS) { await dlg(kid, a).click().catch(() => console.log('no', a)); await kid.waitForTimeout(500); }
await shot(kid, 'k-pick');
await btn(kid, /^Continue/).click(); await kid.waitForTimeout(1800);
for (const [a, m] of [['Homework', '30'], ['Practice piano', '20']]) {
  const sel = kid.getByLabel(`Minutes for ${a}`);
  if (await sel.count()) { await sel.selectOption(m).catch(() => sel.selectOption({ index: 2 })); await kid.waitForTimeout(1500); }
}
await shot(kid, 'k-build');
await btn(kid, /^Continue/).click(); await kid.waitForTimeout(1800);
await shot(kid, 'k-confirm');
await btn(kid, /Save plan/).click(); await kid.waitForTimeout(2500);
await top(kid); await shot(kid, 'k-agenda');

// Follow through: the first activity -> Start now -> steps -> I'm done -> progress.
const first = process.env.FIRST || 'Read for 20 minutes';
await visible(kid, first).click(); await kid.waitForTimeout(1500);
await shot(kid, 'k-task');
await btn(kid, /Start now/).click(); await kid.waitForTimeout(2500);
await shot(kid, 'k-focus');
for (const st of ['Get ready', 'Do the activity', "Check that you're finished"]) { await kid.getByText(st, { exact: true }).last().click().catch(() => console.log('no step', st)); await kid.waitForTimeout(700); }
await shot(kid, 'k-focus-checked');
await btn(kid, /I'm done/).click(); await kid.waitForTimeout(2500);
await shot(kid, 'k-done');
await gotIt(kid); await top(kid);
await shot(kid, 'k-progress');

// Screen time before the must-dos: the Relax dialog (no Entertainment Apps yet).
await addPlay(kid);
await shot(kid, 'k-play-before');
await kid.locator('#adventure-add-cancel').click().catch(() => kid.keyboard.press('Escape')); await kid.waitForTimeout(1200);

// The rest of the plan done.
for (const n of ACTS.filter((a) => a !== first)) await doTask(kid, n, `k-done-${n.split(' ')[0].toLowerCase()}`);
await kid.goto(base + '/planner', { waitUntil: 'networkidle' }); await kid.waitForTimeout(1500); await top(kid);
await shot(kid, 'k-all-done');
}

// Schedule screen time: Entertainment Apps, 45 min (the daily limit), the first free slot.
await btn(kid, /Add another block/).click(); await kid.waitForTimeout(1500);
await shot(kid, 'k-play-purpose');
await btn(kid, /^Relax/).click(); await kid.waitForTimeout(1800);
await visible(kid, 'Entertainment Apps').click(); await kid.waitForTimeout(1500);
const title = kid.locator('#adventure-add-title');
if (await title.count() && !(await title.inputValue())) { await title.fill('Game time'); await kid.waitForTimeout(800); }
await kid.locator('[id^=day-add-slot-] >> visible=true').first().click().catch(() => console.log('no slot')); await kid.waitForTimeout(1500);
await kid.locator('#adventure-add-form select[name=minutes]').selectOption('45').catch((e) => console.log('minutes', e.message)); await kid.waitForTimeout(1500);
await shot(kid, 'k-play-form');
await kid.locator('#adventure-add-save').click(); await kid.waitForTimeout(2500);
await gotIt(kid);
await kid.goto(base + '/planner', { waitUntil: 'networkidle' }); await kid.waitForTimeout(1500); await top(kid);
await shot(kid, 'k-final');
await shot(kid, 'k-final-full', true);

// Parent: routines + screen time pages.
await parent.goto(base + '/parent/routines', { waitUntil: 'networkidle' }); await parent.waitForTimeout(1500);
await shot(parent, 'p-routines');
await parent.goto(base + '/parent/screen-time', { waitUntil: 'networkidle' }); await parent.waitForTimeout(1500);
await shot(parent, 'p-screen');
await b.close();
