import { Config } from '@remotion/cli/config';
import { vntOnlyOverride } from './vnt-only.mjs';

Config.setVideoImageFormat('jpeg');
Config.setOverwriteOutput(true);
// 'angle' (GPU) sometimes drew a stale copy of a scene into ~70 frames (midpoint-chase-zh 0:54); CPU swiftshader is clean.
Config.setChromiumOpenGlRenderer('swiftshader');
Config.setConcurrency(4);

// VNT_ONLY=<slug> bundles just that video instead of all of them (vnt-only.mjs, shared with stills.mjs):
// a still then builds one video, not 800+.
const only = process.env.VNT_ONLY;
if (only) Config.overrideWebpackConfig(vntOnlyOverride(only));
