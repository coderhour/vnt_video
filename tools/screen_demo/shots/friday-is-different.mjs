// Short #8 "Friday Is Different": the parent's limits (weekday 45 min / weekend 2 hours) on /family/screen, the Edit limits
// dialog, the kid's Home chip (today = a weekday), and (DEFAULT=<friday-default.exs output>) a family that never set it up.
//   cd /home/brad/code/vnt/assets && DEFAULT=default.json node .../shots/friday-is-different.mjs tokens.json OUT
import { readFileSync } from 'fs';
import { t, browser, open, shot, settle } from '../lib.mjs';

const parent = await open(t.parent_token, '/family/screen');
await shot(parent, 'parent-screen');
await parent.click('#screen-limits-edit'); await settle(parent);
await shot(parent, 'parent-limits-dialog');

const kid = await open(t.kid_token, '/home');
await shot(kid, 'kid-home');

if (process.env.DEFAULT) {
  const d = JSON.parse(readFileSync(process.env.DEFAULT, 'utf8'));
  const dp = await open(d.parent_token, '/family/screen');
  await shot(dp, 'default-parent-screen');
  const dk = await open(d.kid_token, '/home');
  await shot(dk, 'default-kid-home');
}
await browser.close();
