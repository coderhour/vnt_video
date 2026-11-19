// Replaces `remotion` for every import except this file's own (see build.mjs). Re-exports the real
// remotion and overrides staticFile so assets resolve under the host-provided assetBase (no network at runtime).
import logo from '../public/brand/logo.svg'; // inlined as a data URI by esbuild's dataurl loader

export * from 'remotion';

let base = '';
let raw = false; // true: local review player (tools/serve.py) serves studio/public as is, .wav included
export const setAssetBase = (b: string, keepWav = false) => {
  base = b.endsWith('/') ? b : `${b}/`;
  raw = keepWav;
};

export const staticFile = (p: string): string => {
  if (p === 'brand/logo.svg') return logo;
  const f = p.replace(/^\/+/, '');
  return base + (raw ? f : f.replace(/\.wav$/, '.mp3'));
};
