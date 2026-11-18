import { useCurrentFrame } from 'remotion';
import { ease, fadeUp } from '../../lib/anim';
import { at, type Scene } from '../../lib/Explainer';
import type { Pt } from '../../lib/grid';
import { Tex } from '../../lib/Tex';
import { C } from '../../lib/theme';
import { Dot, Lbl, ph, type Map } from './parts';
import { ZH_CUES } from './zhcues';

export const F = (f: number, a: number, d = 12) => ease(f, a, d);

/** Frame (scene-relative) where `phrase` is spoken in line i (estimated from character position). */
const cue = (scene: Scene, i: number, phrase: string, short: boolean) => ZH_CUES[`${scene.id}|${i}|${phrase.toLowerCase()}${short ? '|S' : ''}`] ?? phrase;
export const wt = (scene: Scene, i: number, phrase: string, d = 0, short = false) => {
  const t = scene.lines[i].text.replace(/<[^>]*>/g, '');
  phrase = cue(scene, i, phrase, short);
  const k = t.toLowerCase().indexOf(phrase.toLowerCase());
  if (k < 0) throw new Error(`phrase "${phrase}" not in line ${i}: ${t}`);
  return at(scene, i, Math.min(0.97, 0.03 + 0.94 * (k / t.length) + d));
};
/** Same as wt, for the short's scenes. */
export const wtS = (scene: Scene, i: number, phrase: string, d = 0) => wt(scene, i, phrase, d, true);
/** Frame where line i ends. */
export const endOf = (scene: Scene, i: number) => at(scene, i, 1);

const lerp = (a: Pt, b: Pt, t: number): Pt => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t];

/** Line from maths point a to b drawn on to progress p, optional arrow head at the drawn end. */
export const Ln: React.FC<{ m: Map; a: Pt; b: Pt; p?: number; color: string; w?: number; o?: number; dash?: string; arrow?: boolean; head?: number }> = ({ m, a, b, p = 1, color, w = 8, o = 1, dash, arrow, head = 22 }) => {
  if (p <= 0.001 || o <= 0) return null;
  const pa = m(a);
  const pb = lerp(pa, m(b), Math.min(1, p));
  const ang = Math.atan2(pb[1] - pa[1], pb[0] - pa[0]);
  const h = (s: number) => `${pb[0] - head * Math.cos(ang + s)} ${pb[1] - head * Math.sin(ang + s)}`;
  return (
    <g opacity={o} stroke={color} strokeWidth={w} strokeLinecap="round" strokeLinejoin="round" fill="none">
      <line x1={pa[0]} y1={pa[1]} x2={pb[0]} y2={pb[1]} strokeDasharray={dash} />
      {arrow && p > 0.05 && <path d={`M ${h(0.5)} L ${pb[0]} ${pb[1]} L ${h(-0.5)}`} />}
    </g>
  );
};

/** 1-unit light grid over [x0,x1]×[y0,y1], axes (ink) when asked. */
export const GridLines: React.FC<{ m: Map; x0: number; x1: number; y0: number; y1: number; axes?: boolean; o?: number }> = ({ m, x0, x1, y0, y1, axes, o = 1 }) => (
  <g opacity={o}>
    {Array.from({ length: x1 - x0 + 1 }, (_, i) => (
      <line key={`v${i}`} x1={m([x0 + i, y0])[0]} x2={m([x0 + i, y1])[0]} y1={m([x0 + i, y0])[1]} y2={m([x0 + i, y1])[1]} stroke={C.line} strokeWidth={2} />
    ))}
    {Array.from({ length: y1 - y0 + 1 }, (_, i) => (
      <line key={`h${i}`} x1={m([x0, y0 + i])[0]} x2={m([x1, y0 + i])[0]} y1={m([x0, y0 + i])[1]} y2={m([x1, y0 + i])[1]} stroke={C.line} strokeWidth={2} />
    ))}
    {axes && (
      <>
        <line x1={m([x0, 0])[0]} x2={m([x1, 0])[0]} y1={m([0, 0])[1]} y2={m([0, 0])[1]} stroke={C.ink} strokeWidth={3} />
        <line x1={m([0, y0])[0]} x2={m([0, y1])[0]} y1={m([0, y0])[1]} y2={m([0, y1])[1]} stroke={C.ink} strokeWidth={3} />
      </>
    )}
  </g>
);

/** KaTeX centred (or left-anchored) on a pixel point; sits above the SVG layer. */
export const TexAt: React.FC<{ p: Pt; tex: string; size?: number; color?: string; o?: number; anchor?: 'c' | 'l' | 'r'; bg?: boolean }> = ({ p, tex, size = 52, color = C.ink, o = 1, anchor = 'c', bg }) =>
  o <= 0 ? null : (
    <div style={{ position: 'absolute', left: p[0], top: p[1], transform: `translate(${anchor === 'c' ? '-50%' : anchor === 'r' ? '-100%' : '0'}, -50%)`, opacity: o, whiteSpace: 'nowrap', ...(bg && { background: C.bg, borderRadius: 12, padding: '0 8px' }) }}>
      <Tex tex={tex} size={size} color={color} />
    </div>
  );

/** A working row whose parts appear on their words: parts = [tex, frame] (hidden parts keep their room), or `tex(f)` + `start` for nested pieces. */
export const RowT: React.FC<{ x: number; y: number; size?: number; parts?: [string, number][]; tex?: (f: number) => string; start?: number; out?: number; center?: boolean; card?: boolean; sc?: number }> = ({ x, y, size = 72, parts, tex, start, out, center, card, sc = 1 }) => {
  const f = useCurrentFrame();
  const st = parts ? parts[0][1] : (start ?? 0);
  const s = fadeUp(f, st, 10);
  const op = (s.opacity as number) * (out === undefined ? 1 : 1 - ease(f, out, 10));
  if (op <= 0) return null;
  const t = parts ? parts.map(([p, a]) => ph(f >= a, p)).join(' ') : tex!(f);
  return (
    <div style={{ position: 'absolute', left: x, top: y, whiteSpace: 'nowrap', ...s, opacity: op, transformOrigin: center ? 'center' : 'left center', transform: `${s.transform} ${center ? 'translateX(-50%)' : ''} scale(${sc})`, ...(card && { background: C.card, borderRadius: 22, padding: '8px 28px', boxShadow: '0 6px 22px rgba(30,40,80,0.08)' }) }}>
      <Tex tex={t} size={size} />
    </div>
  );
};

const hx = (h: string): [number, number, number] => [parseInt(h.slice(1, 3), 16), parseInt(h.slice(3, 5), 16), parseInt(h.slice(5, 7), 16)];
export const mix = (a: string, b: string, t: number) => {
  const p = hx(a);
  const q = hx(b);
  return `rgb(${p.map((v, i) => Math.round(v + (q[i] - v) * t)).join(',')})`;
};

/** Dot with a soft halo (midpoint M). */
export const MidDot: React.FC<{ p: Pt; color: string; s?: number }> = ({ p, color, s = 1 }) =>
  s <= 0 ? null : (
    <g transform={`translate(${p[0]} ${p[1]}) scale(${s})`}>
      <circle r={30} fill={color} opacity={0.2} />
      <circle r={12} fill={color} />
    </g>
  );

/** Ink point with a label. */
export const Pnt: React.FC<{ p: Pt; label?: string; lp?: Pt; o?: number; color?: string; size?: number; anchor?: 'middle' | 'start' | 'end'; pulseS?: number }> = ({ p, label, lp, o = 1, color = C.ink, size = 48, anchor = 'middle', pulseS = 0 }) =>
  o <= 0 ? null : (
    <>
      {pulseS > 0 && <circle cx={p[0]} cy={p[1]} r={10 + 22 * pulseS} fill={color} opacity={0.25 * (1 - pulseS * 0.4)} />}
      <Dot p={p} color={color} r={10} o={o} />
      {label && lp && <Lbl p={lp} text={label} size={size} o={o} anchor={anchor} />}
    </>
  );

/** Right-angle mark drawn from three maths points: corner c, and one point along each arm. */
export const rightPath = (m: Map, c: Pt, a: Pt, b: Pt, s = 26): string => {
  const pc = m(c);
  const nrm = (q: Pt): Pt => {
    const pq = m(q);
    const l = Math.hypot(pq[0] - pc[0], pq[1] - pc[1]);
    return [(pq[0] - pc[0]) / l, (pq[1] - pc[1]) / l];
  };
  const d1 = nrm(a);
  const d2 = nrm(b);
  const p1: Pt = [pc[0] + d1[0] * s, pc[1] + d1[1] * s];
  const p3: Pt = [pc[0] + d2[0] * s, pc[1] + d2[1] * s];
  const p2: Pt = [p1[0] + d2[0] * s, p1[1] + d2[1] * s];
  return `M ${p1[0]} ${p1[1]} L ${p2[0]} ${p2[1]} L ${p3[0]} ${p3[1]}`;
};
export const RAngle: React.FC<{ m: Map; c: Pt; a: Pt; b: Pt; o?: number; s?: number; color?: string }> = ({ m, c, a, b, o = 1, s = 26, color = C.ink }) =>
  o <= 0 ? null : <path d={rightPath(m, c, a, b, s)} fill="none" stroke={color} strokeWidth={5} opacity={o} />;

/** Red "no" cross / green tick circle used on trap cards. */
export const Dim: React.FC<{ o: number; children: React.ReactNode }> = ({ o, children }) => <g opacity={o}>{children}</g>;
