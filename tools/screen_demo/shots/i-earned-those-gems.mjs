// Short #3 "I Earned Those Gems": the parent's gem card + "Adjust rules" dialog (Balanced, 1 gem = 5 min), kid Home (24 gems),
// the planner's gem cost for 30 min of Vantee YouTube starting now, then "Start screen time" for real (charges 6 gems) and Home
// again (18 gems). Re-run: seed.exs again first (it resets the balance to 24; a family that already started shows 30/45).
// Before: seed.exs OUT.json gems. (A "Today's Reward" challenge card was tried: a plain seeded quest/task never showed on the kid's Home, so it was dropped.)
import { t, browser, open, go, shot, settle } from '../lib.mjs';

const parent = await open(t.parent_token, '/family/screen');
await shot(parent, 'parent-screen');
await parent.click('#screen-adjust-rules'); await settle(parent);
await shot(parent, 'parent-rules');

const kid = await open(t.kid_token, '/home');
await shot(kid, 'kid-home');
await kid.click('[data-role="screen-planner-indicator"]'); await settle(kid);
const intro = kid.locator('[data-role="screen-intro-continue"]');
if (await intro.count()) { await shot(kid, 'kid-intro'); await intro.click(); await settle(kid); }
await kid.getByRole('button', { name: 'Entertainment' }).click(); await settle(kid);
await kid.click('[data-role="screen-type"]'); await settle(kid);
await shot(kid, 'kid-type-menu');
await kid.click('[data-role="screen-type-menu"] [data-type="youtube"]'); await settle(kid);
await kid.selectOption('select[name="minutes"]', { label: '30 min' }); await settle(kid);
await shot(kid, 'kid-plan-gems');
await kid.click('[data-role="screen-submit"]'); await kid.waitForTimeout(4000);
await shot(kid, 'kid-started');
await go(kid, '/home');
await shot(kid, 'kid-home-after');
await browser.close();
