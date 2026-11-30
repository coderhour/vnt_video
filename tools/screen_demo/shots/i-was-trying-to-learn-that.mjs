// Short #7 "I Was Trying to Learn That": Leo plans all 45 fun minutes (Entertainment YouTube "Lego Builds", 6:00 PM, 45 min),
// so the chip reads 45/45 and Entertainment shows 0 min left; then plans "Drawing lesson" as Learning YouTube (4:00 PM, 30 min):
// no gem cost, the fun cap doesn't refuse it, and the chip stays 45/45. Parent side: Art for Kids Hub tagged Learning.
// Planning is real (the planner UI). On a family that already planned it, it only re-shoots the read-only screens.
// The fun item lapses at its planned end (6:45 PM): capture before then.
import { t, browser, open, go, reload, shot, settle } from '../lib.mjs';

const parent = await open(t.parent_token, '/family/screen');
await shot(parent, 'parent-screen');
await go(parent, '/family/screen/videos');
await parent.click('#mode-link'); await settle(parent);
await shot(parent, 'parent-videos');

const kid = await open(t.kid_token, '/home');
const openPlanner = async () => {
  await kid.click('[data-role="screen-planner-indicator"]'); await settle(kid);
  const intro = kid.locator('[data-role="screen-intro-continue"]');
  if (await intro.count()) { await intro.click(); await settle(kid); }
};
const pick = async (purpose, name, start, minutes) => {
  await kid.fill('input[name="name"]', name); await settle(kid);
  await kid.click(`[data-role="screen-purpose"] [data-purpose="${purpose}"]`); await settle(kid);
  await kid.click('[data-role="screen-type"]'); await settle(kid);
  await kid.click('[data-role="screen-type-menu"] [data-type="youtube"]'); await settle(kid);
  await kid.selectOption('select[name="start"]', { label: start }); await settle(kid);
  if (minutes) { await kid.selectOption('select[name="minutes"]', { label: minutes }); await settle(kid); }
};

if (!(await kid.getByText('45/45 min').count())) {
  await shot(kid, 'kid-home-before');
  await openPlanner();
  await pick('fun', 'Lego Builds', '6:00 PM', '45 min');
  await shot(kid, 'kid-plan-fun');
  await kid.click('[data-role="screen-submit"]'); await kid.waitForTimeout(2000);
  await reload(kid);
}
await shot(kid, 'kid-home-full');          // chip 45/45 min
if (!(await kid.getByText('Drawing lesson').count())) {
  await openPlanner();
  await pick('fun', 'Drawing lesson', '4:00 PM');
  await shot(kid, 'kid-plan-fun-none');    // Entertainment: 0 min left, refused
  await kid.click('[data-role="screen-purpose"] [data-purpose="learning"]'); await settle(kid);
  await kid.selectOption('select[name="minutes"]', { label: '30 min' }); await settle(kid);
  await shot(kid, 'kid-plan-learning');    // Learning: no gem block, Add to plan enabled
  await kid.click('[data-role="screen-submit"]'); await kid.waitForTimeout(2000);
  await reload(kid);
}
await shot(kid, 'kid-home-after');         // chip still 45/45 min
await openPlanner();
await shot(kid, 'kid-plan-timeline');      // both items on today's plan
await browser.close();
