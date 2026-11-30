// Short #6 "Can I Play Before Homework?" (the `mustdo` family; state from can-i-play-before-homework.exs):
//   cd /home/brad/code/vnt/assets && PHASE=before|after node .../shots/can-i-play-before-homework.mjs TOKENS.json OUT_DIR
// before: the parent's Screen time page with "Must-dos first" off, then turned on in the real UI (a click on the switch);
//         the kid's Home (the "Math homework" must-do open) and the planner refusing fun YouTube "Now" with Vantee's line.
// after (run the .exs `done` phase first): Home with the homework done, and the same fun "Now" plan allowed
//         ("Start screen time" enabled). Nothing is started, so no gems are charged.
import { t, browser, open, settle, shot } from '../lib.mjs';

const phase = process.env.PHASE || 'before';

async function plannerNow(kid, name) {
  await kid.click('[data-role="screen-planner-indicator"]'); await settle(kid);
  const intro = kid.locator('[data-role="screen-intro-continue"]');
  if (await intro.count()) { await shot(kid, 'kid-intro'); await intro.click(); await settle(kid); }
  await kid.getByRole('button', { name: 'Entertainment' }).click(); await settle(kid);
  await kid.click('[data-role="screen-type"]'); await settle(kid);
  await kid.click('[data-role="screen-type-menu"] [data-type="youtube"]'); await settle(kid);
  await kid.selectOption('select[name="start"]', { label: 'Now' }); await settle(kid);
  await kid.selectOption('select[name="minutes"]', { label: '30 min' }); await settle(kid);
  // The form scrolls inside the dialog: bring its last line (Vantee's refusal, if any) into view.
  await kid.locator('[data-role="screen-error"], [data-role="screen-redeem"]').last().evaluate((el) => el.scrollIntoView({ block: 'end' }));
  await settle(kid);
  await shot(kid, name);
  const btn = kid.locator('[data-role="screen-submit"]');
  console.log(name, 'submit disabled:', await btn.isDisabled(), 'text:', (await btn.innerText()).trim(),
    'errors:', JSON.stringify(await kid.locator('[data-role="screen-error"]').allInnerTexts()));
  const r = await btn.boundingBox(); console.log('submit box', JSON.stringify(r));
  const e = await kid.locator('[data-role="screen-error"]').first().boundingBox().catch(() => null); console.log('error box', JSON.stringify(e));
}

if (phase === 'before') {
  const parent = await open(t.parent_token, '/family/screen');
  const sw = parent.locator('#screen-must-dos-first');
  await sw.scrollIntoViewIfNeeded(); await settle(parent);
  if ((await sw.getAttribute('aria-checked')) === 'true') { await sw.click(); await settle(parent); }
  await shot(parent, 'parent-mustdos-off');
  console.log('switch box', JSON.stringify(await sw.boundingBox()), 'note box', JSON.stringify(await parent.locator('#screen-must-dos-note').boundingBox()));
  await sw.click(); await parent.waitForTimeout(1500);
  console.log('aria-checked', await sw.getAttribute('aria-checked'));
  await shot(parent, 'parent-mustdos-on');
}

const kid = await open(t.kid_token, '/home');
// A fresh day opens on the kid's draft "Today's plan"; Leo confirms it ("Looks good"), then Home shows the challenge + chip.
const looks = kid.getByRole('button', { name: /Looks good/ });
if (await looks.count()) { await looks.click(); await kid.waitForTimeout(2500); }
await shot(kid, `kid-home-${phase}`);
const hw = kid.getByText('Math homework').first();
console.log('homework box', JSON.stringify(await hw.boundingBox().catch(() => null)));
await plannerNow(kid, `kid-plan-${phase}`);
await browser.close();
