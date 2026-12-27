#!/usr/bin/env node
// The covers (`<slug>-thumb` stills, 1280×720) of many videos from ONE bundle and ONE browser.
//   node thumbs.mjs --out DIR <slug> <slug> …     -> DIR/<slug>.jpg (one already there is skipped, so a rerun resumes)
// Same still as render.sh's poster.jpg. About 20 slugs a call; run a few calls side by side for hundreds.
// A failed cover is printed as "FAILED <slug>: …" and the rest go on; the exit code is then 1.
import { bundle } from '@remotion/bundler';
import { getCompositions, openBrowser, renderStill } from '@remotion/renderer';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { vntOnlyOverride } from './vnt-only.mjs';

const [flag, dir, ...all] = process.argv.slice(2);
if (flag !== '--out' || !dir || !all.length) { console.error('usage: node thumbs.mjs --out DIR <slug> …'); process.exit(2); }
const out = path.resolve(dir); // before the chdir below
const root = path.dirname(new URL(import.meta.url).pathname);
process.chdir(root); // Remotion finds its Chrome relative to the cwd
fs.mkdirSync(out, { recursive: true });
const slugs = all.filter((s) => !fs.existsSync(path.join(out, `${s}.jpg`)));
if (!slugs.length) process.exit(0);

let bundleDir = fs.mkdtempSync(path.join(os.tmpdir(), 'remotion-webpack-bundle-'));
let browser = null;
const cleanup = async () => {
  await browser?.close({ silent: true }).catch(() => {});
  browser = null;
  if (bundleDir) fs.rmSync(bundleDir, { recursive: true, force: true });
  bundleDir = null;
};
for (const sig of ['SIGINT', 'SIGTERM', 'SIGHUP']) process.on(sig, () => cleanup().finally(() => process.exit(130)));

try {
  const t0 = Date.now();
  const serveUrl = await bundle({
    entryPoint: path.join(root, 'src/index.ts'), outDir: bundleDir, publicDir: path.join(root, 'public'),
    symlinkPublicDir: true, // never copy the public folder
    webpackOverride: vntOnlyOverride(slugs),
    enableCaching: false, // a batch's bundle is never reused
  });
  const t1 = Date.now();
  browser = await openBrowser('chrome', { chromiumOptions: { gl: 'swiftshader' } });
  const comps = new Map((await getCompositions(serveUrl, { puppeteerInstance: browser })).map((c) => [c.id, c]));
  for (const s of slugs) {
    try {
      const composition = comps.get(`${s}-thumb`);
      if (!composition) throw new Error('no Thumb export');
      const tmp = path.join(out, `.${s}.part.jpg`);
      await renderStill({ serveUrl, composition, output: tmp, imageFormat: 'jpeg', jpegQuality: 92, puppeteerInstance: browser });
      fs.renameSync(tmp, path.join(out, `${s}.jpg`)); // a killed run never leaves half a cover
    } catch (e) {
      console.log(`FAILED ${s}: ${String(e?.message || e).split('\n')[0]}`);
      process.exitCode = 1;
    }
  }
  console.log(`${slugs.length} covers: bundle ${((t1 - t0) / 1000).toFixed(0)} s, stills ${((Date.now() - t1) / 1000).toFixed(0)} s`);
} catch (e) {
  console.error(String(e?.stack || e));
  process.exitCode = 1;
} finally {
  await cleanup();
}
