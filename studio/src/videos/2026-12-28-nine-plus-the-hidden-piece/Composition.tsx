import { Audio, Sequence, staticFile, useCurrentFrame } from 'remotion';
import { ease, fadeUp, pop, range } from '../../lib/anim';
import { Explainer, at, type Scene, type SceneComponent, type Timeline } from '../../lib/Explainer';
import { Countdown } from '../../lib/PauseCard';
import { Stage } from '../../lib/grid';
import { NUNITO } from '../../lib/fonts';
import { SignOff } from '../../lib/Brand';
import { Tex } from '../../lib/Tex';
import { Answer, Confetti, Pill, Text } from '../../lib/ui';
import { C } from '../../lib/theme';
import { ThumbFrame } from '../../lib/Thumb';
import WORDS from './words.json';

export const SLUG = '2026-12-28-nine-plus-the-hidden-piece';
const CHIME = staticFile(`${SLUG}/sfx/fs-541985.mp3`); // Freesound CC0, see sfx/FREESOUND-CREDITS.md
const TICK = staticFile(`${SLUG}/sfx/fs-668355.mp3`);

type Pt = [number, number];

const GREEN = C.primary; // half of angle A and every angle equal to it
const VIO = C.violet; // half of angle B
const RED = C.red; // traps
const OK = C.green; // correct answer
const AMB = C.amber; // the full angle C (orange), equal sides
const BLU = C.blue;
const INK = '#4a5060';
const TINT = '#6f86b5';
const GOLD = '#b87400';

// ---------- word timing (words.json: whisper-aligned) ----------
type Words = Record<string, [string, number][]>;
const WS = (s: Scene, i: number): [string, number][] =>
  (WORDS as unknown as Words)[`${s.id}:${i}`].flatMap(([w, f]) => w.split('-').map((p): [string, number] => [p, f]));
const toks = (p: string) => p.toLowerCase().split(/[^a-z0-9']+/).filter(Boolean);
/** Scene-relative frame of a spoken phrase in line i (`skip` words into it). Throws when the phrase is not there. */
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
const sq = (s: Scene, i: number, words: string) => {
  const ws = WS(s, i);
  let cur = 0;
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

// ---------- layouts ----------
type Lay = { A: Pt; B: Pt; C: Pt; I: Pt; M: Pt; O: Pt; R: number; rin: number };
// Before the pause the figure is off-scale (angles A, B = 50, 28; verify.py section 7): AI = 9 or MB = 7 used as a ruler never lands on 16.
const OFF: Lay = { A: [737.6, 354.7], B: [202.8, 639], C: [677.2, 639], I: [597.5, 540.6], M: [440, 749.6], O: [440, 440], R: 309.6, rin: 98.4 };
// From solution 1 on it is the bank figure, to scale (AI = 9, IM = MB = 7).
const ON: Lay = { A: [737.4, 353.2], B: [237, 673.6], C: [643, 673.6], I: [570.1, 576.1], M: [439.8, 749.8], O: [440, 440], R: 309.6, rin: 97.5 };
// The variant is another triangle, off-scale too (angles A, B = 54, 51; verify.py section 8).
const VAR: Lay = { A: [565.9, 157.2], B: [189.5, 622], C: [690.5, 622], I: [498.4, 474.6], M: [440, 749.6], O: [440, 440], R: 309.6, rin: 147.4 };
const lp = (a: Pt, b: Pt, t: number): Pt => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t];
const layAt = (t: number): Lay => ({
  A: lp(OFF.A, ON.A, t), B: lp(OFF.B, ON.B, t), C: lp(OFF.C, ON.C, t), I: lp(OFF.I, ON.I, t), M: lp(OFF.M, ON.M, t), O: ON.O, R: ON.R, rin: OFF.rin + (ON.rin - OFF.rin) * t,
});

// ---------- helpers ----------
const RAD = Math.PI / 180;
const angOf = (v: Pt, p: Pt) => Math.atan2(p[1] - v[1], p[0] - v[0]) / RAD;
const polar = (v: Pt, r: number, deg: number): Pt => [v[0] + r * Math.cos(deg * RAD), v[1] + r * Math.sin(deg * RAD)];
const nd = (x: number) => ((((x % 360) + 360 + 180) % 360) - 180);
const mid = (p: Pt, q: Pt): Pt => [(p[0] + q[0]) / 2, (p[1] + q[1]) / 2];
const bump = (f: number, s: number, d = 18) => Math.sin(Math.min(1, Math.max(0, (f - s) / d)) * Math.PI);
const win = (f: number, a: number, b: number) => ease(f, a, 6) * (1 - ease(f, b, 8));
const lerpAng = (a: number, b: number, t: number) => a + nd(b - a) * t;

/** Point `d` px from the middle of pq, on the side away from `from`. */
const away = (p: Pt, q: Pt, from: Pt, d: number): Pt => {
  const m = mid(p, q);
  const len = Math.hypot(q[0] - p[0], q[1] - p[1]);
  let nx = -(q[1] - p[1]) / len;
  let ny = (q[0] - p[0]) / len;
  if ((m[0] - from[0]) * nx + (m[1] - from[1]) * ny < 0) {
    nx = -nx;
    ny = -ny;
  }
  return [m[0] + nx * d, m[1] + ny * d];
};

/** Point at fraction t along pq, pushed d px to the side away from `from`. */
const sideAt = (p: Pt, q: Pt, t: number, from: Pt, d: number): Pt => {
  const m = lp(p, q, t);
  const len = Math.hypot(q[0] - p[0], q[1] - p[1]);
  let nx = -(q[1] - p[1]) / len;
  let ny = (q[0] - p[0]) / len;
  if ((m[0] - from[0]) * nx + (m[1] - from[1]) * ny < 0) {
    nx = -nx;
    ny = -ny;
  }
  return [m[0] + nx * d, m[1] + ny * d];
};


// ---------- drawing primitives (pixels, inside <Stage>) ----------
const Seg: React.FC<{ a: Pt; b: Pt; color: string; w?: number; o?: number; p?: number; dash?: string }> = ({ a, b, color, w = 6, o = 1, p = 1, dash }) => {
  if (o <= 0 || p <= 0) return null;
  const e = lp(a, b, p);
  return <line x1={a[0]} y1={a[1]} x2={e[0]} y2={e[1]} stroke={color} strokeWidth={w} strokeLinecap="round" opacity={o} strokeDasharray={dash} />;
};

/** Thick soft halo + solid core: a segment "glowing". */
const GSeg: React.FC<{ a: Pt; b: Pt; color: string; o: number; w?: number }> = ({ a, b, color, o, w = 8 }) =>
  o <= 0 ? null : (
    <g>
      <line x1={a[0]} y1={a[1]} x2={b[0]} y2={b[1]} stroke={color} strokeWidth={w + 16} strokeLinecap="round" opacity={0.28 * o} />
      <line x1={a[0]} y1={a[1]} x2={b[0]} y2={b[1]} stroke={color} strokeWidth={w} strokeLinecap="round" opacity={o} />
    </g>
  );

const Lbl: React.FC<{ p: Pt; text: string; color?: string; size?: number; o?: number; s?: number }> = ({ p, text, color = C.ink, size = 52, o = 1, s = 1 }) =>
  o <= 0 ? null : (
    <text x={p[0]} y={p[1]} fill={color} opacity={o} fontFamily={NUNITO} fontWeight={900} fontSize={size * s} textAnchor="middle" dominantBaseline="central" paintOrder="stroke" stroke={C.bg} strokeWidth={10} strokeLinejoin="round">
      {text}
    </text>
  );

const Ring: React.FC<{ p: Pt; color: string; o: number; r?: number }> = ({ p, color, o, r = 30 }) =>
  o <= 0 ? null : <circle cx={p[0]} cy={p[1]} r={r + (1 - o) * 14} fill="none" stroke={color} strokeWidth={7} opacity={o} />;

const Fill: React.FC<{ pts: Pt[]; color: string; o: number }> = ({ pts, color, o }) =>
  o <= 0 ? null : <path d={`M ${pts.map((p) => p.join(' ')).join(' L ')} Z`} fill={color} opacity={o} />;

const CircArc: React.FC<{ L: Lay; a0: number; a1: number; color: string; w?: number; o?: number; p?: number }> = ({ L, a0, a1, color, w = 12, o = 1, p = 1 }) => {
  if (o <= 0 || p <= 0) return null;
  const s = polar(L.O, L.R, a0);
  const e = polar(L.O, L.R, a0 + (a1 - a0) * p);
  return <path d={`M ${s[0]} ${s[1]} A ${L.R} ${L.R} 0 ${Math.abs(a1 - a0) * p > 180 ? 1 : 0} ${a1 > a0 ? 1 : 0} ${e[0]} ${e[1]}`} fill="none" stroke={color} strokeWidth={w} strokeLinecap="round" opacity={o} />;
};

/** Angle marker at vertex v between directions a0 and a1 (degrees, screen coordinates). */
const Wedge: React.FC<{ v: Pt; a0: number; a1: number; r: number; color: string; o?: number; fill?: number; w?: number; ticks?: number }> = ({ v, a0, a1, r, color, o = 1, fill = 0.22, w = 7, ticks = 0 }) => {
  if (o <= 0) return null;
  const d = nd(a1 - a0);
  const p0 = polar(v, r, a0);
  const p1 = polar(v, r, a0 + d);
  const sw = d > 0 ? 1 : 0;
  const m = a0 + d / 2;
  return (
    <g opacity={o}>
      <path d={`M ${v[0]} ${v[1]} L ${p0[0]} ${p0[1]} A ${r} ${r} 0 0 ${sw} ${p1[0]} ${p1[1]} Z`} fill={color} opacity={fill} />
      <path d={`M ${p0[0]} ${p0[1]} A ${r} ${r} 0 0 ${sw} ${p1[0]} ${p1[1]}`} fill="none" stroke={color} strokeWidth={w} strokeLinecap="round" />
      {range(ticks).map((i) => {
        const a = m + (i - (ticks - 1) / 2) * Math.max(7, 700 / r);
        const s = polar(v, r - 13, a);
        const e = polar(v, r + 13, a);
        return <line key={i} x1={s[0]} y1={s[1]} x2={e[0]} y2={e[1]} stroke={color} strokeWidth={6} strokeLinecap="round" />;
      })}
    </g>
  );
};
const W = (L: Lay, v: keyof Lay, p1: keyof Lay, p2: keyof Lay, r: number, color: string, o = 1, extra: { fill?: number; w?: number; ticks?: number } = {}) => (
  <Wedge v={L[v] as Pt} a0={angOf(L[v] as Pt, L[p1] as Pt)} a1={angOf(L[v] as Pt, L[p2] as Pt)} r={r} color={color} o={o} {...extra} />
);

/** Equal-length tick marks across the middle of a segment. */
const SegTicks: React.FC<{ a: Pt; b: Pt; n?: number; color: string; o?: number }> = ({ a, b, n = 1, color, o = 1 }) => {
  if (o <= 0) return null;
  const m = mid(a, b);
  const len = Math.hypot(b[0] - a[0], b[1] - a[1]);
  const ux = (b[0] - a[0]) / len;
  const uy = (b[1] - a[1]) / len;
  return (
    <g opacity={o} stroke={color} strokeWidth={7} strokeLinecap="round">
      {range(n).map((i) => {
        const c: Pt = [m[0] + ux * (i - (n - 1) / 2) * 14, m[1] + uy * (i - (n - 1) / 2) * 14];
        return <line key={i} x1={c[0] - uy * 16} y1={c[1] + ux * 16} x2={c[0] + uy * 16} y2={c[1] - ux * 16} />;
      })}
    </g>
  );
};

const Cross: React.FC<{ p: Pt; o: number; size?: number }> = ({ p, o, size = 56 }) =>
  o <= 0 ? null : (
    <g opacity={o} stroke={RED} strokeWidth={13} strokeLinecap="round">
      <line x1={p[0] - size / 2} y1={p[1] - size / 2} x2={p[0] + size / 2} y2={p[1] + size / 2} />
      <line x1={p[0] + size / 2} y1={p[1] - size / 2} x2={p[0] - size / 2} y2={p[1] + size / 2} />
    </g>
  );


// ---------- the base figure ----------
const POINTS: [keyof Lay, string, Pt][] = [
  ['A', 'A', [36, -20]], ['B', 'B', [-42, 16]], ['C', 'C', [44, 18]], ['M', 'M', [0, 46]], ['I', 'I', [-44, -18]],
];
/** Circle, triangle ABC, segment AM and (by default) MB; `third` picks MB, MC (variant) or nothing. */
const Base: React.FC<{ L: Lay; circColor?: string; third?: 'MB' | 'MC' | 'none'; ptsO?: number }> = ({ L, circColor = INK, third = 'MB', ptsO = 1 }) => (
  <g>
    <circle cx={L.O[0]} cy={L.O[1]} r={L.R} fill="none" stroke={circColor} strokeWidth={4} />
    <path d={`M ${L.A.join(' ')} L ${L.B.join(' ')} L ${L.C.join(' ')} Z`} fill="none" stroke={INK} strokeWidth={4} strokeLinejoin="round" />
    <line x1={L.A[0]} y1={L.A[1]} x2={L.M[0]} y2={L.M[1]} stroke={INK} strokeWidth={4} />
    {third !== 'none' && <line x1={L.M[0]} y1={L.M[1]} x2={(third === 'MB' ? L.B : L.C)[0]} y2={(third === 'MB' ? L.B : L.C)[1]} stroke={INK} strokeWidth={4} />}
    {POINTS.map(([k, t, o]) => {
      const off = L === VAR && k === 'A' ? [46, 0] : o; // clear of the chapter pill
      const p = L[k] as Pt;
      return (
        <g key={t} opacity={ptsO}>
          <circle cx={p[0]} cy={p[1]} r={k === 'I' || k === 'M' ? 10 : 8} fill={C.ink} />
          <Lbl p={[p[0] + off[0], p[1] + off[1]]} text={t} />
        </g>
      );
    })}
  </g>
);
const NotToScale: React.FC<{ o?: number }> = ({ o = 1 }) => <Lbl p={[200, 812]} text="not to scale" color={C.muted} size={48} o={o} />;
/** Thin bracket parallel to AM, `d` px to its left, with a label beside it. */
const Bracket: React.FC<{ L: Lay; text: string; color: string; o: number; d?: number; at?: number }> = ({ L, text, color, o, d = 96, at: u = 0.5 }) => {
  if (o <= 0) return null;
  const dx = L.M[0] - L.A[0], dy = L.M[1] - L.A[1], len = Math.hypot(dx, dy);
  const n: Pt = [-dy / len, dx / len]; // unit normal, pointing left and up for a line going down-left
  const a: Pt = [L.A[0] + n[0] * d, L.A[1] + n[1] * d];
  const b: Pt = [L.M[0] + n[0] * d, L.M[1] + n[1] * d];
  const m = lp(a, b, u);
  return (
    <g opacity={o}>
      <line x1={a[0]} y1={a[1]} x2={b[0]} y2={b[1]} stroke={color} strokeWidth={7} strokeLinecap="round" />
      <line x1={a[0]} y1={a[1]} x2={a[0] - n[0] * 24} y2={a[1] - n[1] * 24} stroke={color} strokeWidth={6} strokeLinecap="round" />
      <line x1={b[0]} y1={b[1]} x2={b[0] - n[0] * 24} y2={b[1] - n[1] * 24} stroke={color} strokeWidth={6} strokeLinecap="round" />
      <Lbl p={[m[0] + n[0] * 44, m[1] + n[1] * 44]} text={text} color={color} size={64} />
    </g>
  );
};
/** The given lengths: MB = 7 and AI = 9 (variant: MC = 12, AI = ?). */
const Given: React.FC<{ L: Lay; mb?: string; ai?: string; mbC?: string; aiC?: string; sMb?: number; sAi?: number; third?: 'MB' | 'MC'; o?: number; oMb?: number; oAi?: number }> = ({
  L, mb = '7', ai = '9', mbC = C.ink, aiC = C.ink, sMb = 1, sAi = 1, third = 'MB', o = 1, oMb = 1, oAi = 1,
}) => (
  <g opacity={o}>
    <Lbl p={away(L.M, third === 'MB' ? L.B : L.C, L.I, 46)} text={mb} color={mbC} s={sMb} size={56} o={oMb} />
    <Lbl p={sideAt(L.A, L.I, 0.68, L.C, 42)} text={ai} color={aiC} s={sAi} size={56} o={oAi} />
  </g>
);

// ---------- right-panel pieces ----------
const TR: React.FC<{ x: number; y: number; start: number; tex: string; size?: number; color?: string; end?: number }> = ({ x, y, start, tex, size = 60, color = C.ink, end }) => {
  const f = useCurrentFrame();
  const o = ease(f, start, 14) * (end === undefined ? 1 : 1 - ease(f, end, 10));
  if (o <= 0) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, whiteSpace: 'nowrap', transform: `translateY(${(1 - ease(f, start, 14)) * 24}px)`, opacity: o }}>
      <Tex tex={tex} size={size} color={color} />
    </div>
  );
};
const TX: React.FC<{ x: number; y: number; start: number; size?: number; color?: string; w?: number; weight?: number; end?: number; children: React.ReactNode }> = ({ x, y, start, size = 52, color = C.ink, w = 880, weight = 800, end, children }) => {
  const f = useCurrentFrame();
  const o = ease(f, start, 14) * (end === undefined ? 1 : 1 - ease(f, end, 10));
  if (o <= 0) return null;
  return (
    <Text x={x} y={y} w={w} size={size} color={color} weight={weight} style={{ transform: `translateY(${(1 - ease(f, start, 14)) * 24}px)`, opacity: o }}>
      {children}
    </Text>
  );
};
const gt = (s: string) => `{\\color{#0cc281}${s}}`;
const vt = (s: string) => `{\\color{#7b61ff}${s}}`;
const rt = (s: string) => `{\\color{#ef4343}${s}}`;
const okt = (s: string) => `{\\color{#21c45d}${s}}`;
const Mt: React.FC<{ t: string }> = ({ t }) => <span style={{ whiteSpace: 'nowrap' }}><Tex tex={t} size={48} /></span>;

const ot = (s: string) => `{\\color{#f59f0a}${s}}`;

const VALUES = [7, 9, 14, 16, 18];
const Chips: React.FC<{ x?: number; y?: number; start: number; pulses?: number[]; states?: Record<number, 'trap' | 'ok' | 'dim'>; end?: number }> = ({ x = 930, y = 745, start, pulses = [], states = {}, end }) => {
  const f = useCurrentFrame();
  const o = ease(f, start, 12) * (end === undefined ? 1 : 1 - ease(f, end, 10));
  if (o <= 0) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, display: 'flex', gap: 22, opacity: o, transform: `translateY(${(1 - ease(f, start, 12)) * 20}px)` }}>
      {VALUES.map((v, i) => {
        const st = states[v];
        const b = pulses[i] === undefined ? 0 : bump(f, pulses[i], 14);
        return (
          <div
            key={v}
            style={{
              width: 112, height: 88, borderRadius: 22, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 58, fontWeight: 900,
              background: st === 'ok' ? OK : st === 'trap' ? '#fde4e4' : C.card,
              color: st === 'ok' ? '#fff' : st === 'trap' ? RED : C.ink,
              border: st === 'trap' ? `4px solid ${RED}` : '4px solid transparent',
              opacity: st === 'dim' ? 0.4 : 1,
              transform: `scale(${1 + 0.18 * b})`,
              boxShadow: b > 0.05 ? `0 0 0 ${6 * b}px rgba(60,131,246,${0.35 * b})` : '0 4px 14px rgba(30,40,80,0.08)',
            }}
          >
            {v}
          </div>
        );
      })}
    </div>
  );
};

const Panel: React.FC<{ x?: number; y: number; w?: number; h: number; start: number; end?: number; border?: string }> = ({ x = 990, y, w = 900, h, start, end, border }) => {
  const f = useCurrentFrame();
  const o = ease(f, start, 12) * (end === undefined ? 1 : 1 - ease(f, end, 10));
  if (o <= 0) return null;
  return <div style={{ position: 'absolute', left: x, top: y, width: w, height: h, borderRadius: 30, background: C.card, border: border ? `5px solid ${border}` : 'none', boxShadow: '0 8px 30px rgba(30,40,80,0.08)', opacity: o }} />;
};

const HL: React.FC<{ on: number; end?: number; children: React.ReactNode }> = ({ on, end, children }) => {
  const f = useCurrentFrame();
  const p = ease(f, on, 16) * (end === undefined ? 1 : 1 - ease(f, end, 10));
  return (
    <span style={{ backgroundImage: `linear-gradient(${C.primarySoft}, ${C.primarySoft})`, backgroundSize: `${p * 100}% 100%`, backgroundRepeat: 'no-repeat', borderRadius: 8, padding: '0 4px' }}>{children}</span>
  );
};

const Chime: React.FC<{ at: number }> = ({ at: s }) => (
  <Sequence from={s} durationInFrames={60} layout="none">
    <Audio src={CHIME} volume={0.3} />
  </Sequence>
);


// ---------- small shared pieces ----------
const X0 = 930; // left edge of the right-hand panel content
const MET = '#8d9ab3';
const AG = gt('\\angle'); // coloured angle signs: green, purple, orange
const AV = vt('\\angle');
const AO = ot('\\angle');
const Arrow: React.FC<{ a: Pt; b: Pt; color: string; o: number; p?: number }> = ({ a, b, color, o, p = 1 }) => {
  if (o <= 0 || p <= 0) return null;
  const e = lp(a, b, p);
  const ang = Math.atan2(b[1] - a[1], b[0] - a[0]);
  const h = (d: number): Pt => [e[0] - 30 * Math.cos(ang + d), e[1] - 30 * Math.sin(ang + d)];
  return (
    <g opacity={o}>
      <line x1={a[0]} y1={a[1]} x2={e[0]} y2={e[1]} stroke={color} strokeWidth={7} strokeDasharray="14 10" strokeLinecap="round" />
      {p >= 1 && <path d={`M ${h(0.5).join(' ')} L ${e.join(' ')} L ${h(-0.5).join(' ')}`} fill="none" stroke={color} strokeWidth={7} strokeLinecap="round" strokeLinejoin="round" />}
    </g>
  );
};

// ---------- scenes ----------
const Intro: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L = OFF;
  const nine = wf(scene, 0, 'nine');
  const sev = wf(scene, 0, 'seven');
  const isnt = wf(scene, 0, "isn't");
  const line = wf(scene, 0, 'line');
  const want = wf(scene, 0, 'we want');
  const apart = ease(f, isnt, 14);
  const am = ease(f, line, 14);
  return (
    <>
      <Stage>
        <Base L={L} />
        <GSeg a={L.A} b={L.I} color={VIO} o={bump(f, nine, 28) * 0.9} w={9} />
        <GSeg a={L.M} b={L.B} color={AMB} o={bump(f, sev, 28) * (1 - apart)} w={9} />
        <GSeg a={L.M} b={L.B} color={MET} o={0.8 * apart} w={9} />
        <GSeg a={L.A} b={L.M} color={BLU} o={am} w={10} />
        <Given L={L} oAi={ease(f, nine, 8)} oMb={ease(f, sev, 8)} sAi={1 + 0.3 * bump(f, nine, 18)} sMb={1 + 0.3 * bump(f, sev, 18)} mbC={apart > 0.3 ? MET : C.ink} />
        <NotToScale />
      </Stage>
      <div style={{ position: 'absolute', left: 1000, top: 330, opacity: ease(f, want, 12), transform: `scale(${0.8 + 0.2 * pop(f, want)})`, transformOrigin: 'left center' }}>
        <Tex tex={'AM = {?}'} size={150} color={BLU} />
      </div>
    </>
  );
};

const CardPanel: React.FC<{ start: number }> = ({ start }) => <Panel x={900} w={980} y={118} h={360} start={start} />;

const Question: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L = OFF;
  const t = (i: number, x = 0) => at(scene, i, x);
  const w = (i: number, p: string, skip = 0) => wf(scene, i, p, skip);
  const incT = w(1, 'incenter');
  const rayT = w(2, 'ray');
  const mT = w(2, 'again at m', 2);
  const sevT = w(3, 'seven');
  const nineT = w(3, 'nine');
  const whatT = w(3, 'what');
  const cardO = ease(f, 0, 12);
  const inc = ease(f, incT, 30) * (1 - ease(f, t(3, 0), 10));
  const glowAM = win(f, rayT, t(3, 0));
  const glowCirc = win(f, w(2, 'circle'), t(3, 0));
  return (
    <>
      <Stage>
        <Base L={L} circColor={glowCirc > 0 ? BLU : INK} />
        <circle cx={L.O[0]} cy={L.O[1]} r={L.R} fill="none" stroke={BLU} strokeWidth={14} opacity={0.5 * glowCirc} />
        <GSeg a={L.A} b={L.M} color={BLU} o={glowAM} />
        <Ring p={L.I} color={BLU} o={bump(f, incT, 24)} />
        <Ring p={L.M} color={BLU} o={bump(f, mT, 24)} />
        {inc > 0 && <circle cx={L.I[0]} cy={L.I[1]} r={L.rin * inc} fill="none" stroke={BLU} strokeWidth={5} strokeDasharray="14 12" opacity={0.6 * inc} />}
        <GSeg a={L.M} b={L.B} color={AMB} o={win(f, sevT - 6, sevT + 30)} />
        <GSeg a={L.A} b={L.I} color={VIO} o={win(f, nineT - 6, nineT + 30)} w={9} />
        <Given L={L} oAi={ease(f, nineT, 10)} oMb={ease(f, sevT, 10)} sAi={1 + 0.3 * bump(f, nineT, 18)} sMb={1 + 0.3 * bump(f, sevT, 18)} />
        <Bracket L={L} text="?" color={VIO} o={ease(f, w(3, 'what is a m', 3), 12)} />
        <NotToScale />
      </Stage>
      <CardPanel start={0} />
      <div style={{ position: 'absolute', left: X0, top: 138, width: 920, fontSize: 48, fontWeight: 700, lineHeight: 1.4, opacity: cardO, transform: `translateY(${(1 - cardO) * 20}px)` }}>
        In triangle <Mt t="ABC" /> shown, <HL on={w(1, 'point')} end={t(2, 0)}><Mt t="I" /> is the incenter</HL>, and{' '}
        <HL on={rayT} end={t(3, 0)}>ray <Mt t="AI" /> meets the circle through <Mt t="A" />, <Mt t="B" />, <Mt t="C" /> again at <Mt t="M" /></HL>. If{' '}
        <HL on={w(3, 'm b')} end={whatT}><Mt t="MB=7" /> and <Mt t="AI=9" /></HL>, <HL on={whatT}>what is <Mt t="AM" />?</HL>
      </div>
      <Chips start={30} pulses={sq(scene, 4, 'seven nine fourteen sixteen eighteen')} />
    </>
  );
};

const Asked: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L = OFF;
  const t = (i: number, x = 0) => at(scene, i, x);
  const w = (i: number, p: string, skip = 0) => wf(scene, i, p, skip);
  const aT = w(0, 'corner a');
  const iT = w(0, 'incenter');
  const mT = w(0, 'down to m');
  const p1 = Math.min(1, Math.max(0, (f - aT) / (iT - aT)));
  const p2 = Math.min(1, Math.max(0, (f - iT) / (mT + 14 - iT)));
  const keep = 1 - 0.55 * ease(f, t(1, 0), 10);
  const mystery = ease(f, w(1, 'other piece'), 12);
  const mbT = w(2, 'm b');
  return (
    <>
      <Stage>
        <Base L={L} />
        <Seg a={L.A} b={L.I} color={BLU} w={11} p={p1} o={keep} />
        <Seg a={L.I} b={L.M} color={BLU} w={11} p={p2} o={keep * (1 - 0.5 * mystery)} />
        <Seg a={L.I} b={L.M} color={AMB} w={10} dash="16 12" o={mystery} />
        <Lbl p={sideAt(L.I, L.M, 0.5, L.B, 54)} text="?" color={AMB} o={mystery} size={64} />
        <GSeg a={L.M} b={L.B} color={AMB} o={ease(f, mbT, 12)} w={9} />
        <Arrow a={lp(L.M, L.B, 0.5)} b={lp(L.I, L.M, 0.45)} color={VIO} o={ease(f, w(2, 'how could'), 10)} p={ease(f, w(2, 'how could'), 24)} />
        <Lbl p={[mid(L.M, L.B)[0] + 70, mid(L.M, L.B)[1] - 70]} text="?" color={VIO} o={ease(f, w(2, 'how could', 1), 12)} size={64} />
        <Given L={L} />
        <NotToScale />
      </Stage>
      <TR x={X0} y={118} start={w(0, 'whole')} tex={vt('\\text{Find } AM')} />
      <TR x={X0} y={215} start={w(1, 'first piece')} tex="AM = AI + IM" end={100000} />
      <TR x={X0} y={310} start={w(1, 'nine')} tex={'AM = 9 + {?}'} />
      <TR x={X0} y={440} start={w(2, 'seven')} tex="MB = 7" />
      <Chips start={0} />
    </>
  );
};

const Try1: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L = OFF;
  return (
    <>
      <Stage>
        <Base L={L} />
        <Given L={L} />
        <Bracket L={L} text="?" color={VIO} o={1} />
        <NotToScale />
      </Stage>
      <TR x={X0} y={118} start={4} tex={'MB = 7,\\; AI = 9,\\; ' + vt('\\text{find } AM')} />
      <Countdown scene={scene} seconds={5} x={1390} y={490} tick={TICK} />
      <Chips x={1066} start={0} />
    </>
  );
};

const Sol1Green: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const t = (i: number, x = 0) => at(scene, i, x);
  const w = (i: number, p: string, skip = 0) => wf(scene, i, p, skip);
  const L = layAt(ease(f, 4, 28));
  const cutT = w(0, 'cuts');
  const gA = ease(f, w(1, 'color'), 14);
  const arcT = w(3, 'arc m c');
  const arcMC = win(f, w(2, 'same arc'), t(4, 0.5));
  const rays = win(f, arcT - 10, t(4, 0.3));
  const bT = w(4, 'green');
  const pul = bump(f, bT, 28);
  return (
    <>
      <Stage>
        <Base L={L} />
        <Given L={L} />
        <GSeg a={L.A} b={L.M} color={BLU} o={win(f, cutT - 8, t(1, 0.6))} />
        <CircArc L={L} a0={angOf(L.O, L.M)} a1={angOf(L.O, L.C)} color={AMB} w={16} o={arcMC} p={ease(f, w(2, 'same arc'), 20)} />
        <Seg a={L.A} b={L.M} color={GREEN} w={8} o={rays} />
        <Seg a={L.A} b={L.C} color={GREEN} w={8} o={rays} />
        <Seg a={L.B} b={L.C} color={GREEN} w={8} o={rays} />
        <Seg a={L.B} b={L.M} color={GREEN} w={8} o={rays} />
        <Seg a={L.C} b={L.M} color={AMB} w={5} dash="12 10" o={rays * 0.9} />
        <Lbl p={[L.C[0] + 20, L.C[1] + 135]} text="arc MC" color={AMB} size={48} o={arcMC} />
        {W(L, 'A', 'B', 'M', 130, GREEN, gA, { ticks: 1 })}
        {W(L, 'A', 'M', 'C', 130, GREEN, gA, { ticks: 1 })}
        {W(L, 'B', 'M', 'C', 110, GREEN, ease(f, bT, 14), { ticks: 1 })}
        {pul > 0 && W(L, 'B', 'M', 'C', 110 + 14 * pul, GREEN, pul * 0.6, { fill: 0, w: 12 })}
        <NotToScale o={1 - ease(f, 2, 20)} />
      </Stage>
      <TX x={X0} y={118} start={cutT} size={56} end={t(2, 0)}>Line <Tex tex="AM" size={56} /> cuts angle <Tex tex="A" size={56} /> in half</TX>
      <TR x={X0} y={215} start={w(1, 'green')} tex={gt('\\angle BAM') + ' = ' + gt('\\angle MAC')} end={t(2, 0)} />
      <TX x={X0} y={118} start={w(2, 'same arc')} size={56} color={GREEN} weight={900}>Same arc, equal angles</TX>
      <TR x={X0} y={235} start={w(3, 'both')} tex={gt('\\angle MAC') + ' = ' + gt('\\angle MBC')} />
      <TR x={X0} y={345} start={bT} tex={'\\angle MBC = ' + gt('\\text{green}')} />
    </>
  );
};

const Sol1Iso: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L = ON;
  const t = (i: number, x = 0) => at(scene, i, x);
  const w = (i: number, p: string, skip = 0) => wf(scene, i, p, skip);
  const biO = ease(f, w(0, 'line b i'), 20);
  const purp = ease(f, w(0, 'purple'), 14);
  const sum = ease(f, t(1, 0.1), 14);
  const ext = ease(f, t(2, 0.1), 14);
  const triABI = ease(f, w(3, 'outside'), 14);
  const flyT = w(3, 'far');
  const fly = ease(f, flyT, 40);
  const iso = ease(f, w(4, 'triangle'), 16);
  const marks = ease(f, w(4, 'equal angles'), 10);
  const eq = ease(f, w(5, 'equals'), 14);
  const sevT = w(5, 'seven');
  const sixT = w(7, 'sixteen');
  const rev = ease(f, sixT, 8);
  const aB = angOf(L.B, L.M);
  const aBI = angOf(L.B, L.I);
  const aBA = angOf(L.B, L.A);
  const aA1 = angOf(L.A, L.B);
  const aA2 = angOf(L.A, L.M);
  const aIB = angOf(L.I, L.B);
  const aIM = angOf(L.I, L.M);
  const gdeg = Math.abs(nd(aA2 - aA1));
  const pdeg = Math.abs(nd(aBI - aBA));
  const dir = nd(aIM - aIB) > 0 ? 1 : -1;
  const tP0 = aIB, tP1 = aIB + dir * pdeg;
  const tG0 = aIB + dir * pdeg, tG1 = aIB + dir * (pdeg + gdeg);
  const vP = lp(L.B, L.I, fly);
  const vG = lp(L.A, L.I, fly);
  return (
    <>
      <Stage>
        <Fill pts={[L.M, L.B, L.I]} color={AMB} o={0.2 * iso} />
        <Base L={L} />
        <Given L={L} />
        <Seg a={L.B} b={L.I} color={INK} w={5} p={biO} />
        {triABI > 0 && <path d={`M ${L.A.join(' ')} L ${L.B.join(' ')} L ${L.I.join(' ')} Z`} fill="none" stroke={BLU} strokeWidth={10} strokeLinejoin="round" opacity={0.7 * triABI * (1 - 0.6 * ease(f, flyT + 40, 10))} />}
        {W(L, 'A', 'B', 'M', 130, GREEN, 1, { ticks: 1 })}
        {W(L, 'A', 'M', 'C', 130, GREEN, 0.35)}
        {W(L, 'B', 'M', 'C', 100, GREEN, 1)}
        {W(L, 'B', 'C', 'I', 100, VIO, purp, { ticks: 2 })}
        {W(L, 'B', 'I', 'A', 100, VIO, purp, { ticks: 2 })}
        <Wedge v={L.B} a0={aB} a1={aBI} r={150} color={INK} o={sum * (1 - marks)} fill={0} w={6} />
        <Wedge v={L.I} a0={aIB} a1={aIM} r={64} color={AMB} o={ext * (1 - fly)} fill={0.3} w={8} />
        {fly > 0 && <Wedge v={vP} a0={lerpAng(aBI, tP0, fly)} a1={lerpAng(aBA, tP1, fly)} r={56} color={VIO} o={1 - 0.7 * iso} fill={0.4} />}
        {fly > 0 && <Wedge v={vG} a0={lerpAng(aA1, tG0, fly)} a1={lerpAng(aA2, tG1, fly)} r={56} color={GREEN} o={1 - 0.7 * iso} fill={0.4} />}
        <Wedge v={L.B} a0={aB} a1={aBI} r={150} color={AMB} o={marks} fill={0.1} w={8} ticks={2} />
        <Wedge v={L.I} a0={aIB} a1={aIM} r={70} color={AMB} o={marks} fill={0.15} w={8} ticks={2} />
        <SegTicks a={L.M} b={L.B} n={2} color={AMB} o={eq} />
        <SegTicks a={L.M} b={L.I} n={2} color={AMB} o={eq} />
        <Lbl p={sideAt(L.I, L.M, 0.5, L.B, 52)} text="7" color={AMB} o={ease(f, sevT, 10)} size={56} />
        <GSeg a={L.A} b={L.M} color={BLU} o={win(f, w(6, 'pieces'), sixT)} w={9} />
        <GSeg a={L.A} b={L.M} color={OK} o={rev} w={10} />
      </Stage>
      <TR x={X0} y={118} start={w(1, 'green')} tex={'\\angle MBI = ' + gt('\\text{green}') + ' + ' + vt('\\text{purple}')} size={58} />
      <TR x={X0} y={206} start={w(3, 'green')} tex={'\\angle MIB = ' + gt('\\text{green}') + ' + ' + vt('\\text{purple}')} size={58} />
      <TR x={X0} y={294} start={w(5, 'equals')} tex="IM = MB" size={58} end={sevT} />
      <TR x={X0} y={294} start={sevT} tex="IM = MB = 7" size={58} color={GOLD} />
      <TR x={X0} y={382} start={w(6, 'pieces')} tex="AM = AI + IM" size={58} />
      <TR x={X0} y={470} start={w(6, 'nine')} tex="AM = 9 + 7" size={58} />
      <Confetti x={1740} y={640} start={lineEnd(scene, 7)} seed={7} />
      <Answer x={1740} y={640} value="16" start={lineEnd(scene, 7)} chime={CHIME} />
      <Chips start={0} states={rev > 0.5 ? { 16: 'ok' } : {}} />
    </>
  );
};

const Sol2: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L = ON;
  const t = (i: number, x = 0) => at(scene, i, x);
  const w = (i: number, p: string, skip = 0) => wf(scene, i, p, skip);
  const aIB = angOf(L.I, L.B);
  const aIM = angOf(L.I, L.M);
  const aBM = angOf(L.B, L.M);
  const aBI = angOf(L.B, L.I);
  const aBA = angOf(L.B, L.A);
  const gdeg = Math.abs(nd(angOf(L.A, L.M) - angOf(L.A, L.B)));
  const pdeg = Math.abs(nd(aBI - aBA));
  const dir = nd(aIM - aIB) > 0 ? 1 : -1;
  const arcT = w(1, 'arc a b');
  const arc = ease(f, arcT, 24);
  const orM = ease(f, w(1, 'angle'), 14);
  const orC = ease(f, w(1, 'angle a c b'), 14);
  const bigT = w(2, 'big triangle');
  const smallT = w(3, 'small triangle');
  const pulB = bump(f, w(4, 'green'), 28);
  const qO = ease(f, w(5, "what's"), 12) * (1 - ease(f, t(6, 0), 8));
  const split = ease(f, t(6, 0.1), 14);
  const marks = ease(f, w(6, 'match'), 12);
  const imT = w(7, 'seven');
  const sixT = w(7, 'sixteen');
  const rev = ease(f, sixT, 8);
  const rowEnd = t(8, 0);
  const qMid = polar(L.I, 112, aIB + (dir * (nd(aIM - aIB) * dir)) / 2);
  return (
    <>
      <Stage>
        <Fill pts={[L.A, L.B, L.C]} color={TINT} o={0.18 * ease(f, bigT, 14) * (1 - ease(f, smallT, 10))} />
        <Fill pts={[L.M, L.B, L.I]} color={TINT} o={0.18 * ease(f, smallT, 14)} />
        <Base L={L} />
        <Given L={L} />
        <Seg a={L.B} b={L.I} color={INK} w={5} />
        <CircArc L={L} a0={angOf(L.O, L.A)} a1={angOf(L.O, L.B) - 360} color={AMB} w={16} o={win(f, arcT - 4, t(2, 0.2))} p={arc} />
        {W(L, 'A', 'B', 'M', 130, GREEN, 1, { ticks: 1 })}
        {W(L, 'A', 'M', 'C', 130, GREEN, 1, { ticks: 1 })}
        {W(L, 'B', 'M', 'C', 100, GREEN, 1)}
        {W(L, 'B', 'C', 'I', 100, VIO, 1, { ticks: 2 })}
        {W(L, 'B', 'I', 'A', 100, VIO, 1, { ticks: 2 })}
        {pulB > 0 && W(L, 'B', 'M', 'C', 100 + 14 * pulB, GREEN, pulB * 0.6, { fill: 0, w: 12 })}
        {pulB > 0 && W(L, 'B', 'C', 'I', 100 + 14 * pulB, VIO, pulB * 0.6, { fill: 0, w: 12 })}
        <Ring p={L.M} color={AMB} o={bump(f, w(0, 'at m', 1), 28)} />
        {W(L, 'M', 'A', 'B', 100, AMB, orM * (1 - 0.7 * marks), { ticks: 3 })}
        {W(L, 'C', 'A', 'B', 90, AMB, orC * (1 - 0.6 * ease(f, smallT, 10)), { ticks: 3 })}
        {qO > 0 && <Wedge v={L.I} a0={aIB} a1={aIM} r={64} color={INK} o={qO} fill={0.15} w={8} />}
        <Lbl p={qMid} text="?" color={INK} o={qO} size={56} />
        <Wedge v={L.I} a0={aIB} a1={aIB + dir * pdeg} r={56} color={VIO} o={split} fill={0.4} />
        <Wedge v={L.I} a0={aIB + dir * pdeg} a1={aIB + dir * (pdeg + gdeg)} r={56} color={GREEN} o={split} fill={0.4} />
        <Wedge v={L.B} a0={aBM} a1={aBI} r={150} color={BLU} o={marks} fill={0.1} w={8} ticks={2} />
        <Wedge v={L.I} a0={aIB} a1={aIM} r={70} color={BLU} o={marks} fill={0.15} w={8} ticks={2} />
        <SegTicks a={L.M} b={L.B} n={2} color={AMB} o={ease(f, imT, 12)} />
        <SegTicks a={L.M} b={L.I} n={2} color={AMB} o={ease(f, imT, 12)} />
        <Lbl p={sideAt(L.I, L.M, 0.5, L.B, 52)} text="7" color={AMB} o={ease(f, imT, 10)} size={56} />
        <GSeg a={L.A} b={L.M} color={OK} o={rev * 0.9} w={9} />
      </Stage>
      <TR x={X0} y={118} start={w(2, 'two greens')} tex={'2\\,' + AG} size={64} end={w(2, 'two purples')} />
      <TR x={X0} y={118} start={w(2, 'two purples')} tex={'2\\,' + AG + ' + 2\\,' + AV} size={64} end={w(2, 'one orange')} />
      <TR x={X0} y={118} start={w(2, 'one orange')} tex={'2\\,' + AG + ' + 2\\,' + AV + ' + ' + AO} size={64} end={w(2, 'one hundred')} />
      <TR x={X0} y={118} start={w(2, 'one hundred')} tex={'2\\,' + AG + ' + 2\\,' + AV + ' + ' + AO + ' = 180^\\circ'} size={64} end={rowEnd} />
      <TR x={X0} y={225} start={w(3, 'one orange')} tex={AO} size={64} end={w(4, 'green')} />
      <TR x={X0} y={225} start={w(4, 'green')} tex={AO + ' + ' + AG} size={64} end={w(4, 'purple')} />
      <TR x={X0} y={225} start={w(4, 'purple')} tex={AO + ' + ' + AG + ' + ' + AV} size={64} end={w(5, 'one hundred')} />
      <TR x={X0} y={225} start={w(5, 'one hundred')} tex={AO + ' + ' + AG + ' + ' + AV + ' + {?} = 180^\\circ'} size={64} end={rowEnd} />
      <TR x={X0} y={335} start={w(6, 'one green')} tex={'{?} = ' + AG + ' + ' + AV} size={64} end={rowEnd} />
      <TR x={X0} y={425} start={imT} tex="IM = 7" size={58} color={GOLD} end={rowEnd} />
      <TR x={X0} y={520} start={w(7, 'nine')} tex="AM = 9 + 7" size={58} end={sixT} />
      <TR x={X0} y={520} start={sixT} tex={'AM = 9 + 7 = ' + okt('16')} size={58} end={rowEnd} />
      <div style={{ position: 'absolute', left: X0, top: 300, width: 900, opacity: ease(f, w(8, 'when'), 14), transform: `translateY(${(1 - ease(f, w(8, 'when'), 14)) * 24}px)` }}>
        <Pill x={0} y={0} color={C.violet} style={{ position: 'static', display: 'block', fontSize: 52, lineHeight: 1.3, borderRadius: 36, padding: '18px 36px' }}>
          Outside angles tricky?<br />Share out 180°
        </Pill>
      </div>
      <Chips start={0} states={rev > 0.5 ? { 16: 'ok' } : {}} />
    </>
  );
};

const Traps: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L = ON;
  const t = (i: number, x = 0) => at(scene, i, x);
  const w = (i: number, p: string, skip = 0) => wf(scene, i, p, skip);
  const eighteen = w(2, 'eighteen');
  const c7 = [t(0, 0), t(1, 0)];
  const c9 = [t(1, 0), t(2, 0)];
  const c14 = [t(2, 0), eighteen - 4];
  const c18 = [eighteen - 4, t(3, 0)];
  const c4 = [t(3, 0), 100000];
  const state: Record<number, 'trap' | 'ok' | 'dim'> = {};
  if (f >= c7[0] && f < c7[1]) state[7] = 'trap';
  if (f >= c9[0] && f < c9[1]) state[9] = 'trap';
  if (f >= c14[0] && f < c14[1]) state[14] = 'trap';
  if (f >= c18[0] && f < c18[1]) state[18] = 'trap';
  if (f >= c4[0]) { state[14] = 'trap'; state[18] = 'trap'; }
  const im = win(f, c7[0] + 4, c7[1]);
  const ai = win(f, c9[0] + 4, c9[1]);
  const mbIm = win(f, c14[0] + 4, c14[1]);
  const aiOnly = win(f, c18[0] + 4, c18[1]);
  const whole = ease(f, c4[0] + 4, 14);
  const barX = (u: number) => 960 + u * 55; // 16 units = 880 px
  const bar = ease(f, w(3, 'doubling'), 14);
  const cut = ease(f, w(3, 'nine'), 14);
  const midO = ease(f, w(3, "isn't"), 12);
  const cards: [number, number | undefined, string][] = [[c7[0], c7[1], 'Trap: 7'], [c9[0], c9[1], 'Trap: 9'], [c14[0], c14[1], 'Trap: 14'], [c18[0], c18[1], 'Trap: 18'], [c4[0], undefined, 'Doubling needs the middle']];
  return (
    <>
      <Stage>
        <Base L={L} />
        <Given L={L} />
        <GSeg a={L.I} b={L.M} color={RED} o={im} />
        <Lbl p={sideAt(L.I, L.M, 0.5, L.B, 52)} text="7" color={RED} o={im} size={56} />
        <GSeg a={L.A} b={L.I} color={RED} o={ai} w={9} />
        <GSeg a={L.M} b={L.B} color={AMB} o={mbIm} />
        <GSeg a={L.I} b={L.M} color={AMB} o={mbIm} />
        <Lbl p={sideAt(L.I, L.M, 0.5, L.B, 52)} text="7" color={AMB} o={mbIm} size={56} />
        <GSeg a={L.A} b={L.I} color={AMB} o={aiOnly} w={9} />
        <GSeg a={L.A} b={L.M} color={RED} o={whole * 0.8} />
        <Ring p={L.I} color={RED} o={bump(f, w(3, 'middle'), 24)} />
      </Stage>
      {cards.map(([s, e], i) => (
        <Panel key={i} x={900} w={980} y={118} h={e === undefined ? 560 : 330} start={s + 2} end={e} border={RED} />
      ))}
      {cards.map(([s, e, label], i) => (
        <TX key={i} x={X0} y={138} start={s + 4} end={e} color={RED} size={54} w={900}>{label}</TX>
      ))}
      <TR x={X0} y={235} start={w(0, 'seven')} tex={rt('IM = 7')} size={58} end={c7[1]} />
      <TX x={X0} y={345} start={w(0, 'just')} end={c7[1]} size={50} w={900} weight={700}>Just the lower piece</TX>
      <TR x={X0} y={235} start={w(1, 'nine')} tex={rt('AI = 9')} size={58} end={c9[1]} />
      <TX x={X0} y={345} start={w(1, 'just')} end={c9[1]} size={50} w={900} weight={700}>Just the upper piece</TX>
      <TR x={X0} y={235} start={w(2, 'doubled')} tex={rt('2 \\times 7 = 14')} size={58} end={c14[1]} />
      <TR x={X0} y={235} start={eighteen - 2} tex={rt('2 \\times 9 = 18')} size={58} end={c18[1]} />
      <TX x={X0} y={345} start={w(2, 'doubled')} end={c18[1]} size={50} w={900} weight={700}>Only right if I is the middle</TX>
      <svg viewBox="0 0 1920 1080" style={{ position: 'absolute', inset: 0, width: '100%', height: '100%' }}>
        <g opacity={bar}>
          <rect x={barX(0)} y={420} width={barX(9) - barX(0)} height={50} rx={10} fill={VIO} opacity={0.85} />
          <rect x={barX(9)} y={420} width={barX(16) - barX(9)} height={50} rx={10} fill={AMB} opacity={0.85} />
        </g>
        <g opacity={cut}>
          <Lbl p={[(barX(0) + barX(9)) / 2, 520]} text="9" color={VIO} size={60} />
          <Lbl p={[(barX(9) + barX(16)) / 2, 520]} text="7" color={AMB} size={60} />
          <circle cx={barX(9)} cy={445} r={14} fill={C.ink} />
          <Lbl p={[barX(9), 380]} text="I" size={56} />
          <Lbl p={[barX(0) + 16, 380]} text="A" size={56} />
          <Lbl p={[barX(16) - 20, 380]} text="M" size={56} />
        </g>
        <g opacity={midO}>
          <line x1={barX(8)} y1={398} x2={barX(8)} y2={492} stroke={RED} strokeWidth={8} strokeLinecap="round" />
          <Lbl p={[barX(8) - 40, 590]} text="middle" color={RED} size={52} />
        </g>
      </svg>
      <Chips start={0} states={state} />
    </>
  );
};

const VariantFig: React.FC<{ f: number; scene: Scene; all?: boolean }> = ({ f, scene, all }) => {
  const L = VAR;
  const w = (i: number, p: string, skip = 0) => wf(scene, i, p, skip);
  const o20 = all ? 1 : ease(f, w(1, 'twenty'), 12);
  const o12 = all ? 1 : ease(f, w(1, 'twelve'), 12);
  const oq = all ? 1 : ease(f, w(1, 'what'), 12);
  const mc = all ? 0 : ease(f, w(0, 'm c'), 14);
  return (
    <Stage>
      <Base L={L} third="MC" />
      <GSeg a={L.M} b={L.C} color={AMB} o={all ? 0 : win(f, w(0, 'm c') - 4, w(0, 'm c') + 36) * (mc > 0 ? 1 : 0)} />
      <Bracket L={L} text="20" color={BLU} o={o20} at={0.7} />
      <Lbl p={away(L.M, L.C, L.I, 46)} text="12" color={C.ink} size={56} o={o12} />
      <GSeg a={L.A} b={L.I} color={VIO} o={oq} w={9} />
      <Lbl p={sideAt(L.A, L.I, 0.68, L.C, 42)} text="?" color={VIO} size={64} o={oq} />
      <NotToScale />
    </Stage>
  );
};

const Variant: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const t = (i: number, x = 0) => at(scene, i, x);
  const w = (i: number, p: string, skip = 0) => wf(scene, i, p, skip);
  const cardO = ease(f, t(0, 0.4), 12);
  return (
    <>
      <VariantFig f={f} scene={scene} />
      <TX x={X0} y={118} start={4} color={VIO} size={64}>Your turn!</TX>
      <TR x={X0} y={235} start={w(1, 'twenty')} tex={'AM = 20,\\; MC = 12'} />
      <TR x={X0} y={335} start={w(1, 'what')} tex={vt('\\text{Find } AI')} />
      <Panel x={900} w={980} y={450} h={290} start={t(0, 0.6)} />
      <div style={{ position: 'absolute', left: X0, top: 470, width: 920, fontSize: 48, fontWeight: 700, lineHeight: 1.4, opacity: cardO * ease(f, t(0, 0.6), 12), transform: `translateY(${(1 - cardO) * 20}px)` }}>
        <Mt t="I" /> is the incenter, and ray <Mt t="AI" /> meets the circle again at <Mt t="M" />. <Mt t="AM=20" />, <Mt t="MC=12" />. What is <Mt t="AI" />?
      </div>
    </>
  );
};

const Try2: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  return (
    <>
      <VariantFig f={f} scene={scene} all />
      <TR x={X0} y={118} start={4} tex={'AM = 20,\\; MC = 12,\\; ' + vt('\\text{find } AI')} />
      <Countdown scene={scene} seconds={5} x={1390} y={490} tick={TICK} />
    </>
  );
};

const VarAnswer: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L = VAR;
  const t = (i: number, x = 0) => at(scene, i, x);
  const w = (i: number, p: string, skip = 0) => wf(scene, i, p, skip);
  const arcT = w(0, 'arc m b');
  const arc = ease(f, arcT, 22);
  const gO = ease(f, w(0, 'green'), 14);
  const ciT = w(1, 'half');
  const ci = ease(f, ciT, 18);
  const eqT = w(1, 'equals');
  const twT = w(1, 'twelve');
  const rev = ease(f, w(3, 'eight'), 8);
  return (
    <>
      <Stage>
        <Fill pts={[L.M, L.C, L.I]} color={AMB} o={0.2 * ease(f, eqT, 16)} />
        <Base L={L} third="MC" />
        <CircArc L={L} a0={angOf(L.O, L.M)} a1={angOf(L.O, L.B)} color={AMB} w={16} o={win(f, arcT - 4, t(1, 0.2))} p={arc} />
        <Seg a={L.B} b={L.M} color={AMB} w={5} dash="12 10" o={win(f, arcT, t(1, 0.2)) * 0.9} />
        <Seg a={L.C} b={L.I} color={INK} w={5} p={ci} />
        {W(L, 'A', 'B', 'M', 130, GREEN, gO, { ticks: 1 })}
        {W(L, 'C', 'M', 'B', 100, GREEN, gO, { ticks: 1 })}
        {W(L, 'C', 'B', 'I', 100, VIO, ease(f, ciT + 10, 14), { ticks: 2 })}
        <Wedge v={L.C} a0={angOf(L.C, L.M)} a1={angOf(L.C, L.I)} r={165} color={AMB} o={ease(f, eqT, 12)} fill={0.1} w={8} ticks={2} />
        <Wedge v={L.I} a0={angOf(L.I, L.M)} a1={angOf(L.I, L.C)} r={64} color={AMB} o={ease(f, eqT, 12)} fill={0.3} w={8} ticks={2} />
        <SegTicks a={L.M} b={L.C} n={2} color={AMB} o={ease(f, eqT, 12)} />
        <SegTicks a={L.M} b={L.I} n={2} color={AMB} o={ease(f, eqT, 12)} />
        <Lbl p={away(L.M, L.C, L.I, 46)} text="12" color={AMB} size={56} o={ease(f, twT, 10)} />
        <Lbl p={sideAt(L.I, L.M, 0.3, L.C, 52)} text="12" color={AMB} size={56} o={ease(f, twT, 10)} />
        <GSeg a={L.A} b={L.I} color={OK} o={rev} w={10} />
        <Lbl p={sideAt(L.A, L.I, 0.68, L.C, 42)} text="8" color={OK} size={64} o={rev} s={1 + 0.3 * bump(f, w(3, 'eight'), 16)} />
        <NotToScale />
      </Stage>
      <TR x={X0} y={118} start={w(0, 'green')} tex={gt('\\angle MCB') + ' = ' + gt('\\angle MAB')} size={56} />
      <TR x={X0} y={206} start={w(1, 'add')} tex={'\\angle MCI = ' + gt('\\text{green}') + ' + ' + vt('\\text{purple}')} size={58} />
      <TR x={X0} y={294} start={eqT} tex="IM = MC" size={58} end={twT} />
      <TR x={X0} y={294} start={twT} tex="IM = MC = 12" size={58} color={GOLD} />
      <TR x={X0} y={400} start={w(2, 'a i')} tex="AI = AM - IM" size={58} />
      <TR x={X0} y={488} start={w(2, 'twenty')} tex="AI = 20 - 12" size={58} />
      <Confetti x={1740} y={640} start={lineEnd(scene, 3)} seed={11} />
      <Answer x={1740} y={640} value="8" start={lineEnd(scene, 3)} chime={CHIME} />
    </>
  );
};

const Recap: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L = ON;
  const t = (i: number, x = 0) => at(scene, i, x);
  const w = (i: number, p: string, skip = 0) => wf(scene, i, p, skip);
  const [tB, tC, tI] = sq(scene, 1, 'b c incenter');
  const mT = w(0, 'special');
  return (
    <>
      <Stage>
        <Base L={L} />
        <GSeg a={L.A} b={L.M} color={BLU} o={win(f, w(0, 'bisector'), t(1, 0))} />
        <Ring p={L.M} color={AMB} o={bump(f, mT, 40)} r={44} />
        <circle cx={L.M[0]} cy={L.M[1]} r={14} fill={AMB} opacity={0.4 + 0.6 * ease(f, mT, 14)} />
        <Seg a={L.M} b={L.C} color={INK} w={5} o={ease(f, tC - 8, 10)} />
        <SegTicks a={L.M} b={L.B} n={2} color={AMB} o={ease(f, tB, 12)} />
        <SegTicks a={L.M} b={L.C} n={2} color={AMB} o={ease(f, tC, 12)} />
        <SegTicks a={L.M} b={L.I} n={2} color={AMB} o={ease(f, tI, 12)} />
      </Stage>
      <TX x={X0} y={170} start={w(0, 'big idea')} size={56} color={GOLD} end={t(1, 0.3)}>The bisector of angle A meets the circle at a special point M</TX>
      <TR x={X0} y={300} start={tI} tex="MB = MC = MI" size={72} color={GOLD} />
      <SignOff start={t(2, 0.1)} text="Now go try the variant again without me!" />
    </>
  );
};

const SCENES: Record<string, SceneComponent> = {
  intro: Intro,
  question: Question,
  asked: Asked,
  try1: Try1,
  'sol1-green': Sol1Green,
  'sol1-isosceles': Sol1Iso,
  sol2: Sol2,
  traps: Traps,
  variant: Variant,
  try2: Try2,
  'variant-answer': VarAnswer,
  recap: Recap,
};

export const Video: React.FC<{ timeline: Timeline | null }> = ({ timeline }) =>
  timeline ? <Explainer timeline={timeline} scenes={SCENES} badge="AMC 10-style · Level 4" /> : null;

// YouTube thumbnail (`<slug>-thumb`): the figure with the two given lengths and a "?" on AM, no answer, off-scale like the question.
export const Thumb: React.FC = () => {
  const L = OFF;
  return (
    <ThumbFrame chip="AMC 10 Practice" lines={['Missing', <span style={{ color: RED }}>Piece?</span>]}>
      <svg viewBox="150 60 700 800" style={{ width: '100%', height: '100%' }}>
        <circle cx={L.O[0]} cy={L.O[1]} r={L.R} fill="none" stroke={INK} strokeWidth={8} />
        <path d={`M ${L.A.join(' ')} L ${L.B.join(' ')} L ${L.C.join(' ')} Z`} fill="none" stroke={INK} strokeWidth={8} strokeLinejoin="round" />
        <line x1={L.A[0]} y1={L.A[1]} x2={L.M[0]} y2={L.M[1]} stroke={INK} strokeWidth={8} />
        <line x1={L.M[0]} y1={L.M[1]} x2={L.B[0]} y2={L.B[1]} stroke={INK} strokeWidth={8} />
        <GSeg a={L.A} b={L.I} color={VIO} o={1} w={14} />
        <circle cx={L.I[0]} cy={L.I[1]} r={14} fill={C.ink} />
        <circle cx={L.A[0]} cy={L.A[1]} r={12} fill={C.ink} />
        <circle cx={L.M[0]} cy={L.M[1]} r={12} fill={C.ink} />
        <Lbl p={away(L.M, L.B, L.I, 56)} text="7" size={92} color={AMB} />
        <Lbl p={away(L.A, L.I, L.C, 56)} text="9" size={92} color={VIO} />
        <GSeg a={L.A} b={L.M} color={BLU} o={0.9} w={10} />
        <Lbl p={sideAt(L.A, L.M, 0.85, L.B, 60)} text="?" size={100} color={BLU} />
      </svg>
    </ThumbFrame>
  );
};

export type { Scene };
