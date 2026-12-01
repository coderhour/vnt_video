import { Audio, Sequence, staticFile, useCurrentFrame } from 'remotion';
import { ease, pop } from '../../lib/anim';
import { SignOff } from '../../lib/Brand';
import { NUNITO } from '../../lib/fonts';
import { at, Explainer, type Scene, type SceneComponent, type Timeline } from '../../lib/Explainer';
import { Stage, XMark, type Pt } from '../../lib/grid';
import { Countdown } from '../../lib/PauseCard';
import { Tex } from '../../lib/Tex';
import { ThumbFrame } from '../../lib/Thumb';
import { C } from '../../lib/theme';
import { Check, Mark } from '../../lib/ui';

export const SLUG = '2026-11-30-orthocenter-corner-sum';
const CHIME = staticFile(`${SLUG}/sfx/fs-541985.mp3`); // Freesound CC0, see sfx/FREESOUND-CREDITS.md
const TICK = staticFile(`${SLUG}/sfx/fs-668355.mp3`);

const INK = '#333333';
const RED = C.red;
const VIO = C.violet;
const GRN = C.primary;
const GRN_D = '#0a9e68';
const OKG = C.green;
const AMB = C.amber;
const BLU = C.blue;
const CAH = GRN; // AH
const CBH = VIO; // BH
const CCH = AMB; // CH
const F = (f: number, a: number, d = 12) => ease(f, a, d);
const vis = (f: number, s: number, e?: number, fi = 12, fo = 10) => F(f, s, fi) * (e === undefined ? 1 : 1 - F(f, e, fo));
const lerp = (a: Pt, b: Pt, t: number): Pt => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t];
const mid = (a: Pt, b: Pt): Pt => lerp(a, b, 0.5);
const endOf = (scene: Scene, i: number) => scene.lines[i].from + scene.lines[i].frames - 8;
const add = (p: Pt, o: Pt): Pt => [p[0] + o[0], p[1] + o[1]];
const foot = (p: Pt, a: Pt, b: Pt): Pt => {
  const dx = b[0] - a[0];
  const dy = b[1] - a[1];
  const u = ((p[0] - a[0]) * dx + (p[1] - a[1]) * dy) / (dx * dx + dy * dy);
  return [a[0] + u * dx, a[1] + u * dy];
};
const tc = (col: string, s: string) => `\\textcolor{${col}}{${s}}`;

// ---------------------------------------------------------------- geometry (screen px; math y is up)
// Main figure: foot D of the altitude from B at the math origin; 22 px per unit.
const P = (x: number, y: number): Pt => [244 + 22 * x, 750 - 22 * y];
const A = P(-7, 0);
const B = P(0, 24);
const Cc = P(32, 0);
const D = P(0, 0);
const H = P(0, 28 / 3);
const O = P(12.5, 22 / 3);
const M = P(16, 12);
const N = P(12.5, 0);
const Pm = P(-3.5, 12);
const FA = foot(A, B, Cc); // foot of the altitude from A (on BC)
const FC = foot(Cc, A, B); // foot of the altitude from C (on AB)
const R_PX = (125 / 6) * 22;
// feet of the medial triangle's altitudes (the perpendicular bisectors carried on past O)
const GM = foot(M, N, Pm); // on NP
const GN = foot(N, M, Pm); // on MP
const GP = foot(Pm, M, N); // on MN

// Variant 13-14-15: D at the origin, 44 px per unit.
const Q = (x: number, y: number): Pt => [310 + 44 * x, 750 - 44 * y];
const vA = Q(-5, 0);
const vB = Q(0, 12);
const vC = Q(9, 0);
const vD = Q(0, 0);
const vH = Q(0, 15 / 4);
const vFA = foot(vA, vB, vC);
const vFC = foot(vC, vA, vB);

// ---------------------------------------------------------------- svg pieces
const Seg: React.FC<{ a: Pt; b: Pt; color?: string; w?: number; dash?: string; start?: number; end?: number; o?: number; dur?: number }> = ({ a, b, color = INK, w = 8, dash, start = -99, end, o = 1, dur = 14 }) => {
  const f = useCurrentFrame();
  const p = F(f, start, dur);
  const vo = o * (end === undefined ? 1 : 1 - F(f, end, 8));
  if (p <= 0 || vo <= 0) return null;
  const q = lerp(a, b, p);
  return <line x1={a[0]} y1={a[1]} x2={q[0]} y2={q[1]} stroke={color} strokeWidth={w} strokeLinecap="round" strokeDasharray={dash} opacity={vo} />;
};

const Dot: React.FC<{ p: Pt; start?: number; end?: number; color?: string; r?: number; pulse?: number }> = ({ p, start = -99, end, color = INK, r = 10, pulse }) => {
  const f = useCurrentFrame();
  const s = pop(f, start) * (end === undefined ? 1 : 1 - F(f, end, 8));
  if (s <= 0.01) return null;
  const k = pulse === undefined ? 0 : Math.sin(Math.PI * Math.min(1, Math.max(0, (f - pulse) / 30)));
  return (
    <>
      {k > 0 && <circle cx={p[0]} cy={p[1]} r={r + 26 * k} fill={color} opacity={0.25 * k} />}
      <circle cx={p[0]} cy={p[1]} r={r * s} fill={color} stroke="#fff" strokeWidth={3} />
    </>
  );
};

const Lb: React.FC<{ p: Pt; text: string; off?: Pt; start?: number; end?: number; color?: string; size?: number }> = ({ p, text, off = [0, 0], start = -99, end, color = INK, size = 52 }) => {
  const f = useCurrentFrame();
  const o = vis(f, start, end, 10, 8);
  if (o <= 0) return null;
  const x = p[0] + off[0];
  const y = p[1] + off[1];
  const w = Math.max(size * 1.0, text.length * size * 0.55 + 26);
  return (
    <g opacity={o}>
      <rect x={x - w / 2} y={y - size * 0.68} width={w} height={size * 1.36} rx={size * 0.4} fill="rgba(255,255,255,0.94)" />
      <text x={x} y={y} fill={color} fontFamily={NUNITO} fontWeight={900} fontSize={size} textAnchor="middle" dominantBaseline="central">{text}</text>
    </g>
  );
};

/** Right-angle mark at p between the directions toward u and v. */
const RA: React.FC<{ p: Pt; u: Pt; v: Pt; s?: number; start?: number; end?: number; color?: string; w?: number }> = ({ p, u, v, s = 26, start = -99, end, color = INK, w = 5 }) => {
  const f = useCurrentFrame();
  const o = vis(f, start, end, 10, 8);
  if (o <= 0) return null;
  const n = (t: Pt): Pt => {
    const dx = t[0] - p[0];
    const dy = t[1] - p[1];
    const l = Math.hypot(dx, dy);
    return [dx / l, dy / l];
  };
  const a = n(u);
  const b = n(v);
  const d = `M ${p[0] + a[0] * s} ${p[1] + a[1] * s} L ${p[0] + (a[0] + b[0]) * s} ${p[1] + (a[1] + b[1]) * s} L ${p[0] + b[0] * s} ${p[1] + b[1] * s}`;
  return <path d={d} fill="none" stroke={color} strokeWidth={w} strokeLinejoin="miter" opacity={o} />;
};

const Poly: React.FC<{ pts: Pt[]; color: string; a?: number; start?: number; end?: number; stroke?: string; sw?: number; dash?: string }> = ({ pts, color, a = 0.2, start = -99, end, stroke, sw = 6, dash }) => {
  const f = useCurrentFrame();
  const o = vis(f, start, end, 14, 10);
  if (o <= 0) return null;
  return <polygon points={pts.map((p) => p.join(',')).join(' ')} fill={color} fillOpacity={a * o} stroke={stroke ?? 'none'} strokeWidth={sw} strokeOpacity={o} strokeDasharray={dash} strokeLinejoin="round" />;
};

const Arrow: React.FC<{ a: Pt; b: Pt; color: string; start: number; end?: number; w?: number }> = ({ a, b, color, start, end, w = 8 }) => {
  const f = useCurrentFrame();
  const p = F(f, start, 16);
  const vo = end === undefined ? 1 : 1 - F(f, end, 8);
  if (p <= 0 || vo <= 0) return null;
  const q = lerp(a, b, p);
  const ang = Math.atan2(b[1] - a[1], b[0] - a[0]);
  const h = 26;
  const hp = [q, [q[0] - h * Math.cos(ang - 0.45), q[1] - h * Math.sin(ang - 0.45)], [q[0] - h * Math.cos(ang + 0.45), q[1] - h * Math.sin(ang + 0.45)]];
  return (
    <g opacity={vo}>
      <line x1={a[0]} y1={a[1]} x2={q[0]} y2={q[1]} stroke={color} strokeWidth={w} strokeLinecap="round" />
      <polygon points={hp.map((x) => x.join(',')).join(' ')} fill={color} />
    </g>
  );
};

/** n small chevrons across a segment's middle: the "parallel" mark. */
const Par: React.FC<{ a: Pt; b: Pt; n: number; t?: number; color: string; start: number; end?: number }> = ({ a, b, n, t = 0.5, color, start, end }) => {
  const f = useCurrentFrame();
  const o = vis(f, start, end, 10, 8);
  if (o <= 0) return null;
  const ang = Math.atan2(b[1] - a[1], b[0] - a[0]);
  const m = lerp(a, b, t);
  const ux = Math.cos(ang);
  const uy = Math.sin(ang);
  const nx = -uy;
  const ny = ux;
  return (
    <g opacity={o} stroke={color} strokeWidth={7} strokeLinecap="round" fill="none">
      {Array.from({ length: n }, (_, i) => {
        const c: Pt = [m[0] + ux * (i - (n - 1) / 2) * 20, m[1] + uy * (i - (n - 1) / 2) * 20];
        return <path key={i} d={`M ${c[0] - ux * 12 + nx * 14} ${c[1] - uy * 12 + ny * 14} L ${c[0] + ux * 12} ${c[1] + uy * 12} L ${c[0] - ux * 12 - nx * 14} ${c[1] - uy * 12 - ny * 14}`} />;
      })}
    </g>
  );
};

/** Equal-length tick across a segment's middle. */
const Tick: React.FC<{ a: Pt; b: Pt; n: number; color: string; start: number }> = ({ a, b, n, color, start }) => {
  const f = useCurrentFrame();
  const o = vis(f, start, undefined, 10);
  if (o <= 0) return null;
  const ang = Math.atan2(b[1] - a[1], b[0] - a[0]);
  const m = mid(a, b);
  const ux = Math.cos(ang);
  const uy = Math.sin(ang);
  return (
    <g opacity={o} stroke={color} strokeWidth={6} strokeLinecap="round">
      {Array.from({ length: n }, (_, i) => {
        const c: Pt = [m[0] + ux * (i - (n - 1) / 2) * 16, m[1] + uy * (i - (n - 1) / 2) * 16];
        return <line key={i} x1={c[0] - uy * 16} y1={c[1] + ux * 16} x2={c[0] + uy * 16} y2={c[1] - ux * 16} />;
      })}
    </g>
  );
};

// ---------------------------------------------------------------- html pieces
const TL: React.FC<{ p: Pt; tex: string; start?: number; end?: number; size?: number; color?: string }> = ({ p, tex, start = -99, end, size = 48, color = INK }) => {
  const f = useCurrentFrame();
  const o = vis(f, start, end, 10, 8);
  if (o <= 0) return null;
  return (
    <div style={{ position: 'absolute', left: p[0], top: p[1], transform: 'translate(-50%,-50%)', opacity: o, background: 'rgba(255,255,255,0.94)', borderRadius: 18, padding: '0 12px', whiteSpace: 'nowrap' }}>
      <Tex tex={tex} size={size} color={color} />
    </div>
  );
};

const Tx: React.FC<{ x: number; y: number; start: number; end?: number; size?: number; color?: string; weight?: number; w?: number; box?: boolean; children: React.ReactNode }> = ({ x, y, start, end, size = 50, color = C.ink, weight = 800, w = 840, box, children }) => {
  const f = useCurrentFrame();
  const o = vis(f, start, end, 14, 10);
  if (o <= 0) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, boxSizing: 'border-box', fontSize: size, fontWeight: weight, color, lineHeight: 1.25, opacity: o, transform: `translateY(${(1 - F(f, start, 14)) * 24}px)`, ...(box && { background: '#fff', borderRadius: 24, padding: '16px 30px', boxShadow: '0 4px 16px rgba(30,40,80,0.08)' }) }}>
      {children}
    </div>
  );
};

const PX = 1030; // right panel x
const Eq: React.FC<{ x?: number; y: number; start: number; end?: number; tex: string; size?: number; color?: string; box?: boolean; edge?: string }> = ({ x = PX, y, start, end, tex, size = 52, color = C.ink, box, edge }) => {
  const f = useCurrentFrame();
  const o = vis(f, start, end, 14, 10);
  if (o <= 0) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, whiteSpace: 'nowrap', opacity: o, transform: `translateY(${(1 - F(f, start, 14)) * 24}px)`, ...(box && { background: '#fff', borderRadius: 22, padding: '8px 28px', boxShadow: '0 4px 16px rgba(30,40,80,0.08)', border: edge ? `6px solid ${edge}` : undefined }) }}>
      <Tex tex={tex} size={size} color={color} />
    </div>
  );
};

const Chime: React.FC<{ at: number }> = ({ at: s }) => (
  <Sequence from={s} durationInFrames={60} layout="none">
    <Audio src={CHIME} volume={0.3} />
  </Sequence>
);

const HOFF: Pt = [36, 62];
const GOAL = `${tc(CAH, 'AH')} + ${tc(CBH, 'BH')} + ${tc(CCH, 'CH')}`;

// ---------------------------------------------------------------- choices
const CHOICES = ['\\dfrac{179}{6}', '59', '\\dfrac{179}{3}', '60', '\\dfrac{179}{2}'];
const ChGrid: React.FC<{ y: number; appear?: (number | undefined)[]; hi?: (number | undefined)[]; ok?: number[]; bad?: (number | undefined)[]; okAt?: number }> = ({ y, appear = [], hi = [], ok = [], bad = [], okAt = -99 }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: PX, top: y, width: 850, display: 'flex', flexWrap: 'wrap', gap: 16, whiteSpace: 'nowrap' }}>
      {CHOICES.map((c, i) => {
        const ap = appear[i] ?? -99;
        const o = F(f, ap, 10);
        const h = hi[i] === undefined ? 0 : F(f, hi[i]!, 8) * (1 - F(f, hi[i]! + 45, 14));
        const k = ok.includes(i) ? pop(f, okAt) : 0;
        const bd = bad[i] === undefined ? 0 : F(f, bad[i]!, 10);
        const bg = k > 0 ? OKG : bd > 0 ? RED : h > 0 ? C.primarySoft : '#fff';
        const white = k > 0 || bd > 0;
        return (
          <div key={i} style={{ width: 272, boxSizing: 'border-box', height: 128, opacity: o, background: bg, color: white ? '#fff' : C.ink, borderRadius: 20, padding: '0 18px', fontSize: 48, fontWeight: 800, boxShadow: '0 4px 14px rgba(30,40,80,0.07)', border: `5px solid ${h > 0 || k > 0 ? GRN : bd > 0 ? RED : 'transparent'}`, display: 'flex', alignItems: 'center', transform: `translateY(${(1 - o) * 20}px) scale(${1 + 0.05 * h + 0.06 * k})` }}>
            <span style={{ color: white ? '#fff' : C.muted, fontSize: 34, marginRight: 12 }}>{'ABCDE'[i]}</span>
            <Tex tex={c} size={48} />
            {k > 0 && <span style={{ marginLeft: 'auto' }}>✓</span>}
            {bd > 0 && <span style={{ marginLeft: 'auto' }}>✗</span>}
          </div>
        );
      })}
    </div>
  );
};

const QCard: React.FC<{ start: number; marks?: number[]; vari?: boolean }> = ({ start, marks = [], vari }) => {
  const f = useCurrentFrame();
  const o = vis(f, start, undefined, 14);
  if (o <= 0) return null;
  const T = (s: string) => <Tex tex={s} size={42} />;
  const Mk = (i: number, ch: React.ReactNode) => <Mark on={marks[i] ?? 1e9}>{ch}</Mark>;
  return (
    <div style={{ position: 'absolute', left: PX, top: 100, width: 850, boxSizing: 'border-box', background: '#fff', borderRadius: 28, padding: '20px 32px', fontSize: 42, fontWeight: 600, lineHeight: 1.5, boxShadow: '0 6px 24px rgba(30,40,80,0.09)', opacity: o, transform: `translateY(${(1 - F(f, start, 14)) * 24}px)` }}>
      {vari ? (
        <>
          {Mk(0, <>Triangle {T('ABC')} has {T('AB=13')}, {T('BC=15')}, {T('CA=14')}.</>)} {Mk(1, <>Its orthocenter is {T('H')}.</>)} {Mk(2, <>What is {T('AH+BH+CH')}?</>)}
        </>
      ) : (
        <>
          {Mk(0, <>Triangle {T('ABC')} has {T('AB=25')}, {T('BC=40')}, {T('CA=39')}.</>)} {Mk(1, <>Its orthocenter {T('H')} is where the three altitudes meet.</>)} {Mk(2, <>What is {T('AH+BH+CH')}?</>)}
        </>
      )}
    </div>
  );
};

// ---------------------------------------------------------------- the main figure
const VL = (_s: number, text: string, p: Pt, off: Pt, start = -99, end?: number) => <Lb p={p} text={text} off={off} start={start} end={end} />;

const Frame: React.FC<{ labels?: boolean; sides?: (number | undefined)[]; lw?: number; dLabel?: number; dim?: boolean }> = ({ labels = true, sides = [], lw = 8, dLabel, dim }) => (
  <>
    <polygon points={[A, B, Cc].map((p) => p.join(',')).join(' ')} fill="none" stroke={INK} strokeWidth={lw} strokeLinejoin="round" opacity={dim ? 0.55 : 1} />
    {labels && (
      <>
        {VL(0, 'A', A, [-40, 36])}
        {VL(0, 'B', B, [0, -46])}
        {VL(0, 'C', Cc, [44, 36])}
      </>
    )}
    {sides[0] !== undefined && <Lb p={Pm} text="25" off={[-56, -16]} start={sides[0]} />}
    {sides[1] !== undefined && <Lb p={M} text="40" off={[56, -22]} start={sides[1]} />}
    {sides[2] !== undefined && <Lb p={N} text="39" off={[0, 52]} start={sides[2]} />}
    {dLabel !== undefined && <Lb p={D} text="D" off={[32, 46]} start={dLabel} />}
  </>
);

/** The three altitudes with right-angle marks. `t` = frame the first one starts. */
const Alts: React.FC<{ t: number; solid?: boolean; w?: number; ra?: number }> = ({ t, solid, w = 6, ra }) => {
  const dash = solid ? undefined : '16 12';
  return (
    <>
      <Seg a={A} b={FA} color={INK} w={w} dash={dash} start={t} dur={16} />
      <Seg a={B} b={D} color={INK} w={w} dash={dash} start={t + 6} dur={16} />
      <Seg a={Cc} b={FC} color={INK} w={w} dash={dash} start={t + 12} dur={16} />
      {ra !== undefined && (
        <>
          <RA p={FA} u={B} v={A} start={ra} />
          <RA p={D} u={B} v={A} start={ra} />
          <RA p={FC} u={A} v={Cc} start={ra} />
        </>
      )}
    </>
  );
};

const HDot: React.FC<{ t?: number; pulse?: number; label?: string; r?: number }> = ({ t = -99, pulse, label = 'H', r = 13 }) => (
  <>
    <Dot p={H} start={t} color={INK} r={r} pulse={pulse} />
    <Lb p={H} text={label} off={HOFF} start={t} />
  </>
);

/** Corner-to-H segments in three colours. */
const Legs: React.FC<{ t: [number, number, number]; w?: number; end?: number }> = ({ t, w = 14, end }) => (
  <>
    <Seg a={A} b={H} color={CAH} w={w} start={t[0]} end={end} />
    <Seg a={B} b={H} color={CBH} w={w} start={t[1]} end={end} />
    <Seg a={Cc} b={H} color={CCH} w={w} start={t[2]} end={end} />
  </>
);

// ---------------------------------------------------------------- scenes
const Intro: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L = (i: number, t = 0) => at(scene, i, t);
  const s = pop(f, 6);
  return (
    <>
      <Stage>
        <Frame />
        <Alts t={-99} />
        <HDot r={15} />
      </Stage>
      <div style={{ position: 'absolute', left: 1130, top: 290, width: 700, height: 300, borderRadius: 40, background: '#fff', border: `10px solid ${RED}`, boxShadow: '0 10px 30px rgba(239,67,67,0.2)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 210, fontWeight: 900, color: RED, transform: `scale(${s})` }}>60?</div>
      <Stage>
        <XMark at={[1480, 440]} size={230} opacity={F(f, L(0, 0.5), 10)} />
      </Stage>
      <Tx x={1130} y={640} start={L(0, 0.55)} size={56} color={RED} w={700}>It's the trap!</Tx>
    </>
  );
};

const Question: SceneComponent = ({ scene }) => {
  const L = (i: number, t = 0) => at(scene, i, t);
  const hl: (number | undefined)[] = [L(3, 0.15), L(3, 0.6), L(4, 0.15), L(4, 0.6), L(5, 0.2)];
  return (
    <>
      <Stage>
        <Frame sides={[L(0, 0.05), L(0, 0.15), L(0, 0.25)]} />
        <Alts t={L(2, 0.02)} solid ra={L(2, 0.3)} />
        <HDot t={L(2, 0.34)} pulse={L(2, 0.34)} />
        <Legs t={[L(2, 0.55), L(2, 0.7), L(2, 0.85)]} />
      </Stage>
      <QCard start={L(0, 0.05)} marks={[L(1, 0.3), L(2, 0.1), L(2, 0.65)]} />
      <ChGrid y={545} appear={hl} hi={hl} />
    </>
  );
};

const Asked: SceneComponent = ({ scene }) => {
  const L = (i: number, t = 0) => at(scene, i, t);
  return (
    <>
      <Stage>
        <Frame sides={[]} />
        <Seg a={B} b={D} color={INK} w={8} start={L(0, 0.1)} dur={20} />
        <RA p={D} u={B} v={A} start={L(0, 0.45)} />
        <Lb p={D} text="D" off={[32, 46]} start={L(0, 0.45)} />
        <Seg a={A} b={FA} color={INK} w={6} dash="16 12" start={L(1, 0.05)} />
        <Seg a={Cc} b={FC} color={INK} w={6} dash="16 12" start={L(1, 0.12)} />
        <RA p={FA} u={B} v={A} start={L(1, 0.25)} />
        <RA p={FC} u={A} v={Cc} start={L(1, 0.25)} />
        <HDot t={L(1, 0.2)} pulse={L(1, 0.2)} />
        <Legs t={[L(1, 0.5), L(1, 0.6), L(1, 0.7)]} />
      </Stage>
      <Tx x={PX} y={150} start={L(0, 0.15)} end={L(1, 0.0)} size={52} box>An <span style={{ color: GRN_D }}>altitude</span>: from a corner to the opposite side, at a <span style={{ color: GRN_D }}>right angle</span>.</Tx>
      <Tx x={PX} y={180} start={L(1, 0.3)} size={52} box>Corner to H, three times:</Tx>
      <Eq y={330} start={L(1, 0.55)} tex={`${GOAL} = \\,?`} size={64} box />
    </>
  );
};

const Try1: SceneComponent = ({ scene }) => (
  <>
    <Stage>
      <Frame sides={[0, 0, 0]} />
      <Alts t={-99} solid />
      <HDot />
      <Legs t={[-99, -99, -99]} />
    </Stage>
    <Eq y={110} start={0} tex={`${GOAL} = \\,?`} size={64} box />
    <Countdown scene={scene} seconds={5} x={1450} y={540} tick={TICK} />
  </>
);

// ---- two right triangles as cards, slid back to back
const Cards: React.FC<{ k: number; yb: number; a: [number, number]; c: [number, number]; x1s: number; x1e: number; x2: number; hypA: string; hypC: string; start: number; slide: number; headA?: string; headC?: string }> = ({ k, yb, a, c, x1s, x1e, x2, hypA, hypC, start, slide, headA, headC }) => {
  const f = useCurrentFrame();
  const X1 = x1s + (x1e - x1s) * ease(f, slide, 26);
  const A1: Pt = [X1 - a[0] * k, yb];
  const R1: Pt = [X1, yb];
  const B1: Pt = [X1, yb - a[1] * k];
  const R2: Pt = [x2, yb];
  const C2: Pt = [x2 + c[0] * k, yb];
  const B2: Pt = [x2, yb - c[1] * k];
  const sep = 1 - F(f, slide, 14);
  const merged = F(f, slide + 22, 12);
  return (
    <>
      <Stage>
        <Poly pts={[A1, R1, B1]} color={GRN} a={0.3} stroke={GRN_D} sw={7} start={start} />
        <Poly pts={[R2, C2, B2]} color={VIO} a={0.26} stroke={VIO} sw={7} start={start} />
        <RA p={R1} u={A1} v={B1} s={24} start={start + 8} />
        <RA p={R2} u={C2} v={B2} s={24} start={start + 8} />
        <Lb p={mid(A1, R1)} text={String(a[0])} off={[0, 46]} start={start + 6} />
        <Lb p={mid(R2, C2)} text={String(c[0])} off={[0, 46]} start={start + 6} />
        <Lb p={mid(A1, B1)} text={hypA} off={[-52, -8]} start={start + 6} />
        <Lb p={mid(C2, B2)} text={hypC} off={[56, -16]} start={start + 6} />
        {sep > 0.01 && <Lb p={mid(R1, B1)} text={String(a[1])} off={[44, 0]} start={start + 6} end={slide} />}
        {sep > 0.01 && <Lb p={mid(R2, B2)} text={String(c[1])} off={[-44, 0]} start={start + 6} end={slide} />}
        {merged > 0 && <Lb p={mid(R2, B2)} text={String(c[1])} start={slide + 22} />}
      </Stage>
      {headA && <TL p={[X1 - a[0] * k, yb - c[1] * k - 70]} tex={headA} start={start} size={48} />}
      {headC && <TL p={[x2 + (c[0] * k) / 2, yb - c[1] * k - 70]} tex={headC} start={start} size={48} />}
    </>
  );
};

const Split: SceneComponent = ({ scene }) => {
  const L = (i: number, t = 0) => at(scene, i, t);
  const lock = L(4, 0.25);
  return (
    <>
      <Stage>
        <Frame sides={[-99, -99, undefined]} />
        <Lb p={N} text="39" off={[0, 52]} end={lock} />
        <Poly pts={[A, B, D]} color={GRN} a={0.3} start={L(1, 0.25)} />
        <Poly pts={[D, B, Cc]} color={VIO} a={0.24} start={L(1, 0.5)} />
        <Seg a={B} b={D} color={INK} w={9} start={L(0, 0.45)} dur={20} />
        <RA p={D} u={B} v={A} start={L(0, 0.75)} />
        <Lb p={D} text="D" off={[32, 46]} start={L(0, 0.75)} />
        <Lb p={mid(B, D)} text="24" off={[46, 0]} start={lock} />
        <Lb p={mid(A, D)} text="7" off={[0, 48]} start={lock} />
        <Lb p={mid(D, Cc)} text="32" off={[0, 48]} start={lock} />
      </Stage>
      <div style={{ opacity: 1 - F(useCurrentFrame(), L(4, 0.0), 10) }}>
      <Cards k={14} yb={540} a={[7, 24]} c={[32, 24]} x1s={1148} x1e={1400} x2={1400} hypA="25" hypC="40" start={L(2, 0.05)} slide={L(3, 0.12)} headA="7\text{-}24\text{-}25" headC="24\text{-}32\text{-}40" />
      <Tx x={1400} y={620} start={L(2, 0.7)} size={50} w={460} color={VIO}>= 3-4-5 × 8</Tx>
      <Eq y={700} start={L(3, 0.45)} end={L(4, 0.0)} tex="7 + 32 = 39" size={64} box />
      </div>
      <Tx x={PX} y={240} start={L(4, 0.05)} size={52} box>Three sides fix a triangle.</Tx>
    </>
  );
};

// ---- coordinates
const Grid: React.FC<{ start: number }> = ({ start }) => {
  const f = useCurrentFrame();
  const o = F(f, start, 16);
  const xs = [-8, -4, 0, 4, 8, 12, 16, 20, 24, 28, 32];
  const ys = [4, 8, 12, 16, 20, 24];
  return (
    <g opacity={o}>
      {xs.map((x) => <line key={x} x1={P(x, 0)[0]} y1={P(0, 0)[1]} x2={P(x, 0)[0]} y2={P(0, 28)[1]} stroke={C.line} strokeWidth={3} />)}
      {ys.map((y) => <line key={y} x1={P(-8, 0)[0]} y1={P(0, y)[1]} x2={P(33, 0)[0]} y2={P(0, y)[1]} stroke={C.line} strokeWidth={3} />)}
      <line x1={P(-8.6, 0)[0]} y1={D[1]} x2={P(33.5, 0)[0]} y2={D[1]} stroke={C.muted} strokeWidth={4} />
      <line x1={D[0]} y1={D[1] + 10} x2={D[0]} y2={P(0, 28)[1]} stroke={C.muted} strokeWidth={4} />
    </g>
  );
};

const SolH: SceneComponent = ({ scene }) => {
  const L = (i: number, t = 0) => at(scene, i, t);
  const TR = P(32, 24);
  const climbEnd = endOf(scene, 5);
  return (
    <>
      <Stage>
        <Grid start={L(0, 0.05)} />
        <Frame labels={false} sides={[]} />
        <Lb p={A} text="A" off={[-40, -34]} />
        <Lb p={B} text="B" off={[0, -46]} />
        <Lb p={Cc} text="C" off={[44, -34]} />
        <Seg a={B} b={D} color={INK} w={8} />
        <RA p={D} u={B} v={A} />
        <Lb p={D} text="D" off={[32, 46]} />
        <Lb p={A} text="−7" off={[0, 48]} start={L(0, 0.35)} color={GRN_D} />
        <Lb p={Cc} text="32" off={[0, 48]} start={L(0, 0.5)} color={VIO} />
        <Lb p={B} text="24" off={[-60, 0]} start={L(0, 0.65)} color={INK} />
        {/* L1 */}
        <Dot p={H} start={L(1, 0.5)} r={13} />
        <Lb p={H} text="H?" off={[-50, -56]} start={L(1, 0.5)} end={L(6, 0.4)} color={RED} />
        <Lb p={H} text="H" off={HOFF} start={L(6, 0.45)} />
        {/* L2: altitude from A */}
        <Seg a={A} b={FA} color={CAH} w={9} start={L(2, 0.1)} dur={24} />
        <RA p={FA} u={B} v={A} start={L(2, 0.7)} />
        {/* L3: run / rise on BC */}
        <Seg a={B} b={TR} color={VIO} w={6} dash="12 10" start={L(3, 0.15)} end={L(5, 0)} />
        <Seg a={TR} b={Cc} color={VIO} w={6} dash="12 10" start={L(3, 0.35)} end={L(5, 0)} />
        <Seg a={B} b={Cc} color={VIO} w={10} start={L(3, 0.05)} end={L(4, 0.0)} />
        <Lb p={mid(B, TR)} text="32" off={[0, -44]} start={L(3, 0.2)} end={L(5, 0)} color={VIO} />
        <Lb p={mid(TR, Cc)} text="24" off={[50, 0]} start={L(3, 0.4)} end={L(5, 0)} color={VIO} />
        {/* L5: from A, 7 across then climb */}
        <Arrow a={A} b={D} color={CAH} start={L(5, 0.0)} w={9} />
        <Lb p={mid(A, D)} text="7" off={[0, -42]} start={L(5, 0.1)} color={CAH} />
        <Arrow a={D} b={H} color={CAH} start={L(5, 0.35)} w={9} />
        <TL p={[D[0] + 74, mid(D, H)[1]]} tex="\dfrac{28}{3}" start={climbEnd - 40} color={GRN_D} />
        {/* L6: altitude from C */}
        <Seg a={Cc} b={FC} color={CCH} w={9} start={L(6, 0.05)} dur={30} />
        <RA p={FC} u={A} v={Cc} start={L(6, 0.4)} />
        <Dot p={H} start={L(6, 0.45)} r={14} color={OKG} />
      </Stage>
      <Eq y={105} start={L(3, 0.55)} size={50} tex={'\\text{slope of } BC = -\\dfrac{24}{32} = -\\dfrac{3}{4}'} />
      <Eq y={245} start={L(4, 0.3)} size={50} tex={'\\text{altitude slope} = \\dfrac{4}{3}'} />
      <Eq y={385} start={L(5, 0.4)} size={50} tex={'\\text{climb} = 7 \\times \\dfrac{4}{3} = \\dfrac{28}{3}'} />
      <Eq y={530} start={L(6, 0.35)} tex={'H = \\left(0,\\, \\dfrac{28}{3}\\right)'} size={64} box edge={OKG} />
      <Check x={PX} y={755} start={L(6, 0.6)}>Both altitudes meet at the same spot</Check>
    </>
  );
};

const Dist: SceneComponent = ({ scene }) => {
  const L = (i: number, t = 0) => at(scene, i, t);
  const done = endOf(scene, 6);
  return (
    <>
      <Stage>
        <Frame sides={[]} />
        <Seg a={B} b={D} color={INK} w={7} />
        <Seg a={A} b={D} color={INK} w={5} dash="14 10" />
        <Lb p={D} text="D" off={[32, 46]} />
        <RA p={D} u={B} v={A} />
        <Dot p={H} r={13} />
        <Lb p={H} text="H" off={HOFF} />
        <Seg a={B} b={H} color={CBH} w={16} start={L(0, 0.1)} />
        <Poly pts={[A, D, H]} color={CAH} a={0.3} start={L(1, 0.1)} end={L(3, 0.0)} />
        <Seg a={A} b={H} color={CAH} w={14} start={L(2, 0.3)} />
        <Poly pts={[Cc, D, H]} color={CCH} a={0.3} start={L(3, 0.1)} end={L(5, 0)} />
        <Seg a={Cc} b={H} color={CCH} w={14} start={L(4, 0.3)} />
        <Lb p={mid(A, D)} text="7" off={[0, 48]} start={L(1, 0.2)} end={L(3, 0)} color={CAH} />
        <TL p={[D[0] - 76, mid(D, H)[1]]} tex="\dfrac{28}{3}" start={L(1, 0.3)} end={L(5, 0)} color={INK} />
        <Lb p={mid(D, Cc)} text="32" off={[0, 48]} start={L(3, 0.2)} end={L(5, 0)} color={CCH} />
      </Stage>
      <Eq y={100} start={L(0, 0.35)} tex={`${tc(CBH, 'BH')} = 24 - \\dfrac{28}{3} = \\dfrac{44}{3}`} />
      {/* A group */}
      <Eq y={225} start={L(1, 0.45)} end={L(3, 0.0)} tex={'\\text{in thirds: } 21,\\ 28'} />
      <Eq y={305} start={L(2, 0.2)} end={L(3, 0.0)} tex={'(21,\\ 28,\\ 35) = (3,\\ 4,\\ 5) \\times 7'} />
      {/* C group */}
      <Eq y={225} start={L(3, 0.45)} end={L(5, 0.0)} tex={'\\text{in thirds: } 96,\\ 28'} />
      <Eq y={305} start={L(4, 0.2)} end={L(5, 0.0)} tex={'(28,\\ 96,\\ 100) = (7,\\ 24,\\ 25) \\times 4'} />
      {/* results */}
      <Eq x={PX} y={395} start={L(2, 0.75)} tex={`${tc(CAH, 'AH')} = \\dfrac{35}{3}`} size={54} />
      <Eq x={PX + 400} y={395} start={L(4, 0.75)} tex={`${tc(CCH, 'CH')} = \\dfrac{100}{3}`} size={54} />
      <Eq y={565} start={L(5, 0.4)} tex={'\\dfrac{35 + 44 + 100}{3} = \\dfrac{179}{3}'} size={56} box />
      <div style={{ position: 'absolute', left: PX, top: 730 }}>
        <ChipC at={L(6, 0.55)} />
      </div>
      <Chime at={done} />
    </>
  );
};

const ChipC: React.FC<{ at: number }> = ({ at: s }) => {
  const f = useCurrentFrame();
  const k = pop(f, s);
  if (k <= 0) return null;
  return (
    <div style={{ display: 'inline-flex', alignItems: 'center', gap: 16, background: OKG, color: '#fff', borderRadius: 24, padding: '4px 32px', fontSize: 52, fontWeight: 900, transform: `scale(${k})`, transformOrigin: 'left center', boxShadow: '0 12px 30px rgba(33,196,93,0.35)' }}>
      <span style={{ fontSize: 40 }}>C</span>
      <Tex tex="\dfrac{179}{3}" size={60} color="#fff" />
      <span>✓</span>
    </div>
  );
};

// ---- solution 2
const Copy: SceneComponent = ({ scene }) => {
  const L = (i: number, t = 0) => at(scene, i, t);
  const hi5 = L(5, 0.1);
  const f = useCurrentFrame();
  const glow = F(f, hi5, 10);
  return (
    <>
      <Stage>
        <Frame sides={[]} />
        {/* L0: circumcenter, equal radii */}
        <Seg a={O} b={A} color={BLU} w={6} start={L(0, 0.3)} end={L(2, 0)} />
        <Seg a={O} b={B} color={BLU} w={6} start={L(0, 0.4)} end={L(2, 0)} />
        <Seg a={O} b={Cc} color={BLU} w={6} start={L(0, 0.5)} end={L(2, 0)} />
        {([A, B, Cc] as Pt[]).map((p, i) => <Tick key={i} a={O} b={p} n={2} color={BLU} start={L(0, 0.7)} />)}
        <Dot p={O} start={L(0, 0.15)} r={12} color={BLU} />
        <Lb p={O} text="O" off={[-42, 34]} start={L(0, 0.15)} color={BLU} />
        {/* L1: midpoints and the medial triangle */}
        <Poly pts={[M, N, Pm]} color={VIO} a={0.2} start={L(1, 0.5)} stroke={VIO} sw={8} />
        <Dot p={M} start={L(1, 0.15)} r={11} color={VIO} />
        <Dot p={N} start={L(1, 0.25)} r={11} color={VIO} />
        <Dot p={Pm} start={L(1, 0.35)} r={11} color={VIO} />
        <Lb p={M} text="M" off={[44, -10]} start={L(1, 0.15)} color={VIO} />
        <Lb p={N} text="N" off={[0, 48]} start={L(1, 0.25)} color={VIO} />
        <Lb p={Pm} text="P" off={[-44, -10]} start={L(1, 0.35)} color={VIO} />
        {/* L2: perpendicular bisectors */}
        <Seg a={M} b={O} color={BLU} w={7} start={L(2, 0.1)} />
        <Seg a={N} b={O} color={BLU} w={7} start={L(2, 0.25)} />
        <Seg a={Pm} b={O} color={BLU} w={7} start={L(2, 0.4)} />
        <RA p={M} u={O} v={B} s={22} start={L(2, 0.5)} />
        <RA p={N} u={O} v={A} s={22} start={L(2, 0.65)} />
        <RA p={Pm} u={O} v={A} s={22} start={L(2, 0.8)} />
        {/* L3: parallel pairs; the bisectors carry on to the copy's sides */}
        <Seg a={O} b={GM} color={BLU} w={7} start={L(3, 0.7)} dur={20} />
        <Seg a={O} b={GN} color={BLU} w={7} start={L(3, 0.75)} dur={20} />
        <Seg a={O} b={GP} color={BLU} w={7} start={L(3, 0.8)} dur={20} />
        <Par a={Pm} b={N} n={1} color={AMB} start={L(3, 0.08)} />
        <Par a={B} b={Cc} n={1} t={0.8} color={AMB} start={L(3, 0.08)} />
        <Par a={Pm} b={M} n={2} color={AMB} start={L(3, 0.3)} />
        <Par a={A} b={Cc} n={2} t={0.2} color={AMB} start={L(3, 0.3)} />
        <Par a={N} b={M} n={3} color={AMB} start={L(3, 0.5)} />
        <Par a={A} b={B} n={3} t={0.8} color={AMB} start={L(3, 0.5)} />
        <RA p={GM} u={M} v={Pm} s={18} start={L(3, 0.88)} />
        <RA p={GN} u={N} v={M} s={18} start={L(3, 0.9)} />
        <RA p={GP} u={Pm} v={M} s={18} start={L(3, 0.92)} />
        {/* L4: A <-> M */}
        <Arrow a={A} b={M} color={RED} start={L(4, 0.45)} end={L(5, 0)} w={7} />
        <Lb p={mid(A, M)} text="A → M" off={[0, 50]} start={L(4, 0.55)} end={L(5, 0)} color={RED} size={48} />
        {/* L5: AH and OM */}
        <Dot p={H} start={L(5, 0.05)} r={12} />
        <Lb p={H} text="H" off={HOFF} start={L(5, 0.05)} />
        <Seg a={A} b={H} color={CAH} w={16} start={hi5} />
        <Seg a={M} b={O} color={CAH} w={16} start={hi5 + 6} />
        {glow > 0 && <circle cx={O[0]} cy={O[1]} r={14} fill={CAH} opacity={0.4} />}
      </Stage>
      <Tx x={PX} y={130} start={L(0, 0.35)} end={L(1, 0)} size={52} box><span style={{ color: BLU }}>O</span> is equally far from A, B and C.</Tx>
      <Tx x={PX} y={130} start={L(1, 0.3)} end={L(2, 0)} size={52} box>Midpoints <span style={{ color: VIO }}>M, N, P</span> make a half-size copy.</Tx>
      <Tx x={PX} y={130} start={L(2, 0.2)} end={L(3, 0)} size={52} box>Right angles at the midpoints all meet at <span style={{ color: BLU }}>O</span>.</Tx>
      <Eq y={150} start={L(3, 0.1)} end={L(4, 0)} tex={'NP \\parallel BC'} color={C.ink} />
      <Eq y={260} start={L(3, 0.32)} end={L(4, 0)} tex={'MP \\parallel CA'} color={C.ink} />
      <Eq y={360} start={L(3, 0.52)} end={L(4, 0)} tex={'MN \\parallel AB'} color={C.ink} />
      <Tx x={PX} y={480} start={L(3, 0.8)} end={L(4, 0)} size={48} w={800}>So those lines are the copy's altitudes.</Tx>
      <Tx x={PX} y={170} start={L(4, 0.1)} end={L(5, 0)} size={54} box w={800}><span style={{ color: BLU }}>O</span> = orthocenter of the copy</Tx>
      <Tx x={PX} y={330} start={L(4, 0.5)} end={L(5, 0)} size={50} w={800}>M plays the role of A.</Tx>
      <Eq y={170} start={L(5, 0.45)} tex={`${tc(CAH, 'AH')} = 2 \\cdot ${tc(CAH, 'OM')}`} size={72} box edge={CAH} />
    </>
  );
};

const Calc: SceneComponent = ({ scene }) => {
  const L = (i: number, t = 0) => at(scene, i, t);
  const f = useCurrentFrame();
  const o0 = vis(f, L(0, 0.2), undefined, 24);
  return (
    <>
      <Stage>
        <defs>
          <linearGradient id="fadeb" gradientUnits="userSpaceOnUse" x1="0" y1="700" x2="0" y2="835"><stop offset="0" stopColor="#fff" /><stop offset="1" stopColor="#000" /></linearGradient>
          <mask id="clipcirc" maskUnits="userSpaceOnUse" x="0" y="0" width="1030" height="1080"><rect x="0" y="0" width="1030" height="1080" fill="url(#fadeb)" /></mask>
        </defs>
        <circle cx={O[0]} cy={O[1]} r={R_PX} fill="rgba(60,131,246,0.05)" stroke={BLU} strokeWidth={7} opacity={o0} mask="url(#clipcirc)" />
        <Frame sides={[]} />
        <Dot p={O} start={L(0, 0.2)} r={12} color={BLU} />
        <Lb p={O} text="O" off={[40, 34]} start={L(0, 0.2)} color={BLU} />
        <Seg a={B} b={D} color={INK} w={5} dash="12 10" start={L(1, 0.3)} end={L(3, 0)} o={0.7} />
        <Lb p={mid(B, D)} text="24" off={[46, 0]} start={L(1, 0.35)} end={L(3, 0)} />
        {/* L3: triangle OMB */}
        <Poly pts={[O, M, B]} color={BLU} a={0.22} start={L(3, 0.1)} />
        <Seg a={O} b={M} color={CAH} w={10} start={L(3, 0.15)} />
        <Seg a={M} b={B} color={VIO} w={10} start={L(3, 0.25)} />
        <Seg a={O} b={B} color={BLU} w={10} start={L(3, 0.35)} />
        <RA p={M} u={O} v={B} s={24} start={L(3, 0.5)} />
        <Dot p={M} start={L(3, 0.15)} r={11} color={VIO} />
        <Lb p={M} text="M" off={[44, -12]} start={L(3, 0.15)} color={VIO} />
        <Lb p={mid(M, B)} text="20" off={[-4, -42]} start={L(3, 0.55)} color={VIO} />
        <Lb p={mid(O, B)} text="R" off={[-42, 6]} start={L(3, 0.6)} color={BLU} />
        {/* L5-6 */}
        <Dot p={H} start={L(5, 0.05)} r={12} />
        <Lb p={H} text="H" off={HOFF} start={L(5, 0.05)} />
        <Seg a={A} b={H} color={CAH} w={12} start={L(5, 0.1)} />
        <Seg a={M} b={O} color={CAH} w={12} start={L(5, 0.0)} />
        <Seg a={O} b={N} color={CBH} w={10} start={L(6, 0.1)} dur={20} />
        <Seg a={O} b={Pm} color={CCH} w={10} start={L(6, 0.15)} dur={20} />
        <Dot p={N} start={L(6, 0.1)} r={10} color={CBH} />
        <Dot p={Pm} start={L(6, 0.15)} r={10} color={CCH} />
        <Lb p={N} text="N" off={[0, 48]} start={L(6, 0.1)} color={CBH} />
        <Lb p={Pm} text="P" off={[-44, -10]} start={L(6, 0.15)} color={CCH} />
      </Stage>
      <Eq y={110} start={L(1, 0.4)} end={L(3, 0)} tex={'\\text{Area} = \\dfrac{1}{2} \\cdot 39 \\cdot 24 = 468'} />
      <Eq y={265} start={L(2, 0.4)} end={L(5, 0)} tex={'R = \\dfrac{25 \\cdot 40 \\cdot 39}{4 \\cdot 468} = \\dfrac{125}{6}'} />
      <Eq y={410} start={L(3, 0.65)} end={L(5, 0)} tex={'MB = 20 = \\dfrac{120}{6}'} />
      <Eq y={555} start={L(4, 0.2)} end={L(5, 0)} tex={'125^2 - 120^2 = 35^2'} />
      <Eq y={640} start={L(4, 0.6)} end={L(5, 0)} tex={`${tc(CAH, 'OM')} = \\dfrac{35}{6}`} size={60} box />
      <Eq y={150} start={L(5, 0.3)} end={L(6, 0)} tex={`${tc(CAH, 'AH')} = 2 \\cdot \\dfrac{35}{6} = \\dfrac{35}{3}`} size={60} box edge={OKG} />
      <Tx x={PX} y={330} start={L(5, 0.55)} end={L(6, 0)} size={52} color={OKG} w={600}>✓ matches!</Tx>
      <Eq y={130} start={L(6, 0.3)} tex={`${tc(CBH, 'ON')} = \\dfrac{44}{6},\\quad ${tc(CCH, 'OP')} = \\dfrac{100}{6}`} size={52} />
      <Eq y={270} start={L(6, 0.45)} tex={'125^2 - 117^2 = 44^2'} size={50} />
      <Eq y={350} start={L(6, 0.55)} tex={'125^2 - 75^2 = 100^2'} size={50} />
      <Eq y={460} start={L(6, 0.7)} tex={'2 \\cdot \\dfrac{35 + 44 + 100}{6} = \\dfrac{179}{3}'} size={58} box edge={OKG} />
      <div style={{ position: 'absolute', left: PX, top: 700, opacity: F(f, L(7, 0.45), 12), transform: `translateY(${(1 - F(f, L(7, 0.45), 14)) * 24}px)`, background: VIO, color: '#fff', borderRadius: 999, padding: '12px 32px', fontSize: 42, fontWeight: 900, whiteSpace: 'nowrap' }}>
        no nice grid → circumcenter shortcut
      </div>
    </>
  );
};

// ---- traps
const Traps: SceneComponent = ({ scene }) => {
  const L = (i: number, t = 0) => at(scene, i, t);
  const bad: (number | undefined)[] = [L(0, 0.2), L(2, 0.1), undefined, L(3, 0.3), L(1, 0.2)];
  return (
    <>
      <ChGrid y={110} appear={[-99, -99, -99, -99, -99]} bad={bad} ok={[2]} okAt={L(3, 0.6)} />
      <Eq x={90} y={120} start={0} tex={`\\dfrac{35}{6} \\to ${tc(CAH, '\\dfrac{35}{3}')}`} size={52} />
      <Eq x={90} y={270} start={0} tex={`\\dfrac{44}{6} \\to ${tc(CBH, '\\dfrac{44}{3}')}`} size={52} />
      <Eq x={90} y={420} start={0} tex={`\\dfrac{100}{6} \\to ${tc(CCH, '\\dfrac{100}{3}')}`} size={52} />
      <Tx x={90} y={575} start={0} size={36} color={C.muted} w={930}>circumcenter distance → corner distance (× 2)</Tx>
      <Eq x={90} y={650} start={L(2, 0.35)} tex={`${tc(RED, '\\dfrac{42}{3}')} \\text{ instead of } \\dfrac{44}{3}`} size={52} />
      <Eq y={430} start={L(0, 0.55)} end={L(1, 0.15)} tex={'\\dfrac{35 + 44 + 100}{6} = \\dfrac{179}{6}'} size={56} />
      <Tx x={PX} y={600} start={L(0, 0.6)} end={L(1, 0.15)} size={50} color={RED} w={800}>forgot to double</Tx>
      <Eq y={430} start={L(1, 0.45)} end={L(2, 0.0)} tex={'3 \\cdot \\dfrac{179}{6} = \\dfrac{179}{2}'} size={56} />
      <Tx x={PX} y={600} start={L(1, 0.5)} end={L(2, 0.0)} size={50} color={RED} w={800}>tripled, not doubled</Tx>
      <Eq y={430} start={L(2, 0.4)} end={L(3, 0.0)} tex={`\\dfrac{35 + ${tc(RED, '42')} + 100}{3} = \\dfrac{177}{3} = 59`} size={56} />
      <Tx x={PX} y={600} start={L(2, 0.45)} end={L(3, 0.0)} size={50} color={RED} w={800}>BH slipped</Tx>
      <Eq y={430} start={L(3, 0.3)} tex={'\\dfrac{179}{3} = 59\\dfrac{2}{3} \\neq 60'} size={56} />
      <Tx x={PX} y={600} start={L(3, 0.7)} size={50} color={OKG} w={800}>Not sixty!</Tx>
    </>
  );
};

// ---- variant
const VFrame: React.FC<{ sides?: boolean; dLabel?: number }> = ({ sides = true, dLabel }) => (
  <>
    <polygon points={[vA, vB, vC].map((p) => p.join(',')).join(' ')} fill="none" stroke={INK} strokeWidth={8} strokeLinejoin="round" />
    <Lb p={vA} text="A" off={[-40, 36]} />
    <Lb p={vB} text="B" off={[0, -46]} />
    <Lb p={vC} text="C" off={[44, 36]} />
    {sides && (
      <>
        <Lb p={mid(vA, vB)} text="13" off={[-60, -14]} />
        <Lb p={mid(vB, vC)} text="15" off={[56, -20]} />
        <Lb p={mid(vA, vC)} text="14" off={[0, 52]} />
      </>
    )}
    {dLabel !== undefined && <Lb p={vD} text="D" off={[32, 46]} start={dLabel} />}
  </>
);

const Variant: SceneComponent = ({ scene }) => {
  const L = (i: number, t = 0) => at(scene, i, t);
  return (
    <>
      <Stage><VFrame /></Stage>
      <QCard start={L(0, 0.1)} marks={[L(0, 0.25), L(0, 0.7), L(1, 0.2)]} vari />
      <Eq y={480} start={L(1, 0.55)} tex={`${GOAL} = \\,?`} size={64} box />
    </>
  );
};

const Try2: SceneComponent = ({ scene }) => (
  <>
    <Stage><VFrame /></Stage>
    <Eq y={110} start={0} tex={`${GOAL} = \\,?`} size={64} box />
    <Countdown scene={scene} seconds={5} x={1450} y={540} tick={TICK} />
  </>
);

const VAnswer: SceneComponent = ({ scene }) => {
  const L = (i: number, t = 0) => at(scene, i, t);
  const vTR = Q(9, 12);
  const done = endOf(scene, 5);
  const cardsOut = L(1, 0.0);
  const f = useCurrentFrame();
  const co = 1 - F(f, cardsOut, 10);
  return (
    <>
      <Stage>
        <VFrame sides={false} dLabel={L(0, 0.2)} />
        <Seg a={vB} b={vD} color={INK} w={9} start={L(0, 0.1)} dur={20} />
        <RA p={vD} u={vB} v={vA} start={L(0, 0.35)} />
        <Lb p={mid(vB, vD)} text="12" off={[46, 0]} start={L(0, 0.4)} />
        {/* L1 run/rise on BC */}
        <Seg a={vB} b={vTR} color={VIO} w={6} dash="12 10" start={L(1, 0.2)} end={L(2, 0)} />
        <Seg a={vTR} b={vC} color={VIO} w={6} dash="12 10" start={L(1, 0.35)} end={L(2, 0)} />
        <Lb p={mid(vB, vTR)} text="9" off={[0, -44]} start={L(1, 0.25)} end={L(2, 0)} color={VIO} />
        <Lb p={mid(vTR, vC)} text="12" off={[54, 0]} start={L(1, 0.4)} end={L(2, 0)} color={VIO} />
        {/* L2 altitude from A, climb, H */}
        <Seg a={vA} b={vFA} color={CAH} w={9} start={L(2, 0.05)} dur={24} />
        <RA p={vFA} u={vB} v={vA} s={22} start={L(2, 0.5)} />
        <Lb p={mid(vA, vD)} text="5" off={[0, -42]} start={L(2, 0.25)} color={CAH} />
        <Dot p={vH} start={L(2, 0.65)} r={12} />
        <Lb p={vH} text="H" off={[-44, -6]} start={L(2, 0.65)} />
        <Seg a={vC} b={vFC} color={CCH} w={8} start={L(4, 0.3)} dur={20} o={0.0} />
        {/* L3: BH */}
        <Seg a={vB} b={vH} color={CBH} w={16} start={L(3, 0.1)} />
        {/* L4: AH and CH */}
        <Seg a={vA} b={vH} color={CAH} w={14} start={L(4, 0.1)} />
        <Seg a={vC} b={vH} color={CCH} w={14} start={L(4, 0.35)} />
      </Stage>
      <div style={{ opacity: co }}>
        <Cards k={24} yb={500} a={[5, 12]} c={[9, 12]} x1s={1190} x1e={1400} x2={1400} hypA="13" hypC="15" start={L(0, 0.35)} slide={L(0, 0.72)} />
      </div>
      <Eq y={590} start={L(0, 0.9)} end={cardsOut} tex="5 + 9 = 14" size={60} box />
      <Eq y={140} start={L(1, 0.25)} end={L(4, 0.0)} tex={'\\text{slope of } BC = -\\dfrac{12}{9} = -\\dfrac{4}{3}'} size={50} />
      <Eq y={290} start={L(1, 0.6)} end={L(4, 0.0)} tex={'\\text{altitude slope} = \\dfrac{3}{4}'} size={50} />
      <Eq y={420} start={L(2, 0.4)} end={L(4, 0.0)} tex={'\\text{climb} = 5 \\times \\dfrac{3}{4} = \\dfrac{15}{4}'} size={50} />
      <Eq y={565} start={L(3, 0.35)} tex={`${tc(CBH, 'BH')} = 12 - \\dfrac{15}{4} = \\dfrac{33}{4}`} size={50} />
      <Tx x={PX} y={110} start={L(4, 0.1)} size={42} color={C.muted} w={800}>in quarters:</Tx>
      <Eq y={155} start={L(4, 0.15)} tex={'(15,\\ 20,\\ 25) = (3,\\ 4,\\ 5) \\times 5'} size={50} />
      <Eq y={235} start={L(4, 0.35)} tex={`${tc(CAH, 'AH')} = \\dfrac{25}{4}`} size={50} />
      <Eq y={355} start={L(4, 0.55)} tex={'(15,\\ 36,\\ 39) = (5,\\ 12,\\ 13) \\times 3'} size={50} />
      <Eq y={435} start={L(4, 0.75)} tex={`${tc(CCH, 'CH')} = \\dfrac{39}{4}`} size={50} />
      <Eq y={700} start={L(5, 0.35)} tex={'\\dfrac{25 + 33 + 39}{4} = \\dfrac{97}{4}'} size={58} box edge={OKG} />
      <Chime at={done} />
    </>
  );
};

// ---- recap
const Recap: SceneComponent = ({ scene }) => {
  const L = (i: number, t = 0) => at(scene, i, t);
  return (
    <>
      <Stage>
        <Grid start={-99} />
        <Frame sides={[]} dLabel={-99} />
        <Seg a={B} b={D} color={INK} w={8} />
        <RA p={D} u={B} v={A} />
        <Arrow a={D} b={H} color={CBH} start={L(0, 0.35)} w={11} />
        <Dot p={H} start={L(0, 0.55)} r={13} />
        <Lb p={H} text="H" off={HOFF} start={L(0, 0.55)} />
        {/* L1: the copy */}
        <Poly pts={[M, N, Pm]} color={VIO} a={0.18} start={L(1, 0.25)} stroke={VIO} sw={7} />
        <Seg a={A} b={H} color={CAH} w={14} start={L(1, 0.5)} />
        <Seg a={M} b={O} color={CAH} w={14} start={L(1, 0.6)} />
        <Dot p={O} start={L(1, 0.55)} r={11} color={BLU} />
        <Lb p={O} text="O" off={[40, 34]} start={L(1, 0.55)} color={BLU} />
        <Lb p={M} text="M" off={[44, -12]} start={L(1, 0.4)} color={VIO} />
      </Stage>
      <Tx x={PX} y={170} start={L(0, 0.15)} end={L(1, 0.1)} size={52} box>Foot of an altitude at the <span style={{ color: GRN_D }}>origin</span>: how high is H?</Tx>
      <Eq y={420} start={L(0, 0.6)} end={L(1, 0.1)} tex={'H = \\left(0,\\, \\dfrac{28}{3}\\right)'} size={60} box />
      <Eq y={180} start={L(1, 0.35)} tex={`${tc(CAH, 'AH')} = 2 \\cdot ${tc(CAH, 'OM')}`} size={84} box edge={CAH} />
      <Tx x={PX} y={400} start={L(1, 0.55)} size={46} w={820}>A corner's distance to H is twice the circumcenter's distance to the opposite side.</Tx>
      <SignOff start={at(scene, 2, 0.1)} text="Keep exploring!" />
    </>
  );
};

const SCENES: Record<string, SceneComponent> = {
  intro: Intro,
  question: Question,
  asked: Asked,
  try1: Try1,
  'sol1-split': Split,
  'sol1-h': SolH,
  'sol1-dist': Dist,
  'sol2-copy': Copy,
  'sol2-calc': Calc,
  traps: Traps,
  variant: Variant,
  try2: Try2,
  'variant-answer': VAnswer,
  recap: Recap,
};

export const Video: React.FC<{ timeline: Timeline | null }> = ({ timeline }) =>
  timeline ? <Explainer timeline={timeline} scenes={SCENES} badge="AMC 10 Practice" /> : null;

// YouTube thumbnail (`<slug>-thumb`): the 25-39-40 triangle, three dashed altitudes meeting at H, AH / BH / CH in colour with "?".
// No 28/3, no answer, no choices.
export const Thumb: React.FC = () => (
  <ThumbFrame chip="AMC 10 Practice" lines={[<span key="a">Think</span>, <span key="b">It's</span>, <span key="c" style={{ color: RED }}>60?</span>]}>
    <svg viewBox="-20 150 1050 700" style={{ width: '100%', height: '100%' }}>
      <polygon points={[A, B, Cc].map((p) => p.join(',')).join(' ')} fill="none" stroke={INK} strokeWidth={12} strokeLinejoin="round" />
      <line x1={A[0]} y1={A[1]} x2={FA[0]} y2={FA[1]} stroke={INK} strokeWidth={7} strokeDasharray="16 12" />
      <line x1={B[0]} y1={B[1]} x2={D[0]} y2={D[1]} stroke={INK} strokeWidth={7} strokeDasharray="16 12" />
      <line x1={Cc[0]} y1={Cc[1]} x2={FC[0]} y2={FC[1]} stroke={INK} strokeWidth={7} strokeDasharray="16 12" />
      <line x1={A[0]} y1={A[1]} x2={H[0]} y2={H[1]} stroke={CAH} strokeWidth={20} strokeLinecap="round" />
      <line x1={B[0]} y1={B[1]} x2={H[0]} y2={H[1]} stroke={CBH} strokeWidth={20} strokeLinecap="round" />
      <line x1={Cc[0]} y1={Cc[1]} x2={H[0]} y2={H[1]} stroke={CCH} strokeWidth={20} strokeLinecap="round" />
      <circle cx={H[0]} cy={H[1]} r={22} fill={INK} stroke="#fff" strokeWidth={5} />
      <Lb p={H} text="H" off={[52, 66]} size={84} />
      <Lb p={A} text="A" off={[-46, 44]} size={72} />
      <Lb p={B} text="B" off={[0, -54]} size={72} />
      <Lb p={Cc} text="C" off={[50, 44]} size={72} />
      {([[mid(A, H), [48, 6], CAH], [mid(B, H), [48, 0], CBH], [mid(Cc, H), [0, -50], CCH]] as [Pt, Pt, string][]).map(([p, o, col], i) => (
        <text key={i} x={p[0] + o[0]} y={p[1] + o[1]} fill={col} stroke="#fff" strokeWidth={16} paintOrder="stroke" strokeLinejoin="round" fontFamily={NUNITO} fontWeight={900} fontSize={110} textAnchor="middle" dominantBaseline="central">?</text>
      ))}
      <Lb p={Pm} text="25" off={[-70, -20]} size={72} />
      <Lb p={M} text="40" off={[76, -28]} size={72} />
      <Lb p={N} text="39" off={[0, 82]} size={72} />
    </svg>
  </ThumbFrame>
);
