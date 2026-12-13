// Vantee Learn landing video (2026-12-11-vantee-learn-intro): the signed-out AMC 8 short skill check on local dev
// (Root flags skill_check + anonymous_trial on), current Quiz Challenge app (PlatformSeeder.seed_all first).
// Answers come from vnt's own banks (matched on the stem's words): right except the WRONG question numbers, so the
// report has both "Got it" and "look again" topics and the review has missed questions with their help.
// Signed-out part (Discover + Improve); the Practice beat is learn-intro-kid.mjs. Writes OUT/<name>.png: q1..q10 (+ -picked), then 2360x1640 crops of the report (the IPad size): topics, review-N, path.
//   cd /home/brad/code/vnt/assets && node …/shots/learn-intro.mjs OUT
import { createRequire } from 'module';
import { resolve } from 'path';
import { readFileSync, readdirSync, mkdirSync } from 'fs';
const { chromium } = createRequire(resolve(process.cwd(), 'package.json'))('playwright');
const [out] = process.argv.slice(2);
mkdirSync(out, { recursive: true });
const WRONG = [3, 6, 8];
const key = s => s.replace(/\\\(.*?\\\)/g, '').replace(/[^a-z]/gi, '').toLowerCase();
const bank = [];
for (const f of readdirSync('../priv/quiz_banks').filter(f => f.startsWith('amc_practice_amc8')))
  for (const q of JSON.parse(readFileSync('../priv/quiz_banks/' + f, 'utf8')).questions) bank.push([key(q.prompt), q.correct_index]);
// ponytail: exact words first, then a prefix either way; a stem with no words (all math) falls back to A
const answer = k => (bank.find(([b]) => b === k) || bank.find(([b]) => k.length > 20 && (b.startsWith(k) || k.startsWith(b))) || [])[1];

const b = await chromium.launch();
// PHONE=1: iPhone size (430x932 @3x = 1290x2796) for the App Store preview videos; unset = iPad.
const VP = process.env.PHONE ? { width: 430, height: 932 } : { width: 1180, height: 820 };
const c = await b.newContext(process.env.PHONE
  ? { viewport: VP, deviceScaleFactor: 3, hasTouch: true, isMobile: true, userAgent: 'Mozilla/5.0 (iPhone; CPU iPhone OS 18_1 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Mobile/15E148 Safari/604.1' }
  : { viewport: VP, deviceScaleFactor: 2 });
const p = await c.newPage();
const shot = async (name) => { await p.addStyleTag({ content: '#dev-pill{display:none!important}' }).catch(() => {}); await p.waitForTimeout(1500); await p.screenshot({ path: `${out}/${name}.png` }); console.log('shot', name); };
await p.goto('http://localhost:4008/skill-check/amc8', { waitUntil: 'commit', timeout: 90000 });
await p.waitForSelector('#skill-check-grade-select', { timeout: 60000 }); await p.waitForTimeout(1500);
await p.selectOption('#skill-check-grade-select', { label: 'Grade 6' }); await p.waitForTimeout(800);
await shot('start');
await p.click('#skill-check-start-short');
const f = p.frameLocator('iframe').first();
await f.getByText("Let's start").click({ timeout: 60000 }); await p.waitForTimeout(3000);
for (let n = 1; n <= 10; n++) {
  await f.getByText(`Question ${n} of 10`).waitFor({ timeout: 30000 }); await p.waitForTimeout(1200);
  const txt = await f.locator('body').evaluate(b => { const c = b.cloneNode(true); c.querySelectorAll('.katex, svg, img').forEach(e => e.remove()); document.body.append(c); const t = c.innerText; c.remove(); return t; });
  const stem = (txt.match(new RegExp(`Question ${n} of 10\\n+([\\s\\S]*?)\\n+A\\n`)) || [])[1] || '';
  let i = answer(key(stem));
  if (i === undefined) console.log('no match', n, stem.slice(0, 80));
  i = i ?? 0;
  if (WRONG.includes(n)) i = (i + 1) % 5;
  const L = 'ABCDE'[i];
  await shot(`q${n}`);
  await f.locator('button:visible').filter({ hasText: new RegExp(`^\\s*${L}\\s`) }).first().click();
  await p.waitForTimeout(600);
  await shot(`q${n}-picked`);
  await f.getByRole('button', { name: /^(Next|Hand in|Finish|See)/ }).last().click();
  await p.waitForTimeout(2500);
}
await p.waitForURL(/report/, { timeout: 60000 }); await p.waitForTimeout(4000);
await p.addStyleTag({ content: '#dev-pill{display:none!important}' }).catch(() => {});
await p.screenshot({ path: `${out}/report-full.png`, fullPage: true });
// One screen (VP: iPad 1180x820 or iPhone 430x932 CSS px) from the top of the element holding `text`, 24 px above it.
const crop = async (name, loc) => {
  const bb = await loc.first().boundingBox(); const y = Math.max(0, bb.y + (await p.evaluate(() => scrollY)) - 24);
  await p.screenshot({ path: `${out}/${name}.png`, fullPage: true, clip: { x: 0, y, ...VP } }); console.log('crop', name, Math.round(y));
};
await crop('snapshot', p.getByText('You got', { exact: false }));
await crop('reach', p.getByText('Points within reach'));
await crop('path', p.getByText('Your personalized AMC 8 preparation path'));
await crop('topics', p.getByRole('heading', { name: 'Topics', exact: true }).or(p.getByText('Topics', { exact: true }).last()));
await crop('review', p.getByText('Questions to look at again'));
for (const n of WRONG) await crop(`review-${n}`, p.getByText(`Question ${n}`, { exact: true }));
await b.close();
