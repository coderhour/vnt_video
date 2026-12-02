import { Audio, Sequence, interpolate, staticFile, useCurrentFrame } from 'remotion';
import { clamp, ease, fadeUp, pop } from '../../lib/anim';
import { Explainer, at, type Scene, type SceneComponent, type Timeline } from '../../lib/Explainer';
import { Countdown } from '../../lib/PauseCard';
import { SignOff } from '../../lib/Brand';
import { Tex } from '../../lib/Tex';
import { Confetti, Mark } from '../../lib/ui';
import { C } from '../../lib/theme';
import { ThumbFrame } from '../../lib/Thumb';
import WORDS from './words.json';

export const SLUG = '2026-12-01-corners-meet-crease';
const CHIME = staticFile(`${SLUG}/sfx/fs-541985.mp3`); // Freesound CC0, see sfx/FREESOUND-CREDITS.md
const TICK = staticFile(`${SLUG}/sfx/fs-668355.mp3`);

const T = String.raw;
const INF = 1e9;
const GRN = C.primary;
const OK = C.green;
const VIO = C.violet;
const VT = 'rgba(123, 97, 255, 0.16)';
const AMB = C.amber;
const RED = C.red;
const MET = '#8d9ab3';
const NEU = '#e8eaf1';

type Words = Record<string, [string, number][]>;
const WS = (s: Scene, i: number) => (WORDS as unknown as Words)[`${s.id}:${i}`];

/** Scene-relative frame of a spoken phrase in line i (word timing from the WAV's voiced segments, words.json). */
const wf = (s: Scene, i: number, phrase: string, skip = 0, off = 0, nth = 0) => {
  const ws = WS(s, i);
  const toks = phrase.toLowerCase().split(/\s+/).filter(Boolean);
  let seen = 0;
  for (let k = 0; k + toks.length <= ws.length; k++) {
    if (toks.every((t, j) => ws[k + j][0] === t)) {
      if (seen++ < nth) continue;
      return s.lines[i].from + ws[k + skip][1] + off;
    }
  }
  throw new Error(`phrase "${phrase}" not in line ${i} of ${s.id}`);
};
/** Frames of a run of spoken words in order (other words in between are skipped); `after` = a phrase to start behind. */
const sq = (s: Scene, i: number, words: string, after?: string) => {
  const ws = WS(s, i);
  let cur = 0;
  if (after) {
    const toks = after.toLowerCase().split(/\s+/).filter(Boolean);
    for (let k = 0; k + toks.length <= ws.length; k++) {
      if (toks.every((t, j) => ws[k + j][0] === t)) { cur = k + toks.length; break; }
    }
    if (!cur) throw new Error(`after "${after}" not in line ${i} of ${s.id}`);
  }
  return words.split(' ').map((w) => {
    let k = cur;
    while (k < ws.length && ws[k][0] !== w) k++;
    if (k >= ws.length) throw new Error(`word "${w}" not found in line ${i} of ${s.id}`);
    cur = k + 1;
    return s.lines[i].from + ws[k][1];
  });
};
/** Frame just after the last spoken word of line i (answer chimes go here). */
const lineEnd = (s: Scene, i: number) => {
  const ws = WS(s, i);
  return Math.min(s.lines[i].from + s.lines[i].frames - 4, s.lines[i].from + ws[ws.length - 1][1] + 14);
};

const gc = (s: string | number) => T`\textcolor{#0cc281}{${s}}`;
const vc = (s: string | number) => T`\textcolor{#7b61ff}{${s}}`;
const rc = (s: string | number) => T`\textcolor{#ef4343}{${s}}`;
const W = (t: string) => <span>{t}</span>;

// ---------- building blocks ----------
const Eq: React.FC<{ x: number; y: number; start: number; end?: number; tex: string; size?: number; color?: string; center?: boolean }> = ({
  x, y, start, end = INF, tex, size = 56, color = C.ink, center = false,
}) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, whiteSpace: 'nowrap', transform: `translate(${center ? '-50%' : '0'}, ${(1 - ease(f, start, 12)) * 16}px)`, opacity: ease(f, start, 10) * (1 - ease(f, end - 7, 7)) }}>
      <Tex tex={tex} size={size} color={color} />
    </div>
  );
};

type Part = [string | React.ReactNode, number];
/** Several parts on one baseline, each fading in at its own frame (a total shows only when said). Strings are KaTeX. */
const EqSplit: React.FC<{ x: number; y: number; parts: Part[]; size?: number; center?: boolean; color?: string; lastColor?: string; end?: number }> = ({
  x, y, parts, size = 64, center = false, color = C.ink, lastColor, end = INF,
}) => {
  const f = useCurrentFrame();
  if (f < parts[0][1] || f >= end) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, whiteSpace: 'nowrap', display: 'flex', gap: 12, alignItems: 'center', transform: `translateX(${center ? '-50%' : '0'})`, opacity: 1 - ease(f, end - 7, 7) }}>
      {parts.map(([t, s], i) => (
        <span key={i} style={{ display: 'inline-block', opacity: ease(f, s, 8), transform: `translateY(${(1 - ease(f, s, 10)) * 14}px)`, fontSize: size * 0.78, fontWeight: 800, color: C.ink }}>
          {typeof t === 'string' ? <Tex tex={t} size={size} color={i === parts.length - 1 && lastColor ? lastColor : color} /> : t}
        </span>
      ))}
    </div>
  );
};

const Chip: React.FC<{ x: number; y: number; start: number; end?: number; color: string; size?: number; center?: boolean; soft?: boolean; children: React.ReactNode }> = ({
  x, y, start, end = INF, color, size = 48, center = false, soft = false, children,
}) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  const p = pop(f, start);
  return (
    <div style={{ position: 'absolute', left: x, top: y, transform: `translateX(${center ? '-50%' : '0'}) scale(${p})`, transformOrigin: center ? '50% 50%' : '0 50%', opacity: ease(f, start, 6) * (1 - ease(f, end - 7, 7)), whiteSpace: 'nowrap', display: 'flex', alignItems: 'center', gap: 14,
      background: soft ? '#fff' : color, color: soft ? color : '#fff', border: soft ? `4px solid ${color}` : 'none', borderRadius: 999, padding: '8px 28px', fontSize: size, fontWeight: 900, boxShadow: '0 4px 14px rgba(30,40,80,0.10)' }}>
      {children}
    </div>
  );
};

const Label: React.FC<{ x: number; y: number; start: number; end?: number; size?: number; color?: string; weight?: number; center?: boolean; w?: number; children: React.ReactNode }> = ({
  x, y, start, end = INF, size = 48, color = C.ink, weight = 800, center = true, w, children,
}) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, transform: `translateX(${center ? '-50%' : '0'})`, whiteSpace: w ? 'normal' : 'nowrap', lineHeight: 1.2, fontSize: size, fontWeight: weight, color, opacity: ease(f, start, 10) * (1 - ease(f, end - 7, 7)) }}>{children}</div>
  );
};

const Strike: React.FC<{ x: number; y: number; w: number; start: number; end?: number }> = ({ x, y, w, start, end = INF }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  return <div style={{ position: 'absolute', left: x, top: y, width: w * ease(f, start, 12), height: 10, borderRadius: 5, background: RED, transform: 'rotate(-2deg)', transformOrigin: '0 50%' }} />;
};

const Card: React.FC<{ x: number; y: number; w: number; h: number; start: number; end?: number; color?: string }> = ({ x, y, w, h, start, end = INF, color = RED }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  return <div style={{ position: 'absolute', left: x, top: y, width: w, height: h, boxSizing: 'border-box', background: '#fff', border: `6px solid ${color}`, borderRadius: 30, boxShadow: '0 6px 24px rgba(30,40,80,0.08)', opacity: ease(f, start, 8) * (1 - ease(f, end - 7, 7)) }} />;
};

/** A group that fades in at `from` and out at `to`. */
const Win: React.FC<{ from?: number; to?: number; children: React.ReactNode }> = ({ from = 0, to = INF, children }) => {
  const f = useCurrentFrame();
  if (f < from - 1 || f >= to) return null;
  const o = ease(f, from, 10) * (1 - ease(f, to - 8, 8));
  return <div style={{ position: 'absolute', inset: 0, opacity: o }}>{children}</div>;
};

const Badge: React.FC<{ x: number; y: number; value: string; start: number }> = ({ x, y, value, start }) => {
  const f = useCurrentFrame();
  if (f < start) return null;
  const s = pop(f, start);
  return (
    <div style={{ position: 'absolute', left: x - 120, top: y - 120, width: 240, height: 240, borderRadius: '50%', background: OK, color: '#fff', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: value.length > 2 ? 100 : 120, fontWeight: 900, transform: `scale(${s})`, boxShadow: '0 16px 40px rgba(33, 196, 93, 0.35)' }}>
      {value}
    </div>
  );
};
const Chime: React.FC<{ start: number }> = ({ start }) => (
  <Sequence from={start} durationInFrames={60} layout="none">
    <Audio src={CHIME} volume={0.3} />
  </Sequence>
);


// ---------- svg primitives ----------
type Pt = [number, number];
const BLU = C.blue;
const lerp = (a: number, b: number, t: number) => a + (b - a) * t;
const Svg: React.FC<{ children: React.ReactNode }> = ({ children }) => (
  <svg viewBox="0 0 1920 1080" style={{ position: 'absolute', inset: 0, width: '100%', height: '100%' }}>{children}</svg>
);
const alive = (f: number, s: number, e: number) => f >= s && f < e;
const fo = (f: number, e: number) => 1 - ease(f, e - 7, 7);

/** A line that grows from a to b. */
const Ln: React.FC<{ a: Pt; b: Pt; start: number; end?: number; color?: string; w?: number; dash?: string; dur?: number; op?: number }> = ({ a, b, start, end = INF, color = C.ink, w = 8, dash, dur = 14, op = 1 }) => {
  const f = useCurrentFrame();
  if (!alive(f, start, end)) return null;
  const p = ease(f, start, dur);
  return <line x1={a[0]} y1={a[1]} x2={lerp(a[0], b[0], p)} y2={lerp(a[1], b[1], p)} stroke={color} strokeWidth={w} strokeDasharray={dash} strokeLinecap="round" opacity={op * fo(f, end)} />;
};
/** A polyline that draws itself on (also works dashed). */
const Pl: React.FC<{ pts: Pt[]; start: number; end?: number; color?: string; w?: number; dash?: string; dur?: number; op?: number }> = ({ pts, start, end = INF, color = C.ink, w = 8, dash, dur = 20, op = 1 }) => {
  const f = useCurrentFrame();
  if (!alive(f, start, end)) return null;
  const seg = pts.slice(1).map((p, i) => Math.hypot(p[0] - pts[i][0], p[1] - pts[i][1]));
  const total = seg.reduce((a, b) => a + b, 0);
  let left = ease(f, start, dur) * total;
  const out: Pt[] = [pts[0]];
  for (let i = 0; i < seg.length; i++) {
    if (left >= seg[i]) { out.push(pts[i + 1]); left -= seg[i]; } else { const t = left / seg[i]; out.push([lerp(pts[i][0], pts[i + 1][0], t), lerp(pts[i][1], pts[i + 1][1], t)]); break; }
  }
  return <polyline points={out.map((p) => p.join(',')).join(' ')} fill="none" stroke={color} strokeWidth={w} strokeDasharray={dash} strokeLinecap="round" strokeLinejoin="round" opacity={op * fo(f, end)} />;
};
const Pg: React.FC<{ pts: Pt[]; start: number; end?: number; fill?: string; stroke?: string; w?: number; dash?: string; op?: number }> = ({ pts, start, end = INF, fill = 'none', stroke, w = 8, dash, op = 1 }) => {
  const f = useCurrentFrame();
  if (!alive(f, start, end)) return null;
  return <polygon points={pts.map((p) => p.join(',')).join(' ')} fill={fill} stroke={stroke} strokeWidth={stroke ? w : 0} strokeDasharray={dash} strokeLinejoin="round" opacity={op * ease(f, start, 10) * fo(f, end)} />;
};
const Tx: React.FC<{ x: number; y: number; start: number; end?: number; size?: number; color?: string; anchor?: 'start' | 'middle' | 'end'; weight?: number; pulse?: number; children: React.ReactNode }> = ({ x, y, start, end = INF, size = 48, color = C.ink, anchor = 'middle', weight = 900, pulse = INF, children }) => {
  const f = useCurrentFrame();
  if (!alive(f, start, end)) return null;
  const s = 1 + 0.18 * Math.sin(Math.PI * Math.min(1, Math.max(0, (f - pulse) / 22)));
  return (
    <text x={x} y={y} textAnchor={anchor} dominantBaseline="central" fontSize={size} fontWeight={weight} fill={color} stroke="#fff" strokeWidth={10} paintOrder="stroke" strokeLinejoin="round"
      opacity={ease(f, start, 8) * fo(f, end)} transform={`translate(${x} ${y}) scale(${s}) translate(${-x} ${-y})`}>{children}</text>
  );
};
const Dt: React.FC<{ p: Pt; start: number; end?: number; color: string; r?: number; glow?: boolean }> = ({ p, start, end = INF, color, r = 15, glow = false }) => {
  const f = useCurrentFrame();
  if (!alive(f, start, end)) return null;
  const s = pop(f, start);
  return (
    <g opacity={fo(f, end)}>
      {glow && <circle cx={p[0]} cy={p[1]} r={r + 12 + 9 * Math.sin(f / 5)} fill={color} opacity={0.22} />}
      <circle cx={p[0]} cy={p[1]} r={r * s} fill={color} stroke="#fff" strokeWidth={4} />
    </g>
  );
};
/** Equal-length tick marks across the middle of segment a-b. */
const Tk: React.FC<{ a: Pt; b: Pt; start: number; end?: number; n?: number; color?: string }> = ({ a, b, start, end = INF, n = 1, color = C.ink }) => {
  const f = useCurrentFrame();
  if (!alive(f, start, end)) return null;
  const L = Math.hypot(b[0] - a[0], b[1] - a[1]);
  const d: Pt = [(b[0] - a[0]) / L, (b[1] - a[1]) / L];
  const pp: Pt = [-d[1], d[0]];
  const m: Pt = [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2];
  return (
    <g opacity={ease(f, start, 8) * fo(f, end)} stroke={color} strokeWidth={6} strokeLinecap="round">
      {Array.from({ length: n }, (_, k) => {
        const o = (k - (n - 1) / 2) * 14;
        return <line key={k} x1={m[0] + d[0] * o + pp[0] * 16} y1={m[1] + d[1] * o + pp[1] * 16} x2={m[0] + d[0] * o - pp[0] * 16} y2={m[1] + d[1] * o - pp[1] * 16} />;
      })}
    </g>
  );
};
const Ra: React.FC<{ at: Pt; d1: Pt; d2: Pt; s?: number; start: number; end?: number; color?: string }> = ({ at: o, d1, d2, s = 30, start, end = INF, color = C.ink }) => {
  const f = useCurrentFrame();
  if (!alive(f, start, end)) return null;
  const a: Pt = [o[0] + d1[0] * s, o[1] + d1[1] * s];
  const b: Pt = [a[0] + d2[0] * s, a[1] + d2[1] * s];
  const c: Pt = [o[0] + d2[0] * s, o[1] + d2[1] * s];
  return <polyline points={`${a.join(',')} ${b.join(',')} ${c.join(',')}`} fill="none" stroke={color} strokeWidth={5} opacity={ease(f, start, 8) * fo(f, end)} />;
};

// ---------- the sheet ----------
const OX = 150, OY = 780, U = 42;
const px = (x: number, y: number): Pt => [OX + U * x, OY - U * y];
const P0 = px(0, 0), Q0 = px(16, 12), R0 = px(12.5, 0), S0 = px(3.5, 12), M0 = px(8, 6), B0 = px(16, 0), T0 = px(0, 12);
const DPQ: Pt = [0.8, -0.6]; // unit vector P -> Q on screen
const DCR: Pt = [-0.6, -0.8]; // unit vector R -> S on screen
const STAIR: Pt[] = [px(0, 0), px(4, 0), px(4, 3), px(8, 3), px(8, 6), px(12, 6), px(12, 9), px(16, 9), px(16, 12)];
const CSTEP: Pt[] = [R0, px(9.5, 0), px(9.5, 4), px(6.5, 4), px(6.5, 8), px(3.5, 8), px(3.5, 12)];

/** The to-scale sheet: grid + outline + the 16 and 12 labels. */
const Grid: React.FC<{ start?: number; end?: number; hl12?: string; x0?: number; y0?: number; w?: number; h?: number; step?: number; thick?: number; l1?: string; l2?: string }> = ({
  start = 0, end = INF, hl12, x0 = OX, y0 = OY, w = 672, h = 504, step = U, thick = 4, l1 = '16', l2 = '12',
}) => {
  const f = useCurrentFrame();
  if (!alive(f, start, end)) return null;
  const nx = Math.round(w / step), ny = Math.round(h / step);
  const o = ease(f, start, 14) * fo(f, end);
  return (
    <g opacity={o}>
      <rect x={x0} y={y0 - h} width={w} height={h} fill="#fff" />
      {Array.from({ length: nx + 1 }, (_, i) => <line key={`v${i}`} x1={x0 + i * step} y1={y0} x2={x0 + i * step} y2={y0 - h} stroke={i % thick === 0 ? '#c3c9da' : '#e3e6ee'} strokeWidth={i % thick === 0 ? 3 : 2} />)}
      {Array.from({ length: ny + 1 }, (_, i) => <line key={`h${i}`} x1={x0} y1={y0 - i * step} x2={x0 + w} y2={y0 - i * step} stroke={i % thick === 0 ? '#c3c9da' : '#e3e6ee'} strokeWidth={i % thick === 0 ? 3 : 2} />)}
      <rect x={x0} y={y0 - h} width={w} height={h} fill="none" stroke={C.ink} strokeWidth={8} strokeLinejoin="round" />
      <text x={x0 + w / 2} y={y0 + 36} textAnchor="middle" dominantBaseline="central" fontSize={48} fontWeight={900} fill={C.ink}>{l1}</text>
      <text x={x0 + w + 20} y={y0 - h / 2} textAnchor="start" dominantBaseline="central" fontSize={48} fontWeight={900} fill={hl12 ?? C.ink}>{l2}</text>
    </g>
  );
};
/** P, Q (and optionally R, S, M) letters around the to-scale sheet. */
const Letters: React.FC<{ pq?: boolean; r?: number; s?: number; m?: number; start?: number }> = ({ pq = true, r = INF, s = INF, m = INF, start = 0 }) => (
  <>
    {pq && <Tx x={104} y={812} start={start} color={VIO}>P</Tx>}
    {pq && <Tx x={868} y={238} start={start} color={AMB}>Q</Tx>}
    <Tx x={622} y={750} start={r} color={GRN}>R</Tx>
    <Tx x={S0[0]} y={238} start={s} color={GRN}>S</Tx>
    <Tx x={M0[0] - 38} y={M0[1] - 26} start={m} color={VIO}>M</Tx>
  </>
);
const Crease: React.FC<{ start: number; end?: number; solid?: boolean; w?: number; op?: number; dur?: number }> = ({ start, end, solid, w = 8, op = 1, dur = 16 }) => (
  <Ln a={R0} b={S0} start={start} end={end} color={GRN} w={w} dash={solid ? undefined : '18 14'} op={op} dur={dur} />
);

/** Pre-pause sheet, deliberately NOT to scale (labels say 16 / 12 but it is drawn wide and flat). */
const Off: React.FC<{ x: number; y: number; w: number; h: number; l1?: string; l2?: string; l1At?: number; l2At?: number; arrows?: number[]; letters?: number; op?: number; lop?: number }> = ({
  x, y, w, h, l1 = '16 in', l2 = '12 in', l1At = 0, l2At = 0, arrows = [], letters = INF, op = 1, lop = 1,
}) => {
  const f = useCurrentFrame();
  const P: Pt = [x, y + h], Q: Pt = [x + w, y];
  const C1: Pt = [x + 0.06 * w, y + 0.08 * h];
  const pts: Pt[] = Array.from({ length: 31 }, (_, i) => {
    const t = i / 30;
    return [(1 - t) * (1 - t) * P[0] + 2 * (1 - t) * t * C1[0] + t * t * Q[0], (1 - t) * (1 - t) * P[1] + 2 * (1 - t) * t * C1[1] + t * t * Q[1]] as Pt;
  });
  const as = arrows.filter((a) => a <= f).pop();
  const ap = as === undefined ? 0 : ease(f, as, 30);
  const tip = pts[30], pre = pts[28];
  const L = Math.hypot(tip[0] - pre[0], tip[1] - pre[1]);
  const d: Pt = [(tip[0] - pre[0]) / L, (tip[1] - pre[1]) / L];
  const nrm: Pt = [-d[1], d[0]];
  const pulse = 9 + 7 * Math.sin(f / 5);
  return (
    <g opacity={op}>
      <rect x={x} y={y} width={w} height={h} fill="#fff" stroke={C.ink} strokeWidth={8} rx={6} />
      <text x={x + w / 2} y={y + h + 40} textAnchor="middle" dominantBaseline="central" fontSize={48} fontWeight={900} fill={C.ink} opacity={ease(f, l1At, 10) * lop}>{l1}</text>
      <text x={x + w + 18} y={y + h / 2} textAnchor="start" dominantBaseline="central" fontSize={48} fontWeight={900} fill={C.ink} opacity={ease(f, l2At, 10) * lop}>{l2}</text>
      <circle cx={P[0]} cy={P[1]} r={14 + pulse} fill={VIO} opacity={0.2} />
      <circle cx={Q[0]} cy={Q[1]} r={14 + pulse} fill={AMB} opacity={0.2} />
      <circle cx={P[0]} cy={P[1]} r={14} fill={VIO} stroke="#fff" strokeWidth={4} />
      <circle cx={Q[0]} cy={Q[1]} r={14} fill={AMB} stroke="#fff" strokeWidth={4} />
      {ap > 0 && (
        <g>
          <polyline points={pts.slice(0, Math.max(2, Math.round(ap * 30) + 1)).map((p) => p.join(',')).join(' ')} fill="none" stroke={GRN} strokeWidth={8} strokeDasharray="18 14" strokeLinecap="round" />
          {ap > 0.97 && <polygon points={`${tip[0] + d[0] * 18},${tip[1] + d[1] * 18} ${tip[0] - d[0] * 14 + nrm[0] * 18},${tip[1] - d[1] * 14 + nrm[1] * 18} ${tip[0] - d[0] * 14 - nrm[0] * 18},${tip[1] - d[1] * 14 - nrm[1] * 18}`} fill={GRN} />}
        </g>
      )}
      <text x={x - 34} y={y + h + 30} textAnchor="middle" dominantBaseline="central" fontSize={48} fontWeight={900} fill={VIO} opacity={ease(f, letters, 8)}>P</text>
      <text x={x + w + 34} y={y - 30} textAnchor="middle" dominantBaseline="central" fontSize={48} fontWeight={900} fill={AMB} opacity={ease(f, letters, 8)}>Q</text>
    </g>
  );
};

// ---------- question card (prompt verbatim from the bank) and the choice row ----------
const QCard: React.FC<{ x?: number; y?: number; w: number; sz: number; m1?: number; m2?: number; m3?: number }> = ({ x = 60, y = 130, w, sz, m1 = INF, m2 = INF, m3 = INF }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, boxSizing: 'border-box', background: C.card, borderRadius: 28, padding: '14px 40px', boxShadow: '0 6px 24px rgba(30,40,80,0.08)', fontSize: sz, fontWeight: 700, lineHeight: 1.36, ...fadeUp(f, 0, 8) }}>
      A rectangular sheet of paper is {mk(m1, '16 inches by 12 inches')}. It is folded once so that {mk(m2, 'two opposite corners land on each other')}. {mk(m3, 'How long is the fold line, in inches?')}
    </div>
  );
};
const mk = (on: number, children: React.ReactNode) => (on >= INF ? <span>{children}</span> : <Mark on={on}>{children}</Mark>);
const QVar: React.FC<{ x?: number; y?: number; w: number; sz: number; s2?: number }> = ({ x = 60, y = 130, w, sz, s2 = 0 }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, boxSizing: 'border-box', background: C.card, borderRadius: 28, padding: '14px 40px', boxShadow: '0 6px 24px rgba(30,40,80,0.08)', fontSize: sz, fontWeight: 700, lineHeight: 1.36, ...fadeUp(f, 0, 8) }}>
      A poster is 48 inches by 36 inches.<span style={{ opacity: ease(f, s2, 10) }}> It is folded so that two opposite corners meet. How long is the crease?</span>
    </div>
  );
};
const CH = ['10', '12', '15', '16', '20'];
const ChoiceRow: React.FC<{ x: number; y: number; size: number; pulses?: number[]; greenAt?: number; pulseG?: number; start?: number }> = ({ x, y, size, pulses = [], greenAt = INF, pulseG = INF, start = 0 }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x, top: y, display: 'flex', gap: 22, ...fadeUp(f, start, 8) }}>
      {CH.map((c, i) => {
        const pu = (a: number) => (a >= INF ? 0 : Math.sin(Math.PI * Math.min(1, Math.max(0, (f - a) / 26))));
        const p = Math.max(pu(pulses[i] ?? INF), i === 2 ? pu(pulseG) : 0);
        const green = i === 2 && f >= greenAt;
        const gp = green ? pop(f, greenAt) : 1;
        return (
          <div key={i} style={{ background: green ? OK : C.card, color: green ? '#fff' : C.ink, border: `4px solid ${green ? OK : p > 0.05 ? VIO : 'transparent'}`, borderRadius: 18, padding: '6px 26px', whiteSpace: 'nowrap', fontSize: size, fontWeight: 800, boxShadow: '0 4px 14px rgba(30,40,80,0.08)', transform: `scale(${(1 + 0.1 * p) * Math.min(1.12, gp)})` }}>
            <span style={{ color: green ? '#fff' : C.muted, marginRight: 12 }}>{'ABCDE'[i]}</span>{c}{green ? ' ✓' : ''}
          </div>
        );
      })}
    </div>
  );
};
const Note: React.FC<{ x: number; y: number; w: number; start: number; end?: number; color?: string; size?: number; children: React.ReactNode }> = ({ x, y, w, start, end = INF, color = VIO, size = 48, children }) => {
  const f = useCurrentFrame();
  if (!alive(f, start, end)) return null;
  return <div style={{ position: 'absolute', left: x, top: y, width: w, boxSizing: 'border-box', background: '#fff', border: `5px solid ${color}`, borderRadius: 24, padding: '8px 28px', fontSize: size, fontWeight: 800, lineHeight: 1.25, opacity: ease(f, start, 10) * fo(f, end), transform: `translateY(${(1 - ease(f, start, 12)) * 14}px)` }}>{children}</div>;
};
const X: React.FC<{ x: number; y: number; start: number }> = ({ x, y, start }) => <Tx x={x} y={y} start={start} color={RED} size={64}>✗</Tx>;

// ---------- intro / question / asked / pause ----------
const S1 = { x: 160, y: 520, w: 500, h: 244 }; // the small off-scale sheet below the question card
const Intro: SceneComponent = ({ scene }) => (
  <>
    <Svg><Off x={200} y={300} w={820} h={400} l1At={20} l2At={30} lop={0.6} arrows={[wf(scene, 0, 'folds')]} /></Svg>
    <Chip x={1230} y={470} start={wf(scene, 0, 'how')} color={VIO} size={64}>crease = ?</Chip>
  </>
);

const Question: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const k = ease(f, 0, 26);
  const pulses = ['ten', 'twelve', 'fifteen', 'sixteen', 'twenty'].map((w) => wf(scene, 3, w));
  return (
    <>
      <Svg><Off x={lerp(200, S1.x, k)} y={lerp(300, S1.y, k)} w={lerp(820, S1.w, k)} h={lerp(400, S1.h, k)} lop={lerp(0.6, 1, k)} arrows={[-100, wf(scene, 2, 'fold', 0, 0, 0)]} /></Svg>
      <QCard w={1800} sz={50} m1={wf(scene, 1, 'sixteen')} m2={wf(scene, 2, 'two')} m3={wf(scene, 2, 'how')} />
      <ChoiceRow x={60} y={395} size={54} pulses={pulses} />
      <Chip x={900} y={590} start={0} color={VIO} size={56} soft>crease = ?</Chip>
    </>
  );
};

const Asked: SceneComponent = ({ scene }) => (
  <>
    <Svg><Off x={S1.x} y={S1.y} w={S1.w} h={S1.h} arrows={[-100]} letters={wf(scene, 0, 'p')} /></Svg>
    <QCard w={1800} sz={48} />
    <ChoiceRow x={60} y={385} size={52} />
    <Note x={820} y={560} w={1000} start={wf(scene, 0, 'we')} color={GRN}>Fold: P lands on Q. Find the crease, edge to edge.</Note>
  </>
);

const Pause: SceneComponent = ({ scene }) => (
  <>
    <Svg><Off x={110} y={600} w={340} h={166} arrows={[-100]} letters={0} /></Svg>
    <QCard w={1240} sz={48} y={120} />
    <ChoiceRow x={60} y={470} size={52} />
    <Countdown scene={scene} seconds={5} x={1600} y={590} tick={TICK} />
  </>
);

// ---------- solution 1: the staircase ----------
const arcPt = (t: number): Pt => [lerp(P0[0], Q0[0], t) + DCR[0] * 130 * Math.sin(Math.PI * t), lerp(P0[1], Q0[1], t) + DCR[1] * 130 * Math.sin(Math.PI * t)];
const ARC: Pt[] = Array.from({ length: 31 }, (_, i) => arcPt(i / 30));

const Mirror: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const g = wf(scene, 0, 'mirror', 0, 0, 1);
  const gt = ease(f, g, 44);
  const gp = arcPt(gt);
  const [sixteen, twelve] = [wf(scene, 2, 'sixteen'), wf(scene, 2, 'twelve')];
  const [f1, f2, f3] = sq(scene, 2, 'four four three', 'up');
  const hl = at(scene, 3);
  return (
    <>
      <Svg>
        <Grid start={0} />
        <Crease start={wf(scene, 0, 'crease')} op={0.7} />
        <Dt p={P0} start={4} color={VIO} glow />
        <Dt p={Q0} start={4} color={AMB} glow />
        <Letters />
        <Tx x={430} y={312} start={wf(scene, 0, 'mirror')} color={GRN}>mirror</Tx>
        {f >= g && f < g + 60 && (
          <g opacity={ease(f, g, 6) * fo(f, g + 60)}>
            <Pl pts={ARC} start={g} dur={44} color={VIO} w={5} dash="4 12" />
            <circle cx={gp[0]} cy={gp[1]} r={17} fill="#fff" stroke={VIO} strokeWidth={6} />
          </g>
        )}
        {/* L2: the diagonal, its middle, the square corner */}
        <Ln a={P0} b={Q0} start={wf(scene, 1, 'diagonal')} color={VIO} w={9} dur={22} />
        <Dt p={M0} start={wf(scene, 1, 'm')} color={VIO} r={13} />
        <Tx x={M0[0] - 38} y={M0[1] - 26} start={wf(scene, 1, 'm')} color={VIO}>M</Tx>
        <Tk a={P0} b={M0} start={wf(scene, 1, 'half')} color={VIO} />
        <Tk a={M0} b={Q0} start={wf(scene, 1, 'half')} color={VIO} />
        <Ra at={M0} d1={DPQ} d2={DCR} start={wf(scene, 1, 'square')} />
        {/* L3: the staircase */}
        <Pl pts={STAIR} start={wf(scene, 2, 'four', 0, -4)} dur={80} color={AMB} w={9} />
        <Tx x={234} y={748} start={f2} color={AMB} size={48}>4</Tx>
        <Tx x={350} y={716} start={f3} color={AMB} size={48}>3</Tx>
        {/* L4: the first step is a 3-4-5 triangle */}
        <Pg pts={[P0, STAIR[1], STAIR[2]]} start={hl} fill="rgba(245,159,10,0.22)" />
        <Tx x={234} y={748} start={wf(scene, 3, 'four')} pulse={wf(scene, 3, 'four')} color={AMB}>4</Tx>
        <Tx x={350} y={716} start={wf(scene, 3, 'three')} pulse={wf(scene, 3, 'three')} color={AMB}>3</Tx>
        <Tx x={205} y={684} start={wf(scene, 3, 'five')} pulse={wf(scene, 3, 'five')} color={VIO}>5</Tx>
      </Svg>
      <EqSplit x={960} y={230} parts={[[W('16 across,'), sixteen], [W('12 up'), twelve]]} />
      <EqSplit x={960} y={320} parts={[[W('4 steps of'), f1], [W('4 across,'), f2], [W('3 up'), f3]]} />
      <EqSplit x={960} y={450} parts={[[T`3,`, wf(scene, 3, 'three')], [T`4,`, wf(scene, 3, 'four')], [T`5`, wf(scene, 3, 'five')], [W('triangle'), wf(scene, 3, 'triangle')]]} lastColor={GRN} />
      <EqSplit x={960} y={540} parts={[[W('each step ='), wf(scene, 3, 'each', 0, 0, 1)], [T`5`, wf(scene, 3, 'five', 0, 0, 1)]]} lastColor={VIO} />
    </>
  );
};

/** The shared backdrop of the staircase scenes: grid, diagonal PQ, M and its square corner. */
const Back: React.FC<{ stair?: number; crease?: number; letters?: boolean }> = ({ stair = 0, crease = 0.5, letters = true }) => (
  <>
    <Grid start={0} />
    <Crease start={0} op={crease} dur={1} />
    <Ln a={P0} b={Q0} start={0} color={VIO} w={9} dur={1} />
    <Dt p={M0} start={0} color={VIO} r={13} />
    <Tx x={M0[0] - 38} y={M0[1] - 26} start={0} color={VIO}>M</Tx>
    <Ra at={M0} d1={DPQ} d2={DCR} start={0} />
    {stair > 0 && <Pl pts={STAIR} start={0} dur={1} color={AMB} w={9} op={stair} />}
    {letters && <><Dt p={P0} start={0} color={VIO} /><Dt p={Q0} start={0} color={AMB} /><Letters /></>}
  </>
);

const Turn: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const t0 = wf(scene, 0, 'quarter');
  const rot = 90 * ease(f, t0 + 6, 34);
  const lift = ease(f, t0 - 8, 12) * (1 - ease(f, t0 + 40, 10));
  const snap = wf(scene, 1, 'climbs', 0, -6);
  const tx = 231 * ease(f, snap, 22);
  const rotDone = f >= t0 + 40;
  const [e6, e45] = [wf(scene, 2, 'six'), wf(scene, 2, 'half', 0, 0, 2)];
  const [e8a, e8b] = [wf(scene, 3, 'eight'), wf(scene, 3, 'side')];
  return (
    <>
      <Svg>
        <Back stair={0.35} />
        {/* the copy of one step */}
        {f >= t0 - 8 && (
          <g transform={`translate(${tx} 0)`}>
            <g transform={`rotate(${rot} 318 780)`}>
              <polygon points={[P0, STAIR[1], STAIR[2]].map((p) => p.join(',')).join(' ')} fill="rgba(245,159,10,0.38)" stroke={AMB} strokeWidth={8} strokeLinejoin="round" style={{ filter: `drop-shadow(0 ${10 * lift}px ${10 * lift}px rgba(30,40,80,0.25))` }} />
            </g>
          </g>
        )}
        <Tx x={234} y={748} start={wf(scene, 0, 'four')} end={t0 + 22} color={AMB}>4</Tx>
        <Tx x={350} y={716} start={wf(scene, 0, 'three')} end={t0 + 22} color={AMB}>3</Tx>
        {rotDone && (
          <g transform={`translate(${tx} 0)`}>
            <Tx x={381} y={750} start={wf(scene, 0, 'three', 0, 0, 1)} color={GRN}>3</Tx>
            <Tx x={284} y={696} start={wf(scene, 0, 'four', 0, 0, 1)} color={GRN}>4</Tx>
          </g>
        )}
        {/* L3: the upper half of the crease, 6 up and 4.5 across */}
        <Ln a={M0} b={S0} start={wf(scene, 2, 'half')} color={GRN} w={12} dur={26} />
        <Ln a={M0} b={[486, 276]} start={e6} color={BLU} w={6} dash="12 10" dur={16} />
        <Tx x={540} y={400} start={e6} color={BLU}>6 up</Tx>
        <Tx x={580} y={340} start={wf(scene, 2, 'half', 0, 0, 1)} color={BLU}>1.5 steps</Tx>
        <Ln a={[486, 276]} b={[297, 276]} start={e45} color={BLU} w={9} dur={18} />
        <Tx x={392} y={232} start={e45} color={BLU}>4.5 across</Tx>
        {/* L4: 8 to each side, R and S */}
        <Ln a={M0} b={[150, 528]} start={e8a} color={BLU} w={7} dur={14} />
        <Ln a={M0} b={[822, 528]} start={e8b} color={BLU} w={7} dur={14} />
        <Tx x={318} y={488} start={e8a} color={BLU}>8</Tx>
        <Tx x={654} y={488} start={e8b} color={BLU}>8</Tx>
        <Dt p={R0} start={wf(scene, 3, 'ends')} color={GRN} />
        <Dt p={S0} start={wf(scene, 3, 'ends')} color={GRN} />
      </Svg>
      <EqSplit x={960} y={230} parts={[[W('4 across,'), wf(scene, 0, 'four')], [W('3 up'), wf(scene, 0, 'three')]]} />
      <EqSplit x={960} y={320} color={GRN} parts={[[W('3 across,'), wf(scene, 0, 'three', 0, 0, 1)], [W('4 up'), wf(scene, 0, 'four', 0, 0, 1)]]} lastColor={GRN} />
      <EqSplit x={960} y={430} parts={[[W('crease: up'), wf(scene, 1, 'climbs')], [W('4'), wf(scene, 1, 'four')], [W('for every 3 across'), wf(scene, 1, 'every')]]} />
      <Note x={960} y={560} w={880} start={wf(scene, 3, 'more')} color={GRN}>4.5 &lt; 8: the crease ends on the top and bottom edges</Note>
    </>
  );
};

const Answer1: SceneComponent = ({ scene }) => {
  const end = lineEnd(scene, 2);
  const L3 = at(scene, 2), L4 = at(scene, 3);
  const full = wf(scene, 0, 'full'), tw = wf(scene, 0, 'twelve');
  const cs = wf(scene, 0, 'three', 0, 0, 0);
  const fiveAt = [0, 1, 2].map((k) => wf(scene, 1, 'five') + k * 10);
  const hy: Pt[] = [[650, 668], [528, 455], [396, 332]];
  const lbl: Pt[] = [[515, 696], [376, 548], [263, 360]];
  return (
    <>
      <Svg>
        <Back letters />
        <Ln a={[108, 780]} b={[108, 276]} start={full} color={BLU} w={8} dur={26} />
        <Ln a={[90, 780]} b={[126, 780]} start={full} color={BLU} w={8} dur={4} />
        <Ln a={[90, 276]} b={[126, 276]} start={full + 20} color={BLU} w={8} dur={4} />
        <Tx x={56} y={528} start={tw} color={BLU}>12</Tx>
        <Pl pts={CSTEP} start={cs} dur={60} color={GRN} w={9} />
        {lbl.map((p, k) => <Tx key={k} x={p[0]} y={p[1]} start={wf(scene, 0, 'four') + k * 8} color={GRN}>4</Tx>)}
        {hy.map((p, k) => <Tx key={k} x={p[0]} y={p[1]} start={fiveAt[k]} color={VIO}>5</Tx>)}
        <Crease start={wf(scene, 2, 'fifteen')} solid w={14} dur={14} />
      </Svg>
      <ChoiceRow x={880} y={120} size={48} greenAt={wf(scene, 2, 'fifteen')} start={L3} />
      <EqSplit x={960} y={250} parts={[[W('3 steps'), wf(scene, 0, 'three', 0, 0, 0)], [W('of 4 up'), wf(scene, 0, 'of')]]} />
      <EqSplit x={960} y={340} parts={[[T`3 \text{ steps} \mathrel{\times}`, wf(scene, 1, 'three')], [T`5`, wf(scene, 1, 'five')]]} />
      <EqSplit x={960} y={430} lastColor={OK} parts={[[T`= 15 \text{ in}`, wf(scene, 2, 'fifteen')]]} />
      <Win from={L3} to={L4 + 120}>
        <Confetti x={1620} y={580} start={end} seed={4} />
        <Badge x={1620} y={580} value="15" start={end} />
      </Win>
      <Chime start={end} />
      <Chip x={960} y={540} start={wf(scene, 3, 'when')} color={VIO} size={52}>When to use it</Chip>
      <Label x={960} y={630} center={false} w={520} size={52} start={wf(scene, 3, 'sides')}>Sides make a neat staircase</Label>
      <Label x={960} y={780} center={false} w={520} size={52} color={GRN} start={wf(scene, 3, 'like')}>like 4 across, 3 up</Label>
    </>
  );
};

// ---------- solution 2: the diamond ----------
const DIAMOND: Pt[] = [P0, R0, Q0, S0];
const Back2: React.FC<{ r?: number; s?: number; m?: number; fill?: number; crease?: number; hl12?: string }> = ({ r = 0, s = 0, m = INF, fill = INF, crease = 1, hl12 }) => (
  <>
    <Grid start={0} hl12={hl12} />
    <Pg pts={DIAMOND} start={fill} fill="rgba(33,196,93,0.16)" />
    <Crease start={0} solid dur={1} op={crease} />
    <Dt p={P0} start={0} color={VIO} />
    <Dt p={Q0} start={0} color={AMB} />
    <Letters r={r} s={s} m={m} />
    <Dt p={R0} start={r} color={GRN} />
    <Dt p={S0} start={s} color={GRN} />
  </>
);

const Diamond: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const sw = wf(scene, 2, 'turn');
  const rot = 180 * ease(f, sw, 46);
  const l4 = at(scene, 3);
  const eq1 = wf(scene, 1, 'equals');
  const xs = wf(scene, 1, 'x');
  const q4 = wf(scene, 3, 'four');
  return (
    <>
      <Svg>
        <Back2 r={wf(scene, 0, 'r')} s={wf(scene, 0, 's')} fill={wf(scene, 3, 'diamond')} />
        {/* L2: PR and RQ */}
        <Ln a={P0} b={R0} start={wf(scene, 1, 'p', 0, 0, 1)} end={l4} color={AMB} w={14} dur={14} />
        <Ln a={R0} b={Q0} start={wf(scene, 1, 'q', 0, 0, 1)} end={l4} color={AMB} w={14} dur={14} />
        <Tk a={P0} b={R0} start={wf(scene, 1, 'p', 0, 0, 1)} end={l4} color={AMB} />
        <Tk a={R0} b={Q0} start={wf(scene, 1, 'q', 0, 0, 1)} end={l4} color={AMB} />
        <Tx x={412} y={740} start={xs} color={AMB}>x</Tx>
        <Tx x={712} y={528} start={xs} color={AMB}>x</Tx>
        {/* L3: PS and SQ, then half a turn about M */}
        <Ln a={P0} b={S0} start={wf(scene, 2, 'point')} end={l4} color={BLU} w={14} dur={14} />
        <Ln a={S0} b={Q0} start={wf(scene, 2, 'point')} end={l4} color={BLU} w={14} dur={14} />
        <Tk a={P0} b={S0} start={wf(scene, 2, 'point')} end={l4} n={2} color={BLU} />
        <Tk a={S0} b={Q0} start={wf(scene, 2, 'point')} end={l4} n={2} color={BLU} />
        {alive(f, sw - 4, sw + 90) && (
          <g opacity={ease(f, sw - 4, 8) * fo(f, sw + 90)}>
            <g transform={`rotate(${rot} ${M0[0]} ${M0[1]})`}>
              <rect x={OX} y={OY - 504} width={672} height={504} fill="none" stroke={VIO} strokeWidth={8} strokeDasharray="14 10" />
              <circle cx={P0[0]} cy={P0[1]} r={22} fill={VIO} stroke="#fff" strokeWidth={4} />
              <circle cx={R0[0]} cy={R0[1]} r={22} fill={GRN} stroke="#fff" strokeWidth={4} />
            </g>
          </g>
        )}
        {/* L4: four equal sides */}
        {[[P0, R0], [R0, Q0], [Q0, S0], [S0, P0]].map(([a, b], k) => <Tk key={k} a={a} b={b} start={q4} color={GRN} />)}
        <Tx x={412} y={740} start={l4} color={GRN}>x</Tx>
        <Tx x={712} y={528} start={l4} color={GRN}>x</Tx>
        <Tx x={560} y={236} start={q4 + 4} color={GRN}>x</Tx>
        <Tx x={190} y={528} start={q4 + 8} color={GRN}>x</Tx>
      </Svg>
      <EqSplit x={960} y={230} parts={[[T`PR = RQ = x`, eq1]]} />
      <EqSplit x={960} y={330} parts={[[T`SP = SQ`, wf(scene, 2, 'point')]]} />
      <EqSplit x={960} y={450} lastColor={OK} parts={[[T`PR = RQ = QS = SP = x`, q4]]} />
      <Chip x={960} y={570} start={wf(scene, 3, 'diamond')} color={OK} size={60}>diamond</Chip>
    </>
  );
};

const SolX: SceneComponent = ({ scene }) => {
  const l = (i: number, w: string, n = 0) => wf(scene, i, w, 0, 0, n);
  const e12 = l(3, 'twelve');
  return (
    <>
      <Svg>
        <Back2 r={0} s={0} fill={0} crease={0.7} hl12={VIO} />
        <Pg pts={[R0, B0, Q0]} start={l(0, 'triangle')} fill="rgba(123,97,255,0.2)" stroke={VIO} />
        <Tx x={748} y={820} start={l(0, 'sixteen')} color={VIO}>16 − x</Tx>
        <Tx x={712} y={528} start={l(0, 'x', 1)} color={AMB}>x</Tx>
        <Tx x={412} y={740} start={0} end={e12} color={GRN}>x</Tx>
        <Tx x={412} y={740} start={e12} color={OK} pulse={e12}>12.5</Tx>
      </Svg>
      <EqSplit x={960} y={230} parts={[[T`(16 - x)^2`, l(1, 'sixteen')], [T`{} + 12^2`, l(1, 'twelve')], [T`{} = x^2`, l(1, 'equals')]]} />
      <EqSplit x={960} y={330} parts={[[T`256`, l(2, 'fifty-six')], [T`{} - 32x`, l(2, 'thirty-two')], [T`{} + x^2`, l(2, 'squared')], [T`{} + 144`, l(2, 'forty-four')], [T`{} = x^2`, l(2, 'equals')]]} />
      <EqSplit x={960} y={430} parts={[[T`256 - 32x + \cancel{x^2} + 144 = \cancel{x^2}`, l(3, 'cancels')]]} />
      <EqSplit x={960} y={530} parts={[[T`32x =`, l(3, 'thirty-two')], [T`400`, l(3, 'four')]]} />
      <EqSplit x={960} y={630} lastColor={OK} parts={[[T`x = 12.5`, e12]]} />
    </>
  );
};

const Area: SceneComponent = ({ scene }) => {
  const end = lineEnd(scene, 3);
  const L4 = at(scene, 3), L5 = at(scene, 4);
  const l = (i: number, w: string, n = 0) => wf(scene, i, w, 0, 0, n);
  const f2 = l(1, 'half');
  return (
    <>
      <Svg>
        <Back2 r={0} s={0} fill={0} crease={1} />
        {/* L1: base 12.5 and height 12 */}
        <Ln a={P0} b={R0} start={l(0, 'base')} color={AMB} w={14} dur={14} />
        <Tx x={412} y={740} start={l(0, 'half')} color={AMB}>12.5</Tx>
        <Ln a={[297, 780]} b={S0} start={l(0, 'height')} color={BLU} w={7} dash="12 10" dur={16} />
        <Tx x={335} y={690} start={l(0, 'twelve', 1)} color={BLU}>12</Tx>
        {/* L2: both diagonals */}
        <Ln a={P0} b={Q0} start={f2} color={VIO} w={9} dur={22} />
        <Tx x={668} y={470} start={l(1, 'twenty')} color={VIO}>20</Tx>
      </Svg>
      <ChoiceRow x={880} y={120} size={48} greenAt={0} pulseG={l(3, 'fifteen')} start={0} />
      <EqSplit x={960} y={210} parts={[[T`\text{area} =`, l(0, 'area')], [T`12.5`, l(0, 'half')], [T`{} \times 12 =`, l(0, 'twelve', 1)], [T`150`, l(0, 'fifty')]]} />
      <EqSplit x={960} y={310} parts={[[T`\text{area} = \dfrac{1}{2} \mathrel{\times}`, f2], [T`20`, l(1, 'twenty')], [T`{} \times RS`, l(1, 'twenty', 0, 14)]]} />
      <Chip x={1320} y={440} start={l(1, 'four')} color={VIO} soft>4 steps × 5</Chip>
      <EqSplit x={960} y={530} parts={[[T`10 \times RS =`, l(2, 'ten')], [T`150`, l(2, 'fifty')]]} />
      <EqSplit x={960} y={620} lastColor={OK} parts={[[T`RS = 15`, l(3, 'fifteen')]]} />
      <Win from={L4} to={L5 + 60}>
        <Confetti x={1680} y={590} start={end} seed={6} />
        <Badge x={1680} y={590} value="15" start={end} />
      </Win>
      <Chime start={end} />
      <Note x={960} y={700} w={880} start={l(4, 'when')} color={VIO}>When to use it: no neat staircase? The diamond always works.</Note>
    </>
  );
};

// ---------- traps ----------
const arcAround = (c: Pt, r: number, a0: number, n = 30): Pt[] => Array.from({ length: n + 1 }, (_, i) => [c[0] + r * Math.cos(a0 + (Math.PI * i) / n), c[1] + r * Math.sin(a0 + (Math.PI * i) / n)] as Pt);
const TC = [{ x: 60, y: 125 }, { x: 960, y: 125 }, { x: 60, y: 480 }, { x: 960, y: 480 }];
const TW = 900, TH = 340;
const TCard: React.FC<{ i: number; start: number; vs: number; ve: number; dimAll?: number; big?: React.ReactNode; tag?: React.ReactNode; tagAt: number; numAt: number; num: string; children: (m: (x: number, y: number) => Pt) => React.ReactNode }> = ({ i, start, vs, ve, dimAll = INF, big, tag, tagAt, numAt, num, children }) => {
  const f = useCurrentFrame();
  if (f < start) return null;
  const c = TC[i];
  const op = ease(f, start, 10) * (f >= dimAll ? 0.12 : f >= vs && f < ve ? 1 : 0.4);
  const m = (x: number, y: number): Pt => [c.x + 60 + 18 * x, c.y + 60 + 216 - 18 * y];
  return (
    <>
      <div style={{ position: 'absolute', left: c.x, top: c.y, width: TW, height: TH, boxSizing: 'border-box', background: '#fff', border: `6px solid ${RED}`, borderRadius: 30, boxShadow: '0 6px 24px rgba(30,40,80,0.08)', opacity: op }} />
      <div style={{ position: 'absolute', left: c.x + 420, top: c.y + 24, fontSize: 84, fontWeight: 900, color: RED, opacity: op * ease(f, numAt, 8), lineHeight: 1.1 }}>{num}</div>
      <div style={{ position: 'absolute', left: c.x + 420, top: c.y + 140, width: 450, fontSize: 48, fontWeight: 800, lineHeight: 1.2, opacity: op * ease(f, tagAt, 10) }}>{tag}</div>
      <Svg>
        <g opacity={op}>
          <rect x={m(0, 12)[0]} y={m(0, 12)[1]} width={288} height={216} fill="#fff" stroke={C.ink} strokeWidth={6} />
          <circle cx={m(0, 0)[0]} cy={m(0, 0)[1]} r={11} fill={VIO} />
          <circle cx={m(16, 12)[0]} cy={m(16, 12)[1]} r={11} fill={AMB} />
          <text x={m(0, 0)[0] - 30} y={m(0, 0)[1] + 32} textAnchor="middle" dominantBaseline="central" fontSize={48} fontWeight={900} fill={VIO}>P</text>
          <text x={m(16, 12)[0] + 34} y={m(16, 12)[1] - 30} textAnchor="middle" dominantBaseline="central" fontSize={48} fontWeight={900} fill={AMB}>Q</text>
          {children(m)}
        </g>
      </Svg>
      {big}
    </>
  );
};

const Traps: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const l = (i: number, w: string, n = 0) => wf(scene, i, w, 0, 0, n);
  const a = [0, 1, 2, 3, 4, 5].map((i) => at(scene, i));
  const fin = l(5, 'only');
  const fcx = 520, fcy = 300, fu = 24;
  const fm = (x: number, y: number): Pt => [fcx + fu * x, fcy + 12 * fu - fu * y];
  const fM = fm(8, 6);
  const fb = (t: number): Pt => [lerp(fm(0, 0)[0], fm(16, 12)[0], t) + DCR[0] * 100 * Math.sin(Math.PI * t), lerp(fm(0, 0)[1], fm(16, 12)[1], t) + DCR[1] * 100 * Math.sin(Math.PI * t)];
  const farc: Pt[] = Array.from({ length: 31 }, (_, i) => fb(i / 30));
  const fp = fb(ease(f, fin + 20, 40));
  return (
    <>
      <TCard i={0} start={0} vs={a[0]} ve={a[1]} dimAll={fin} num="20" numAt={l(0, 'twenty')} tagAt={l(0, 'stays')}
        tag={<>P stays <span style={{ color: RED }}>✗</span></>}>
        {(m) => <Ln a={m(0, 0)} b={m(16, 12)} start={l(0, 'diagonal')} color={RED} w={8} dur={16} />}
      </TCard>
      <TCard i={1} start={a[1]} vs={a[1]} ve={a[2]} dimAll={fin} num="10" numAt={l(1, 'ten')} tagAt={l(1, 'crosses')}
        tag="across, not along">
        {(m) => (
          <>
            <Ln a={m(12.5, 0)} b={m(3.5, 12)} start={a[1]} color={GRN} w={7} dur={10} />
            <Ln a={m(0, 0)} b={m(8, 6)} start={l(1, 'half')} color={RED} w={9} dur={16} />
            <Ra at={m(8, 6)} d1={DPQ} d2={DCR} s={16} start={l(1, 'crosses')} />
          </>
        )}
      </TCard>
      <TCard i={2} start={a[2]} vs={a[2]} ve={a[4]} dimAll={fin} num="12" numAt={l(2, 'twelve')} tagAt={l(2, 'left')}
        tag={<>left edge onto right edge{f >= l(3, 'bottom') ? <span style={{ color: RED }}> ✗</span> : null}</>}>
        {(m) => (
          <>
            <Ln a={m(8, 0)} b={m(8, 12)} start={l(2, 'left')} color={RED} w={9} dur={14} />
            <Pl pts={arcAround(m(8, 0), 144, Math.PI)} start={l(3, 'p')} color={RED} w={6} dash="4 12" dur={26} />
            <Tx x={m(16, 0)[0] - 18} y={m(16, 0)[1] - 34} start={l(3, 'bottom')} color={RED} size={56}>✗</Tx>
          </>
        )}
      </TCard>
      <TCard i={3} start={a[4]} vs={a[4]} ve={a[5]} dimAll={fin} num="16" numAt={l(4, 'sixteen')} tagAt={l(4, 'bottom')}
        tag={<>bottom edge onto top{f >= l(5, 'top') ? <span style={{ color: RED }}> ✗</span> : null}</>}>
        {(m) => (
          <>
            <Ln a={m(0, 6)} b={m(16, 6)} start={l(4, 'bottom')} color={RED} w={9} dur={14} />
            <Pl pts={arcAround(m(0, 6), 108, -Math.PI / 2).reverse()} start={l(5, 'p')} color={RED} w={6} dash="4 12" dur={26} />
            <Tx x={m(0, 12)[0] + 30} y={m(0, 12)[1] + 30} start={l(5, 'corner')} color={RED} size={56}>✗</Tx>
          </>
        )}
      </TCard>
      {f >= fin && (
        <>
          <div style={{ position: 'absolute', left: 460, top: 200, width: 1000, height: 520, boxSizing: 'border-box', background: '#fff', border: `7px solid ${OK}`, borderRadius: 34, boxShadow: '0 10px 40px rgba(30,40,80,0.18)', opacity: ease(f, fin, 10) }} />
          <Svg>
            <g opacity={ease(f, fin, 10)}>
              <rect x={fm(0, 12)[0]} y={fm(0, 12)[1]} width={16 * fu} height={12 * fu} fill="#fff" stroke={C.ink} strokeWidth={7} />
              <line x1={fm(12.5, 0)[0]} y1={fm(12.5, 0)[1]} x2={fm(3.5, 12)[0]} y2={fm(3.5, 12)[1]} stroke={OK} strokeWidth={12} strokeLinecap="round" />
              <circle cx={fm(16, 12)[0]} cy={fm(16, 12)[1]} r={13} fill={AMB} />
              <circle cx={fm(0, 0)[0]} cy={fm(0, 0)[1]} r={13} fill={VIO} />
              <text x={fm(0, 0)[0] - 34} y={fm(0, 0)[1] + 34} textAnchor="middle" dominantBaseline="central" fontSize={48} fontWeight={900} fill={VIO}>P</text>
              <text x={fm(16, 12)[0] + 36} y={fm(16, 12)[1] - 30} textAnchor="middle" dominantBaseline="central" fontSize={48} fontWeight={900} fill={AMB}>Q</text>
            </g>
            <Pl pts={farc} start={fin + 20} dur={40} color={VIO} w={6} dash="4 12" />
            {f >= fin + 20 && <circle cx={fp[0]} cy={fp[1]} r={17} fill="#fff" stroke={VIO} strokeWidth={6} opacity={1 - ease(f, fin + 62, 6)} />}
            <Tx x={fm(16, 12)[0] - 40} y={fm(16, 12)[1] + 40} start={fin + 60} color={OK} size={72}>✓</Tx>
          </Svg>
          <div style={{ position: 'absolute', left: 940, top: 300, width: 480, fontSize: 56, fontWeight: 900, lineHeight: 1.2, color: OK, opacity: ease(f, fin + 50, 10) }}>the slanted crease: P lands on Q</div>
        </>
      )}
    </>
  );
};

// ---------- variant ----------
const PV = { x: 160, y: 430, w: 640, h: 304 }; // the poster, off scale (800 : 380)
const Variant: SceneComponent = ({ scene }) => (
  <>
    <Svg><Off x={PV.x} y={PV.y} w={PV.w} h={PV.h} l1="48 in" l2="36 in" l1At={wf(scene, 0, 'forty-eight')} l2At={wf(scene, 0, 'thirty-six')} arrows={[wf(scene, 1, 'corners')]} letters={wf(scene, 1, 'fold')} /></Svg>
    <QVar w={1800} sz={50} s2={at(scene, 1)} />
    <Chip x={1000} y={560} start={wf(scene, 1, 'how')} color={VIO} size={60} soft>crease = ?</Chip>
  </>
);
const Pause2: SceneComponent = ({ scene }) => (
  <>
    <Svg><Off x={PV.x} y={PV.y} w={PV.w} h={PV.h} l1="48 in" l2="36 in" arrows={[-100]} letters={0} /></Svg>
    <QVar w={1800} sz={50} />
    <Countdown scene={scene} seconds={5} x={1500} y={640} tick={TICK} />
  </>
);

// ---------- variant answer: the poster to scale (14 px per inch) ----------
const PSTAIR: Pt[] = Array.from({ length: 12 }, (_, k) => [[OX + 56 * k, OY - 42 * k], [OX + 56 * (k + 1), OY - 42 * k]] as Pt[]).flat().concat([[OX + 672, OY - 504]] as Pt[]);
const PCREASE: Pt[] = [R0, ...Array.from({ length: 9 }, (_, k) => [[R0[0] - 42 * (k + 1), R0[1] - 56 * k], [R0[0] - 42 * (k + 1), R0[1] - 56 * (k + 1)]] as Pt[]).flat()];
const VarAnswer: SceneComponent = ({ scene }) => {
  const end = lineEnd(scene, 3);
  const L5 = at(scene, 4);
  const f = useCurrentFrame();
  const l = (i: number, w: string, n = 0) => wf(scene, i, w, 0, 0, n);
  const gk = ease(f, l(4, 'times'), 40);
  const gs = lerp(1, 3, gk);
  return (
    <>
      <Svg>
        <Grid start={0} w={672} h={504} step={56} thick={1} l1="48" l2="36" />
        <Ln a={P0} b={Q0} start={0} color={VIO} w={7} dur={1} op={0.5} />
        <Dt p={P0} start={0} color={VIO} />
        <Dt p={Q0} start={0} color={AMB} />
        <Letters />
        <Pl pts={PSTAIR} start={l(0, 'twelve')} dur={80} color={AMB} w={8} />
        <Ln a={R0} b={S0} start={at(scene, 1)} color={GRN} w={7} dash="18 14" dur={20} />
        <Pl pts={PCREASE} start={l(1, 'climb')} dur={64} color={GRN} w={8} />
        <Dt p={R0} start={at(scene, 1)} color={GRN} />
        <Dt p={S0} start={at(scene, 1)} color={GRN} />
        <Crease start={l(3, 'forty-five')} solid w={14} />
        {alive(f, l(4, 'sheet') - 4, INF) && (
          <g opacity={ease(f, l(4, 'sheet') - 4, 8)}>
            <g transform={`translate(${OX} ${OY}) scale(${gs}) translate(${-OX} ${-OY})`}>
              <rect x={OX} y={OY - 168} width={224} height={168} fill="rgba(123,97,255,0.12)" stroke={VIO} strokeWidth={4} vectorEffect="non-scaling-stroke" />
            </g>
            <text x={OX + 112 * gs} y={OY - 84 * gs} textAnchor="middle" dominantBaseline="central" fontSize={48} fontWeight={900} fill={VIO} opacity={1 - ease(f, l(4, 'times'), 20)} stroke="#fff" strokeWidth={8} paintOrder="stroke">16 × 12</text>
          </g>
        )}
      </Svg>
      <EqSplit x={960} y={220} parts={[[W('48 across,'), l(0, 'forty-eight')], [W('36 up'), l(0, 'thirty-six')]]} />
      <EqSplit x={960} y={300} parts={[[W('12 steps of'), l(0, 'twelve')], [W('4 across,'), l(0, 'four')], [W('3 up'), l(0, 'three')]]} />
      <EqSplit x={960} y={380} parts={[[W('crease: 4 up,'), l(1, 'four')], [W('3 across'), l(1, 'three')]]} />
      <EqSplit x={960} y={460} parts={[[T`36 \div 4 =`, l(1, 'thirty-six')], [T`9 \text{ steps}`, l(1, 'nine')]]} />
      <EqSplit x={960} y={540} parts={[[T`9 \text{ steps} \mathrel{\times}`, l(2, 'nine')], [T`5`, l(2, 'five')]]} />
      <EqSplit x={960} y={620} lastColor={OK} parts={[[T`= 45 \text{ in}`, l(3, 'forty-five')]]} />
      <EqSplit x={960} y={710} parts={[[T`3 \mathrel{\times}`, l(4, 'three', 1)], [T`15`, l(4, 'fifteen')], [T`{} = 45`, l(4, 'fifteen', 0, 10)]]} />
      <Win from={at(scene, 3)} to={INF}>
        <Confetti x={1660} y={470} start={end} seed={8} />
        <Badge x={1660} y={470} value="45" start={end} />
      </Win>
      <Chime start={end} />
      {void L5}
    </>
  );
};

// ---------- recap ----------
const Recap: SceneComponent = ({ scene }) => {
  const L2 = at(scene, 1);
  return (
    <>
      <Svg>
        <Grid start={0} end={L2 + 6} />
        <Crease start={wf(scene, 0, 'cuts', 0, 0)} solid dur={1} w={10} end={L2 + 6} />
        <Ln a={P0} b={Q0} start={wf(scene, 0, 'diagonal')} color={VIO} w={9} dur={20} end={L2 + 6} />
        <Dt p={P0} start={0} end={L2 + 6} color={VIO} />
        <Dt p={Q0} start={0} end={L2 + 6} color={AMB} />
        <Dt p={M0} start={wf(scene, 0, 'half')} end={L2 + 6} color={VIO} r={13} />
        <Ra at={M0} d1={DPQ} d2={DCR} start={wf(scene, 0, 'square')} end={L2 + 6} />
        <Tx x={M0[0] - 38} y={M0[1] - 26} start={wf(scene, 0, 'half')} end={L2 + 6} color={VIO}>M</Tx>
      </Svg>
      <Note x={960} y={260} w={880} start={wf(scene, 0, 'big')} end={L2 + 6} color={GRN} size={56}>The fold is a mirror line: it cuts the diagonal in half, at a square corner.</Note>
      <SignOff start={at(scene, 1, 0.1)} text="See you at the next fold!" />
    </>
  );
};

const SCENES: Record<string, SceneComponent> = {
  intro: Intro,
  question: Question,
  asked: Asked,
  try1: Pause,
  'sol1-mirror': Mirror,
  'sol1-turn': Turn,
  'sol1-answer': Answer1,
  'sol2-diamond': Diamond,
  'sol2-x': SolX,
  'sol2-area': Area,
  traps: Traps,
  variant: Variant,
  try2: Pause2,
  'variant-answer': VarAnswer,
  recap: Recap,
};

export const Video: React.FC<{ timeline: Timeline | null }> = ({ timeline }) =>
  timeline ? <Explainer timeline={timeline} scenes={SCENES} badge="AMC 8-style · Level 5" /> : null;

// YouTube thumbnail: the off-scale sheet, P folding onto Q, a dashed crease with a "?" on it. No answer, no choices.
export const Thumb: React.FC = () => {
  const w = 560, h = 272;
  return (
    <ThumbFrame chip="AMC 8 Practice" lines={['Where\'s', 'the', <span key="u" style={{ color: RED }}>Fold?</span>]}>
      <svg width={660} height={500} viewBox="0 0 740 560">
        <rect x={40} y={140} width={w} height={h} fill="#fff" stroke={C.ink} strokeWidth={9} rx={8} />
        <text x={40 + w / 2} y={140 + h + 52} textAnchor="middle" fontSize={64} fontWeight={900} fill={C.ink}>16</text>
        <text x={40 + w + 24} y={140 + h / 2 + 22} textAnchor="start" fontSize={64} fontWeight={900} fill={C.ink}>12</text>
        <line x1={40 + 0.7 * w} y1={140 + h} x2={40 + 0.3 * w} y2={140} stroke={GRN} strokeWidth={11} strokeDasharray="22 16" strokeLinecap="round" />
        <path d={`M ${40} ${140 + h} Q ${40 + 0.04 * w} ${140 + 0.04 * h} ${40 + w - 34} ${140 + 12}`} fill="none" stroke={VIO} strokeWidth={9} strokeLinecap="round" />
        <polygon points={`${40 + w - 4},${140 + 2} ${40 + w - 50},${140 - 6} ${40 + w - 30},${140 + 34}`} fill={VIO} />
        <circle cx={40} cy={140 + h} r={20} fill={VIO} stroke="#fff" strokeWidth={5} />
        <circle cx={40 + w} cy={140} r={20} fill={AMB} stroke="#fff" strokeWidth={5} />
        <text x={12} y={140 + h + 62} textAnchor="middle" fontSize={64} fontWeight={900} fill={VIO}>P</text>
        <text x={40 + w + 22} y={128} textAnchor="middle" fontSize={64} fontWeight={900} fill={AMB}>Q</text>
        <circle cx={40 + 0.5 * w} cy={140 + h / 2} r={50} fill={GRN} stroke="#fff" strokeWidth={6} />
        <text x={40 + 0.5 * w} y={140 + h / 2 + 4} textAnchor="middle" dominantBaseline="central" fontSize={78} fontWeight={900} fill="#fff">?</text>
      </svg>
    </ThumbFrame>
  );
};

export type { Scene };
void interpolate;
void clamp;
void gc;
void vc;
void rc;
