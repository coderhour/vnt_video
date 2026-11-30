import { useCurrentFrame } from 'remotion';
import { ease, range } from '../../lib/anim';
import type { Scene } from '../../lib/Explainer';
import { Tex } from '../../lib/Tex';
import { C } from '../../lib/theme';
import SEGS_RAW from './segs.json';


const SEGS = SEGS_RAW as Record<string, number[][]>;

const segsOf = (scene: Scene, i: number) => SEGS[`${scene.id}:${i}`] ?? [[0, scene.lines[i].frames]];

/** Frame (scene-relative) where `needle` starts in line i: its character share mapped onto the voiced parts of the WAV. */
export const W = (scene: Scene, i: number, needle: string, off = 0) => {
  const line = scene.lines[i];
  const t = line.text.replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' ');
  const k = t.toLowerCase().indexOf(needle.toLowerCase());
  if (k < 0) throw new Error(`"${needle}" not in ${scene.id} line ${i}: ${t}`);
  const v = segsOf(scene, i);
  const tot = v.reduce((a, [x, y]) => a + (y - x), 0);
  let rem = (k / t.length) * tot;
  let time = v[v.length - 1][1];
  for (const [x, y] of v) {
    if (rem <= y - x) {
      time = x + rem;
      break;
    }
    rem -= y - x;
  }
  return line.from + Math.round(time) + off;
};
/** Frame where the last voiced part of line i ends (chimes go here). */
export const endV = (scene: Scene, i: number, off = 0) => {
  const v = segsOf(scene, i);
  return scene.lines[i].from + v[v.length - 1][1] + off;
};
/** Frame where voiced part k of line i starts (k < 0 counts from the end): use after a <short pause>. */
export const segAt = (scene: Scene, i: number, k: number, off = 0) => {
  const v = segsOf(scene, i);
  return scene.lines[i].from + v[k < 0 ? v.length + k : k][0] + off;
};

export const Sv: React.FC<{ children: React.ReactNode }> = ({ children }) => (
  <svg width={1920} height={1080} viewBox="0 0 1920 1080" style={{ position: 'absolute', left: 0, top: 0 }}>
    {children}
  </svg>
);

/** SVG group that fades in at a (a < 0 = always) and out at b. */
export const G: React.FC<{ a: number; b?: number; children: React.ReactNode }> = ({ a, b, children }) => {
  const f = useCurrentFrame();
  const o = (a < 0 ? 1 : ease(f, a, 10)) * (b === undefined ? 1 : 1 - ease(f, b, 10));
  if (o < 0.01) return null;
  return <g opacity={o}>{children}</g>;
};
