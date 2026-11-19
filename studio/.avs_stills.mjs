import {createRequire} from 'module';
import fs from 'fs';
const require = createRequire('/home/brad/code/vnt_video/studio/package.json');
const {bundle} = require('@remotion/bundler');
const {renderStill, selectComposition} = require('@remotion/renderer');
const slug='2026-11-11-area-volume-scaling';
const only = process.argv[2] && process.argv[2]!=='all' ? process.argv[2].split(',') : null;
const frac = parseFloat(process.argv[3]||'0.88');
const out='/tmp/claude-1000/-home-brad-code-vnt-video/8e07c38d-b737-4d3e-a749-c655cdd0d4a5/scratchpad/avs_stills';
fs.mkdirSync(out,{recursive:true});
const tl=JSON.parse(fs.readFileSync(`/home/brad/code/vnt_video/studio/public/${slug}/timeline.json`));
const serveUrl = await bundle({entryPoint:'/home/brad/code/vnt_video/studio/src/index.ts', publicDir:'/home/brad/code/vnt_video/studio/public'});
const comp = await selectComposition({serveUrl, id:slug, inputProps:{}});
for (const s of tl.scenes) { if (only && !only.includes(s.id)) continue;
  let i=0; for (const l of s.lines) { const frame=s.from+l.from+Math.round(l.frames*frac);
    await renderStill({composition:comp, serveUrl, frame, output:`${out}/${s.id}-${i++}.jpg`, scale:0.5, imageFormat:'jpeg', chromiumOptions:{gl:'swiftshader'}}); } }
console.log('done');
