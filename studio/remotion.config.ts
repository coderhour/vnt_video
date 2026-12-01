import { Config } from '@remotion/cli/config';
import webpack from 'webpack';

Config.setVideoImageFormat('jpeg');
Config.setOverwriteOutput(true);
// 'angle' (GPU) sometimes drew a stale copy of a scene into ~70 frames (midpoint-chase-zh 0:54); CPU swiftshader is clean.
Config.setChromiumOpenGlRenderer('swiftshader');
Config.setConcurrency(4);

// VNT_ONLY=<slug> bundles just that video (Composition.tsx + short/Short.tsx) instead of all of them:
// a still then builds one video, not 700+. Root.tsx's require.context patterns are narrowed to ./<slug>/.
const only = process.env.VNT_ONLY;
if (only) {
  Config.overrideWebpackConfig((c) => {
    const esc = only.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
    const plugin = new webpack.ContextReplacementPlugin(/src[\\/]videos$/, (cx: { regExp: RegExp }) => {
      cx.regExp = new RegExp(`^\\./${esc}/(?:.*/)?${cx.regExp.source}`);
    });
    // Remotion keys its webpack cache on the JSON of this config; the slug keeps each narrowed bundle's cache apart.
    return { ...c, name: `vnt-only-${only}`, plugins: [...(c.plugins ?? []), plugin] };
  });
}
