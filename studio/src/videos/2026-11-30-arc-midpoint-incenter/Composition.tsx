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

export const SLUG = '2026-11-30-arc-midpoint-incenter';
const CHIME = staticFile(`${SLUG}/sfx/fs-541985.mp3`); // Freesound CC0, see sfx/FREESOUND-CREDITS.md
const TICK = staticFile(`${SLUG}/sfx/fs-668355.mp3`);

type Pt = [number, number];

const GREEN = C.primary; // halves of angle A, and angles equal to them
const VIO = C.violet; // halves of angle B
const RED = C.red; // traps
const OK = C.green; // correct answer
const AMB = C.amber;
const BLU = C.blue;
const INK = '#4a5060';
const TINT = '#6f86b5'; // grey-blue tint for the big triangle

// ---------- layouts (bank figure, exactly to scale) ----------
type Lay = { A: Pt; B: Pt; C: Pt; M: Pt; D: Pt; I: Pt; P: Pt; O: Pt; R: number; u: number; rin: number; k: number };
const sh = (p: Pt, dy: number): Pt => [p[0], p[1] + dy];
// Layout 1: scale 3.0 (x*3+80, y*3+20), shifted down 14 px to clear the chapter pill.
const DY1 = 14;
const LAY1: Lay = {
  A: sh([681.8, 212.6], DY1), B: sh([729.2, 455.6], DY1), C: sh([210.8, 455.6], DY1), M: sh([470, 650], DY1), D: sh([564.1, 455.6], DY1), I: sh([611.2, 358.4], DY1),
  P: sh([328.8, 941.6], DY1), O: sh([470, 380], DY1), R: 270, u: 54, rin: 97.2, k: 3,
};
// Layout 2: scale 2.4 (x*2.4+120, y*2.4+18), shifted down 36 px.
const DY2 = 36;
const LAY2: Lay = {
  A: sh([601.4, 172.1], DY2), B: sh([639.4, 366.5], DY2), C: sh([224.6, 366.5], DY2), M: sh([432, 522], DY2), D: sh([507.3, 366.5], DY2), I: sh([545, 288.7], DY2),
  P: sh([319, 755.3], DY2), O: sh([432, 306], DY2), R: 216, u: 43.2, rin: 77.76, k: 2.4,
};
const lp = (a: Pt, b: Pt, t: number): Pt => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t];
const ln = (a: number, b: number, t: number) => a + (b - a) * t;
const layAt = (t: number): Lay => ({
  A: lp(LAY1.A, LAY2.A, t), B: lp(LAY1.B, LAY2.B, t), C: lp(LAY1.C, LAY2.C, t), M: lp(LAY1.M, LAY2.M, t), D: lp(LAY1.D, LAY2.D, t), I: lp(LAY1.I, LAY2.I, t),
  P: lp(LAY1.P, LAY2.P, t), O: lp(LAY1.O, LAY2.O, t), R: ln(LAY1.R, LAY2.R, t), u: ln(LAY1.u, LAY2.u, t), rin: ln(LAY1.rin, LAY2.rin, t), k: ln(LAY1.k, LAY2.k, t),
});
const zoomT = (f: number, start: number) => ease(f, start, 30);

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

const interLine = (p1: Pt, p2: Pt, p3: Pt, p4: Pt): Pt => {
  const den = (p1[0] - p2[0]) * (p3[1] - p4[1]) - (p1[1] - p2[1]) * (p3[0] - p4[0]);
  const t = ((p1[0] - p3[0]) * (p3[1] - p4[1]) - (p1[1] - p3[1]) * (p3[0] - p4[0])) / den;
  return lp(p1, p2, t);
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
        const a = m + (i - (ticks - 1) / 2) * 7;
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
  ['A', 'A', [34, -32]], ['B', 'B', [40, 8]], ['C', 'C', [-40, 8]], ['M', 'M', [0, 44]], ['D', 'D', [-38, -32]], ['I', 'I', [-36, 6]],
];
const Base: React.FC<{ L: Lay; circO?: number; circColor?: string; dimFig?: number; showP?: number }> = ({ L, circO = 1, circColor = INK, dimFig = 1, showP = 0 }) => {
  const s = L.k / 3;
  return (
    <g>
      <g opacity={dimFig}>
        <circle cx={L.O[0]} cy={L.O[1]} r={L.R} fill="none" stroke={circColor} strokeWidth={4} opacity={circO} />
        <path d={`M ${L.A.join(' ')} L ${L.B.join(' ')} L ${L.C.join(' ')} Z`} fill="none" stroke={INK} strokeWidth={4} strokeLinejoin="round" />
        <line x1={L.A[0]} y1={L.A[1]} x2={L.M[0]} y2={L.M[1]} stroke={INK} strokeWidth={4} />
        <line x1={L.M[0]} y1={L.M[1]} x2={L.B[0]} y2={L.B[1]} stroke={INK} strokeWidth={4} />
      </g>
      {POINTS.map(([k, t, off]) => {
        const p = L[k] as Pt;
        return (
          <g key={t}>
            <circle cx={p[0]} cy={p[1]} r={k === 'I' ? 10 : 8} fill={C.ink} />
            <Lbl p={[p[0] + off[0] * s, p[1] + off[1] * s]} text={t} />
          </g>
        );
      })}
      {showP > 0 && (
        <g opacity={showP}>
          <circle cx={L.P[0]} cy={L.P[1]} r={8} fill={C.ink} />
          <Lbl p={[L.P[0] - 38, L.P[1] + 10]} text="P" />
        </g>
      )}
    </g>
  );
};

/** The two given lengths on the figure (text overridable: the variant says 10 and 4). */
const Given: React.FC<{ L: Lay; six?: string; four?: string; sc6?: number; sc4?: number; c6?: string; c4?: string; o?: number }> = ({ L, six = '6', four = '4', sc6 = 1, sc4 = 1, c6 = C.ink, c4 = C.ink, o = 1 }) => (
  <g opacity={o}>
    <Lbl p={away(L.M, L.B, L.I, 40 * (L.k / 3))} text={six} color={c6} s={sc6} size={56} />
    <Lbl p={away(L.M, L.D, L.B, 40 * (L.k / 3))} text={four} color={c4} s={sc4} size={56} />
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
const Mt: React.FC<{ t: string }> = ({ t }) => <Tex tex={t} size={48} />;

const VALUES = [3, 4, 5, 6, 9];
const Chips: React.FC<{ x: number; y: number; start: number; pulse?: number; states?: Record<number, 'trap' | 'ok' | 'dim'>; end?: number }> = ({ x, y, start, pulse = 100000, states = {}, end }) => {
  const f = useCurrentFrame();
  const o = ease(f, start, 12) * (end === undefined ? 1 : 1 - ease(f, end, 10));
  if (o <= 0) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, display: 'flex', gap: 22, opacity: o, transform: `translateY(${(1 - ease(f, start, 12)) * 20}px)` }}>
      {VALUES.map((v, i) => {
        const st = states[v];
        const b = bump(f, pulse + i * 16, 14);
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

// ---------- scenes ----------
const Intro: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L = LAY1;
  const t4 = at(scene, 0, 0.28);
  const ts = at(scene, 0, 0.5);
  const s = pop(f, t4);
  const bub: Pt = [775, 318];
  return (
    <>
      <Stage>
        <Base L={L} />
        <Given L={L} />
        <g transform={`translate(${bub[0]} ${bub[1]}) scale(${s})`} opacity={Math.min(1, s)}>
          <rect x={-70} y={-48} width={140} height={96} rx={30} fill={RED} />
          <text x={0} y={4} fill="#fff" fontFamily={NUNITO} fontWeight={900} fontSize={72} textAnchor="middle" dominantBaseline="central">4?</text>
        </g>
      </Stage>
      <div style={{ position: 'absolute', left: 1040, top: 330, opacity: ease(f, t4, 10), transform: `scale(${0.7 + 0.3 * s})`, transformOrigin: 'left center' }}>
        <Tex tex={'AI = 4\\,?'} size={150} color={RED} />
      </div>
      <svg viewBox="0 0 1920 1080" style={{ position: 'absolute', inset: 0, width: '100%', height: '100%' }}>
        <Seg a={[1020, 490]} b={[1500, 380]} color={RED} w={14} p={ease(f, ts, 12)} />
      </svg>
    </>
  );
};

const PROMPT_ON = 0;
const Question: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L = LAY1;
  const t = (i: number, x = 0) => at(scene, i, x);
  const glowAD = win(f, t(1, 0.1), t(2, 0));
  const glowCirc = win(f, t(2, 0.1), t(3, 0));
  const four = win(f, t(3, 0.55), t(4, 0));
  const six = win(f, t(3, 0.15), t(3, 0.55));
  const inc = ease(f, t(4, 0.3), 30);
  const aiHL = ease(f, t(5, 0.05), 12);
  const cardO = ease(f, t(0, 0.0) + PROMPT_ON, 12);
  return (
    <>
      <Stage>
        <Base L={L} circColor={glowCirc > 0 ? BLU : INK} />
        <GSeg a={L.A} b={L.D} color={BLU} o={glowAD} />
        <GSeg a={L.D} b={L.M} color={BLU} o={0} />
        <circle cx={L.O[0]} cy={L.O[1]} r={L.R} fill="none" stroke={BLU} strokeWidth={14} opacity={0.5 * glowCirc} />
        <Ring p={L.D} color={BLU} o={bump(f, t(1, 0.1), 24)} />
        <Ring p={L.M} color={BLU} o={bump(f, t(2, 0.1), 24)} />
        <GSeg a={L.M} b={L.B} color={AMB} o={six} />
        <GSeg a={L.M} b={L.D} color={AMB} o={four} />
        <Given L={L} sc6={1 + 0.35 * six} sc4={1 + 0.35 * four} c6={six > 0.1 ? AMB : C.ink} c4={four > 0.1 ? AMB : C.ink} />
        <Ring p={L.I} color={BLU} o={bump(f, t(4, 0.05), 24)} />
        {inc > 0 && <circle cx={L.I[0]} cy={L.I[1]} r={L.rin * inc} fill="none" stroke={BLU} strokeWidth={5} strokeDasharray="14 12" opacity={0.6 * inc} />}
        <GSeg a={L.A} b={L.I} color={VIO} o={aiHL} w={9} />
        <Lbl p={away(L.A, L.I, L.C, 34)} text="?" color={VIO} o={aiHL} size={60} />
      </Stage>
      <Panel y={118} h={590} start={t(0, 0.0)} />
      <div style={{ position: 'absolute', left: 1020, top: 135, width: 840, fontSize: 44, fontWeight: 700, lineHeight: 1.4, opacity: cardO, transform: `translateY(${(1 - cardO) * 20}px)` }}>
        In triangle <Mt t="ABC" />, the{' '}
        <HL on={t(1, 0.1)} end={t(2, 0)}>bisector of <Mt t="\angle A" /></HL> meets side <Mt t="\overline{BC}" /> at <Mt t="D" /> and{' '}
        <HL on={t(2, 0.15)} end={t(3, 0)}>meets the circle through <Mt t="A" />, <Mt t="B" /> and <Mt t="C" /> again at <Mt t="M" /></HL>, as shown. Also{' '}
        <HL on={t(3, 0.15)} end={t(4, 0)}><Mt t="MB=6" /> and <Mt t="MD=4" /></HL>.{' '}
        <HL on={t(4, 0.1)} end={t(5, 0)}>Point <Mt t="I" /> is the incenter</HL> of triangle <Mt t="ABC" /> (the center of its inscribed circle).{' '}
        <HL on={t(5, 0.05)}>What is <Mt t="AI" />?</HL>
      </div>
      <Chips x={1000} y={735} start={t(0, 0.75)} pulse={t(5, 0.35)} />
    </>
  );
};

const Asked: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L = LAY1;
  const t = (i: number, x = 0) => at(scene, i, x);
  // bisectors from B and C through I, to the opposite sides
  const eB = interLine(L.B, L.I, L.A, L.C);
  const eC = interLine(L.C, L.I, L.A, L.B);
  const bis = ease(f, t(1, 0.35), 24) * 0.55;
  const ad = win(f, t(1, 0.05), t(2, 0));
  return (
    <>
      <Stage>
        <Base L={L} />
        <Given L={L} />
        <Seg a={L.B} b={eB} color={C.muted} w={5} dash="14 12" o={bis} />
        <Seg a={L.C} b={eC} color={C.muted} w={5} dash="14 12" o={bis} />
        <GSeg a={L.A} b={L.D} color={BLU} o={ad} />
        <Ring p={L.I} color={BLU} o={bump(f, t(1, 0.45), 24)} />
        <GSeg a={L.A} b={L.I} color={VIO} o={ease(f, t(2, 0.35), 12)} w={9} />
        <Lbl p={away(L.A, L.I, L.C, 34)} text="?" color={VIO} o={ease(f, t(2, 0.35), 12)} size={60} />
      </Stage>
      <TX x={1000} y={130} start={t(0, 0.05)} color={VIO} size={56}>What we know</TX>
      <TR x={1000} y={235} start={t(0, 0.3)} tex="MB = 6" />
      <TR x={1000} y={340} start={t(0, 0.65)} tex="MD = 4" />
      <TX x={1000} y={470} start={t(1, 0.3)} size={56} weight={700}>I is on the bisector <Tex tex="AD" size={56} /></TX>
      <TR x={1000} y={600} start={t(2, 0.3)} tex={vt('\\text{Find } AI')} />
    </>
  );
};

const Try1: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L = LAY1;
  return (
    <>
      <Stage>
        <Base L={L} />
        <Given L={L} />
        <GSeg a={L.A} b={L.I} color={VIO} o={1} w={9} />
        <Lbl p={away(L.A, L.I, L.C, 34)} text="?" color={VIO} size={60} />
      </Stage>
      <Text x={1000} y={150} w={880} size={64} weight={900} style={fadeUp(f, 6)}>
        <Tex tex="AI" size={64} /> = ?
      </Text>
      <Countdown scene={scene} seconds={5} x={1440} y={500} tick={TICK} />
      <Chips x={1000} y={750} start={0} />
    </>
  );
};

const Sol1Similar: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L = LAY1;
  const t = (i: number, x = 0) => at(scene, i, x);
  const aO = ease(f, t(0, 0.35), 14);
  const rays = win(f, t(2, 0.1), t(3, 0.2));
  const arcMC = win(f, t(2, 0.0), t(3, 0.6));
  const bO = ease(f, t(3, 0.1), 14);
  const tint1 = ease(f, t(4, 0.12), 16);
  const tint2 = ease(f, t(4, 0.45), 16);
  const shared = Math.max(0.35 * ease(f, t(4, 0.5), 10), bump(f, t(4, 0.55), 24));
  const pul = bump(f, t(5, 0.1), 28);
  const stamp = ease(f, t(6, 0.2), 8);
  const fadeOld = ease(f, t(6, 0.0), 10);
  const careful = ease(f, t(9, 0.0), 12);
  const nineO = ease(f, t(8, 0.55), 14);
  const off: Pt = [-0.9 * 110, -0.436 * 110];
  const ba = lp(L.A, L.M, 0);
  const brA: Pt = [ba[0] + off[0], ba[1] + off[1]];
  const brM: Pt = [L.M[0] + off[0], L.M[1] + off[1]];
  const miQ = bump(f, t(9, 0.35), 40);
  const mi = ease(f, t(9, 0.4), 14);
  return (
    <>
      <Stage>
        <Fill pts={[L.M, L.B, L.D]} color={GREEN} o={0.2 * tint1 * (1 - 0.4 * ease(f, t(5, 0), 10))} />
        <Fill pts={[L.M, L.A, L.B]} color={TINT} o={0.2 * tint2} />
        <Base L={L} />
        <Given L={L} />
        {/* L3: arc MC with the two angles standing on it */}
        <CircArc L={L} a0={angOf(L.O, L.M)} a1={angOf(L.O, L.C)} color={AMB} w={16} o={arcMC} p={ease(f, t(2, 0.05), 20)} />
        <Seg a={L.A} b={L.C} color={GREEN} w={8} o={rays} />
        <Seg a={L.B} b={L.C} color={GREEN} w={8} o={rays} />
        <Seg a={L.B} b={L.M} color={GREEN} w={8} o={rays} />
        <Seg a={L.C} b={L.M} color={AMB} w={5} dash="12 10" o={rays * 0.9} />
        <Lbl p={[L.C[0] - 70, L.C[1] + 150]} text="arc MC" color={AMB} size={48} o={arcMC} />
        {/* green halves of angle A, green angle MBC at B */}
        {W(L, 'A', 'B', 'M', 88, GREEN, aO, { ticks: 1 })}
        {W(L, 'A', 'M', 'C', 100, GREEN, aO, { ticks: 1 })}
        {W(L, 'B', 'M', 'C', 100, GREEN, bO, { ticks: 1 })}
        {pul > 0 && W(L, 'A', 'B', 'M', 88 + 14 * pul, GREEN, pul * 0.6, { fill: 0, w: 12 })}
        {pul > 0 && W(L, 'B', 'M', 'C', 100 + 14 * pul, GREEN, pul * 0.6, { fill: 0, w: 12 })}
        {/* shared angle at M */}
        {W(L, 'M', 'B', 'A', 82, AMB, shared, { fill: 0.35, w: 8 })}
        {/* MA = 9 bracket */}
        <g opacity={nineO}>
          <line x1={brA[0]} y1={brA[1]} x2={brM[0]} y2={brM[1]} stroke={AMB} strokeWidth={8} strokeLinecap="round" />
          <line x1={brA[0]} y1={brA[1]} x2={L.A[0] - 14} y2={L.A[1] - 6} stroke={AMB} strokeWidth={5} />
          <line x1={brM[0]} y1={brM[1]} x2={L.M[0] - 12} y2={L.M[1] - 5} stroke={AMB} strokeWidth={5} />
        </g>
        <Lbl p={[mid(brA, brM)[0] - 40, mid(brA, brM)[1]]} text="9" color={AMB} o={nineO} size={60} />
        {/* L10: MI still unknown */}
        <GSeg a={L.I} b={L.M} color={VIO} o={mi * (0.6 + 0.4 * miQ)} w={9} />
        <Lbl p={away(L.I, L.M, L.C, 44)} text="?" color={VIO} o={mi} size={60} />
      </Stage>
      <TX x={1000} y={130} start={t(1, 0.1)} size={54} color={GREEN} end={t(6, 0)}>Same arc, equal angles</TX>
      <TR x={1000} y={240} start={t(3, 0.3)} tex={gt('\\angle MAC') + ' = ' + gt('\\angle MBC')} end={t(6, 0)} />
      <TR x={1000} y={350} start={t(4, 0.2)} tex={gt('\\triangle MBD')} size={58} end={t(6, 0)} />
      <TR x={1000} y={445} start={t(4, 0.5)} tex={'{\\color{#6f86b5}\\triangle MAB}'} size={58} end={t(6, 0)} />
      <TR x={1000} y={550} start={t(4, 0.55)} tex={'\\angle M\\text{ is shared}'} size={56} color={'#b87400'} end={t(6, 0)} />
      {/* L7 stamp + matching */}
      <div style={{ position: 'absolute', left: 1000, top: 118, opacity: stamp * (1 - ease(f, t(9, 0), 10)), transform: `rotate(${-4 * (1 - stamp)}deg) scale(${0.9 + 0.1 * stamp})`, transformOrigin: 'left center' }}>
        <div style={{ display: 'inline-block', border: `7px solid ${GREEN}`, borderRadius: 24, padding: '4px 30px', background: C.primarySoft }}>
          <Tex tex={'\\triangle MBD \\sim \\triangle MAB'} size={58} />
        </div>
      </div>
      <TR x={1000} y={235} start={t(6, 0.45)} tex={'M\\!\\to\\! M,\\; B\\!\\to\\! A,\\; D\\!\\to\\! B'} size={54} end={t(9, 0)} />
      <TR x={1000} y={305} start={t(7, 0.45)} tex={'\\dfrac{MA}{MB} = \\dfrac{MB}{MD}'} size={56} />
      <TR x={1000} y={485} start={t(8, 0.25)} tex={'\\dfrac{MA}{6} = \\dfrac{6}{4}'} size={56} />
      <TR x={1000} y={665} start={t(8, 0.6)} tex={'MA = \\dfrac{36}{4} = 9'} color={'#b87400'} size={56} />
      <Pill x={1000} y={125} color={AMB} style={{ opacity: careful, whiteSpace: 'nowrap', transform: `scale(${0.9 + 0.1 * careful})`, transformOrigin: 'left center' }}>Careful! 9 is MA, not AI</Pill>
    </>
  );
};

const Sol1Iso: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L = LAY1;
  const t = (i: number, x = 0) => at(scene, i, x);
  const biO = ease(f, t(0, 0.45), 20);
  const purp = ease(f, t(1, 0.3), 14);
  const sum = ease(f, t(2, 0.4), 14);
  const triABI = ease(f, t(3, 0.1), 14);
  const ext = ease(f, t(3, 0.45), 14);
  const fly = ease(f, t(4, 0.12), 40);
  const eq = ease(f, t(5, 0.2), 14);
  const iso = ease(f, t(5, 0.0), 16);
  const rev = ease(f, t(7, 0.12), 8);
  const aB = angOf(L.B, L.M);
  const aBC = angOf(L.B, L.C);
  const aBI = angOf(L.B, L.I);
  const aBA = angOf(L.B, L.A);
  const aA1 = angOf(L.A, L.B);
  const aA2 = angOf(L.A, L.M);
  const aIB = angOf(L.I, L.B);
  const aIM = angOf(L.I, L.M);
  const gdeg = Math.abs(nd(aA2 - aA1));
  const pdeg = Math.abs(nd(aBI - aBA));
  const dir = nd(aIM - aIB) > 0 ? 1 : -1;
  // targets at I: purple next to IB, green next to IM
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
        {triABI > 0 && <path d={`M ${L.A.join(' ')} L ${L.B.join(' ')} L ${L.I.join(' ')} Z`} fill="none" stroke={BLU} strokeWidth={10} strokeLinejoin="round" opacity={0.7 * triABI * (1 - 0.6 * ease(f, t(4, 0), 10))} />}
        {/* greens at A and B (from before) */}
        {W(L, 'A', 'B', 'M', 88, GREEN, 1, { ticks: 1 })}
        {W(L, 'A', 'M', 'C', 100, GREEN, 0.35)}
        {W(L, 'B', 'M', 'C', 100, GREEN, 1)}
        {/* purple halves of B */}
        {W(L, 'B', 'C', 'I', 100, VIO, purp, { ticks: 2 })}
        {W(L, 'B', 'I', 'A', 100, VIO, purp, { ticks: 2 })}
        {/* MBI = green + purple */}
        <Wedge v={L.B} a0={aB} a1={aBI} r={150} color={INK} o={sum * (1 - iso)} fill={0} w={6} />
        {/* exterior angle MIB */}
        <Wedge v={L.I} a0={aIB} a1={aIM} r={64} color={AMB} o={ext * (1 - fly)} fill={0.3} w={8} />
        {/* the greens and purples fly to I */}
        {fly > 0 && <Wedge v={vP} a0={lerpAng(aBI, tP0, fly)} a1={lerpAng(aBA, tP1, fly)} r={56} color={VIO} o={1 - 0.7 * iso} fill={0.4} />}
        {fly > 0 && <Wedge v={vG} a0={lerpAng(aA1, tG0, fly)} a1={lerpAng(aA2, tG1, fly)} r={56} color={GREEN} o={1 - 0.7 * iso} fill={0.4} />}
        {/* equal angles + equal sides */}
        <Wedge v={L.B} a0={aB} a1={aBI} r={150} color={AMB} o={iso} fill={0.1} w={8} ticks={2} />
        <Wedge v={L.I} a0={aIB} a1={aIM} r={64} color={AMB} o={iso * ease(f, t(5, 0.0), 8)} fill={0.3} w={8} ticks={2} />
        <SegTicks a={L.M} b={L.B} n={2} color={AMB} o={eq} />
        <SegTicks a={L.M} b={L.I} n={2} color={AMB} o={eq} />
        <Lbl p={sideAt(L.I, L.M, 0.2, L.C, 44)} text="6" color={AMB} o={eq} size={56} />
        {/* answer on AI */}
        <GSeg a={L.A} b={L.I} color={OK} o={rev} w={10} />
        <Lbl p={away(L.A, L.I, L.C, 34)} text="3" color={OK} o={rev} size={64} s={1 + 0.3 * bump(f, t(7, 0.12), 16)} />
        
      </Stage>
      <TR x={1000} y={118} start={0} tex={'MA = 9'} size={56} color={'#b87400'} />
      <TR x={1000} y={206} start={t(2, 0.4)} tex={'\\angle MBI = ' + gt('\\text{green}') + ' + ' + vt('\\text{purple}')} size={56} />
      <TR x={1000} y={294} start={t(4, 0.45)} tex={'\\angle MIB = ' + gt('\\text{green}') + ' + ' + vt('\\text{purple}')} size={56} />
      <TR x={1000} y={382} start={t(5, 0.35)} tex={'MI = MB = 6'} size={60} color={'#b87400'} />
      <TR x={1000} y={470} start={t(6, 0.3)} tex={'AI = MA - MI = 9 - 6'} size={60} />
      <Confetti x={1760} y={680} start={t(7, 0.8)} seed={7} />
      <Answer x={1760} y={680} value="3" start={t(7, 0.8)} chime={CHIME} />
      <Chips x={1000} y={745} start={0} states={rev > 0.5 ? { 3: 'ok' } : {}} />
    </>
  );
};

const Sol2: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const t = (i: number, x = 0) => at(scene, i, x);
  const z = zoomT(f, t(3, 0.0));
  const L = layAt(z);
  const sm = L.u * 6;
  const smallP = ease(f, t(3, 0.45), 40);
  const mcO = ease(f, t(0, 0.5), 20);
  const arcs = ease(f, t(1, 0.15), 20);
  const arcsFade = 1 - 0.7 * ease(f, t(4, 0), 10);
  const ticks = ease(f, t(2, 0.2), 12);
  const pExt = ease(f, t(4, 0.12), 22);
  const small7 = 1 - 0.0 * ease(f, t(9, 0), 10);
  const smallDim = 1 - 0.78 * ease(f, t(9, 0.0), 14);
  const chords7 = ease(f, t(6, 0.05), 14);
  const lab8 = ease(f, t(7, 0.15), 14);
  const bdc = ease(f, t(8, 0.1), 14);
  const big10 = ease(f, t(9, 0.05), 14);
  const di = lp(L.D, L.I, 1);
  const labIx = 1 - ease(f, t(7, 0.0), 8);
  const tipO = ease(f, t(11, 0.1), 14);
  const pt: Pt = L.P;
  return (
    <>
      <Stage>
        <Base L={L} showP={pExt} circColor={big10 > 0.1 ? BLU : INK} />
        {big10 > 0 && <circle cx={L.O[0]} cy={L.O[1]} r={L.R} fill="none" stroke={BLU} strokeWidth={12} opacity={0.45 * big10 * (1 - ease(f, t(10, 0.6), 10))} />}
        {/* small circle around M */}
        {smallP > 0 && (
          <circle cx={L.M[0]} cy={L.M[1]} r={sm} fill="none" stroke={BLU} strokeWidth={7} opacity={0.8 * smallDim * small7} pathLength={1} strokeDasharray={smallP < 1 ? `${smallP} 2` : 'none'} transform={`rotate(90 ${L.M[0]} ${L.M[1]})`} />
        )}
        <Given L={L} />
        {/* L1-L3: MC and the equal arcs */}
        <Seg a={L.C} b={L.M} color={INK} w={5} p={mcO} />
        <CircArc L={L} a0={angOf(L.O, L.B)} a1={angOf(L.O, L.M)} color={GREEN} w={14} o={arcs * arcsFade} p={arcs} />
        <CircArc L={L} a0={angOf(L.O, L.M)} a1={angOf(L.O, L.C)} color={GREEN} w={14} o={arcs * arcsFade} p={arcs} />
        {W(L, 'A', 'B', 'M', 88, GREEN, arcs, { ticks: 1 })}
        {W(L, 'A', 'M', 'C', 100, GREEN, arcs, { ticks: 1 })}
        <SegTicks a={L.M} b={L.B} n={2} color={AMB} o={ticks} />
        <SegTicks a={L.M} b={L.C} n={2} color={AMB} o={ticks} />
        <SegTicks a={L.M} b={L.I} n={2} color={AMB} o={ticks} />
        <Lbl p={away(L.M, L.C, L.I, 44)} text="6" color={AMB} o={ticks * labIx} size={56} />
        <Lbl p={sideAt(L.I, L.M, 0.2, L.C, 46 * (L.k / 3))} text="6" color={AMB} o={ticks * labIx} size={56} />
        {/* L5: P and MP = 6 */}
        <Seg a={L.M} b={L.P} color={INK} w={5} p={pExt} dash="14 10" />
        <SegTicks a={L.M} b={L.P} n={2} color={AMB} o={pExt} />
        <Lbl p={away(L.M, L.P, L.C, 40)} text="6" color={AMB} o={pExt * (1 - 0.0)} size={56} />
        {/* L7: chords BC and IP */}
        <GSeg a={L.B} b={L.C} color={AMB} o={chords7 * (1 - 0.6 * ease(f, t(9, 0), 10))} w={8} />
        <GSeg a={L.I} b={pt} color={BLU} o={chords7 * (1 - 0.6 * ease(f, t(9, 0), 10))} w={8} />
        <Ring p={L.D} color={AMB} o={bump(f, t(6, 0.25), 26)} />
        {/* L8: DI = 2, DP = 10 */}
        <Lbl p={away(L.D, di, L.C, 46)} text="2" color={BLU} o={lab8} size={56} />
        <Lbl p={sideAt(L.D, pt, 0.62, L.B, 52)} text="10" color={BLU} o={lab8} size={56} />
        {/* L9: BD and DC */}
        <GSeg a={L.B} b={L.D} color={AMB} o={bdc * (1 - ease(f, t(9, 0), 10))} w={10} />
        <GSeg a={L.D} b={L.C} color={VIO} o={0} w={10} />
        {/* L10: AD in the big circle */}
        <GSeg a={L.A} b={L.D} color={BLU} o={big10 * (1 - ease(f, t(10, 0.5), 10))} w={10} />
        {/* L11 soft check */}
        <GSeg a={L.A} b={L.I} color={OK} o={ease(f, t(10, 0.55), 14) * 0.9} w={8} />
        <Lbl p={away(L.A, L.I, L.C, 30)} text="3" color={OK} o={ease(f, t(10, 0.6), 14)} size={52} />
      </Stage>
      {/* panel A (L1-L5) */}
      <TR x={1000} y={130} start={t(1, 0.25)} tex={'MC = MB'} end={t(5, 0)} />
      <TR x={1000} y={235} start={t(2, 0.35)} tex={'MB = MC = MI = 6'} color={'#b87400'} end={t(5, 0)} />
      <TR x={1000} y={340} start={t(4, 0.3)} tex={'MP = 6'} color={'#b87400'} end={t(5, 0)} />
      {/* panel B: chord fact */}
      <TX x={1000} y={118} start={t(5, 0.1)} size={54} color={BLU} end={t(7, 0.2)}>Chords cross</TX>
      <TR x={1000} y={215} start={t(5, 0.3)} tex={'a \\times b = c \\times d'} size={64} end={t(7, 0.2)} />
      <svg viewBox="0 0 1920 1080" style={{ position: 'absolute', inset: 0, width: '100%', height: '100%', opacity: ease(f, t(5, 0.35), 14) * (1 - ease(f, t(7, 0.2), 10)) }}>
        <circle cx={1350} cy={560} r={175} fill="none" stroke={INK} strokeWidth={5} />
        <line x1={1210} y1={455} x2={1490} y2={665} stroke={AMB} strokeWidth={7} strokeLinecap="round" />
        <line x1={1470} y1={405} x2={1260} y2={700} stroke={BLU} strokeWidth={7} strokeLinecap="round" />
        <Lbl p={[1262, 460]} text="a" size={52} color={AMB} />
        <Lbl p={[1440, 700]} text="b" size={52} color={AMB} />
        <Lbl p={[1445, 430]} text="c" size={52} color={BLU} />
        <Lbl p={[1272, 660]} text="d" size={52} color={BLU} />
      </svg>
      {/* panel C: the numbers */}
      <TR x={1000} y={130} start={t(7, 0.2)} tex={'DI = 6 - 4 = 2'} end={t(11, 0)} />
      <TR x={1000} y={225} start={t(7, 0.5)} tex={'DP = 4 + 6 = 10'} end={t(11, 0)} />
      <TR x={1000} y={320} start={t(7, 0.8)} tex={'2 \\times 10 = 20'} color={'#b87400'} end={t(11, 0)} />
      <TR x={1000} y={415} start={t(8, 0.1)} tex={'BD \\times DC = 20'} end={t(11, 0)} />
      <TR x={1000} y={510} start={t(9, 0.4)} tex={'AD \\times 4 = 20'} end={t(11, 0)} />
      <TR x={1000} y={605} start={t(10, 0.1)} tex={'AD = 5'} end={t(11, 0)} />
      <TR x={1000} y={700} start={t(10, 0.55)} tex={'AI = 5 - 2 = ' + okt('3')} end={t(11, 0)} />
      <div style={{ position: 'absolute', left: 1000, top: 300, width: 880, opacity: tipO, transform: `translateY(${(1 - tipO) * 24}px)` }}>
        <Pill x={0} y={0} color={C.violet} style={{ position: 'static', display: 'block', fontSize: 52, lineHeight: 1.3, borderRadius: 36, padding: '18px 36px' }}>
          One point, three equal distances: draw the circle
        </Pill>
      </div>
    </>
  );
};

const TrapFig: React.FC<{ f: number; scene: Scene }> = ({ f, scene }) => {
  const L = LAY1;
  const t = (i: number, x = 0) => at(scene, i, x);
  const s1 = win(f, t(0, 0.2), t(1, 0.0));
  const flash = bump(f, t(1, 0.05), 30);
  const l2 = ease(f, t(1, 0.4), 14) * (1 - ease(f, t(2, 0), 10));
  const c5 = ease(f, t(2, 0.25), 14) * (1 - ease(f, t(4, 0), 10));
  const c5b = ease(f, t(3, 0.25), 14) * (1 - ease(f, t(4, 0), 10));
  const c6 = ease(f, t(4, 0.15), 14) * (1 - ease(f, t(5, 0), 10));
  const c9 = ease(f, t(5, 0.15), 14);
  return (
    <Stage>
      <Base L={L} />
      <Given L={L} c6={flash > 0.2 ? RED : C.ink} sc6={1 + 0.3 * flash} o={1 - 0.7 * c9 - 0.0 * c6} />
      <GSeg a={L.M} b={L.B} color={RED} o={Math.max(flash, 0)} />
      <GSeg a={L.M} b={L.B} color={AMB} o={s1 * 0.8} />
      <GSeg a={L.M} b={L.D} color={BLU} o={s1 * 0.8 + l2} />
      <GSeg a={L.D} b={L.A} color={AMB} o={l2} />
      <Lbl p={away(L.D, L.A, L.C, 34)} text="5" color={AMB} o={l2} size={56} />
      <GSeg a={L.A} b={L.D} color={RED} o={c5} />
      <Lbl p={away(L.A, L.D, L.C, 34)} text="5" color={RED} o={c5} size={56} />
      <Cross p={L.D} o={c5 * 0} />
      <GSeg a={L.D} b={L.I} color={BLU} o={c5b} />
      <Lbl p={away(L.D, L.I, L.C, 40)} text="2" color={BLU} o={c5b} size={56} />
      <GSeg a={L.A} b={L.I} color={OK} o={c5b * 0.9} w={9} />
      <GSeg a={L.I} b={L.M} color={RED} o={c6} />
      <Lbl p={sideAt(L.I, L.M, 0.2, L.C, 46)} text="6" color={RED} o={c6} size={56} />
      <GSeg a={L.A} b={L.M} color={RED} o={c9} />
      <Cross p={mid(L.I, L.M)} o={c9 * ease(f, t(5, 0.6), 8)} size={64} />
    </Stage>
  );
};

const Traps: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const t = (i: number, x = 0) => at(scene, i, x);
  const c4 = [t(0, 0), t(2, 0)];
  const c5 = [t(2, 0), t(4, 0)];
  const c6 = [t(4, 0), t(5, 0)];
  const c9 = [t(5, 0), 100000];
  const state: Record<number, 'trap' | 'ok' | 'dim'> = {};
  if (f >= c4[0] && f < c4[1]) state[4] = 'trap';
  if (f >= c5[0] && f < c5[1]) state[5] = 'trap';
  if (f >= c6[0] && f < c6[1]) state[6] = 'trap';
  if (f >= c9[0]) state[9] = 'trap';
  return (
    <>
      <TrapFig f={f} scene={scene} />
      <Panel y={118} h={590} start={c4[0] + 2} end={c4[1]} border={RED} />
      <Panel y={118} h={590} start={c5[0] + 2} end={c5[1]} border={RED} />
      <Panel y={118} h={590} start={c6[0] + 2} end={c6[1]} border={RED} />
      <Panel y={118} h={590} start={c9[0] + 2} border={RED} />
      {/* card 4 */}
      <TX x={1030} y={138} start={c4[0] + 4} end={c4[1]} color={RED} size={54} w={800}>Trap: 4</TX>
      <TR x={1030} y={235} start={t(0, 0.3)} tex={'MA = MB + MD = 6 + 4 = 10'} size={48} end={c4[1]} />
      <TR x={1030} y={335} start={t(0, 0.65)} tex={'AI = 10 - 6 = ' + rt('4')} size={56} end={c4[1]} />
      <svg viewBox="0 0 1920 1080" style={{ position: 'absolute', inset: 0, width: '100%', height: '100%', opacity: ease(f, t(0, 0.8), 8) * (1 - ease(f, c4[1], 10)) }}>
        <Cross p={[1600, 365]} o={1} size={60} />
      </svg>
      <TX x={1030} y={450} start={t(1, 0.1)} end={c4[1]} color={RED} size={46} w={820} weight={700}>MB is not on the bisector</TX>
      <TR x={1030} y={540} start={t(1, 0.55)} tex={'MA = MD + DA = 4 + 5 = 9'} size={52} end={c4[1]} />
      {/* card 5 */}
      <TX x={1030} y={138} start={c5[0] + 4} end={c5[1]} color={RED} size={54} w={800}>Trap: 5</TX>
      <TR x={1030} y={235} start={t(2, 0.35)} tex={'AD = 9 - 4 = ' + rt('5')} size={56} end={c5[1]} />
      <TX x={1030} y={335} start={t(2, 0.7)} end={c5[1]} color={C.ink} size={46} w={820} weight={700}>AD stops at side BC</TX>
      <TR x={1030} y={420} start={t(3, 0.3)} tex={'DI = 6 - 4 = 2'} size={56} end={c5[1]} />
      <TR x={1030} y={520} start={t(3, 0.6)} tex={'AI = 5 - 2 = ' + okt('3')} size={56} end={c5[1]} />
      {/* card 6 */}
      <TX x={1030} y={138} start={c6[0] + 4} end={c6[1]} color={RED} size={54} w={800}>Trap: 6</TX>
      <TR x={1030} y={235} start={t(4, 0.2)} tex={'MI = ' + rt('6')} size={60} end={c6[1]} />
      <TX x={1030} y={345} start={t(4, 0.45)} end={c6[1]} color={C.ink} size={46} w={820} weight={700}>down to M, not up to A</TX>
      {/* card 9 */}
      <TX x={1030} y={138} start={c9[0] + 4} color={RED} size={54} w={800}>Trap: 9</TX>
      <TR x={1030} y={235} start={t(5, 0.2)} tex={'MA = ' + rt('9')} size={60} />
      <TR x={1030} y={345} start={t(5, 0.55)} tex={'AI = 9 - \\cancel{MI}'} size={56} color={RED} />
      <Chips x={1000} y={745} start={0} states={state} />
    </>
  );
};

const VariantFig: React.FC<{ qO: number; aiO?: number }> = ({ aiO = 1 }) => {
  const L = LAY1;
  return (
    <Stage>
      <Base L={L} />
      <Given L={L} six="10" four="4" />
      <GSeg a={L.A} b={L.I} color={VIO} o={aiO} w={9} />
      <Lbl p={away(L.A, L.I, L.C, 34)} text="?" color={VIO} o={aiO} size={60} />
      <Lbl p={[470, 760]} text="not to scale" color={C.muted} size={40} />
    </Stage>
  );
};

const Variant: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const t = (i: number, x = 0) => at(scene, i, x);
  return (
    <>
      <VariantFig qO={1} aiO={ease(f, t(0, 0.8), 12)} />
      <TX x={1000} y={130} start={t(0, 0.0)} color={VIO} size={64}>Your turn!</TX>
      <TR x={1000} y={250} start={t(0, 0.25)} tex="MB = 10" />
      <TR x={1000} y={350} start={t(0, 0.4)} tex="MD = 4" />
      <TR x={1000} y={450} start={t(0, 0.8)} tex={vt('AI = {?}')} />
    </>
  );
};

const Try2: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  return (
    <>
      <VariantFig qO={1} />
      <Text x={1000} y={150} w={880} size={60} weight={900} style={fadeUp(f, 6)}>
        <Tex tex="MB = 10,\; MD = 4" size={60} />
      </Text>
      <Countdown scene={scene} seconds={5} x={1440} y={500} tick={TICK} />
    </>
  );
};

const VarAnswer: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L = LAY1;
  const t = (i: number, x = 0) => at(scene, i, x);
  const rev = ease(f, t(3, 0.1), 10);
  const miO = ease(f, t(2, 0.1), 14);
  return (
    <>
      <Stage>
        <Base L={L} />
        <Given L={L} six="10" four="4" />
        <GSeg a={L.I} b={L.M} color={AMB} o={miO * (1 - rev)} w={8} />
        <SegTicks a={L.M} b={L.B} n={2} color={AMB} o={miO} />
        <SegTicks a={L.M} b={L.I} n={2} color={AMB} o={miO} />
        <GSeg a={L.A} b={L.I} color={OK} o={rev} w={10} />
        <Lbl p={away(L.A, L.I, L.C, 40)} text="15" color={OK} o={rev} size={64} s={1 + 0.3 * bump(f, t(3, 0.1), 16)} />
        <Lbl p={[470, 760]} text="not to scale" color={C.muted} size={40} />
      </Stage>
      <Confetti x={1760} y={720} start={t(3, 0.8)} seed={11} />
      <TR x={1000} y={118} start={t(0, 0.35)} tex={'\\dfrac{MA}{10} = \\dfrac{10}{4}'} />
      <TR x={1000} y={290} start={t(1, 0.3)} tex={'MA = \\dfrac{100}{4} = 25'} color={'#b87400'} />
      <TR x={1000} y={465} start={t(2, 0.15)} tex={'MI = MB = 10'} />
      <TR x={1000} y={555} start={t(2, 0.6)} tex={'AI = 25 - 10'} />
      <Answer x={1760} y={720} value="15" start={t(3, 0.8)} chime={CHIME} />
    </>
  );
};

const Recap: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const t = (i: number, x = 0) => at(scene, i, x);
  const z = zoomT(f, t(1, 0.0));
  const L = layAt(z);
  const sm = L.u * 6;
  const smallP = ease(f, t(1, 0.35), 40);
  const mGlow = bump(f, t(0, 0.1), 40);
  const tk = ease(f, t(1, 0.7), 14);
  return (
    <>
      <Stage>
        <Base L={L} />
        <Given L={L} />
        <Ring p={L.M} color={AMB} o={mGlow} r={44} />
        <circle cx={L.M[0]} cy={L.M[1]} r={14} fill={AMB} opacity={0.4 + 0.6 * ease(f, t(0, 0.1), 14)} />
        {smallP > 0 && (
          <circle cx={L.M[0]} cy={L.M[1]} r={sm} fill="none" stroke={BLU} strokeWidth={7} pathLength={1} opacity={0.85} strokeDasharray={smallP < 1 ? `${smallP} 2` : 'none'} transform={`rotate(90 ${L.M[0]} ${L.M[1]})`} />
        )}
        <SegTicks a={L.M} b={L.B} n={2} color={AMB} o={tk} />
        <SegTicks a={L.M} b={L.C} n={2} color={AMB} o={tk} />
        <SegTicks a={L.M} b={L.I} n={2} color={AMB} o={tk} />
        <Seg a={L.M} b={L.C} color={INK} w={5} o={ease(f, t(1, 0.5), 10)} />
        <Seg a={L.M} b={L.I} color={INK} w={5} o={ease(f, t(1, 0.5), 10)} />
      </Stage>
      <TX x={1000} y={170} start={t(0, 0.15)} size={56} color={'#b87400'} end={t(1, 0.3)}>The bisector meets the circle at a special point M</TX>
      <TR x={1000} y={300} start={t(1, 0.55)} tex={'MB = MC = MI'} size={72} color={'#b87400'} />
      <TX x={1000} y={440} start={t(1, 0.75)} size={50} color={BLU} weight={700}>One circle through B, C and I</TX>
      <SignOff start={t(2, 0.1)} text="Keep exploring!" />
    </>
  );
};

const SCENES: Record<string, SceneComponent> = {
  intro: Intro,
  question: Question,
  asked: Asked,
  try1: Try1,
  'sol1-similar': Sol1Similar,
  'sol1-isosceles': Sol1Iso,
  sol2: Sol2,
  traps: Traps,
  variant: Variant,
  try2: Try2,
  'variant-answer': VarAnswer,
  recap: Recap,
};

export const Video: React.FC<{ timeline: Timeline | null }> = ({ timeline }) =>
  timeline ? <Explainer timeline={timeline} scenes={SCENES} badge="AMC 10-style · Level 5" /> : null;

// YouTube thumbnail (`<slug>-thumb`): the trap + the figure, no answer.
export const Thumb: React.FC = () => {
  const L: Lay = { ...LAY1 };
  const s = 6;
  return (
    <ThumbFrame chip="AMC 10 Practice" lines={['Think It’s', <span style={{ color: RED }}>4?</span>]}>
      <svg viewBox="150 60 680 740" style={{ width: '100%', height: '100%' }}>
        <circle cx={L.O[0]} cy={L.O[1]} r={L.R} fill="none" stroke={INK} strokeWidth={8} />
        <path d={`M ${L.A.join(' ')} L ${L.B.join(' ')} L ${L.C.join(' ')} Z`} fill="none" stroke={INK} strokeWidth={8} strokeLinejoin="round" />
        <line x1={L.A[0]} y1={L.A[1]} x2={L.M[0]} y2={L.M[1]} stroke={INK} strokeWidth={8} />
        <line x1={L.M[0]} y1={L.M[1]} x2={L.B[0]} y2={L.B[1]} stroke={INK} strokeWidth={8} />
        <GSeg a={L.A} b={L.I} color={VIO} o={1} w={14} />
        <circle cx={L.I[0]} cy={L.I[1]} r={s + 8} fill={C.ink} />
        <circle cx={L.A[0]} cy={L.A[1]} r={s + 4} fill={C.ink} />
        <circle cx={L.M[0]} cy={L.M[1]} r={s + 4} fill={C.ink} />
        <Lbl p={away(L.M, L.B, L.I, 52)} text="6" size={84} color={AMB} />
        <Lbl p={away(L.M, L.D, L.B, 52)} text="4" size={84} color={AMB} />
        <Lbl p={away(L.A, L.I, L.C, 46)} text="?" size={90} color={VIO} />
      </svg>
    </ThumbFrame>
  );
};

export type { Scene };
