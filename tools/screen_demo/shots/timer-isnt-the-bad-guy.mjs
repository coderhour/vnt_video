// Short #11 "The Timer Isn't the Bad Guy": the kid plans an Entertainment Apps window (4:00 PM, 30 min) on the iPad.
// "Entertainment Apps" is listed only inside the iOS app (VntWeb.Plugs.PlatformDetector: `VanteeApp/iOS` in the User-Agent),
// so this script opens its own contexts with that token. The parent page also needs the app's setup bridge
// (window.webkit.messageHandlers.vanteeScreenSetup) to render its "Entertainment app controls" row as the iPad does; it is a
// no-op stub here (nothing is posted to a native app). Planning is real; a family that already planned it only re-shoots.
import { t, browser, shot, settle } from '../lib.mjs';

const base = process.argv[4] || 'http://localhost:4008';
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

const parent = await open(t.parent_token, '/family/screen', true);
await shot(parent, 'parent-screen');
await parent.locator('#screen-app-controls').scrollIntoViewIfNeeded(); await settle(parent);
await shot(parent, 'parent-apps');

const kid = await open(t.kid_token, '/home');
const openPlanner = async () => {
  await kid.click('[data-role="screen-planner-indicator"]'); await settle(kid);
  const intro = kid.locator('[data-role="screen-intro-continue"]');
  if (await intro.count()) { await shot(kid, 'kid-intro'); await intro.click(); await settle(kid); }
};
async function after() {  // the timeline now holds the 4:00 PM app window
  await reload(kid);
  await shot(kid, 'kid-home-after');
  await openPlanner();
  await kid.getByRole('button', { name: 'Entertainment' }).click(); await settle(kid);
  await shot(kid, 'kid-plan-after');
}
if (await kid.getByText('30/45 min').count()) { await after(); await browser.close(); process.exit(0); }
await shot(kid, 'kid-home-before');
await openPlanner();
await kid.getByRole('button', { name: 'Entertainment' }).click(); await settle(kid);
await kid.click('[data-role="screen-type"]'); await settle(kid);
await shot(kid, 'kid-type-menu');
await kid.click('[data-role="screen-type-menu"] [data-type="apps"]'); await settle(kid);
await kid.selectOption('select[name="start"]', { label: '4:00 PM' }); await settle(kid);
await kid.selectOption('select[name="minutes"]', { label: '30 min' }); await settle(kid);
await shot(kid, 'kid-plan-dialog');
await kid.click('[data-role="screen-submit"]'); await kid.waitForTimeout(2000);
await shot(kid, 'kid-added');
await after();
await browser.close();
