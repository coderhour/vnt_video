// Replaces `remotion` for every import except this file's own (see build.mjs). Re-exports the real
// remotion and overrides staticFile so assets resolve under the host-provided assetBase (no network at runtime).
import { createElement, forwardRef, type ComponentType } from 'react';
import { Audio as RAudio, Img as RImg, OffthreadVideo as ROffthreadVideo, Video as RVideo } from 'remotion';
import logo from '../public/brand/logo.svg'; // inlined as a data URI by esbuild's dataurl loader

export * from 'remotion';

// Brand.tsx calls getInputProps() at import. Once one Player has mounted, remotion's own version throws for every
// later bundle on the page ("cannot call getInputProps() from a <Player>"), so the 2nd video never loads.
// Hosts only ever pass "{}".
export const getInputProps = (): Record<string, unknown> => ({});

let base = '';
let raw = false; // true: local review player (tools/serve.py) serves studio/public as is, .wav included
export const setAssetBase = (b: string, keepWav = false) => {
  base = b.endsWith('/') ? b : `${b}/`;
  raw = keepWav;
};

// Most videos call staticFile() at module scope (`const CHIME = staticFile(...)`), before mount() sets the base. Such
// a path keeps this mark, and the media components below resolve it when they render.
const EARLY = 'vnt-early:';

export const staticFile = (p: string): string => {
  if (p === 'brand/logo.svg') return logo;
  const f = p.replace(/^\/+/, '');
  if (!base) return EARLY + f;
  return base + (raw ? f : f.replace(/\.wav$/, '.mp3'));
};

const late = <T,>(C: T): T =>
  forwardRef<unknown, { src?: string }>((props, ref) => {
    const src = props.src?.startsWith(EARLY) ? staticFile(props.src.slice(EARLY.length)) : props.src;
    return createElement(C as ComponentType<object>, { ...props, src, ref } as object);
  }) as T;

// These win over the same names in `export *`.
export const Audio = late(RAudio);
export const Img = late(RImg);
export const Video = late(RVideo);
export const OffthreadVideo = late(ROffthreadVideo);
