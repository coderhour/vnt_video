// Short #9 "Look What I Made": parent's Videos page (Origami for Kids tagged Learning, look-what-i-made.exs), then Leo
// plans "Origami frog" as YouTube at 4:00 PM, 30 min: first with Entertainment (the gem cost box), then Learning (no gem
// box), Add to plan; Home chip stays 0/45; the item on today's timeline. Planning is real (the planner UI).
// On a family that already planned it, only the read-only screens are re-shot. Plan before 4:00 PM Pacific.
import { t, browser, open, go, reload, shot, settle } from '../lib.mjs';

const NAME = 'Origami frog';
const parent = await open(t.parent_token, '/family/screen');
await shot(parent, 'parent-screen');
await go(parent, '/family/screen/videos');
await parent.click('#mode-link'); await settle(parent);
await parent.getByText('Origami for Kids').first().scrollIntoViewIfNeeded();
await parent.evaluate(() => window.scrollBy(0, 300)); await settle(parent);
await shot(parent, 'parent-videos');      // Origami for Kids · Playlist · 1 video · Learning

const kid = await open(t.kid_token, '/home');
const openPlanner = async () => {
  await kid.click('[data-role="screen-planner-indicator"]'); await settle(kid);
  const intro = kid.locator('[data-role="screen-intro-continue"]');
  if (await intro.count()) { await intro.click(); await settle(kid); }
};
if (!(await kid.getByText(NAME).count())) {
  await shot(kid, 'kid-home-before');
  await openPlanner();
  await kid.fill('input[name="name"]', NAME); await settle(kid);
  await kid.click('[data-role="screen-purpose"] [data-purpose="fun"]'); await settle(kid);
  await kid.click('[data-role="screen-type"]'); await settle(kid);
  await kid.click('[data-role="screen-type-menu"] [data-type="youtube"]'); await settle(kid);
  await kid.selectOption('select[name="start"]', { label: '4:00 PM' }); await settle(kid);
  await kid.selectOption('select[name="minutes"]', { label: '30 min' }); await settle(kid);
  await shot(kid, 'kid-plan-fun');
  await kid.click('[data-role="screen-purpose"] [data-purpose="learning"]'); await settle(kid);
  await kid.selectOption('select[name="minutes"]', { label: '30 min' }); await settle(kid);
  await shot(kid, 'kid-plan-learning');
  if (process.env.EXPLORE) { await browser.close(); process.exit(0); }
  await kid.click('[data-role="screen-submit"]'); await kid.waitForTimeout(2000);
  await reload(kid);
}
await shot(kid, 'kid-home-after');
await openPlanner();
await shot(kid, 'kid-plan-timeline');
await browser.close();
