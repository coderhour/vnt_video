#!/usr/bin/env node
// Many stills of one video from ONE bundle and ONE browser: the fast, disk-safe way to check frames and contact sheets.
//   node stills.mjs <slug> --out DIR [--lines [--at 0.93] [--scenes id,id]] [--frames 10,200] [--comp ID] [--scale 0.5]
//                   [--props JSON] [--sheets]
//   --lines   one still near the end of every narration line (timeline.json), named l000-<scene>-<line>.jpg
//   --frames  explicit frames, named f<frame>.jpg        --comp  composition id (default <slug>; e.g. <slug>-thumb, <slug>-short)
//   --sheets  tile the stills 4 per image (2x2) into DIR/sheet-00.jpg, sheet-01.jpg, … and print their paths
// Run from studio/. Why this exists: hand-written bundle() scripts deep-copied public/ (3.9 GB) into /tmp per run and never
// deleted it (1.5 TB on 2026-12-01). This bundles only <slug> (vnt-only.mjs), symlinks public/, and always deletes its bundle.
// It never prompts: an unknown --comp fails at once (the CLI's prompt hung 84 `remotion still` processes for hours).
import { bundle } from '@remotion/bundler';
import { openBrowser, renderStill, selectComposition } from '@remotion/renderer';
import { execFileSync } from 'node:child_process';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { vntOnlyOverride } from './vnt-only.mjs';

const argv = process.argv.slice(2);
const flag = (name, dflt = null) => { const i = argv.indexOf(`--${name}`); return i < 0 ? dflt : (argv[i + 1] ?? dflt); };
const has = (name) => argv.includes(`--${name}`);
const slug = argv[0];
const outDir = flag('out') && path.resolve(flag('out')); // resolved before the chdir below
if (!slug || slug.startsWith('--') || !outDir) {
  console.error('usage: node stills.mjs <slug> --out DIR [--lines] [--frames a,b] [--comp ID] [--scale 0.5] [--sheets]');
  process.exit(2);
}
const root = path.dirname(new URL(import.meta.url).pathname);
process.chdir(root); // Remotion finds its Chrome (and node_modules/.remotion) relative to the cwd: from elsewhere it downloads another
const compId = flag('comp', slug);
const scale = Number(flag('scale', '0.5'));
const inputProps = JSON.parse(flag('props', '{}'));

// what to render: [file name, frame]
const jobs = [];
for (const f of (flag('frames', '') || '').split(',').filter(Boolean)) jobs.push([`f${f}.jpg`, Number(f)]);
if (has('lines')) {
  const tl = JSON.parse(fs.readFileSync(path.join(root, 'public', slug, 'timeline.json'), 'utf8'));
  const at = Number(flag('at', '0.93'));
  const only = (flag('scenes', '') || '').split(',').filter(Boolean);
  let n = 0;
  for (const s of tl.scenes) {
    s.lines.forEach((l, i) => {
      if (only.length && !only.includes(s.id)) return;
      jobs.push([`l${String(n++).padStart(3, '0')}-${s.id}-${i}.jpg`, s.from + l.from + Math.max(0, Math.floor(l.frames * at) - 1)]);
    });
  }
}
if (!jobs.length) jobs.push(['f0.jpg', 0]);
fs.mkdirSync(outDir, { recursive: true });

// safety net: bundles that killed runs left behind (a killed process never deletes its own)
for (const d of fs.readdirSync(os.tmpdir())) {
  const full = path.join(os.tmpdir(), d);
  try {
    if (d.startsWith('remotion-webpack-bundle-') && Date.now() - fs.statSync(full).mtimeMs > 2 * 3600e3) fs.rmSync(full, { recursive: true, force: true });
  } catch {}
}

let bundleDir = null;
let browser = null;
const cleanup = async () => {
  if (browser) await browser.close({ silent: true }).catch(() => {});
  browser = null;
  if (bundleDir && bundleDir.startsWith(os.tmpdir())) fs.rmSync(bundleDir, { recursive: true, force: true });
  bundleDir = null;
};
for (const sig of ['SIGINT', 'SIGTERM', 'SIGHUP']) process.on(sig, () => cleanup().finally(() => process.exit(130)));

try {
  const t0 = Date.now();
  bundleDir = fs.mkdtempSync(path.join(os.tmpdir(), 'remotion-webpack-bundle-'));
  const serveUrl = await bundle({
    entryPoint: path.join(root, 'src/index.ts'),
    outDir: bundleDir,
    publicDir: path.join(root, 'public'),
    symlinkPublicDir: true, // never copy the 3.9 GB public folder
    webpackOverride: vntOnlyOverride(slug),
    enableCaching: true,
  });
  browser = await openBrowser('chrome', { chromiumOptions: { gl: 'swiftshader' } });
  const composition = await selectComposition({ serveUrl, id: compId, inputProps, puppeteerInstance: browser });
  for (const [name, frame] of jobs) {
    const f = Math.min(Math.max(0, frame), composition.durationInFrames - 1);
    await renderStill({ serveUrl, composition, frame: f, output: path.join(outDir, name), scale, imageFormat: 'jpeg', jpegQuality: 85, inputProps, puppeteerInstance: browser });
  }
  console.log(`${jobs.length} still(s) of ${compId} in ${outDir} (${((Date.now() - t0) / 1000).toFixed(0)} s)`);
  if (has('sheets')) {
    const files = jobs.map(([n]) => n);
    for (let i = 0; i < files.length; i += 4) {
      const group = files.slice(i, i + 4);
      while (group.length < 4) group.push(group[group.length - 1]); // pad the last sheet by repeating its last still
      const sheet = path.join(outDir, `sheet-${String(i / 4).padStart(2, '0')}.jpg`);
      execFileSync('ffmpeg', ['-y', '-loglevel', 'error', ...group.flatMap((g) => ['-i', path.join(outDir, g)]),
        '-filter_complex', 'xstack=inputs=4:layout=0_0|w0_0|0_h0|w0_h0', sheet]);
      console.log(sheet);
    }
  }
} catch (e) {
  console.error(String(e?.stack || e));
  process.exitCode = 1;
} finally {
  await cleanup();
}
