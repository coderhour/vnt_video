// Shared capture helpers for the "Screen Time, Planned" shorts. A shot script (shots/<name>.mjs) imports these:
//   cd /home/brad/code/vnt/assets && node /home/brad/code/vnt_video/tools/screen_demo/shots/<name>.mjs TOKENS.json OUT_DIR [BASE]
// TOKENS.json = seed.exs output; BASE defaults to the local dev server http://localhost:4008.
// open(): signs in like the iPad app (/auth/webview/exchange) at iPad Air landscape (1180x820), 2x pixels, dev pill hidden.
import { createRequire } from 'module';
import { readFileSync, mkdirSync } from 'fs';
import { resolve } from 'path';

const { chromium } = createRequire(resolve(process.cwd(), 'package.json'))('playwright');
const [tokens, out, base = 'http://localhost:4008'] = process.argv.slice(2);
export const t = JSON.parse(readFileSync(tokens, 'utf8'));
mkdirSync(out, { recursive: true });
export const browser = await chromium.launch();
const HIDE = '#dev-pill{display:none!important}';

export const open = async (token, path) => {
  const c = await browser.newContext({ viewport: { width: 1180, height: 820 }, deviceScaleFactor: 2 });
  const p = await c.newPage();
  await p.goto(`${base}/auth/webview/exchange?token=${token}&return_to=${encodeURIComponent(path)}`, { waitUntil: 'networkidle' });
  await p.addStyleTag({ content: HIDE });
  await p.waitForTimeout(1200);
  return p;
};
/** Navigate an open page (keeps the session) and re-hide the dev pill. */
export const go = async (p, path) => { await p.goto(base + path, { waitUntil: 'networkidle' }); await p.addStyleTag({ content: HIDE }); await settle(p); };
export const reload = async (p) => { await p.reload({ waitUntil: 'networkidle' }); await p.addStyleTag({ content: HIDE }); await settle(p); };
export const shot = async (p, name) => { await p.screenshot({ path: `${out}/${name}.png` }); console.log('shot', name); };
export const settle = (p) => p.waitForTimeout(900);
