// node stills.mjs <comp> <outprefix> <props-json> <frame>... : bundle once, render several stills
import { bundle } from '@remotion/bundler';
import { renderStill, selectComposition } from '@remotion/renderer';
const [comp, out, props, ...frames] = process.argv.slice(2);
const serveUrl = await bundle({ entryPoint: process.cwd() + '/src/index.ts' });
const inputProps = JSON.parse(props);
const c = await selectComposition({ serveUrl, id: comp, inputProps });
for (const f of frames) await renderStill({ composition: c, serveUrl, output: `${out}-${f}.jpg`, frame: +f, inputProps, imageFormat: 'jpeg' });
