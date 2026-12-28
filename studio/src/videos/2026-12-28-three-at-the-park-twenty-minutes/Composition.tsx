import { Audio, Sequence, staticFile, useCurrentFrame } from 'remotion';
import { clamp, ease, fadeUp, pop } from '../../lib/anim';
import { Explainer, at, type Scene, type SceneComponent, type Timeline } from '../../lib/Explainer';
import { Countdown } from '../../lib/PauseCard';
import { SignOff } from '../../lib/Brand';
import { Tex } from '../../lib/Tex';
import { Mark } from '../../lib/ui';
import { C } from '../../lib/theme';
import { ThumbFrame } from '../../lib/Thumb';
import { interpolate } from 'remotion';
import WORDS from './words.json';

export const SLUG = '2026-12-28-three-at-the-park-twenty-minutes';
const CHIME = staticFile(`${SLUG}/sfx/fs-541985.mp3`); // Freesound CC0, see sfx/FREESOUND-CREDITS.md
const TICK = staticFile(`${SLUG}/sfx/fs-668355.mp3`);

const T = String.raw;
const INF = 1e9;
const ANN = '#0cc281';
const BEN = '#7b61ff';
const CY = '#f59e0b';
const PEOPLE = [ANN, BEN, CY];
const NAMES = ['Ann', 'Ben', 'Cy'];
const OK = '#21c45d';
const RED = '#ef4343';
const MUT = C.muted;
const INK = C.ink;
const lerp = (a: number, b: number, t: number) => a + (b - a) * t;

// ---------- word timing (words.json) ----------
type Words = Record<string, [string, number][]>;
const WS = (s: Scene, i: number): [string, number][] =>
  (WORDS as unknown as Words)[`${s.id}:${i}`].flatMap(([w, f]) => w.split('-').map((p): [string, number] => [p, f]));
const toks = (p: string) => p.toLowerCase().split(/[^a-z0-9']+/).filter(Boolean);

/** Scene-relative frame of a spoken phrase in line i (skip = which word of the phrase, nth = which occurrence). Throws if absent. */
const wf = (s: Scene, i: number, phrase: string, skip = 0, off = 0, nth = 0) => {
  const ws = WS(s, i);
  const tk = toks(phrase);
  let seen = 0;
  for (let k = 0; k + tk.length <= ws.length; k++) {
    if (tk.every((t, j) => ws[k + j][0] === t)) {
      if (seen++ < nth) continue;
      return s.lines[i].from + ws[k + skip][1] + off;
    }
  }
  throw new Error(`phrase "${phrase}" not in line ${i} of ${s.id}`);
};
/** Frames of a run of spoken words in order (other words in between are skipped). */
const sq = (s: Scene, i: number, words: string, after?: string) => {
  const ws = WS(s, i);
  let cur = 0;
  if (after) {
    const tk = toks(after);
    for (let k = 0; k + tk.length <= ws.length; k++) {
      if (tk.every((t, j) => ws[k + j][0] === t)) { cur = k + tk.length; break; }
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

// ---------- basic blocks ----------
const Ov: React.FC<{ children: React.ReactNode }> = ({ children }) => (
  <svg style={{ position: 'absolute', left: 0, top: 0 }} width={1920} height={1080} viewBox="0 0 1920 1080">{children}</svg>
);
const fade = (f: number, start: number, end: number) => ease(f, start, 8) * (1 - ease(f, end - 7, 7));

const Win: React.FC<{ from?: number; to?: number; children: React.ReactNode }> = ({ from = 0, to = INF, children }) => {
  const f = useCurrentFrame();
  if (f < from - 1 || f >= to) return null;
  return <div style={{ position: 'absolute', inset: 0, opacity: fade(f, from, to) }}>{children}</div>;
};

const Label: React.FC<{ x: number; y: number; start: number; end?: number; size?: number; color?: string; weight?: number; center?: boolean; w?: number; children: React.ReactNode }> = ({
  x, y, start, end = INF, size = 52, color = INK, weight = 800, center = false, w, children,
}) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, transform: `translateX(${center ? '-50%' : '0'}) translateY(${(1 - ease(f, start, 12)) * 14}px)`, whiteSpace: w ? 'normal' : 'nowrap', lineHeight: 1.2, fontSize: Math.max(48, size), fontWeight: weight, color, opacity: fade(f, start, end) }}>{children}</div>
  );
};

const Eq: React.FC<{ x: number; y: number; tex: string; start: number; end?: number; size?: number; color?: string; center?: boolean }> = ({ x, y, tex, start, end = INF, size = 60, color = INK, center = false }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, whiteSpace: 'nowrap', transform: `translateX(${center ? '-50%' : '0'}) translateY(${(1 - ease(f, start, 12)) * 16}px)`, opacity: fade(f, start, end) }}>
      <Tex tex={tex} size={Math.max(56, size)} color={color} />
    </div>
  );
};

/** Several parts on one baseline, each fading in at its own frame (a total shows only when said). Strings are KaTeX. */
type Part = [string, number];
const EqSplit: React.FC<{ x: number; y: number; parts: Part[]; size?: number; center?: boolean; color?: string; lastColor?: string; end?: number }> = ({
  x, y, parts, size = 60, center = false, color = INK, lastColor, end = INF,
}) => {
  const f = useCurrentFrame();
  if (f < parts[0][1] || f >= end) return null;
  const sz = Math.max(56, size);
  return (
    <div style={{ position: 'absolute', left: x, top: y, whiteSpace: 'nowrap', display: 'flex', gap: 14, alignItems: 'center', transform: `translateX(${center ? '-50%' : '0'})`, opacity: 1 - ease(f, end - 7, 7) }}>
      {parts.map(([t, s], i) => {
        const col = i === parts.length - 1 && lastColor ? lastColor : color;
        return (
          <span key={i} style={{ display: 'inline-block', opacity: ease(f, s, 8), transform: `translateY(${(1 - ease(f, s, 10)) * 14}px)` }}>
            <Tex tex={t} size={sz} color={col} />
          </span>
        );
      })}
    </div>
  );
};

const Chip: React.FC<{ x: number; y: number; start: number; end?: number; color: string; size?: number; soft?: boolean; center?: boolean; children: React.ReactNode }> = ({ x, y, start, end = INF, color, size = 48, soft = false, center = false, children }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  const p = pop(f, start);
  return (
    <div style={{ position: 'absolute', left: x, top: y, transform: `translateX(${center ? '-50%' : '0'}) scale(${p})`, transformOrigin: center ? '50% 50%' : '0 50%', opacity: fade(f, start, end), whiteSpace: 'nowrap', display: 'flex', alignItems: 'center', gap: 14,
      background: soft ? '#fff' : color, color: soft ? color : '#fff', border: soft ? `4px solid ${color}` : 'none', borderRadius: 999, padding: '6px 28px', fontSize: Math.max(48, size), fontWeight: 900, boxShadow: '0 4px 14px rgba(30,40,80,0.10)' }}>
      {children}
    </div>
  );
};

const Chime: React.FC<{ start: number }> = ({ start }) => (
  <Sequence from={start} durationInFrames={60} layout="none">
    <Audio src={CHIME} volume={0.3} />
  </Sequence>
);

const Badge: React.FC<{ x: number; y: number; value: string; start: number; r?: number }> = ({ x, y, value, start, r = 120 }) => {
  const f = useCurrentFrame();
  if (f < start) return null;
  const s = pop(f, start);
  return (
    <div style={{ position: 'absolute', left: x - r, top: y - r, width: 2 * r, height: 2 * r, borderRadius: '50%', background: OK, color: '#fff', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: r * 0.8, fontWeight: 900, transform: `scale(${s})`, boxShadow: '0 16px 40px rgba(33, 196, 93, 0.35)' }}>{value}</div>
  );
};

const CheckMark: React.FC<{ x: number; y: number; start: number; end?: number; bad?: boolean; r?: number }> = ({ x, y, start, end = INF, bad = false, r = 30 }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  const s = pop(f, start);
  return (
    <svg style={{ position: 'absolute', left: x - r, top: y - r, transform: `scale(${s})` }} width={2 * r} height={2 * r} viewBox="0 0 60 60">
      <circle cx={30} cy={30} r={30} fill={bad ? RED : OK} />
      {bad ? <path d="M18 18 L42 42 M42 18 L18 42" stroke="#fff" strokeWidth={7} strokeLinecap="round" /> : <path d="M15 31 L26 42 L45 20" stroke="#fff" strokeWidth={7} fill="none" strokeLinecap="round" strokeLinejoin="round" />}
    </svg>
  );
};

// ---------- timeline figure T: 1 unit = 20 minutes, 3 units = 1:00 to 2:00 ----------
type BarSpec = { i: 0 | 1 | 2; u: number; from?: number; text?: string; tfrom?: number; hl?: number; hlEnd?: number; to?: number };
type Geo = { X: (u: number) => number; top: number; axis: number; row: (i: number) => number; bh: number };
const TLX = (u: number, units = 3) => 250 + (u * 1410) / units;

const TL: React.FC<{
  units?: 2 | 3; lab?: 'time' | 'both' | 'none'; flip?: number; bars: BarSpec[];
  glow?: { from: number; a: number; b: number; to?: number }; from?: number; to?: number;
  top?: number; gap?: number; bh?: number; over?: (g: Geo) => React.ReactNode;
}> = ({ units = 3, lab = 'time', flip = INF, bars, glow, from = -99, to = INF, top = 300, gap = 70, bh = 56, over }) => {
  const f = useCurrentFrame();
  if (f < from - 1 || f >= to) return null;
  const X = (u: number) => TLX(u, units);
  const unit = 1410 / units;
  const axis = top + 2 * gap + bh + 24;
  const row = (i: number) => top + i * gap;
  const timeLab = units === 3 ? ['1:00', '1:20', '1:40', '2:00'] : ['1:00', '1:30', '2:00'];
  const o = ease(f, from, 10) * (1 - ease(f, to - 8, 8));
  const g: Geo = { X, top, axis, row, bh };
  return (
    <Ov>
      <g opacity={o}>
        {glow && f >= glow.from && (f < (glow.to ?? INF)) && (
          <rect x={X(glow.a)} y={top - 28} width={X(glow.b) - X(glow.a)} height={axis - top + 8} rx={8} fill={OK} opacity={0.38 * ease(f, glow.from, 10) * (glow.to ? 1 - ease(f, glow.to - 6, 6) : 1)} />
        )}
        {Array.from({ length: units + 1 }, (_, i) => (
          <line key={i} x1={X(i)} y1={top - 20} x2={X(i)} y2={axis} stroke={C.line} strokeWidth={3} strokeDasharray="6 8" />
        ))}
        <line x1={250} y1={axis} x2={1680} y2={axis} stroke={INK} strokeWidth={6} strokeLinecap="round" />
        {Array.from({ length: units + 1 }, (_, i) => (
          <line key={i} x1={X(i)} y1={axis - 10} x2={X(i)} y2={axis + 14} stroke={INK} strokeWidth={5} />
        ))}
        {lab !== 'none' && timeLab.map((t, i) => (
          <text key={i} x={X(i)} y={axis + 62} fontSize={48} fontWeight={800} fill={MUT} textAnchor="middle" fontFamily="inherit">{t}</text>
        ))}
        {lab === 'both' && Array.from({ length: units + 1 }, (_, i) => (
          <text key={'u' + i} x={X(i)} y={axis + 116} fontSize={48} fontWeight={800} fill={INK} textAnchor="middle" fontFamily="inherit" opacity={ease(f, flip, 12)}>{i}</text>
        ))}
        {NAMES.map((n, i) => (
          <text key={n} x={236} y={row(i) + bh * 0.76} fontSize={48} fontWeight={900} fill={PEOPLE[i]} textAnchor="end" fontFamily="inherit">{n}</text>
        ))}
        {bars.map((b, k) => {
          const p = ease(f, b.from ?? -99, 14);
          if (p <= 0 || f >= (b.to ?? INF)) return null;
          const x = X(b.u) - (1 - p) * 140;
          const w = unit;
          const y = row(b.i);
          const end = X(units);
          const solid = Math.max(0, Math.min(w, end - x));
          const hp = b.hl !== undefined ? ease(f, b.hl, 10) * (b.hlEnd ? 1 - ease(f, b.hlEnd, 8) : 1) : 0;
          const showText = b.text && f >= (b.tfrom ?? -99);
          return (
            <g key={k} opacity={p}>
              {x + w > end + 1 && <rect x={Math.max(x, end)} y={y} width={x + w - Math.max(x, end)} height={bh} rx={10} fill={PEOPLE[b.i]} opacity={0.3} />}
              {solid > 0 && <rect x={x} y={y} width={solid} height={bh} rx={10} fill={PEOPLE[b.i]} />}
              {hp > 0 && <rect x={x - 4} y={y - 4} width={w + 8} height={bh + 8} rx={12} fill="none" stroke={INK} strokeWidth={7 * hp} />}
              {showText && <text x={x + w / 2} y={y + bh * 0.76} fontSize={48} fontWeight={900} fill="#fff" textAnchor="middle" fontFamily="inherit">{b.text}</text>}
            </g>
          );
        })}
        {over && over(g)}
      </g>
    </Ov>
  );
};

// ---------- box figure B (oblique projection, side n units) ----------
type V3 = [number, number, number];
type P2 = [number, number];
type Proj = (v: V3) => P2;
/** (3,3,3) -> (951, 237) with the defaults; n = 2 gives the 1.5x larger unit. */
const mkP = (ox = 240, oy = 768, k = 1, n = 3): Proj => (v) => {
  const s = (3 / n) * k;
  return [ox + (147 * v[0] + 90 * v[1]) * s, oy - (30 * v[1] + 147 * v[2]) * s];
};
const VIEW: V3 = [-0.612, 1, -0.204];
const sub = (a: V3, b: V3): V3 => [a[0] - b[0], a[1] - b[1], a[2] - b[2]];
const cross = (a: V3, b: V3): V3 => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
const dot = (a: V3, b: V3) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
const mean = (vs: V3[]): V3 => [0, 1, 2].map((i) => vs.reduce((s, v) => s + v[i], 0) / vs.length) as V3;
const hex = (h: string) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16));
const tint = (h: string, a: number, k: number) => `rgb(${hex(h).map((c) => Math.round(Math.min(255, (c * a + 255 * (1 - a)) * k))).join(',')})`;

const Poly: React.FC<{ P: Proj; verts: V3[]; faces: number[][]; color?: string; edge?: string; o?: number; skip?: number[]; sw?: number }> = ({ P, verts, faces, color = OK, edge = '#177a3d', o = 1, skip = [], sw = 3 }) => {
  const c = mean(verts);
  const L: V3 = [-0.3, -0.5, 0.8];
  return (
    <g opacity={o}>
      {faces.map((fc, i) => {
        if (skip.includes(i)) return null;
        const vs = fc.map((j) => verts[j]);
        let n = cross(sub(vs[1], vs[0]), sub(vs[2], vs[0]));
        const len = Math.hypot(...n) || 1;
        n = [n[0] / len, n[1] / len, n[2] / len];
        if (dot(n, sub(mean(vs), c)) < 0) n = [-n[0], -n[1], -n[2]];
        if (dot(n, VIEW) >= -0.001) return null;
        const k = 0.8 + 0.2 * Math.max(0, dot(n, L));
        return <polygon key={i} points={vs.map((v) => P(v).join(',')).join(' ')} fill={tint(color, 0.62, k)} stroke={edge} strokeWidth={sw} strokeLinejoin="round" />;
      })}
    </g>
  );
};

/** perm: which person is "first" (0 Ann, 1 Ben, 2 Cy). Local (a,b,c) -> (x,y,z). */
const loc = (perm: number, a: number, b: number, c: number): V3 => (perm === 0 ? [a, b, c] : perm === 1 ? [b, a, c] : [b, c, a]);
const STICK_F = [[0, 1, 2, 3], [4, 5, 6, 7], [0, 1, 5, 4], [1, 2, 6, 5], [2, 3, 7, 6], [3, 0, 4, 7]];
const stickV = (perm: number, t1: number): V3[] => {
  const A: [number, number, number][] = [[0, 0, 0], [0, 1, 0], [0, 1, 1], [0, 0, 1]];
  return [...A.map(([a, b, c]) => loc(perm, a, b, c)), ...A.map(([a, b, c]) => loc(perm, a + t1, b + t1, c + t1))];
};
const TIP_F = [[0, 1, 2, 3], [0, 1, 4], [1, 2, 4], [2, 3, 4], [3, 0, 4]];
const tipV = (perm: number, t0: number): V3[] => {
  const B: [number, number, number][] = [[0, 0, 0], [0, 1, 0], [0, 1, 1], [0, 0, 1]];
  return [...B.map(([a, b, c]) => loc(perm, a + t0, b + t0, c + t0)), loc(perm, t0 + 1, t0 + 1, t0 + 1)];
};
const CUBE_F = [[0, 1, 2, 3], [4, 5, 6, 7], [0, 1, 5, 4], [1, 2, 6, 5], [2, 3, 7, 6], [3, 0, 4, 7]];
const cubeV = (a: number, b: number): V3[] => [[a, a, a], [b, a, a], [b, b, a], [a, b, a], [a, a, b], [b, a, b], [b, b, b], [a, b, b]] as V3[];

const SquareAt: React.FC<{ P: Proj; t: number; side: number; fill?: string; stroke?: string; dash?: boolean; sw?: number; o?: number }> = ({ P, t, side, fill = 'none', stroke = ANN, dash = false, sw = 5, o = 1 }) => {
  const e = t + side;
  const pts: V3[] = [[t, t, t], [t, e, t], [t, e, e], [t, t, e]];
  if (side <= 0.001) return <circle cx={P([t, t, t])[0]} cy={P([t, t, t])[1]} r={9} fill={stroke} opacity={o} />;
  return <polygon points={pts.map((v) => P(v).join(',')).join(' ')} fill={fill} stroke={stroke} strokeWidth={sw} strokeDasharray={dash ? '10 8' : undefined} strokeLinejoin="round" opacity={o} />;
};

const BOX_EDGES: [V3, V3, boolean][] = [
  [[0, 0, 0], [1, 0, 0], false], [[0, 0, 0], [0, 1, 0], true], [[0, 0, 0], [0, 0, 1], false],
  [[1, 0, 0], [1, 1, 0], false], [[0, 1, 0], [1, 1, 0], true], [[0, 0, 1], [1, 0, 1], false],
  [[0, 0, 1], [0, 1, 1], false], [[1, 0, 0], [1, 0, 1], false], [[0, 1, 0], [0, 1, 1], true],
  [[1, 1, 0], [1, 1, 1], false], [[1, 0, 1], [1, 1, 1], false], [[0, 1, 1], [1, 1, 1], false],
];

const BoxFrame: React.FC<{ P: Proj; n?: number; prog?: number; ticks?: boolean; labels?: [number, number, number]; fs?: number; hideX?: number }> = ({ P, n = 3, prog = 1, ticks = true, labels, fs = 48, hideX = -9 }) => {
  const f = useCurrentFrame();
  const q = (i: number, a: V3, b: V3) => {
    const p = Math.max(0, Math.min(1, prog * 12 - i));
    return p <= 0 ? null : [P([a[0] * n, a[1] * n, a[2] * n]), P([lerp(a[0], b[0], p) * n, lerp(a[1], b[1], p) * n, lerp(a[2], b[2], p) * n])];
  };
  return (
    <g>
      {BOX_EDGES.map(([a, b, hid], i) => {
        const s = q(i, a, b);
        if (!s) return null;
        return <line key={i} x1={s[0][0]} y1={s[0][1]} x2={s[1][0]} y2={s[1][1]} stroke={hid ? MUT : INK} strokeWidth={hid ? 3 : 5} strokeDasharray={hid ? '9 8' : undefined} strokeLinecap="round" />;
      })}
      {ticks && prog >= 0.99 && Array.from({ length: n + 1 }, (_, i) => {
        const px = P([i, 0, 0]), py = P([n, i, 0]), pz = P([0, 0, i]);
        return (
          <g key={i} fontSize={fs} fontWeight={800} fill={MUT} fontFamily="inherit">
            {Math.abs(i - hideX) > 0.45 && <text x={px[0]} y={px[1] + 48} textAnchor="middle">{i}</text>}
            {i > 0 && <text x={py[0] + (i === n ? 22 : 12)} y={py[1] + (i === n ? 12 : 48)}>{i}</text>}
            {i > 0 && <text x={pz[0] - 18} y={pz[1] + 12} textAnchor="end">{i}</text>}
          </g>
        );
      })}
      {labels && (() => {
        const a = P([n, 0, 0]), b = P([n, n, 0]), c = P([0, 0, n]);
        const lab = (t: number) => (t > 0 ? pop(f, t) : 0);
        return (
          <g fontSize={50} fontWeight={900} fontFamily="inherit">
            {labels[0] > 0 && f >= labels[0] && <text x={a[0] - 6} y={a[1] - 26} textAnchor="end" fill={ANN} opacity={Math.min(1, lab(labels[0]))}>Ann →</text>}
            {labels[1] > 0 && f >= labels[1] && <text x={b[0] + 62} y={b[1] + 12} fill={BEN} opacity={Math.min(1, lab(labels[1]))}>Ben</text>}
            {labels[2] > 0 && f >= labels[2] && <text x={c[0] - 64} y={c[1] + 4} fill={CY} textAnchor="end" opacity={Math.min(1, lab(labels[2]))}>Cy</text>}
          </g>
        );
      })()}
    </g>
  );
};

/** The stick + tip as one green solid (perm = who is first). t0 = where the tip starts, t1 = stick length drawn so far. */
const Solid: React.FC<{ P: Proj; perm?: number; t0?: number; t1?: number; tip?: number; stickO?: number; color?: string }> = ({ P, perm = 0, t0 = 2, t1 = 2, tip = 0, stickO = 1, color = OK }) => (
  <g>
    {tip > 0 && <Poly P={P} verts={tipV(perm, t0)} faces={TIP_F} skip={t1 >= t0 - 0.01 ? [0] : []} o={tip} color={color} />}
    {t1 > 0.02 && <Poly P={P} verts={stickV(perm, t1)} faces={STICK_F} skip={t1 >= t0 - 0.01 && tip > 0 ? [1] : []} o={stickO} color={color} />}
  </g>
);

// ---------- cards ----------
const CH_TEX = [T`\dfrac{1}{27}`, T`\dfrac{7}{27}`, T`\dfrac{1}{3}`, T`\dfrac{5}{9}`, T`\dfrac{20}{27}`];
const ChoiceRow: React.FC<{ x: number; y: number; show?: number; lit?: number; size?: number }> = ({ x, y, show = -99, lit = -1, size = 56 }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x, top: y, display: 'flex', gap: 22, ...fadeUp(f, show, 10) }}>
      {CH_TEX.map((c, i) => (
        <div key={i} style={{ background: i === lit ? C.primarySoft : C.card, border: `4px solid ${i === lit ? BEN : 'transparent'}`, borderRadius: 18, padding: `${size > 60 ? 16 : 8}px 24px`, display: 'flex', alignItems: 'center', gap: 12, boxShadow: '0 4px 14px rgba(30,40,80,0.08)', whiteSpace: 'nowrap' }}>
          <span style={{ color: MUT, fontSize: 48, fontWeight: 800 }}>{'ABCDE'[i]}</span>
          <Tex tex={c} size={Math.max(56, size)} />
        </div>
      ))}
    </div>
  );
};

const QCard: React.FC<{ x: number; y: number; w: number; fs?: number; mk?: [number, number] }> = ({ x, y, w, fs = 48, mk = [INF, INF] }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, boxSizing: 'border-box', padding: '22px 40px', background: C.card, borderRadius: 28, boxShadow: '0 6px 24px rgba(30,40,80,0.08)', fontSize: fs, fontWeight: 700, lineHeight: 1.3, ...fadeUp(f, 2, 12) }}>
      Ann, Ben and Cy each arrive at a park at a random time between 1:00 and 2:00, independently.{' '}
      <Mark on={mk[0]}>Each one stays exactly 20 minutes after arriving</Mark>. What is the probability that{' '}
      <Mark on={mk[1]}>at some moment all three are at the park together</Mark>?
    </div>
  );
};

// ---------- intro ----------
const Intro: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const tq = wf(scene, 0, 'all three');
  return (
    <>
      <Label x={960} y={150} center start={6} size={56} weight={900} color={INK}>3 friends, 1 hour, 20 minutes each</Label>
      <TL bars={[{ i: 0, u: 0.6, from: 2, text: '20 min', tfrom: 2 }, { i: 1, u: 1.1, from: 10, text: '20 min', tfrom: 10 }, { i: 2, u: 1.4, from: 16, text: '20 min', tfrom: 16 }]} glow={{ from: tq, a: 1.4, b: 1.6 }} />
      <div style={{ position: 'absolute', left: TLX(1.5), top: 596, transform: `translateX(-50%) scale(${f >= tq ? pop(f, tq) : 0})`, fontSize: 130, lineHeight: 1.1, fontWeight: 900, color: OK }}>?</div>
    </>
  );
};

// ---------- question ----------
const Question: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const chT = ['one over twenty', 'seven over twenty', 'one over three', 'five over nine', 'twenty over twenty'].map((p) => wf(scene, 3, p));
  const lit = [0, 1, 2, 3, 4].filter((i) => f >= chT[i] && f < (i < 4 ? chT[i + 1] : chT[4] + 40))[0] ?? -1;
  return (
    <>
      <QCard x={60} y={140} w={1800} fs={58} mk={[wf(scene, 1, 'each one'), wf(scene, 2, 'at some moment')]} />
      <ChoiceRow x={90} y={525} show={14} lit={lit} size={84} />
    </>
  );
};

// ---------- asked ----------
const Asked: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const a = wf(scene, 1, 'we'), b = wf(scene, 1, 'how');
  const tov = wf(scene, 1, 'overlap');
  const m = interpolate(f, [a, a + (b - a) * 0.3, a + (b - a) * 0.62, b], [0.15, 1.42, 1.58, 2.9], clamp);
  const inside = m >= 1.4 && m <= 1.6;
  const col = inside ? OK : MUT;
  const show = f >= a - 4 && f < b + 30;
  const w = sq(scene, 0, 'bar timeline twenty');
  return (
    <>
      <QCard x={60} y={124} w={1800} />
      <ChoiceRow x={90} y={364} show={2} size={56} />
      <TL top={562} gap={56} bh={50}
        bars={[{ i: 0, u: 0.6, from: wf(scene, 0, 'visit'), text: '20 min', tfrom: w[2] }, { i: 1, u: 1.1, from: wf(scene, 0, 'bar'), text: '20 min', tfrom: w[2] + 8 }, { i: 2, u: 1.4, from: wf(scene, 0, 'timeline'), text: '20 min', tfrom: w[2] + 16 }]}
        glow={{ from: tov, a: 1.4, b: 1.6 }}
        over={(g) => show && (
          <g>
            <line x1={g.X(m)} y1={g.top - 20} x2={g.X(m)} y2={g.axis} stroke={col} strokeWidth={inside ? 12 : 7} strokeDasharray={inside ? undefined : '14 10'} strokeLinecap="round" />
          </g>
        )} />
      <Label x={1090} y={410} start={a} end={tov} size={52} weight={900} color={MUT}>a moment when all 3 are here?</Label>
      <Label x={1090} y={410} start={tov} size={56} weight={900} color={OK}>all three bars overlap!</Label>
    </>
  );
};

const Pause1: SceneComponent = ({ scene }) => (
  <>
    <QCard x={60} y={130} w={1200} />
    <ChoiceRow x={70} y={515} show={-99} size={56} />
    <Countdown scene={scene} seconds={5} x={1600} y={560} tick={TICK} />
  </>
);

// ---------- sol1-key ----------
const Sol1Key: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const tUnits = wf(scene, 0, 'units');
  const tOne = wf(scene, 1, 'one unit');
  const tEnds = wf(scene, 2, 'ends');
  const tLast = wf(scene, 3, 'last');
  const tStep = at(scene, 4, 0); // the counter-example, then back to the good case for the rule
  const tEq = wf(scene, 4, 'within');
  const step = f >= tStep && f < tEq;
  const cyU = step ? 1.9 : 1.4;
  return (
    <>
      <TL lab="both" flip={tUnits}
        bars={[{ i: 0, u: 0.6, hl: wf(scene, 2, 'first'), text: '1 unit', tfrom: tOne }, { i: 1, u: 1.1, text: f < tEnds ? '1 unit' : undefined, tfrom: tOne + 10 }, { i: 2, u: cyU, text: f < tEnds ? '1 unit' : undefined, tfrom: tOne + 20 }]}
        glow={step ? undefined : { from: wf(scene, 3, 'together'), a: 1.4, b: 1.6 }}
        over={(g) => (
          <g>
            {f >= tOne && (
              <g opacity={ease(f, tOne, 10)}>
                <path d={`M${g.X(0.6)} ${g.top - 25} L${g.X(0.6)} ${g.top - 38} L${g.X(1.6)} ${g.top - 38} L${g.X(1.6)} ${g.top - 25}`} fill="none" stroke={INK} strokeWidth={5} />
              </g>
            )}
            {f >= tEnds && <line x1={g.X(1.6)} y1={g.top - 38} x2={g.X(1.6)} y2={g.axis} stroke={RED} strokeWidth={6} strokeDasharray="12 9" opacity={ease(f, tEnds, 10)} />}
            {f >= tLast && !step && <line x1={g.X(1.4)} y1={g.top - 38} x2={g.X(1.4)} y2={g.axis} stroke={CY} strokeWidth={6} strokeDasharray="12 9" opacity={ease(f, tLast, 10)} />}
            {step && <rect x={g.X(1.6)} y={g.top - 10} width={g.X(1.9) - g.X(1.6)} height={g.axis - g.top + 10} fill={RED} opacity={0.28} />}
          </g>
        )} />
      <Label x={960} y={700} center start={tUnits} end={tLast} size={52} weight={900} color={MUT}>1 unit = 20 min</Label>
      <Label x={TLX(1.1)} y={196} center start={tOne} size={50} weight={900}>1 unit</Label>
      <Label x={TLX(1.6) + 90} y={196} center start={tEnds} size={50} weight={900} color={RED}>leaves</Label>
      {f < tStep && <CheckMark x={170} y={727} start={tLast} end={tStep} r={32} />}
      {step && <CheckMark x={170} y={727} start={tStep} end={tEq} bad r={32} />}
      <Label x={236} y={700} start={tLast} end={tStep} size={50} weight={900} color={OK}>last arrival is before the first leaves</Label>
      <Label x={236} y={700} start={tStep} end={tEq} size={50} weight={900} color={RED}>a gap: not all 3 together</Label>
      <Eq x={960} y={700} center tex={T`\text{last}-\text{first}\le 1`} start={tEq + 4} size={84} color={INK} />
    </>
  );
};

// ---------- box ----------
const BOXP = mkP();
const Sol1Box: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const prog = ease(f, 4, Math.round(scene.lines[0].frames * 0.7));
  const dotAt = [0.6, 1.1, 1.4] as V3;
  const dot = BOXP(dotAt);
  const tDot = wf(scene, 2, 'one way');
  const dp = f >= tDot ? pop(f, tDot) : 0;
  const foot = BOXP([dotAt[0], dotAt[1], 0]);
  const tw = sq(scene, 1, 'volume twenty');
  return (
    <>
      <Ov>
        <BoxFrame P={BOXP} prog={prog} labels={[wf(scene, 0, "ann's"), wf(scene, 0, "ben's"), wf(scene, 0, "cy's")]} />
        {dp > 0 && (
          <g>
            <line x1={dot[0]} y1={dot[1]} x2={foot[0]} y2={foot[1]} stroke={MUT} strokeWidth={3} strokeDasharray="6 6" />
            <line x1={foot[0]} y1={foot[1]} x2={BOXP([dotAt[0], 0, 0])[0]} y2={BOXP([dotAt[0], 0, 0])[1]} stroke={MUT} strokeWidth={3} strokeDasharray="6 6" />
            <line x1={foot[0]} y1={foot[1]} x2={BOXP([0, dotAt[1], 0])[0]} y2={BOXP([0, dotAt[1], 0])[1]} stroke={MUT} strokeWidth={3} strokeDasharray="6 6" />
            <circle cx={dot[0]} cy={dot[1]} r={16 * dp} fill={INK} stroke="#fff" strokeWidth={4} />
          </g>
        )}
      </Ov>
      <EqSplit x={1080} y={190} size={84} parts={[[T`3\times3\times3`, wf(scene, 1, 'three')], [T`=27`, tw[1]]]} />
      <Label x={1080} y={330} start={tDot} end={wf(scene, 3, 'good')} size={50} color={MUT} weight={800}>one way the hour can go</Label>
      <Eq x={1080} y={470} tex={T`P=\dfrac{\text{good volume}}{27}`} start={wf(scene, 3, 'good')} size={72} />
    </>
  );
};

// ---------- stick ----------
const Sol1Stick: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const P = BOXP;
  const tT = wf(scene, 0, 't');
  const tStack = wf(scene, 2, 'stack');
  const tTwo = wf(scene, 2, 'two units');
  const tDeck = wf(scene, 3, 'pushed');
  const L4 = at(scene, 4, 0);
  const tShr0 = wf(scene, 4, 'shrinks'), tShr1 = wf(scene, 4, 'three');
  const L5 = at(scene, 5, 0);
  const tTip = wf(scene, 5, 'pyramid');
  const tWire = wf(scene, 6, 'box');
  const tSlide = interpolate(f, [tStack, tTwo], [0, 2], clamp);
  const tShrink = interpolate(f, [tShr0, tShr1], [2, 3], clamp);
  const stickLen = f < tStack ? 0 : tSlide;
  const sqr = (t: number, side: number, o = 1, dash = false, fill = 'none') => <SquareAt P={P} t={t} side={side} stroke={ANN} o={o} dash={dash} fill={fill} />;
  const tMark = f < tStack ? 0.8 : f < L4 ? tSlide : f < L5 ? tShrink : -1;
  const tipO = ease(f, tTip, 24);
  const pm = tMark >= 0 ? P([tMark, 0, 0]) : null;
  const wire = ease(f, tWire, 16);
  const cube = cubeV(2, 3);
  const edges: [number, number][] = [[0, 1], [1, 2], [2, 3], [3, 0], [4, 5], [5, 6], [6, 7], [7, 4], [0, 4], [1, 5], [2, 6], [3, 7]];
  const push = ease(f, tDeck + 12, 28);
  const deckO = ease(f, tDeck, 12) * (1 - ease(f, L4, 10));
  const w3 = sq(scene, 3, 'two one one two', 'still');
  const axA = P([0, 0, 0]), axB = P([2, 0, 0]);
  return (
    <>
      <Ov>
        <BoxFrame P={P} labels={[1, 1, 1]} hideX={pm && f >= tT ? tMark : -9} />
        {f >= wf(scene, 1, 'square') && f < tStack && sqr(0.8, 1, ease(f, wf(scene, 1, 'square'), 10), false, 'rgba(33,196,93,0.4)')}
        {stickLen > 0.02 && <Solid P={P} t0={2} t1={stickLen} tip={0} />}
        {f >= tStack && [0, 1, 2].map((g) => tSlide >= g - 0.01 && <SquareAt key={g} P={P} t={g} side={1} stroke="#0a6b47" dash sw={4} />)}
        {f >= tStack && f < L4 && sqr(tSlide, 1, 1, false, 'rgba(33,196,93,0.35)')}
        {f >= L4 && f < tTip && (
          <g>
            {sqr(2, 1, 0.8, true)}
            {tShrink >= 2.49 && sqr(2.5, 0.5, 0.8, true)}
            {sqr(tShrink, 3 - tShrink, 1, false, 'rgba(33,196,93,0.35)')}
          </g>
        )}
        {f >= tTwo && f < tTip && <Solid P={P} t0={2} t1={2} tip={0} />}
        {f >= tTip && <Solid P={P} t0={2} t1={2} tip={tipO} />}
        {f >= tTwo && (
          <g opacity={ease(f, tTwo, 10)}>
            <line x1={axA[0]} y1={axA[1]} x2={axB[0]} y2={axB[1]} stroke={ANN} strokeWidth={12} strokeLinecap="round" />
            <text x={(axA[0] + axB[0]) / 2} y={axA[1] - 22} fontSize={56} fontWeight={900} fill={ANN} stroke="#fff" strokeWidth={8} paintOrder="stroke" textAnchor="middle" fontFamily="inherit">2</text>
          </g>
        )}
        {f >= wf(scene, 5, 'height') && (() => {
          const a = P([3, 3, 3]), b = P([2, 3, 3]);
          return <line x1={a[0]} y1={a[1]} x2={b[0]} y2={b[1]} stroke={INK} strokeWidth={4} strokeDasharray="8 7" opacity={ease(f, wf(scene, 5, 'height'), 10)} />;
        })()}
        {wire > 0 && edges.map(([a, b], i) => <line key={i} x1={P(cube[a])[0]} y1={P(cube[a])[1]} x2={P(cube[b])[0]} y2={P(cube[b])[1]} stroke={INK} strokeWidth={5} strokeDasharray="10 8" opacity={wire} />)}
        {pm && f >= tT && (
          <g>
            <circle cx={pm[0]} cy={pm[1]} r={13} fill={ANN} stroke="#fff" strokeWidth={4} />
            <text x={pm[0]} y={pm[1] + 52} fontSize={52} fontWeight={900} fontStyle="italic" fill={ANN} textAnchor="middle" fontFamily="inherit">t</text>
          </g>
        )}
        {deckO > 0 && (
          <g opacity={deckO}>
            {Array.from({ length: 8 }, (_, i) => (
              <rect key={i} x={1100 + i * 16 * push} y={500 - i * 30} width={190} height={26} rx={6} fill={i % 2 ? '#fff' : '#e8f6ef'} stroke={ANN} strokeWidth={4} />
            ))}
          </g>
        )}
      </Ov>
      <Eq x={1080} y={230} tex={T`t\le\text{Ben, Cy}\le t+1`} start={wf(scene, 0, 'ben')} size={64} end={at(scene, 2, 0)} />
      <Label x={1080} y={340} start={wf(scene, 1, 'square')} end={tStack} size={54} weight={900} color={ANN}>1 × 1 square of choices</Label>
      <Label x={1080} y={230} start={wf(scene, 2, 'slanted')} end={at(scene, 3, 0)} size={54} weight={900} color={ANN}>a slanted stick</Label>
      <Label x={1080} y={160} start={tDeck} end={L4} size={50} weight={900} color={MUT}>same cards, pushed over</Label>
      <EqSplit x={1140} y={560} size={76} color={OK} end={L4} parts={[[T`2`, w3[0]], [T`\times1`, w3[1]], [T`\times1`, w3[2]], [T`=2`, w3[3]]]} />
      <Label x={1080} y={230} start={tShr0} end={L5} size={54} weight={900} color={ANN}>squares shrink to a point</Label>
      <Label x={1080} y={230} start={wf(scene, 5, 'base')} end={at(scene, 6, 0)} size={54} weight={900} color={ANN}>base 1 × 1, height 1</Label>
      <Eq x={1080} y={230} tex={T`\text{pyramid}=\dfrac13\text{ of its box}`} start={wf(scene, 6, 'three')} size={62} />
      <EqSplit x={1080} y={435} size={88} color={OK} parts={[[T`\text{tip}=`, wf(scene, 6, 'tip')], [T`\dfrac13`, wf(scene, 6, 'one over three', 0, 0, 1)]]} />
    </>
  );
};

// ---------- total ----------
const Sol1Total: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const tGood = wf(scene, 3, 'seven over twenty') - 8;
  const o = 1 - ease(f, tGood, 10);
  const mini = [0, 1, 2].map((perm) => ({ perm, ox: 110 + perm * 600, P: mkP(110 + perm * 600, 650, 0.46, 3) }));
  const tMini = [at(scene, 0, 0), wf(scene, 1, 'ben'), wf(scene, 1, 'cy')];
  const w0 = [wf(scene, 0, 'two'), wf(scene, 0, 'one over three', 2), wf(scene, 0, 'seven')];
  const w2 = [wf(scene, 2, 'three'), wf(scene, 2, 'seven over three'), wf(scene, 2, 'seven', 0, 0, 1)];
  const tFrac = wf(scene, 3, 'seven over twenty');
  return (
    <>
      <EqSplit x={120} y={140} size={76} end={tGood + 4} parts={[[T`2`, w0[0]], [T`+\dfrac13`, w0[1]], [T`=\dfrac73`, w0[2]]]} />
      <EqSplit x={1000} y={140} size={76} color={INK} lastColor={OK} end={tGood + 4} parts={[[T`3`, w2[0]], [T`\times\dfrac73`, w2[1]], [T`=7`, w2[2]]]} />
      {mini.map(({ perm, ox, P }) => (
        <Win key={perm} from={tMini[perm]} to={tGood + 4}>
          <Ov>
            <g opacity={o}>
              <BoxFrame P={P} ticks={false} />
              <Solid P={P} perm={perm} tip={1} />
            </g>
          </Ov>
          <Label x={ox + 163} y={700} center start={tMini[perm]} size={50} weight={900} color={PEOPLE[perm]}>{NAMES[perm]} first</Label>
        </Win>
      ))}
      <Eq x={960} y={290} center tex={T`\dfrac{7}{27}`} start={tFrac} size={150} color={OK} />
      <Badge x={1560} y={400} value="B" start={wf(scene, 3, 'choice')} r={110} />
      <Chime start={lineEnd(scene, 3)} />
    </>
  );
};

// ---------- sol2 ----------
const Sol2: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const tWall = wf(scene, 0, 'ignore');
  const tAnn = wf(scene, 1, 'ann');
  const tBen = wf(scene, 1, 'ben'), tCy = wf(scene, 1, 'cy');
  const tThird = wf(scene, 1, 'one over three', 2);
  const t9 = sq(scene, 2, 'both one nine');
  const tAny = wf(scene, 2, 'any');
  const t39 = wf(scene, 2, 'three over nine');
  const t = 0.6;
  return (
    <>
      <TL bars={[{ i: 0, u: t, from: 2 }]}
        over={(g) => (
          <g>
            <line x1={g.X(3)} y1={g.top - 38} x2={g.X(3)} y2={g.axis} stroke={f >= tWall ? C.line : INK} strokeWidth={f >= tWall ? 6 : 12} strokeDasharray={f >= tWall ? '10 8' : undefined} />
            <rect x={g.X(t)} y={g.row(1) - 20} width={g.X(t + 1) - g.X(t)} height={g.row(2) + g.bh - g.row(1) + 40} rx={8} fill={OK} opacity={0.2 * ease(f, tAnn, 10)} stroke={OK} strokeWidth={4} strokeDasharray="10 8" />
            <path d={`M${g.X(t)} ${g.top - 15} L${g.X(t)} ${g.top - 38} L${g.X(t + 1)} ${g.top - 38} L${g.X(t + 1)} ${g.top - 15}`} fill="none" stroke={OK} strokeWidth={6} opacity={ease(f, tAnn, 10)} />
            {([[1, 1.0, tBen], [2, 1.3, tCy]] as const).map(([i, u, s]) => f >= s && (
              <circle key={i} cx={g.X(u)} cy={g.row(i) + g.bh / 2} r={20 * Math.min(1, pop(f, s))} fill={PEOPLE[i]} stroke="#fff" strokeWidth={4} />
            ))}
          </g>
        )} />
      <Eq x={TLX(t)} y={170} center tex={T`t`} start={tAnn} size={64} color={OK} />
      <Eq x={TLX(t + 1)} y={170} center tex={T`t+1`} start={tAnn + 4} size={64} color={OK} />
      <Label x={TLX(t + 1) + 30} y={row1(1)} start={tThird} size={52} weight={900} color={BEN}>1/3</Label>
      <Label x={TLX(t + 1) + 30} y={row1(2)} start={tThird + 8} size={52} weight={900} color={CY}>1/3</Label>
      <EqSplit x={120} y={660} size={68} parts={[[T`\dfrac13\times\dfrac13`, t9[0]], [T`=\dfrac19`, t9[1] + 8]]} />
      <EqSplit x={860} y={660} size={68} parts={[[T`3\times\dfrac19`, tAny], [T`=\dfrac39`, t39]]} />
      <Chip x={1440} y={675} start={wf(scene, 2, 'rough')} color={RED} size={48}>rough</Chip>
    </>
  );
};
const row1 = (i: number) => 300 + i * 70 - 2;

// ---------- sol2-fix ----------
const Sol2Fix: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const end = at(scene, 2, 0);
  const tFix = wf(scene, 0, 'fix');
  const t140 = wf(scene, 0, 'one forty');
  const tCut = wf(scene, 0, 'cut');
  const mv = ease(f, wf(scene, 0, 'ann'), 30);
  const u = lerp(0.6, 2.4, mv);
  const sqs = [130, 98, 66, 34];
  const sqx = [900, 1080, 1220, 1320];
  const tSq = [wf(scene, 1, 'window'), wf(scene, 1, 'shrinks'), lerp(wf(scene, 1, 'shrinks'), wf(scene, 1, 'nothing'), 0.5), wf(scene, 1, 'nothing')];
  const tT3 = wf(scene, 1, 'one');
  const w2 = [wf(scene, 2, 'one over three'), wf(scene, 2, 'one over twenty')];
  const w3 = [wf(scene, 3, 'one over three'), wf(scene, 3, 'one over nine'), wf(scene, 3, 'one over twenty')];
  const w4 = [wf(scene, 4, 'one over three'), wf(scene, 4, 'two over twenty'), wf(scene, 4, 'two over eighty')];
  const w5 = [wf(scene, 5, 'three'), wf(scene, 5, 'two over twenty'), wf(scene, 5, 'three over nine'), wf(scene, 5, 'nine over twenty')];
  const w6 = [wf(scene, 6, 'nine over twenty'), wf(scene, 6, 'minus'), wf(scene, 6, 'seven over twenty')];
  return (
    <>
      <TL to={end} bars={[{ i: 0, u }]}
        over={(g) => (
          <g>
            <rect x={g.X(2)} y={g.top - 28} width={g.X(3) - g.X(2)} height={g.axis - g.top + 8} fill={CY} opacity={0.22 * ease(f, t140, 10)} />
            <line x1={g.X(3)} y1={g.top - 38} x2={g.X(3)} y2={g.axis} stroke={INK} strokeWidth={12} opacity={ease(f, tFix, 10)} />
            {f >= tCut && (
              <g opacity={ease(f, tCut, 10)}>
                <rect x={g.X(2.4)} y={g.row(1) - 20} width={g.X(3) - g.X(2.4)} height={g.row(2) + g.bh - g.row(1) + 40} fill={OK} opacity={0.2} stroke={OK} strokeWidth={4} strokeDasharray="10 8" />
                <rect x={g.X(3)} y={g.row(1) - 20} width={g.X(3.4) - g.X(3)} height={g.row(2) + g.bh - g.row(1) + 40} fill={RED} opacity={0.3} stroke={RED} strokeWidth={4} strokeDasharray="10 8" />
              </g>
            )}
          </g>
        )} />
      <Label x={TLX(2.5)} y={200} center start={t140} end={end} size={48} weight={900} color={CY}>1:40–2:00</Label>
      <Label x={1760} y={618} center start={tCut} end={end} size={48} weight={900} color={RED}>cut off</Label>
      <Win from={wf(scene, 1, 'one')} to={end}>
        <Eq x={140} y={655} tex={T`\text{Ann late: }\dfrac13`} start={tT3} size={64} />
        <Ov>
          {sqs.map((s, i) => f >= tSq[i] && (
            <rect key={i} x={sqx[i]} y={780 - s} width={s} height={s} fill="rgba(33,196,93,0.35)" stroke={ANN} strokeWidth={5} opacity={ease(f, tSq[i], 8)} />
          ))}
          {f >= wf(scene, 1, 'like') && <circle cx={1420} cy={772} r={9} fill={ANN} />}
        </Ov>
      </Win>
      <svg style={{ position: 'absolute', left: 0, top: 0, opacity: ease(f, w2[0], 10) }} width={1920} height={1080} viewBox="0 0 1920 1080">
        <polygon points="70,244 130,244 100,194" fill="rgba(33,196,93,0.4)" stroke={ANN} strokeWidth={4} strokeLinejoin="round" />
        <polygon points="100,194 130,244 150,214" fill="rgba(33,196,93,0.6)" stroke={ANN} strokeWidth={4} strokeLinejoin="round" />
      </svg>
      <EqSplit x={170} y={134} size={64} parts={[[T`\dfrac13\times\dfrac19`, w2[0]], [T`=\dfrac1{27}`, w2[1]]]} />
      <Label x={650} y={186} start={w2[1]} size={48} weight={900} color={ANN}>if Ann is late</Label>
      <EqSplit x={120} y={318} size={64} parts={[[T`\dfrac13`, w3[0]], [T`\times\bigg(\dfrac19`, w3[1]], [T`-\dfrac1{27}\bigg)`, w3[2]]]} />
      <Label x={650} y={380} start={w3[2]} size={48} weight={900} color={ANN}>late × extra</Label>
      <Label x={680} y={586} start={w4[2]} size={48} weight={900} color={ANN}>per person</Label>
      <EqSplit x={120} y={532} size={64} parts={[[T`=\dfrac13`, w4[0]], [T`\times\dfrac2{27}`, w4[1]], [T`=\dfrac2{81}`, w4[2]]]} />
      <EqSplit x={1020} y={134} size={64} parts={[[T`3\times\dfrac2{81}`, w5[0]], [T`=\dfrac2{27}`, w5[1]]]} />
      <EqSplit x={1020} y={326} size={64} parts={[[T`\dfrac39`, w5[2]], [T`=\dfrac9{27}`, w5[3]]]} />
      <Label x={1490} y={186} start={wf(scene, 5, 'too')} size={48} weight={900} color={RED}>too much</Label>
      <Label x={1330} y={378} start={w5[2]} size={48} weight={900} color={RED}>rough</Label>
      <EqSplit x={1020} y={528} size={64} lastColor={OK} parts={[[T`\dfrac9{27}`, w6[0]], [T`-\dfrac2{27}`, w6[1]], [T`=\dfrac7{27}`, w6[2]]]} />
      <Chime start={lineEnd(scene, 6)} />
      <Chip x={960} y={748} center start={wf(scene, 7, 'rough')} color={ANN} size={54}>rough guess, then trim the edge</Chip>
    </>
  );
};

// ---------- traps ----------
const TrapCard: React.FC<{ from: number; to?: number; title: React.ReactNode; children: React.ReactNode; boxed?: boolean }> = ({ from, to = INF, title, children, boxed = true }) => (
  <Win from={from} to={to}>
    {boxed && <div style={{ position: 'absolute', left: 90, top: 130, width: 1740, height: 700, boxSizing: 'border-box', background: '#fff', border: `6px solid ${RED}`, borderRadius: 34, boxShadow: '0 6px 24px rgba(30,40,80,0.08)' }} />}
    <div style={{ position: 'absolute', left: boxed ? 130 : 1060, top: boxed ? 150 : 140, display: 'flex', alignItems: 'center', gap: 16, background: RED, color: '#fff', borderRadius: 999, padding: '2px 30px', fontSize: 52, fontWeight: 900 }}>{title}</div>
    {children}
  </Win>
);
const tt = (letter: string, val: string) => <span>{letter} · {val}</span>;

const Traps: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L = (i: number) => at(scene, i, 0);
  // 2D square for D: origin (260, 760), 160 px per unit, y up
  const sx = (a: number) => 260 + a * 160, sy = (b: number) => 730 - b * 160;
  const pts = (ps: [number, number][]) => ps.map(([a, b]) => `${sx(a)},${sy(b)}`).join(' ');
  const BP = BOXP;
  const tRed = wf(scene, 2, 'miss');
  const tPulse = wf(scene, 2, 'red');
  const pulse = f >= tPulse ? 0.25 * Math.sin((f - tPulse) / 3) ** 2 : 0;
  const mv = ease(f, wf(scene, 3, 'together'), 26);
  const cube = cubeV(0, 1);
  const tC = [wf(scene, 0, 'three over nine'), wf(scene, 0, 'nine', 0, 12)];
  const dotAt = [0.6, 1.1, 1.4] as V3;
  const dotP = BP(dotAt);
  const tDot = wf(scene, 7, 'they');
  const tGreen = wf(scene, 7, 'any');
  const w3 = [wf(scene, 3, 'four'), wf(scene, 3, 'five over nine')];
  const miniG = [0, 1, 2].map((perm) => ({ perm, P: mkP(1060 + perm * 250, 650, 0.3, 3) }));
  return (
    <>
      <TrapCard from={L(0)} to={L(1)} title={tt('C', '1/3')}>
        <Label x={190} y={310} start={wf(scene, 0, 'rough')} size={60} weight={900} color={INK}>the rough answer</Label>
        <EqSplit x={190} y={400} size={84} lastColor={RED} parts={[[T`\dfrac39`, tC[0]], [T`=\dfrac13`, tC[1]]]} />
        <Label x={190} y={680} start={wf(scene, 0, 'forgets')} size={52} weight={800} color={RED}>no edge fix</Label>
        <Ov>
          <line x1={760} y1={700} x2={1720} y2={700} stroke={INK} strokeWidth={6} />
          <text x={1400} y={780} fontSize={48} fontWeight={800} fill={MUT} textAnchor="middle" fontFamily="inherit">2:00</text>
          <line x1={1400} y1={640} x2={1400} y2={710} stroke={INK} strokeWidth={8} />
          <rect x={1120} y={600} width={280} height={70} fill={OK} opacity={0.3} stroke={OK} strokeWidth={4} strokeDasharray="10 8" />
          {f >= wf(scene, 0, 'cuts') && <rect x={1400} y={600} width={280} height={70} fill={RED} opacity={0.32} stroke={RED} strokeWidth={4} strokeDasharray="10 8" />}
        </Ov>
        <Label x={1540} y={520} center start={wf(scene, 0, 'cuts')} size={52} weight={900} color={RED}>cut off!</Label>
      </TrapCard>
      <TrapCard from={L(1)} to={L(5)} title={tt('D', '5/9')}>
        <Ov>
          <rect x={sx(0)} y={sy(3)} width={480} height={480} fill="#f6f7fb" stroke={INK} strokeWidth={5} />
          {f >= wf(scene, 1, 'meet') && (
            <g opacity={ease(f, wf(scene, 1, 'meet'), 12)}>
              <polygon points={pts([[0, 0], [1, 0], [3, 2], [3, 3], [2, 3], [0, 1]])} fill={OK} opacity={0.4 * (1 - 0.7 * mv)} />
            </g>
          )}
          {f >= tRed && (
            <g opacity={ease(f, tRed, 12)}>
              <polygon points={pts([[1, 0], [3, 0], [3, 2]])} fill={RED} opacity={0.45 + pulse} />
              {mv > 0 && <polygon points={pts([[0, 1], [0, 3], [2, 3]])} fill="none" stroke={RED} strokeWidth={4} strokeDasharray="10 8" opacity={0.7} />}
              <polygon points={pts([[mv, 1 - mv], [mv, 3 - mv], [2 + mv, 3 - mv]])} fill={RED} opacity={0.45 + pulse} />
            </g>
          )}
          {f >= wf(scene, 1, 'ben') && <text x={sx(1.5)} y={sy(0) + 58} fontSize={50} fontWeight={900} fill={BEN} textAnchor="middle" fontFamily="inherit">Ben</text>}
          {f >= wf(scene, 1, 'cy') && <text x={sx(0) - 20} y={sy(1.5) + 14} fontSize={50} fontWeight={900} fill={CY} textAnchor="end" fontFamily="inherit">Cy</text>}
          {f >= wf(scene, 2, 'twenty') && (
            <g fontSize={52} fontWeight={900} fill={INK} fontFamily="inherit" opacity={ease(f, wf(scene, 2, 'twenty'), 10)}>
              <text x={sx(2)} y={sy(0) - 14} textAnchor="middle">2</text>
              <text x={sx(3) + 18} y={sy(1) + 18}>2</text>
            </g>
          )}
        </Ov>
        <EqSplit x={900} y={330} size={84} lastColor={RED} parts={[[T`\dfrac{9-4}{9}`, w3[0]], [T`=\dfrac59`, w3[1]]]} />
        <Label x={900} y={640} start={wf(scene, 4, 'third')} size={72} weight={900} color={ANN}>+ Ann</Label>
        <Label x={1180} y={640} start={wf(scene, 4, 'smaller')} size={72} weight={900} color={RED}>↓ smaller</Label>
      </TrapCard>
      <TrapCard from={L(5)} to={L(6)} title={tt('E', '20/27')}>
        <Ov>
          {f >= wf(scene, 5, 'left') && <polygon points={([[0, 0, 0], [3, 0, 0], [3, 3, 0], [3, 3, 3], [0, 3, 3], [0, 0, 3]] as V3[]).map((v) => BP(v).join(',')).join(' ')} fill={RED} opacity={0.22 * ease(f, wf(scene, 5, 'left'), 12)} />}
          <BoxFrame P={BP} ticks={false} />
          {miniG.map(({ perm, P }) => f >= wf(scene, 5, 'chance') + perm * 10 && (
            <g key={perm} opacity={ease(f, wf(scene, 5, 'chance') + perm * 10, 10)}>
              <BoxFrame P={P} ticks={false} />
              <Solid P={P} perm={perm} tip={1} />
            </g>
          ))}
        </Ov>
        <Chip x={462} y={490} center soft start={wf(scene, 5, 'never')} color={RED} size={50}>never together</Chip>
        <Label x={1080} y={720} start={wf(scene, 5, 'chance')} size={52} weight={900} color={OK}>the good part</Label>
        <Eq x={1080} y={250} tex={T`1-\dfrac7{27}=\dfrac{20}{27}`} start={wf(scene, 5, 'left')} size={76} color={RED} />
      </TrapCard>
      <TrapCard from={L(6)} title={tt('A', '1/27')} boxed={false}>
        <Ov>
          <BoxFrame P={BP} ticks />
          {f >= wf(scene, 6, 'set') && <g opacity={ease(f, wf(scene, 6, 'set'), 10)}><Poly P={BP} verts={cube} faces={CUBE_F} color={RED} edge="#a31f1f" /></g>}
          {f >= tDot && (
            <circle cx={dotP[0]} cy={dotP[1]} r={16 * Math.min(1, pop(f, tDot))} fill={f >= tGreen ? OK : INK} stroke="#fff" strokeWidth={4} />
          )}
        </Ov>
        <Eq x={1060} y={230} tex={T`\left(\dfrac13\right)^3=\dfrac1{27}`} start={wf(scene, 6, 'cubed')} size={76} />
        <Label x={1060} y={500} start={wf(scene, 6, 'like')} size={54} weight={900} color={RED}>1:00–1:20 only</Label>
        <Label x={1060} y={600} start={tGreen} size={58} weight={900} color={OK}>they can meet any time</Label>
      </TrapCard>
    </>
  );
};

// ---------- variant ----------
const Variant: SceneComponent = ({ scene }) => {
  const tTh = wf(scene, 0, 'thirty');
  return (
    <>
      <Chip x={960} y={140} center start={tTh} color={BEN} size={64}>Each stays 30 minutes</Chip>
      <TL units={2} bars={[{ i: 0, u: 0.4, from: wf(scene, 0, 'same'), text: '30 min', tfrom: tTh }, { i: 1, u: 0.8, from: wf(scene, 0, 'park'), text: '30 min', tfrom: tTh + 8 }, { i: 2, u: 1.0, from: wf(scene, 0, 'hour'), text: '30 min', tfrom: tTh + 16 }]} />
      <Label x={960} y={680} center start={wf(scene, 1, 'chance')} size={60} weight={900}>What is the chance all 3 are together?</Label>
    </>
  );
};
const Pause2: SceneComponent = ({ scene }) => (
  <>
    <div style={{ position: 'absolute', left: 60, top: 190, width: 1180, boxSizing: 'border-box', background: C.card, borderRadius: 28, padding: '34px 44px', boxShadow: '0 6px 24px rgba(30,40,80,0.08)', fontSize: 54, fontWeight: 700, lineHeight: 1.35 }}>
      Ann, Ben and Cy each arrive at a random time between 1:00 and 2:00, but now each stays <span style={{ color: BEN, fontWeight: 900 }}>30 minutes</span>. What is the chance all three are there together at some moment?
    </div>
    <Countdown scene={scene} seconds={5} x={1560} y={540} tick={TICK} />
  </>
);

// ---------- variant answer ----------
const VP = mkP(240, 768, 1, 2);
const VarAns: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const prog = ease(f, 4, 40);
  const tStick = wf(scene, 1, 'stick');
  const tTip = wf(scene, 1, 'pyramid');
  const stick = ease(f, tStick, 24) * 1;
  const tip = ease(f, tTip, 20);
  const w0 = [wf(scene, 0, 'volume'), wf(scene, 0, 'eight')];
  const w1 = [wf(scene, 1, 'volume one', 1), wf(scene, 1, 'one over three')];
  const w2 = [wf(scene, 2, 'four over three'), wf(scene, 2, 'times'), wf(scene, 2, 'four', 0, 0, 1), wf(scene, 2, 'four over eight'), wf(scene, 2, 'one over two')];
  const w3 = [wf(scene, 3, 'three over four'), wf(scene, 3, 'one over four'), wf(scene, 3, 'one over two')];
  return (
    <>
      <Ov>
        <BoxFrame P={VP} n={2} prog={prog} labels={[wf(scene, 0, 'box'), wf(scene, 0, 'box', 0, 8), wf(scene, 0, 'box', 0, 16)]} />
        {stick > 0.02 && <Solid P={VP} t0={1} t1={stick} tip={0} />}
        {tip > 0 && <Solid P={VP} t0={1} t1={1} tip={tip} />}
      </Ov>
      <EqSplit x={1180} y={112} size={60} end={w3[0]} parts={[[T`2\times2\times2`, w0[0]], [T`=8`, w0[1]]]} />
      <EqSplit x={1180} y={206} size={60} end={w3[0]} parts={[[T`1`, w1[0]], [T`+\dfrac13`, w1[1]], [T`=\dfrac43`, w2[0]]]} />
      <EqSplit x={1180} y={388} size={60} end={w3[0]} parts={[[T`3\times\dfrac43`, w2[1]], [T`=4`, w2[2]]]} />
      <EqSplit x={1180} y={576} size={84} end={w3[0]} lastColor={OK} parts={[[T`\dfrac48`, w2[3]], [T`=\dfrac12`, w2[4]]]} />
      <Chime start={lineEnd(scene, 2)} />
      <EqSplit x={1080} y={150} size={72} lastColor={OK} parts={[[T`\dfrac34`, w3[0]], [T`-\dfrac14`, w3[1]], [T`=\dfrac12`, w3[2]]]} />
      <Eq x={1080} y={340} tex={T`\text{rough: }3\times\dfrac12\times\dfrac12`} start={w3[0] + 6} size={56} color={MUT} />
      <Eq x={1080} y={505} tex={T`\text{edge: }3\times\dfrac12\times\left(\dfrac14-\dfrac1{12}\right)`} start={w3[1] + 6} size={56} color={MUT} />
      <CheckMark x={1560} y={244} start={wf(scene, 3, 'also')} r={40} />
    </>
  );
};

// ---------- recap ----------
const Recap: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const P = mkP(240, 790, 0.9, 3);
  const tB = wf(scene, 0, 'before');
  return (
    <>
      <TL lab="none" to={at(scene, 1, 0)} bars={[{ i: 0, u: 0.6, from: 2 }, { i: 1, u: 1.1, from: 4 }, { i: 2, u: 1.4, from: 6 }]} glow={{ from: tB, a: 1.4, b: 1.6 }}
        over={(g) => (
          <g opacity={ease(f, tB, 10)}>
            <line x1={g.X(1.6)} y1={g.top - 38} x2={g.X(1.6)} y2={g.axis} stroke={RED} strokeWidth={6} strokeDasharray="12 9" />
            <line x1={g.X(1.4)} y1={g.top - 38} x2={g.X(1.4)} y2={g.axis} stroke={CY} strokeWidth={6} strokeDasharray="12 9" />
          </g>
        )} />
      <Chip x={960} y={600} center start={wf(scene, 0, 'last')} end={at(scene, 1, 0)} color={OK} size={52}>last arrival before first leaves</Chip>
      <Win from={wf(scene, 1, 'put')} to={at(scene, 2, 0.05)}>
        <Ov>
          <BoxFrame P={P} ticks={false} />
          <Solid P={P} tip={1} />
        </Ov>
        <Label x={1040} y={260} start={wf(scene, 1, 'stick')} size={60} weight={900} color={OK}>stick + pyramid</Label>
        <Eq x={1040} y={380} tex={T`\times 3`} start={wf(scene, 1, 'three')} size={150} color={OK} />
      </Win>
      <SignOff start={at(scene, 2, 0.1)} text="You have got this!" />
    </>
  );
};

const SCENES: Record<string, SceneComponent> = {
  intro: Intro,
  question: Question,
  asked: Asked,
  try1: Pause1,
  'sol1-key': Sol1Key,
  'sol1-box': Sol1Box,
  'sol1-stick': Sol1Stick,
  'sol1-total': Sol1Total,
  sol2: Sol2,
  'sol2-fix': Sol2Fix,
  traps: Traps,
  variant: Variant,
  try2: Pause2,
  'variant-answer': VarAns,
  recap: Recap,
};

export const Video: React.FC<{ timeline: Timeline | null }> = ({ timeline }) =>
  timeline ? <Explainer timeline={timeline} scenes={SCENES} badge="AMC 10-style · Level 5" /> : null;

// YouTube thumbnail (`<slug>-thumb`): three friends' 20-minute visits on a 1:00-2:00 timeline, a big "?" over the overlap.
export const Thumb: React.FC = () => (
  <ThumbFrame chip="AMC 10 Practice" lines={['What Are', 'the', <span key="u" style={{ color: RED }}>Odds?</span>]}>
    <svg width={700} height={600} viewBox="0 0 700 600" style={{ display: 'block' }}>
      {[0, 1, 2, 3].map((i) => <line key={i} x1={70 + i * (560 / 3)} y1={190} x2={70 + i * (560 / 3)} y2={500} stroke={C.line} strokeWidth={4} strokeDasharray="8 8" />)}
      {[[0.6, 200, ANN, 'Ann'], [1.1, 290, BEN, 'Ben'], [1.4, 380, CY, 'Cy']].map(([u, y, c, n]) => (
        <rect key={String(n)} x={70 + (u as number) * (560 / 3)} y={y as number} width={560 / 3} height={80} rx={16} fill={c as string} />
      ))}
      <rect x={70 + 1.4 * (560 / 3)} y={180} width={0.2 * (560 / 3)} height={300} fill={OK} opacity={0.45} />
      {[[0.6, 200, 'Ann'], [1.1, 290, 'Ben'], [1.4, 380, 'Cy']].map(([u, y, n]) => (
        <text key={String(n)} x={70 + (u as number) * (560 / 3) + 560 / 6} y={(y as number) + 57} fontSize={50} fontWeight={900} fill="#fff" textAnchor="middle" fontFamily="inherit">{n as string}</text>
      ))}
      <line x1={50} y1={500} x2={650} y2={500} stroke={INK} strokeWidth={8} strokeLinecap="round" />
      <text x={70} y={575} fontSize={52} fontWeight={800} fill={MUT} textAnchor="middle" fontFamily="inherit">1:00</text>
      <text x={630} y={575} fontSize={52} fontWeight={800} fill={MUT} textAnchor="middle" fontFamily="inherit">2:00</text>
      <text x={70 + 1.5 * (560 / 3)} y={160} fontSize={170} fontWeight={900} fill={OK} textAnchor="middle" fontFamily="inherit">?</text>
    </svg>
  </ThumbFrame>
);

export type { Scene };
