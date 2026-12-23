// Xiaohongshu YouTube Learning video (2026-12-21-youtube-learning-xhs-zh): the kid's side of a YouTube Learning template.
// Vantee Village "Youtube Learning" tab (scroll positions for a quick montage) → "Science in the Garden — SciShow Kids" detail
// ("20 videos · 20 min/day · any order · quiz") → launched as Leo → the player ("Watch & learn: up to 20 minutes.", every row
// "Ready to watch") → video 1 ended → its quiz (other rows locked) → answered → a 2nd video + quiz → "You have N minutes left"
// and the 20:35 compilation "Doesn't fit today".
// "Ended" = the app's own applyPlayerState(0) (what YouTube's ended event calls); "watching" = progress set to 60% by hand (shot unused).
// State: seed.exs <tokens> ytxhs (fresh family) + youtube-learning-xhs.exs. Run once per fresh family (it launches the challenge).
//   cd /home/brad/code/vnt/assets && node …/shots/youtube-learning-xhs.mjs TOKENS.json OUT
import { t, browser, open, shot, settle } from '../lib.mjs';

const NOBAR = 'html{scrollbar-width:none}::-webkit-scrollbar{display:none}';
const TPL = 'Science in the Garden — SciShow Kids';
const noBar = (p) => p.addStyleTag({ content: NOBAR });

const p = await open(t.kid_token, '/home/templates?category=Youtube+Learning');
await noBar(p); await p.waitForTimeout(3000);
for (const [i, y] of [[1, 0], [2, 560], [3, 1500], [4, 2600]]) {
  await p.evaluate((y) => window.scrollTo(0, y), y); await p.waitForTimeout(2500);
  await shot(p, `village-${i}`);
}
await p.evaluate(() => window.scrollTo(0, 0));
await p.getByText(TPL).first().click(); await p.waitForTimeout(3500); await noBar(p);
await shot(p, 'detail');
await p.getByText('Launch challenge').first().click(); await p.waitForTimeout(2500);
await p.getByText('Continue', { exact: true }).last().click(); await p.waitForTimeout(3000);
await p.getByRole('button', { name: 'Launch challenge' }).last().click(); await p.waitForTimeout(8000);
// (the "is ready!" screen with the challenge code / invite link is not shot: link-like)

const home = await open(t.kid_token, '/home'); await home.waitForTimeout(3000);
const task = await home.locator('[phx-value-task_id]').first().getAttribute('phx-value-task_id');
const k = await open(t.kid_token, `/tasks/${task}/execute`);
await noBar(k); await k.waitForTimeout(12000);
const f = k.frames().find((x) => x.url().includes('sandbox'));
await f.addStyleTag({ content: NOBAR });
const app = (fn, arg) => f.evaluate(([src, a]) => new Function('d', 'a', src)(Alpine.$data(document.querySelector('[x-data]')), a), [fn, arg]);
const toPlaylist = async () => { await k.mouse.move(600, 500); await f.evaluate(() => [...document.querySelectorAll('h2,h3,div')].find((e) => e.textContent.trim() === 'Playlist')?.scrollIntoView({ block: 'start' })); await k.waitForTimeout(1500); };
const toTop = async () => { await f.evaluate(() => window.scrollTo(0, 0)); await k.evaluate(() => window.scrollTo(0, 0)); await k.waitForTimeout(1200); };

await shot(k, 'player');
await toPlaylist(); await shot(k, 'playlist-ready');
await toTop();
// mid-watch: 60% of video 1 (progress the YouTube player would report)
await app('const v = d.videos[d.activeIndex]; d.progress[v.video_id] = Math.round(v.duration * 0.6); d.afterProgressUpdate();');
await k.waitForTimeout(1500); await shot(k, 'watching');

// video 1 ends → its quiz
await app('d.applyPlayerState(0);'); await k.waitForTimeout(6000);
await f.locator('#yl-quiz-submit').scrollIntoViewIfNeeded(); await k.waitForTimeout(800);
await f.getByText('Quick quiz').first().evaluate((e) => e.scrollIntoView({ block: 'start' })); await k.waitForTimeout(1200);
await shot(k, 'quiz');
await f.locator('.yl-q-opt').filter({ hasText: 'segments' }).first().click(); await k.waitForTimeout(1000);
await shot(k, 'quiz-picked');
await f.locator('#yl-quiz-submit').click(); await k.waitForTimeout(3000);
await f.getByText('Quick quiz').first().evaluate((e) => e.scrollIntoView({ block: 'start' })).catch(() => {});
await k.waitForTimeout(1000); await shot(k, 'quiz-done');
await toPlaylist(); await shot(k, 'playlist-after-quiz');

// a 2nd video (6:28, "Make a Calendar of Seeds!"): any order; its quiz answered as it comes
await f.locator('[data-idx="2"]').first().click(); await k.waitForTimeout(4000);
await app('d.applyPlayerState(0);'); await k.waitForTimeout(6000);
await f.evaluate(() => {
  const seen = new Set();
  document.querySelectorAll('.yl-q-opt').forEach((b) => { const q = b.getAttribute('data-q'); if (!seen.has(q) && b.getAttribute('data-c') === '0') { seen.add(q); b.click(); } });
});
await k.waitForTimeout(800);
await f.locator('#yl-quiz-submit').click().catch(() => {}); await k.waitForTimeout(3000);
for (let i = 0; i < 10; i++) { const a = f.locator('.yl-q-ack, #yl-ack-all').first(); if (!(await a.count())) break; await a.click(); await k.waitForTimeout(800); }
await toTop(); await shot(k, 'after-two');
await toPlaylist(); await shot(k, 'playlist-budget');
await k.evaluate(() => window.scrollBy(0, 900)); await k.waitForTimeout(1200); await shot(k, 'playlist-budget-2');
console.log((await f.locator('body').innerText()).slice(0, 1800));
await browser.close();
