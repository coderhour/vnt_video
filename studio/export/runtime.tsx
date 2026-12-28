// Shared runtime of the split vnt export (build.mjs --runtime): every library a video imports, loaded once per page
// and cached across videos. A video bundle (video.tsx) reads its libraries from window.VntVideoRuntime.require(id),
// so React, Remotion, KaTeX and the fonts ship once instead of in each of 2000+ bundles. Modules load lazily on
// first require (the KaTeX stylesheet is injected only when a video uses KaTeX).
import { makePlayer } from './player';

/* eslint-disable @typescript-eslint/no-require-imports */
const modules: Record<string, () => unknown> = {
  react: () => require('react'),
  'react/jsx-runtime': () => require('react/jsx-runtime'),
  'react-dom': () => require('react-dom'),
  'react-dom/client': () => require('react-dom/client'),
  remotion: () => require('remotion'), // the shim (build.mjs)
  katex: () => require('katex'),
  'katex/dist/katex.min.css': () => require('katex/dist/katex.min.css'),
  '@remotion/google-fonts/Nunito': () => require('@remotion/google-fonts/Nunito'),
  '@remotion/google-fonts/Pacifico': () => require('@remotion/google-fonts/Pacifico'),
};

const cache = new Map<string, unknown>();
const runtimeRequire = (id: string) => {
  if (!cache.has(id)) {
    const load = modules[id];
    if (!load) throw new Error(`VntVideoRuntime: no module ${id}`);
    cache.set(id, load());
  }
  return cache.get(id);
};

(window as unknown as { VntVideoRuntime: unknown }).VntVideoRuntime = {
  ids: Object.keys(modules),
  require: runtimeRequire,
  makePlayer,
};
