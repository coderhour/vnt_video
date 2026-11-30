// Short #1 "Five More Minutes": parent limits; kid plans 40 of 45 fun minutes of Vantee YouTube at 4:00 PM; "5 min" left.
// Planning is real: on a family that already planned it, it only re-shoots the "after" screens.
import { t, browser, open, reload, shot, settle } from '../lib.mjs';

const parent = await open(t.parent_token, '/family/screen');
await shot(parent, 'parent-screen');

const kid = await open(t.kid_token, '/home');
async function after(p) {  // chip now 40/45; the planner says 5 min left
  await reload(p);
  await shot(p, 'kid-home-after');
  await p.click('[data-role="screen-planner-indicator"]'); await settle(p);
  await p.getByRole('button', { name: 'Entertainment' }).click(); await settle(p);
  await shot(p, 'kid-plan-left');
}
if (await kid.getByText('40/45 min').count()) { await after(kid); await browser.close(); process.exit(0); }
await shot(kid, 'kid-home-before');
await kid.click('[data-role="screen-planner-indicator"]'); await settle(kid);
const intro = kid.locator('[data-role="screen-intro-continue"]');
if (await intro.count()) { await shot(kid, 'kid-intro'); await intro.click(); await settle(kid); }
await kid.getByRole('button', { name: 'Entertainment' }).click(); await settle(kid);
await kid.click('[data-role="screen-type"]'); await settle(kid);
await kid.click('[data-role="screen-type-menu"] [data-type="youtube"]'); await settle(kid);
await kid.selectOption('select[name="start"]', { label: '4:00 PM' }); await settle(kid);
await kid.selectOption('select[name="minutes"]', { label: '40 min' }); await settle(kid);
await shot(kid, 'kid-plan-dialog');
await kid.click('[data-role="screen-submit"]'); await kid.waitForTimeout(2000);
await after(kid);
await browser.close();
