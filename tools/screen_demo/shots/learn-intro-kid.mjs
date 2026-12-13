// Vantee Learn landing video, Practice beat: kid Leo plays the Quiz Challenge task learn-intro.exs made (5 AMC 8 number
// theory questions; 1 and 3 answered wrong on purpose, answers from vnt's banks), then the app's own review: each missed
// question with "Show how to solve it" open (k-miss1/2[-help]). Used: k-q2 -> explain-a, k-miss2 -> explain-b.
// A task plays once: rerun learn-intro.exs for a new one.
//   cd /home/brad/code/vnt/assets && node …/shots/learn-intro-kid.mjs TOKENS.json OUT
import { createRequire } from 'module';
import { resolve } from 'path';
import { readFileSync, readdirSync } from 'fs';
const { chromium } = createRequire(resolve(process.cwd(), 'package.json'))('playwright');
const [tokens, out] = process.argv.slice(2);
const t = JSON.parse(readFileSync(tokens, 'utf8'));
const WRONG = [1, 3];
const key = s => s.replace(/\\\(.*?\\\)/g, '').replace(/[^a-z]/gi, '').toLowerCase();
const bank = [];
for (const f of readdirSync('../priv/quiz_banks').filter(f => f.startsWith('amc_practice_amc8')))
  for (const q of JSON.parse(readFileSync('../priv/quiz_banks/' + f, 'utf8')).questions) bank.push([key(q.prompt), q.correct_index]);
const answer = k => (bank.find(([b]) => b === k) || bank.find(([b]) => k.length > 20 && (b.startsWith(k) || k.startsWith(b))) || [])[1];
const b = await chromium.launch();
// PHONE=1: iPhone size (430x932 @3x = 1290x2796) for the App Store preview videos; unset = iPad.
const VP = process.env.PHONE ? { width: 430, height: 932 } : { width: 1180, height: 820 };
const c = await b.newContext(process.env.PHONE
  ? { viewport: VP, deviceScaleFactor: 3, hasTouch: true, isMobile: true, userAgent: 'Mozilla/5.0 (iPhone; CPU iPhone OS 18_1 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Mobile/15E148 Safari/604.1' }
  : { viewport: VP, deviceScaleFactor: 2 });
const p = await c.newPage();
const shot = async (name) => { await p.addStyleTag({ content: '#dev-pill{display:none!important}' }).catch(() => {}); await p.waitForTimeout(1500); await p.screenshot({ path: `${out}/${name}.png` }); console.log('shot', name); };
await p.goto(`http://localhost:4008/auth/webview/exchange?token=${t.kid_token}&return_to=${encodeURIComponent(`/tasks/${t.task_id}/execute`)}`, { waitUntil: 'commit', timeout: 90000 });
const f = p.frameLocator('iframe').first();
await f.getByText("Let's start").click({ timeout: 90000 }); await p.waitForTimeout(3000);
await shot('k-q0');
let n = 1;
for (; n <= 10; n++) {
  const q = f.getByText(/Question \d+ of \d+/).first();
  if (!(await q.isVisible().catch(() => false))) break;
  const label = await q.innerText();
  const txt = await f.locator('body').evaluate(b => { const c = b.cloneNode(true); c.querySelectorAll('.katex, svg, img').forEach(e => e.remove()); document.body.append(c); const t = c.innerText; c.remove(); return t; });
  const stem = (txt.split(/\nA\n/)[0].trim().split('\n').filter(l => l.trim()).pop() || '');
  let i = answer(key(stem)); if (i === undefined) console.log('no match', label, stem.slice(0, 60)); i = i ?? 0;
  if (WRONG.includes(n)) i = (i + 1) % 5;
  await f.locator('button:visible').filter({ hasText: new RegExp(`^\\s*${'ABCDE'[i]}\\s`) }).first().click();
  await p.waitForTimeout(800); await shot(`k-q${n}`);
  await f.getByRole('button', { name: /^(Next|Check|Submit|Hand in|Finish|See)/ }).last().click();
  await p.waitForTimeout(2500);
}
await p.waitForTimeout(5000);
await shot('k-review-top');
const top = async (loc) => loc.evaluate(e => { e.scrollIntoView({ block: 'start' }); let n = e; while (n && n.scrollHeight <= n.clientHeight + 2) n = n.parentElement; (n || document.scrollingElement).scrollBy(0, -24); });
for (const k of [0, 1]) {
  const chip = f.getByText('Not yet', { exact: true }).nth(k);
  await top(chip); await p.waitForTimeout(800);
  await shot(`k-miss${k + 1}`);
  await f.getByText('Show how to solve it').first().click(); await p.waitForTimeout(2500);
  await top(chip); await p.waitForTimeout(800);
  await shot(`k-miss${k + 1}-help`);
}
await b.close(); process.exit(0);
