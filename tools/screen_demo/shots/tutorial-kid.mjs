// Child tutorial (2026-11-23-tutorial-kid-daily): Leo of the `product` demo family AFTER product-intro.mjs and after
// 4:00 PM local (his 4:00-4:30 app window has started: 6 gems charged, 25 -> 19). The earlier steps reuse the
// product video's captures (public/2026-11-23-vantee-product-intro/img). Writes OUT/<name>.png (2x) + OUT/boxes.json.
//   cd /home/brad/code/vnt/assets && node …/tutorial-kid.mjs TOKENS.json OUT
import { createRequire } from 'module';
import { readFileSync, writeFileSync, mkdirSync } from 'fs';
import { resolve } from 'path';
const { chromium } = createRequire(resolve(process.cwd(), 'package.json'))('playwright');
const [tokens, out] = process.argv.slice(2);
const t = JSON.parse(readFileSync(tokens, 'utf8'));
mkdirSync(out, { recursive: true });
const base = 'http://localhost:4008';
const UA = 'Mozilla/5.0 (iPad; CPU OS 18_1 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Mobile/15E148 VanteeApp/iOS';
const b = await chromium.launch();
const c = await b.newContext({ viewport: { width: 1180, height: 820 }, deviceScaleFactor: 2, userAgent: UA, hasTouch: true });
await c.addInitScript(() => { window.webkit = { messageHandlers: { vanteeScreen: { postMessage() {} } } }; });
const p = await c.newPage();
const boxes = {};
const shot = async (name, labels) => {
  await p.waitForTimeout(1200);
  await p.addStyleTag({ content: '#dev-pill{display:none!important}' });
  await p.evaluate(() => document.querySelectorAll('body *').forEach((e) => { if (e.children.length < 3 && /^\s*(🐞)?\s*LIVE\s*$/.test(e.textContent || '') && getComputedStyle(e).position === 'fixed') e.style.display = 'none'; }));
  boxes[name] = {};
  for (const l of labels) { const bb = await p.getByText(l).first().boundingBox().catch(() => null); boxes[name][l] = bb && [bb.x, bb.y, bb.width, bb.height].map((v) => Math.round(v * 2)); }
  await p.screenshot({ path: `${out}/${name}.png` });
  console.log(name, JSON.stringify(boxes[name]));
};
await p.goto(`${base}/auth/webview/exchange?token=${t.kid_token}&return_to=/my_day`, { waitUntil: 'networkidle' });
await shot('kid-myday', ['Read for 10 minutes', 'Screen time: apps', 'Fun time', '19']);
writeFileSync(`${out}/boxes.json`, JSON.stringify(boxes, null, 1));
await b.close();
