// Short #12 "I Planned It Myself": the kid's first "Plan my screen time" — the one-time intro, a free slot picked with
// "Select", their own name for it, Entertainment / Vantee YouTube / start / duration, the gem cost, "Add to plan", then the
// item on the timeline and the Home chip. The intro shows once per kid (opening it marks it seen), so it is shot first;
// on a family that already saw it, the script skips it.
import { t, browser, open, reload, shot, settle } from '../lib.mjs';

const NAME = 'Lego build videos';
const kid = await open(t.kid_token, '/home');
const openPlanner = async () => { await kid.click('[data-role="screen-planner-indicator"]'); await settle(kid); };

if (!(await kid.getByText(NAME).count())) await shot(kid, 'kid-home-before');
await openPlanner();
const intro = kid.locator('[data-role="screen-intro-continue"]');
if (await intro.count()) { await shot(kid, 'kid-intro'); await intro.click(); await settle(kid); }

const gaps = await kid.$$eval('[data-role="screen-timeline"] button[phx-click="select_gap"]', (bs) =>
  bs.map((b) => ({ id: b.id, start: b.getAttribute('phx-value-start'), label: b.innerText.trim(), disabled: b.disabled, r: b.getBoundingClientRect().toJSON() })));
console.log(JSON.stringify(gaps));
await shot(kid, 'kid-plan-open');
if (process.env.EXPLORE) { await browser.close(); process.exit(0); }

// The kid picks a free slot with its "Select" button, then 4:00 PM inside it, names it, Entertainment, 30 min.
await kid.click('[data-role="screen-timeline"] button[phx-click="select_gap"]:not([disabled])'); await settle(kid);
await shot(kid, 'kid-plan-slot');
await kid.fill('input[name="name"]', NAME); await settle(kid);
await kid.getByRole('button', { name: 'Entertainment' }).click(); await settle(kid);
await kid.selectOption('select[name="start"]', { label: '4:00 PM' }); await settle(kid);
await kid.selectOption('select[name="minutes"]', { label: '30 min' }); await settle(kid);
await shot(kid, 'kid-plan-filled');
await kid.click('[data-role="screen-submit"]'); await kid.waitForTimeout(1200);
await shot(kid, 'kid-home-added');
await reload(kid);
await shot(kid, 'kid-home-after');
await openPlanner();
await shot(kid, 'kid-plan-after');
await browser.close();
