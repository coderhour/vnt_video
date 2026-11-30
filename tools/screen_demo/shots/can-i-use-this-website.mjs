// Short #4 "Can I Use This Website?": the parent opens "Allowed websites" on /family/screen (its Edit control opens the
// "Allowlist websites" dialog), types spaceplace.nasa.gov, picks the Learning tag, taps Add, then Done (the card shows it).
// Kid side: Leo plans "Science project" as Learning in Vantee Browser (4:00 PM, 30 min), then /browser/home: the list of
// the family's allowed sites, NASA Space Place among them. Needs the vantee_browser flag (can-i-use-this-website.exs).
// Run the .exs with "reset" first to re-shoot the add. Only Vantee's own screens are captured, never the site itself.
import { t, browser, open, go, reload, shot, settle } from '../lib.mjs';

const HOST = 'spaceplace.nasa.gov';
const parent = await open(t.parent_token, '/family/screen');
await shot(parent, 'parent-screen');
await parent.click('#screen-sites-edit'); await settle(parent);
await shot(parent, 'dialog-open');
if (!(await parent.locator('#sites-dialog-list').getByText(HOST).count())) {
  await parent.fill('#sites-dialog-host', HOST); await settle(parent);
  await parent.locator('#sites-dialog-tags label', { hasText: 'Learning' }).click(); await settle(parent);
  await shot(parent, 'dialog-filled');
  await parent.click('#sites-dialog-add'); await parent.waitForTimeout(1500);
}
await shot(parent, 'dialog-added');
await parent.getByRole('button', { name: 'Done' }).click(); await settle(parent);
await shot(parent, 'parent-screen-after');

const kid = await open(t.kid_token, '/home');
if (!(await kid.getByText('Science project').count())) {
  await kid.click('[data-role="screen-planner-indicator"]'); await settle(kid);
  const intro = kid.locator('[data-role="screen-intro-continue"]');
  if (await intro.count()) { await intro.click(); await settle(kid); }
  await kid.fill('input[name="name"]', 'Science project'); await settle(kid);
  await kid.click('[data-role="screen-purpose"] [data-purpose="learning"]'); await settle(kid);
  await kid.click('[data-role="screen-type"]'); await settle(kid);
  await shot(kid, 'kid-type-menu');
  await kid.click('[data-role="screen-type-menu"] [data-type="browse"]'); await settle(kid);
  await kid.selectOption('select[name="start"]', { label: '4:00 PM' }); await settle(kid);
  await kid.selectOption('select[name="minutes"]', { label: '30 min' }); await settle(kid);
  await shot(kid, 'kid-plan-filled');
  await kid.click('[data-role="screen-submit"]'); await kid.waitForTimeout(2000);
  await reload(kid);
}
await shot(kid, 'kid-home-after');
await kid.click('[data-role="screen-planner-indicator"]'); await settle(kid);
await shot(kid, 'kid-plan-after');
await go(kid, '/browser/home'); await kid.waitForTimeout(1500);
await shot(kid, 'kid-browser-home');
await browser.close();
