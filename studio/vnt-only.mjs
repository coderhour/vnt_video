// VNT_ONLY=<slug>: a webpack override that bundles just that video (Composition.tsx + short/Short.tsx) instead of all
// 800+. Root.tsx's require.context patterns are narrowed to ./<slug>/. Shared by remotion.config.ts (CLI), stills.mjs and thumbs.mjs.
import webpack from 'webpack';

export const vntOnlyOverride = (only) => (c) => {
  const slugs = [].concat(only); // one slug, or several in one bundle (thumbs.mjs)
  const esc = `(?:${slugs.map((s) => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')).join('|')})`;
  const plugin = new webpack.ContextReplacementPlugin(/src[\\/]videos$/, (cx) => {
    cx.regExp = new RegExp(`^\\./${esc}/(?:.*/)?${cx.regExp.source}`);
  });
  // Remotion keys its webpack cache on the JSON of this config; the slug keeps each narrowed bundle's cache apart.
  return { ...c, name: `vnt-only-${slugs[0]}${slugs.length > 1 ? `-and-${slugs.length - 1}` : ''}`, plugins: [...(c.plugins ?? []), plugin] };
};
