// Review notebook (错题本): kid Leo's list (/my_goals/:id/tricky -> notebook.png) and one missed question with the
// Quiz Challenge app focused on it (/my_goals/:id/tricky/:bank/:qid -> notebook-question.png). Run after review-notebook.exs.
//   cd /home/brad/code/vnt/assets && node /home/brad/code/vnt_video/tools/screen_demo/shots/review-notebook.mjs TOKENS.json OUT_DIR
import { t, browser, open, shot, settle } from '../lib.mjs';

const list = `/my_goals/${t.plan_id}/tricky`;
// No spinner, fonts in, every \( … \) typeset (math_text renders KaTeX client-side).
const ready = (p, root) => p.waitForFunction((sel) => {
  const el = document.querySelector(sel);
  return el && !el.innerText.includes('\\(') && !document.querySelector('.animate-spin') && document.fonts.status === 'loaded';
}, root, { timeout: 60000 });

let p = await open(t.kid_token, list);
if (!new URL(p.url()).pathname.endsWith('/tricky')) throw new Error(`redirected to ${p.url()}`);
await ready(p, '#tricky-list');
const rows = await p.locator("a[data-role='tricky-row']").count();
if (rows < 5) throw new Error(`only ${rows} rows`);
await settle(p);
await shot(p, 'notebook');

p = await open(t.kid_token, `${list}/${t.bank_hash}/${t.question_id}`);
if (!p.url().includes(t.question_id)) throw new Error(`redirected to ${p.url()}`);
const f = p.frameLocator('.mini-app-runner iframe').first();
await f.locator('[data-qz-try-again]').first().waitFor({ state: 'visible', timeout: 60000 });
await ready(p, '#tricky-question');
await f.locator('body').evaluate(() => document.fonts.ready);
await p.waitForTimeout(2500); // iframe resize + KaTeX inside the app
await shot(p, 'notebook-question');
await browser.close();
