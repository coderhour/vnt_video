// Short #13 "I Didn't Use It All": Leo starts 20 min of Vantee YouTube (4 gems, charged at start), stops after ~8 min,
// and once the item's 20 min (+2 min wrap-up) are over the unused whole gems come back. All real, at real time.
//   PHASE=start  node shots/i-didnt-use-it-all.mjs TOKENS OUT   -> kid-home-before, kid-plan-dialog, clicks "Start screen time",
//                kid-player, keeps the player open WATCH_MIN minutes (default 8), then kid-home-charged (gems after the charge).
//   PHASE=after  node ...                                       -> kid-home-after (after the refund), kid-plan-after.
// Needs i-didnt-use-it-all.exs `fix` first (today's planner crashes on a learning video source).
import { t, browser, open, go, reload, shot, settle } from '../lib.mjs';

const phase = process.env.PHASE || 'start';
const kid = await open(t.kid_token, '/home');
await kid.waitForSelector('.phx-connected');
const planner = async () => {
  await kid.click('[data-role="screen-planner-indicator"]'); await kid.waitForTimeout(2500);
  const intro = kid.locator('[data-role="screen-intro-continue"]');
  if (await intro.count()) { await shot(kid, 'kid-intro'); await intro.click(); await settle(kid); }
  await kid.getByRole('button', { name: 'Entertainment' }).click(); await settle(kid);
};

if (phase === 'start') {
  await shot(kid, 'kid-home-before');
  await planner();
  await kid.click('[data-role="screen-type"]'); await settle(kid);
  await kid.click('[data-role="screen-type-menu"] [data-type="youtube"]'); await settle(kid);
  await kid.selectOption('select[name="minutes"]', { label: '20 min' }); await settle(kid);
  await shot(kid, 'kid-plan-dialog');
  await kid.click('[data-role="screen-submit"]');
  await kid.waitForURL(/\/tasks\/.*\/execute/, { timeout: 30000 }); await kid.waitForTimeout(6000);
  await shot(kid, 'kid-player');
  const min = Number(process.env.WATCH_MIN || 8);
  for (let i = 0; i < min; i++) { await kid.waitForTimeout(60000); console.log('watched', i + 1, 'min'); }
  await shot(kid, 'kid-player-end');
  await go(kid, '/home'); await kid.waitForTimeout(2000);
  await shot(kid, 'kid-home-charged');
} else {
  await shot(kid, 'kid-home-after');
  await planner();
  await shot(kid, 'kid-plan-after');
}
await browser.close();
