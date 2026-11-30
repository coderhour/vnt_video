// Short #14 "Homework Isn't Fun Time": parent Sarah adds ixl.com to Allowed websites with the Learning tag (the list then
// shows it and khanacademy.org as "Homework & Learning", coolmathgames.com as "Practice & Fun"); kid Leo plans "Math homework"
// as a Learning "Vantee Browser" item (4:00 PM, 1 hour: no gem cost box) and Home's fun chip stays 0/45 min. Then the
// sitting is started the way the iOS app starts it (POST /api/screen/sittings with the kid's mobile token) and the app's
// browser home (/browser/home) lists only the learning sites. Everything in the iOS app's user agent (`VanteeApp/iOS`),
// since Vantee Browser lives in the iPad app. Needs homework-isnt-fun-time.exs first (browser flag; `reset` for a re-shoot).
//   cd /home/brad/code/vnt/assets && node .../shots/homework-isnt-fun-time.mjs TOKENS OUT
import { t, browser, shot, settle } from '../lib.mjs';

const base = process.argv[4] || 'http://localhost:4008';
const HIDE = '#dev-pill{display:none!important}';
const UA = 'Mozilla/5.0 (iPad; CPU OS 18_1 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Mobile/15E148 VanteeApp/iOS';
const NAME = 'Math homework';

const open = async (token, path, bridge = false) => {
  const c = await browser.newContext({ viewport: { width: 1180, height: 820 }, deviceScaleFactor: 2, userAgent: UA, hasTouch: true });
  if (bridge) await c.addInitScript(() => { window.webkit = { messageHandlers: { vanteeScreenSetup: { postMessage() {} } } }; });
  const p = await c.newPage();
  await p.goto(`${base}/auth/webview/exchange?token=${token}&return_to=${encodeURIComponent(path)}`, { waitUntil: 'networkidle' });
  await p.addStyleTag({ content: HIDE });
  await p.waitForTimeout(1200);
  return p;
};
const go = async (p, path) => { await p.goto(base + path, { waitUntil: 'networkidle' }); await p.addStyleTag({ content: HIDE }); await settle(p); };
const phase = process.env.PHASE || 'all';

if (phase === 'all' || phase === 'parent') {
  const parent = await open(t.parent_token, '/family/screen', true);
  await shot(parent, 'parent-screen');
  await parent.click('#screen-sites-all'); await parent.waitForSelector('#sites-dialog-host'); await settle(parent);
  if (!(await parent.locator('#sites-dialog-list').getByText('ixl.com').count())) {
    await parent.fill('#sites-dialog-host', 'ixl.com'); await settle(parent);
    await parent.locator('#sites-dialog-tags label', { hasText: 'Learning' }).click(); await settle(parent);
    await shot(parent, 'parent-sites-typed');
    await parent.click('#sites-dialog-add'); await parent.waitForTimeout(1500);
  }
  await shot(parent, 'parent-sites');
}

if (phase === 'all' || phase === 'kid') {
  const kid = await open(t.kid_token, '/home');
  await kid.waitForSelector('.phx-connected');
  const openPlanner = async () => {
    await kid.click('[data-role="screen-planner-indicator"]'); await kid.waitForTimeout(2000);
    const intro = kid.locator('[data-role="screen-intro-continue"]');
    if (await intro.count()) { await intro.click(); await settle(kid); }
  };
  if (!(await kid.getByText(NAME).count())) {
    await shot(kid, 'kid-home-before');
    await openPlanner();
    await kid.fill('input[name="name"]', NAME); await settle(kid);
    await kid.click('[data-role="screen-type"]'); await settle(kid);
    await shot(kid, 'kid-type-menu');
    await kid.click('[data-role="screen-type-menu"] [data-type="browse"]'); await settle(kid);
    await kid.click('[data-role="screen-purpose"] [data-purpose="fun"]'); await settle(kid);
    await shot(kid, 'kid-plan-fun');          // what fun would cost, for comparison (not added)
    await kid.click('[data-role="screen-purpose"] [data-purpose="learning"]'); await settle(kid);
    await kid.selectOption('select[name="start"]', { label: '4:00 PM' }); await settle(kid);
    await kid.selectOption('select[name="minutes"]', { label: '1 hr' }).catch(async () => {
      console.log('minutes options', await kid.$$eval('select[name="minutes"] option', (os) => os.map((o) => o.textContent.trim())));
      throw new Error('no 1 hr option');
    });
    await settle(kid);
    await shot(kid, 'kid-plan-learning');
    await kid.click('[data-role="screen-submit"]'); await kid.waitForTimeout(2000);
    await shot(kid, 'kid-added');
    await go(kid, '/home');
  }
  await shot(kid, 'kid-home-after');          // fun chip still 0/45 min
  await openPlanner();
  await shot(kid, 'kid-plan-after');

  // Start the learning sitting as the iOS app does, then open its browser home.
  const today = await (await fetch(`${base}/api/screen/today`, { headers: { authorization: `Bearer ${t.kid_token}` } })).json();
  console.log('today', JSON.stringify(today));
  const item = today.items.find((i) => i.label === NAME) || today.items.find((i) => i.kind === 'learning' && !i.type);
  const res = await fetch(`${base}/api/screen/sittings`, { method: 'POST', headers: { authorization: `Bearer ${t.kid_token}`, 'content-type': 'application/json' }, body: JSON.stringify({ task_id: item.task_id, device_id: 'demo-ipad' }) });
  console.log('sitting', res.status, await res.text());
  await go(kid, '/browser/home');
  await shot(kid, 'kid-browser-home');
  await go(kid, '/home');
  await shot(kid, 'kid-home-sitting');        // fun chip while the learning sitting runs
}
await browser.close();
