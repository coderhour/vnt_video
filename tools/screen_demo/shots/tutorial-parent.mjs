// Parent setup tutorial (2026-11-23-tutorial-parent-setup): the real setup wizard of the `tutorial` demo family.
//   cd /home/brad/code/vnt && mix run --no-compile …/tutorial.exs TOKENS.json      (reset setup; before every run)
//   cd /home/brad/code/vnt/assets && node …/tutorial-parent.mjs TOKENS.json OUT
// iOS-app User-Agent; the app's `vanteeScreenSetup` bridge is a stub answering "ok" after 0.6 s: no Apple prompt runs
// here (the Apple screens are recorded on a device and cut in). Writes OUT/<n>.png (full page, 2x) and OUT/boxes.json:
// {shot: {label: [x, y, w, h]}} in capture px, for the composition's zooms, rings and taps.
import { createRequire } from 'module';
import { readFileSync, writeFileSync, mkdirSync } from 'fs';
import { resolve } from 'path';
const { chromium } = createRequire(resolve(process.cwd(), 'package.json'))('playwright');
const [tokens, out] = process.argv.slice(2);
const t = JSON.parse(readFileSync(tokens, 'utf8'));
mkdirSync(out, { recursive: true });
const base = 'http://localhost:4008';
const UA = 'Mozilla/5.0 (iPad; CPU OS 18_1 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Mobile/15E148 VanteeApp/iOS';
const b = await chromium.launch();
const ctx = async (bridge) => {
  const c = await b.newContext({ viewport: { width: 1180, height: 820 }, deviceScaleFactor: 2, userAgent: UA, hasTouch: true });
  await c.addInitScript((bridge) => {
    const h = { vanteeScreen: { postMessage() {} } };
    if (bridge) h.vanteeScreenSetup = { postMessage(m) { setTimeout(() => window.vanteeScreenSetupResult?.({ request_id: m.request_id, status: 'ok' }), 600); } };
    window.webkit = { messageHandlers: h };
  }, bridge);
  return c.newPage();
};
const boxes = {};
const shot = async (p, name, labels = []) => {
  await p.waitForTimeout(1000);
  await p.addStyleTag({ content: '#dev-pill{display:none!important}' });
  await p.evaluate(() => { window.scrollTo(0, 0); document.querySelectorAll('body *').forEach((e) => { if (e.children.length < 3 && /^\s*(🐞)?\s*LIVE\s*$/.test(e.textContent || '') && getComputedStyle(e).position === 'fixed') e.style.display = 'none'; }); });
  await p.waitForTimeout(300);
  boxes[name] = {};
  for (const l of labels) {
    const loc = l.startsWith('btn:') ? p.getByRole('button', { name: l.slice(4) }).last() : p.getByText(l, { exact: false }).first();
    const bb = await loc.boundingBox().catch(() => null);
    boxes[name][l] = bb && [bb.x, bb.y, bb.width, bb.height].map((v) => Math.round(v * 2));
  }
  await p.screenshot({ path: `${out}/${name}.png`, fullPage: true });
  console.log(name, p.url().replace(base, ''), JSON.stringify(boxes[name]));
};
const click = (p, name) => p.getByRole('button', { name }).last().click().then(() => p.waitForTimeout(1500));

// Kid's device, signed in as Leo: his Home, then his profile menu -> "Switch to parent"
const k = await ctx(false);
await k.goto(`${base}/auth/webview/exchange?token=${t.kid_token}&return_to=/home`, { waitUntil: 'networkidle' });
await shot(k, 'k-home', ['btn:Plan my screen time']);
await k.mouse.click(40, 780); await shot(k, 'k-menu', ['Switch to parent']);

// Sarah on the same device (the app's own sign-in in between is native)
const p = await ctx(true);
await p.goto(`${base}/auth/webview/exchange?token=${t.parent_token}&return_to=/home`, { waitUntil: 'networkidle' });
await p.locator('button[aria-label*="ismiss"], button:has(svg)').filter({ hasText: '' }).first().count(); // (bonus banner stays: it is real)
await shot(p, 'p-home', ['Manage screen time']);
await p.getByText('Manage screen time').first().click(); await p.waitForLoadState('networkidle');
await shot(p, 'limits', ['Set daily screen time limits', 'School days', 'Weekends', 'You can adjust these limits anytime.', 'btn:Continue']);
await click(p, 'Continue');
await shot(p, 'gems', ['Set gem exchange rules', 'Balanced', '5 min Screen Time', 'btn:Continue']);
await click(p, 'Continue');
await shot(p, 'device', ['Are you using your child', 'btn:Yes, I\'m on their device']);
await click(p, /Yes, I'm on their device/);
await shot(p, 'permission', ['Request screen time permission', 'Approve screen time access', 'In the Apple dialog', 'btn:Continue']);
await click(p, 'Continue');
await shot(p, 'apps', ['Choose the apps to manage', 'Open app selection', 'Choose apps or categories to manage', 'Select entertainment apps', 'btn:Continue']);
await click(p, 'Continue');
await shot(p, 'passcode', ['Lock Screen Time settings', 'In Settings', 'Why is this important', 'btn:I\'ve set the passcode']);
await click(p, /set the passcode/);
await shot(p, 'done-home', ['Screen time is set up', 'Manage screen time']);
await p.goto(base + '/family/screen', { waitUntil: 'networkidle' });
await shot(p, 'screen', ['Daily fun screen time limits', 'Weekday fun screen time limit', 'Entertainment app controls', 'Remaining redeemable gems']);
await p.goto(base + '/home', { waitUntil: 'networkidle' });
await p.mouse.click(40, 780); await shot(p, 'p-menu', ["Switch to Leo's account"]);
// Leo's Home after setup (now with the screen time chip), where the handoff lands
await k.goto(base + '/home', { waitUntil: 'networkidle' }); await shot(k, 'k-home-after', ['btn:Plan my screen time']);
writeFileSync(`${out}/boxes.json`, JSON.stringify(boxes, null, 1));
await b.close();
