// Short #2 "I Just Wanted One Video": the parent's YouTube content page (approved playlists, "1 new video to review"),
// pasting one more video link and adding it, then the kid's side: "One drawing lesson" planned as Learning + Vantee YouTube,
// Start now, and the YouTube Library's video list (only the approved playlist's 7 approved videos).
// State: seed.exs onevideo + shots/i-just-wanted-one-video.exs (real Art for Kids Hub playlists). Adding the link is real
// (vnt resolves it); on a family that already has it, that step is skipped. Each run starts a real Learning sitting.
import { t, browser, open, shot, settle } from '../lib.mjs';

const LINK = 'https://www.youtube.com/watch?v=GfbpU9Y6ltA';  // "How To Draw Funny Popcorn" (Art for Kids Hub)
const listTop = async (p) => {  // scroll so "Approved content (N)" sits near the top of the 1180x820 viewport
  await p.evaluate(() => {
    const h = [...document.querySelectorAll('h2')].find((e) => e.textContent.includes('Approved content'));
    window.scrollBy(0, h.getBoundingClientRect().top - 40);
  });
  await settle(p);
};

const parent = await open(t.parent_token, '/family/screen/videos');
await parent.click('#mode-link'); await settle(parent);
if (!(await parent.getByText('How To Draw Funny Popcorn').count())) {
  await parent.fill('#link-url', LINK); await settle(parent);
  await shot(parent, 'parent-link-pasted');
  await parent.locator('#link-form button[type="submit"]').click(); await parent.waitForTimeout(5000);
  await shot(parent, 'parent-link-added');
}
await listTop(parent);
await shot(parent, 'parent-list');

const kid = await open(t.kid_token, '/home');
await kid.click('[data-role="screen-planner-indicator"]'); await settle(kid);
const intro = kid.locator('[data-role="screen-intro-continue"]');
if (await intro.count()) { await intro.click(); await settle(kid); }
await kid.getByRole('button', { name: 'Learning' }).click(); await settle(kid);
await kid.fill('input[name="name"]', 'One drawing lesson'); await settle(kid);
await shot(kid, 'kid-start-filled');
await kid.click('[data-role="screen-submit"]'); await kid.waitForTimeout(12000);
await shot(kid, 'kid-library');
await browser.close();
