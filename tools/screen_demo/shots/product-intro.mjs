// Homepage product video (2026-11-23-vantee-product-intro): one continuous run of the `product` demo family
// (seed.exs ... product, then product-intro.exs). Parent settings + gem rule, kid checks in "Read for 10 minutes" (+1 gem),
// then plans Entertainment Apps 4:00 PM / 30 min. iOS-app User-Agent + a no-op setup bridge, as in timer-isnt-the-bad-guy.mjs.
//   cd /home/brad/code/vnt/assets && node …/product-intro.mjs TOKENS.json OUT [STEP]   (STEP: parent | checkin | plan | all)
import { t, browser, shot, settle } from '../lib.mjs';

const step = process.argv[4] || 'all';  // ponytail: argv[4] is lib.mjs's BASE slot; this script always uses localhost
const base = 'http://localhost:4008';
const HIDE = '#dev-pill{display:none!important}';
const UA = 'Mozilla/5.0 (iPad; CPU OS 18_1 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Mobile/15E148 VanteeApp/iOS';
const open = async (token, path, bridge = false) => {
  const c = await browser.newContext({ viewport: { width: 1180, height: 820 }, deviceScaleFactor: 2, userAgent: UA, hasTouch: true });
  if (bridge) await c.addInitScript(() => { window.webkit = { messageHandlers: { vanteeScreenSetup: { postMessage() {} } } }; });
  const p = await c.newPage();
  await p.goto(`${base}/auth/webview/exchange?token=${token}&return_to=${encodeURIComponent(path)}`, { waitUntil: 'networkidle' });
  await p.addStyleTag({ content: HIDE });
  await p.waitForTimeout(1200);
  return p;
};
const reload = async (p) => { await p.reload({ waitUntil: 'networkidle' }); await p.addStyleTag({ content: HIDE }); await settle(p); };

if (step === 'parent' || step === 'all') {
  const parent = await open(t.parent_token, '/family/screen', true);
  await shot(parent, 'parent-screen');
  await parent.locator('#screen-app-controls').scrollIntoViewIfNeeded(); await settle(parent);
  await shot(parent, 'parent-apps');
  await parent.getByText('Adjust rules').first().scrollIntoViewIfNeeded();
  await parent.getByText('Adjust rules').first().click(); await settle(parent);
  await shot(parent, 'parent-rules');
}

if (step === 'checkin' || step === 'all') {
  const kid = await open(t.kid_token, '/home');
  await shot(kid, 'kid-myplan');
  const ok = kid.getByRole('button', { name: /Looks good/ });
  if (await ok.count()) { await ok.first().click(); await kid.waitForTimeout(2000); await reload(kid); }
  await shot(kid, 'kid-home-before');
  const btn = kid.getByRole('button', { name: /Check in/ }).first();
  await btn.scrollIntoViewIfNeeded(); await settle(kid);
  await shot(kid, 'kid-card');
  await btn.click(); await kid.waitForTimeout(1500);
  await kid.getByText('On my own', { exact: true }).click(); await kid.waitForTimeout(300);
  await kid.getByText('Great job!', { exact: true }).click(); await kid.waitForTimeout(600);
  await shot(kid, 'kid-checkin-form');
  await kid.getByRole('button', { name: 'Check in', exact: true }).last().click();
  for (const ms of [500, 1000, 1500, 2500]) { await kid.waitForTimeout(ms); await shot(kid, `kid-done-${ms}`); }
  await reload(kid);
  await shot(kid, 'kid-home-after');
}

if (step === 'plan' || step === 'all') {
  const kid = await open(t.kid_token, '/home');
  await kid.click('[data-role="screen-planner-indicator"]'); await settle(kid);
  const intro = kid.locator('[data-role="screen-intro-continue"]');
  if (await intro.count()) { await shot(kid, 'kid-intro'); await intro.click(); await settle(kid); }
  await kid.getByRole('button', { name: 'Entertainment' }).click(); await settle(kid);
  await kid.click('[data-role="screen-type"]'); await settle(kid);
  await kid.click('[data-role="screen-type-menu"] [data-type="apps"]'); await settle(kid);
  await kid.selectOption('select[name="start"]', { label: '4:00 PM' }); await settle(kid);
  await kid.selectOption('select[name="minutes"]', { label: '30 min' }); await settle(kid);
  await shot(kid, 'kid-plan-dialog');
  await kid.click('[data-role="screen-submit"]'); await kid.waitForTimeout(2000);
  await shot(kid, 'kid-added');
  await reload(kid);
  await shot(kid, 'kid-home-planned');
  await kid.click('[data-role="screen-planner-indicator"]'); await settle(kid);
  await kid.getByRole('button', { name: 'Entertainment' }).click(); await settle(kid);
  await shot(kid, 'kid-plan-after');
}
await browser.close();
