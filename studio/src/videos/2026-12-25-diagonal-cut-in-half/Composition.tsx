import { Audio, Sequence, staticFile, useCurrentFrame } from 'remotion';
import { ease, fadeUp } from '../../lib/anim';
import { Explainer, at, type Scene, type SceneComponent, type Timeline } from '../../lib/Explainer';
import { Countdown } from '../../lib/PauseCard';
import { Stage, type Pt } from '../../lib/grid';
import { NUNITO } from '../../lib/fonts';
import { SignOff } from '../../lib/Brand';
import { Tex } from '../../lib/Tex';
import { Mark, Text } from '../../lib/ui';
import { C } from '../../lib/theme';
import { ThumbFrame } from '../../lib/Thumb';

export const SLUG = '2026-12-25-diagonal-cut-in-half';
const CHIME = staticFile(`${SLUG}/sfx/fs-541985.mp3`); // Freesound CC0, see sfx/FREESOUND-CREDITS.md
const TICK = staticFile(`${SLUG}/sfx/fs-668355.mp3`);

// ---------- geometry (screen px, y down; see verify.py) ----------
type Pts = { A: Pt; B: Pt; C: Pt; D: Pt; E: Pt };
const MAIN: Pts = { A: [169, 559], B: [608, 739], C: [789, 479], D: [722, 252], E: [665, 495] };
const VAR: Pts = { A: [169, 340], B: [690, 682], C: [650, 185], D: [339, 158], E: [410, 263] };
const CX = 470;
const CY = 450;
const R = 320;
const TAU = Math.PI * 2;

const sub = (a: Pt, b: Pt): Pt => [a[0] - b[0], a[1] - b[1]];
const add = (a: Pt, b: Pt): Pt => [a[0] + b[0], a[1] + b[1]];
const mul = (a: Pt, k: number): Pt => [a[0] * k, a[1] * k];
const mid = (a: Pt, b: Pt): Pt => [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2];
const lerp = (a: Pt, b: Pt, t: number): Pt => add(a, mul(sub(b, a), t));
const len = (a: Pt) => Math.hypot(a[0], a[1]);
const unit = (a: Pt): Pt => mul(a, 1 / len(a));
const footOn = (p: Pt, a: Pt, b: Pt): Pt => {
  const u = unit(sub(b, a));
  const t = (p[0] - a[0]) * u[0] + (p[1] - a[1]) * u[1];
  return add(a, mul(u, t));
};
const cen = (...ps: Pt[]): Pt => mul(ps.reduce((s, p) => add(s, p), [0, 0] as Pt), 1 / ps.length);
/** Point d px from the middle of pq, on the side away from `from`. */
const away = (p: Pt, q: Pt, from: Pt, d: number): Pt => {
  const m = mid(p, q);
  let n: Pt = unit([-(q[1] - p[1]), q[0] - p[0]]);
  if ((m[0] - from[0]) * n[0] + (m[1] - from[1]) * n[1] < 0) n = mul(n, -1);
  return add(m, mul(n, d));
};
/** Points on the circle from p to q, going the way that does not pass `avoid`. */
const arcPts = (p: Pt, q: Pt, avoid: Pt, n = 48): Pt[] => {
  const ang = (x: Pt) => Math.atan2(x[1] - CY, x[0] - CX);
  const norm = (t: number) => ((t % TAU) + TAU) % TAU;
  const a1 = ang(p);
  const d = norm(ang(q) - a1);
  const delta = norm(ang(avoid) - a1) < d ? d - TAU : d;
  return Array.from({ length: n + 1 }, (_, k): Pt => [CX + R * Math.cos(a1 + (delta * k) / n), CY + R * Math.sin(a1 + (delta * k) / n)]);
};
const pathOf = (ps: Pt[]) => `M ${ps.map((p) => p.join(' ')).join(' L ')}`;

const GREEN = C.primary; // AB
const AMB = C.amber; // BC
const BLU = C.blue; // CD
const VIO = C.violet; // DA
const ORG = '#ff7a1a';
const TEAL = '#14b8a6';
const PINK = '#e0449b';
const INK = '#2b2f3a';
const cl = (hex: string, s: string) => `{\\color{${hex}}${s}}`;

const pulse = (f: number, a: number, b: number) => ease(f, a, 5) * (1 - ease(f, b, 5));

// ---------- drawing helpers (pixels, inside <Stage>) ----------
const Seg: React.FC<{ a: Pt; b: Pt; color: string; w?: number; o?: number; dash?: string }> = ({ a, b, color, w = 8, o = 1, dash }) =>
  o <= 0 ? null : <line x1={a[0]} y1={a[1]} x2={b[0]} y2={b[1]} stroke={color} strokeWidth={w} strokeLinecap="round" opacity={o} strokeDasharray={dash} />;

const Hl: React.FC<{ a: Pt; b: Pt; color: string; o: number }> = ({ a, b, color, o }) => <Seg a={a} b={b} color={color} w={22} o={0.38 * o} />;

const Lbl: React.FC<{ p: Pt; text: string; color?: string; size?: number; o?: number; anchor?: 'middle' | 'start' }> = ({ p, text, color = C.ink, size = 54, o = 1, anchor = 'middle' }) =>
  o <= 0 ? null : (
    <text x={p[0]} y={p[1]} fill={color} opacity={o} fontFamily={NUNITO} fontWeight={900} fontSize={size} textAnchor={anchor} dominantBaseline="central" paintOrder="stroke" stroke={C.bg} strokeWidth={10} strokeLinejoin="round">
      {text}
    </text>
  );

/** Side-label distance from the chord: 46 inside the circle, or clear of the arc when the arc is close. */
const sideOff = (p: Pt, q: Pt) => {
  const sag = R - Math.sqrt(R * R - (len(sub(q, p)) / 2) ** 2);
  return sag > 90 ? 46 : sag + 50;
};

const Dot: React.FC<{ p: Pt; color?: string; r?: number; o?: number }> = ({ p, color = INK, r = 9, o = 1 }) => (o <= 0 ? null : <circle cx={p[0]} cy={p[1]} r={r} fill={color} opacity={o} />);
const Ring: React.FC<{ p: Pt; color: string; o: number; r?: number }> = ({ p, color, o, r = 28 }) => (o <= 0 ? null : <circle cx={p[0]} cy={p[1]} r={r} fill="none" stroke={color} strokeWidth={7} opacity={o} />);

const Tint: React.FC<{ pts: Pt[]; color: string; o: number; a?: number }> = ({ pts, color, o, a = 0.28 }) =>
  o <= 0 ? null : <polygon points={pts.map((p) => p.join(',')).join(' ')} fill={color} opacity={o * a} />;

/** `n` small cross-ticks on segment ab (equal-length marks). */
const Ticks: React.FC<{ a: Pt; b: Pt; n?: number; o: number; color?: string; at?: number }> = ({ a, b, n = 1, o, color = INK, at = 0.5 }) => {
  if (o <= 0) return null;
  const u = unit(sub(b, a));
  const nr: Pt = [-u[1], u[0]];
  const c = lerp(a, b, at);
  return (
    <g opacity={o} stroke={color} strokeWidth={7} strokeLinecap="round">
      {Array.from({ length: n }, (_, i) => {
        const q = add(c, mul(u, (i - (n - 1) / 2) * 16));
        const p1 = add(q, mul(nr, 17));
        const p2 = add(q, mul(nr, -17));
        return <line key={i} x1={p1[0]} y1={p1[1]} x2={p2[0]} y2={p2[1]} />;
      })}
    </g>
  );
};

/** Angle wedge at v between rays to a and b. */
const Ang: React.FC<{ v: Pt; a: Pt; b: Pt; color: string; o: number; r?: number }> = ({ v, a, b, color, o, r = 62 }) => {
  if (o <= 0) return null;
  const ua = unit(sub(a, v));
  const ub = unit(sub(b, v));
  const p1 = add(v, mul(ua, r));
  const p2 = add(v, mul(ub, r));
  const sweep = ua[0] * ub[1] - ua[1] * ub[0] > 0 ? 1 : 0;
  return (
    <g opacity={o}>
      <path d={`M ${v.join(' ')} L ${p1.join(' ')} A ${r} ${r} 0 0 ${sweep} ${p2.join(' ')} Z`} fill={color} opacity={0.35} />
      <path d={`M ${p1.join(' ')} A ${r} ${r} 0 0 ${sweep} ${p2.join(' ')}`} fill="none" stroke={color} strokeWidth={8} strokeLinecap="round" />
    </g>
  );
};

const RightMark: React.FC<{ foot: Pt; toward: Pt; toward2: Pt; o: number; s?: number }> = ({ foot, toward, toward2, o, s = 30 }) => {
  if (o <= 0) return null;
  const u = unit(sub(toward, foot));
  const v = unit(sub(toward2, foot));
  const ps = [add(foot, mul(u, s)), add(foot, mul(add(u, v), s)), add(foot, mul(v, s))];
  return <path d={pathOf(ps)} fill="none" stroke={INK} strokeWidth={6} strokeLinejoin="round" opacity={o} />;
};

const ArcLine: React.FC<{ pts: Pt[]; color: string; p?: number; w?: number; o?: number }> = ({ pts, color, p = 1, w = 14, o = 1 }) =>
  p <= 0 || o <= 0 ? null : <path d={pathOf(pts)} fill="none" stroke={color} strokeWidth={w} strokeLinecap="round" pathLength={1} strokeDasharray="1" strokeDashoffset={1 - p} opacity={o} />;

const SIDE_COL = [GREEN, AMB, BLU, VIO];
type BaseProps = {
  p: Pts;
  nums?: [string, string, string];
  numO?: [number, number, number];
  daText?: string;
  daColor?: string;
  daO?: number;
  letters?: number;
  eDot?: number;
  eLabel?: number;
  ePos?: Pt;
  ac?: number; // 0 = normal, 1 = thick
  bd?: number;
  acColor?: string;
  bdColor?: string;
  dashAc?: boolean;
  ticksBD?: number;
  ticksAC?: number;
  dLetter?: Pt;
  back?: React.ReactNode;
  children?: React.ReactNode;
  scale?: number; // font scale for thumbs
};

/** The inscribed quadrilateral: circle, four coloured sides, both diagonals, letters, side labels. */
const Base: React.FC<BaseProps> = ({
  p, nums, numO = [1, 1, 1], daText = '?', daColor = VIO, daO = 1, letters = 1, eDot = 0, eLabel = 0, ePos = [-34, 40], ac = 0, bd = 0, acColor = INK, bdColor = INK, dashAc, ticksBD = 0, ticksAC = 0, dLetter, back, children, scale = 1,
}) => {
  const { A, B, C: Cc, D, E } = p;
  const q = [A, B, Cc, D];
  const cq = cen(A, B, Cc, D);
  const fs = 54 * scale;
  const L = (pt: Pt): Pt => add([CX, CY], mul(sub(pt, [CX, CY]), 1 + 62 / R));
  const pos: Pt[] = [A, B, Cc, D].map(L);
  if (dLetter) pos[3] = dLetter;
  return (
    <>
      <circle cx={CX} cy={CY} r={R} fill="#fff" fillOpacity={0.6} stroke="#b9bfcc" strokeWidth={6} />
      {back}
      <Seg a={A} b={Cc} color={acColor} w={ac ? 13 : 6} o={dashAc ? 0 : 1} />
      {dashAc && <Seg a={A} b={Cc} color={acColor} w={13} dash="22 16" />}
      <Seg a={B} b={D} color={bdColor} w={bd ? 13 : 6} />
      {q.map((a, i) => (
        <Seg key={i} a={a} b={q[(i + 1) % 4]} color={SIDE_COL[i]} w={8} />
      ))}
      <Ticks a={B} b={E} o={ticksBD} />
      <Ticks a={D} b={E} o={ticksBD} />
      <Ticks a={A} b={E} o={ticksAC} />
      <Ticks a={Cc} b={E} o={ticksAC} />
      {(nums ?? []).map((t, i) => (
        <Lbl key={i} p={away(q[i], q[i + 1], cq, sideOff(q[i], q[i + 1]) * scale)} text={t} color={SIDE_COL[i]} o={numO[i]} size={fs} />
      ))}
      <Lbl p={away(D, A, cq, 46 * scale)} text={daText} color={daColor} o={daO} size={fs} />
      {['A', 'B', 'C', 'D'].map((t, i) => (
        <Lbl key={t} p={pos[i]} text={t} o={letters} size={fs} />
      ))}
      <Dot p={E} o={eDot} />
      <Lbl p={add(E, ePos)} text="E" o={eLabel} size={fs} />
      {children}
    </>
  );
};

const Fig: React.FC<BaseProps & { dx?: number }> = ({ dx = 0, ...rest }) => (
  <Stage>
    <g transform={`translate(${dx} 0)`}>
      <Base {...rest} />
    </g>
  </Stage>
);

// ---------- panel helpers ----------
const X0 = 930;
const Eq: React.FC<{ y: number; start: number; tex: string; size?: number; x?: number; out?: number; color?: string }> = ({ y, start, tex, size = 56, x = X0, out, color }) => {
  const f = useCurrentFrame();
  const o = out === undefined ? 1 : 1 - ease(f, out, 10);
  if (f < start || o <= 0) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, whiteSpace: 'nowrap', opacity: o, ...fadeUp(f, start) }}>
      <Tex tex={tex} size={size} color={color} />
    </div>
  );
};
const Note: React.FC<{ y: number; start: number; children: React.ReactNode; size?: number; color?: string; x?: number; out?: number; weight?: number }> = ({ y, start, children, size = 44, color = C.muted, x = X0, out, weight = 800 }) => {
  const f = useCurrentFrame();
  const o = out === undefined ? 1 : 1 - ease(f, out, 10);
  if (f < start || o <= 0) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, whiteSpace: 'nowrap', fontSize: size, fontWeight: weight, color, opacity: o, ...fadeUp(f, start) }}>
      {children}
    </div>
  );
};
const PillX: React.FC<{ x: number; y: number; start: number; color: string; children: React.ReactNode; out?: number }> = ({ x, y, start, color, children, out }) => {
  const f = useCurrentFrame();
  const o = out === undefined ? 1 : 1 - ease(f, out, 10);
  if (f < start || o <= 0) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, background: color, color: '#fff', borderRadius: 999, padding: '8px 28px', fontSize: 42, fontWeight: 900, whiteSpace: 'nowrap', opacity: o, ...fadeUp(f, start) }}>
      {children}
    </div>
  );
};
const Chime: React.FC<{ start: number }> = ({ start }) => (
  <Sequence from={start} durationInFrames={60} layout="none">
    <Audio src={CHIME} volume={0.3} />
  </Sequence>
);

type ChipState = { label: string; pulse?: number; right?: number };
const Chips: React.FC<{ x: number; y: number; items: ChipState[]; start?: number }> = ({ x, y, items, start = 0 }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x, top: y, display: 'flex', gap: 20, ...fadeUp(f, start, 10) }}>
      {items.map((c, i) => {
        const right = c.right === undefined ? 0 : ease(f, c.right, 8);
        const pl = c.pulse === undefined ? 0 : pulse(f, c.pulse, c.pulse + 10);
        return (
          <div key={i} style={{ background: right > 0 ? C.green : C.card, color: right > 0 ? '#fff' : C.ink, borderRadius: 18, padding: '10px 24px', fontSize: 48, fontWeight: 800, boxShadow: '0 4px 14px rgba(30,40,80,0.07)', transform: `scale(${1 + 0.14 * pl})`, outline: pl > 0.1 ? `5px solid ${C.violet}` : 'none' }}>
            <span style={{ opacity: 0.55, fontSize: 32, marginRight: 10 }}>{'ABCDE'[i]}</span>
            {c.label}
          </div>
        );
      })}
    </div>
  );
};
const CHOICES = ['2', '4', '6', '8', '12'];
const plain = (): ChipState[] => CHOICES.map((label) => ({ label }));

const T: React.FC<{ s: string; size?: number }> = ({ s, size = 48 }) => <span style={{ whiteSpace: 'nowrap' }}><Tex tex={s} size={size} /></span>;

// Pulled-out triangle: `pts` relative to its own E (the shared vertex), drawn at origin `o` with scale `k`.
type Tri = { v: [Pt, Pt, Pt]; names: [string, string, string] };
const pullPts = (rel: [Pt, Pt, Pt], origin: Pt, k: number): [Pt, Pt, Pt] => rel.map((r) => add(origin, mul(r, k))) as [Pt, Pt, Pt];
const Pulled: React.FC<{ pts: [Pt, Pt, Pt]; names: [string, string, string]; color: string; o: number; hl?: [number, number] }> = ({ pts, names, color, o, hl }) => {
  if (o <= 0) return null;
  const c = cen(...pts);
  return (
    <g opacity={o}>
      <polygon points={pts.map((p) => p.join(',')).join(' ')} fill={color} fillOpacity={0.22} stroke={color} strokeWidth={7} strokeLinejoin="round" />
      {hl && <Seg a={pts[hl[0]]} b={pts[hl[1]]} color={PINK} w={16} />}
      {pts.map((p, i) => (
        <Lbl key={i} p={add(p, mul(unit(sub(p, c)), 42))} text={names[i]} size={50} />
      ))}
    </g>
  );
};
const relPts = (a: Pt, b: Pt, c: Pt): [Pt, Pt, Pt] => [sub(a, b), [0, 0], sub(c, b)];

const Prompt: React.FC<{ w?: number; marks?: (n: number) => number; size?: number; start?: number }> = ({ w = 950, marks = () => 0, size = 46, start = 0 }) => {
  const f = useCurrentFrame();
  const t = (s: string) => <span style={{ whiteSpace: 'nowrap' }}><Tex tex={s} size={size + 2} /></span>;
  return (
    <div style={{ position: 'absolute', left: X0, top: 130, width: w, boxSizing: 'border-box', background: C.card, borderRadius: 32, padding: '30px 40px', fontSize: size, fontWeight: 600, lineHeight: 1.5, boxShadow: '0 8px 30px rgba(30,40,80,0.07)', ...fadeUp(f, start) }}>
      <Mark on={marks(1)}>Quadrilateral {t('ABCD')} is inscribed in a circle</Mark> with <Mark on={marks(3)}>{t('AB = 6')}, {t('BC = 4')} and {t('CD = 3')}</Mark>.{' '}
      <Mark on={marks(4)}>Diagonal {t('AC')} cuts diagonal {t('BD')} into two equal parts</Mark>. What is <Mark on={marks(4) + 20}>{t('DA?')}</Mark>
    </div>
  );
};
const PromptVar: React.FC<{ w?: number; size?: number; start?: number }> = ({ w = 950, size = 46, start = 0 }) => {
  const f = useCurrentFrame();
  const t = (s: string) => <span style={{ whiteSpace: 'nowrap' }}><Tex tex={s} size={size + 2} /></span>;
  return (
    <div style={{ position: 'absolute', left: X0, top: 130, width: w, boxSizing: 'border-box', background: C.card, borderRadius: 32, padding: '30px 40px', fontSize: size, fontWeight: 600, lineHeight: 1.5, boxShadow: '0 8px 30px rgba(30,40,80,0.07)', ...fadeUp(f, start) }}>
      {t('ABCD')} is inscribed in a circle. {t('AB = 10')}, {t('BC = 8')}, {t('CD = 5')}. Diagonal {t('BD')} cuts {t('AC')} in half. {t('DA = ?')}
    </div>
  );
};

// ---------- scenes ----------
const Intro: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const { A, B, C: Cc } = MAIN;
  const foot = footOn(B, A, Cc);
  const Bp = sub(mul(foot, 2), B); // B mirrored over AC: the kite's fourth corner
  const kite = pulse(f, at(scene, 1, 0.08), at(scene, 1, 0.78));
  const strike = ease(f, at(scene, 1, 0.8), 8);
  const DX = 470;
  const p6: Pt = [310 + DX, 395];
  return (
    <Stage>
      <g transform={`translate(${DX} 0)`}>
        <Base p={MAIN} nums={['6', '4', '3']} daO={ease(f, 0, 1)} />
        <g opacity={kite}>
          <path d={pathOf([A, Bp, Cc])} fill="none" stroke={C.red} strokeWidth={8} strokeDasharray="20 14" strokeLinejoin="round" />
          <Dot p={Bp} color={C.red} r={11} />
          <Lbl p={add(Bp, [-8, -46])} text="B′" color={C.red} />
        </g>
      </g>
      <g opacity={ease(f, 2, 12)}>
        <Lbl p={p6} text="6?" color={C.red} size={88} />
        {strike > 0 && <line x1={p6[0] - 76} y1={p6[1] + 8} x2={p6[0] - 76 + 152 * strike} y2={p6[1] + 8 - 16 * strike} stroke={C.red} strokeWidth={10} strokeLinecap="round" />}
      </g>
    </Stage>
  );
};

const Question: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L = (i: number, t = 0) => at(scene, i, t);
  const { A, B, C: Cc, D } = MAIN;
  const outline = pulse(f, L(1, 0.55), L(1, 0.9));
  const dots = pulse(f, L(2, 0.3), L(2, 0.8));
  const bdG = pulse(f, L(4, 0.05), L(4, 0.35));
  const daG = pulse(f, L(4, 0.7), L(4, 0.95));
  return (
    <>
      <Prompt marks={(n) => (n === 1 ? L(1, 0.3) : n === 3 ? L(3, 0.1) : L(4, 0.1))} start={L(0, 0)} />
      <Chips x={X0} y={560} items={CHOICES.map((label, i) => ({ label, pulse: L(5, 0.1 + i * 0.17) }))} start={L(0, 0)} />
      <Stage>
        <Base
          p={MAIN}
          letters={ease(f, L(1, 0.2), 10)}
          nums={['6', '4', '3']}
          numO={[ease(f, L(3, 0.15), 8), ease(f, L(3, 0.45), 8), ease(f, L(3, 0.75), 8)]}
          daO={ease(f, L(4, 0.75), 8)}
          ticksBD={ease(f, L(4, 0.4), 8)}
        >
          {[A, B, Cc, D].map((a, i) => (
            <Hl key={i} a={a} b={[B, Cc, D, A][i]} color={SIDE_COL[i]} o={outline} />
          ))}
          {[A, B, Cc, D].map((a, i) => (
            <Ring key={i} p={a} color={C.violet} o={dots} />
          ))}
          <Hl a={B} b={D} color={C.violet} o={bdG} />
          <Hl a={D} b={A} color={VIO} o={daG} />
        </Base>
      </Stage>
    </>
  );
};

const Asked: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L = (i: number, t = 0) => at(scene, i, t);
  const { A, B, C: Cc, E } = MAIN;
  const acG = pulse(f, L(1, 0.05), L(1, 0.4));
  const q1 = ease(f, L(1, 0.35), 8);
  const sg = [pulse(f, L(2, 0.1), L(2, 0.3)), pulse(f, L(2, 0.28), L(2, 0.5)), pulse(f, L(2, 0.46), L(2, 0.68))];
  const daG = pulse(f, L(2, 0.7), L(2, 0.95));
  const qa = away(A, E, Cc, 50);
  const qc = away(E, Cc, MAIN.B, 40);
  return (
    <>
      <Fig p={MAIN} nums={['6', '4', '3']} ticksBD={1} eDot={ease(f, L(0, 0.2), 6)} eLabel={ease(f, L(0, 0.2), 8)}>
        <Hl a={A} b={Cc} color="#8a91a0" o={acG} />
        <Lbl p={qa} text="?" color={C.muted} o={q1} size={60} />
        <Lbl p={qc} text="?" color={C.muted} o={q1} size={60} />
        {[0, 1, 2].map((i) => {
          const q = [MAIN.A, MAIN.B, MAIN.C, MAIN.D];
          return <Hl key={i} a={q[i]} b={q[i + 1]} color={SIDE_COL[i]} o={sg[i]} />;
        })}
        <Hl a={MAIN.D} b={A} color={VIO} o={daG} />
      </Fig>
      <Eq y={190} start={L(0, 0.35)} tex={'BE = DE'} size={72} />
      <Note y={290} start={L(0, 0.6)} color={C.green}>given</Note>
      <Eq y={420} start={L(1, 0.3)} tex={'AE \\overset{?}{=} CE'} size={72} color={C.muted} />
      <Note y={545} start={L(1, 0.55)} color={C.red}>not given</Note>
    </>
  );
};

const PauseScene = (variant: boolean, chips: boolean): SceneComponent => ({ scene }) => {
  const f = useCurrentFrame();
  const p = variant ? VAR : MAIN;
  return (
    <>
      <Fig p={p} nums={variant ? ['10', '8', '5'] : ['6', '4', '3']} ticksBD={variant ? 0 : 1} ticksAC={variant ? 1 : 0} bd={variant ? 1 : 0} eDot={variant ? 1 : 0} eLabel={variant ? 1 : 0} dLetter={variant ? [292, 150] : undefined} />
      <div style={{ position: 'absolute', left: X0, top: 140, width: 500, boxSizing: 'border-box', background: C.card, borderRadius: 32, padding: '26px 34px', fontSize: 42, fontWeight: 600, lineHeight: 1.5, boxShadow: '0 8px 30px rgba(30,40,80,0.07)', ...fadeUp(f, 0) }}>
        {variant ? (
          <>
            <T s="AB = 10" />, <T s="BC = 8" />, <T s="CD = 5" />. Diagonal <T s="BD" /> cuts <T s="AC" /> in half. <T s="DA = ?" />
          </>
        ) : (
          <>
            <T s="AB = 6" />, <T s="BC = 4" />, <T s="CD = 3" />. Diagonal <T s="AC" /> cuts <T s="BD" /> in half. <T s="DA = ?" />
          </>
        )}
      </div>
      {chips && <div style={{ position: 'absolute', left: X0, top: 640, width: 500, display: 'flex', flexWrap: 'wrap', gap: 14, ...fadeUp(f, 6) }}>
        {CHOICES.map((c, i) => (
          <div key={c} style={{ background: C.card, borderRadius: 18, padding: '8px 22px', fontSize: 46, fontWeight: 800, boxShadow: '0 4px 14px rgba(30,40,80,0.07)' }}>
            <span style={{ color: C.muted, fontSize: 30, marginRight: 10 }}>{'ABCDE'[i]}</span>{c}
          </div>
        ))}
      </div>}
      <Countdown scene={scene} seconds={5} x={1665} y={560} tick={TICK} />
    </>
  );
};

// pulled-out pair layout shared by both solution-1 scenes
const Sol1First: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L = (i: number, t = 0) => at(scene, i, t);
  const { A, B, C: Cc, D, E } = MAIN;
  const all = ease(f, L(0, 0.5), 10);
  const only = ease(f, L(0, 0.78), 10);
  const l1 = ease(f, L(1, 0.15), 10);
  const l2 = ease(f, L(2, 0.2), 10);
  const arcBC = arcPts(B, Cc, A);
  const rel = relPts(A, E, B);
  const E1: Pt = [1340, 495];
  const E2: Pt = [1770, 495];
  const T1 = pullPts(rel, E1, 0.7);
  const T2 = pullPts(rel, E2, 0.35);
  const pull = ease(f, L(3, 0.25), 14);
  const out5 = pulse(f, L(5, 0.05), L(5, 0.85));
  return (
    <>
      <Fig
        p={MAIN}
        nums={['6', '4', '3']}
        ticksBD={1}
        eDot={1}
        eLabel={1}
        ePos={[40, 42]}
        back={
          <>
            <Tint pts={[A, E, B]} color={GREEN} o={all} />
            <Tint pts={[B, E, Cc]} color={AMB} o={all * (1 - only)} />
            <Tint pts={[Cc, E, D]} color={BLU} o={all} />
            <Tint pts={[D, E, A]} color={VIO} o={all * (1 - only)} />
            <Tint pts={[A, ...arcBC]} color={ORG} o={l1} a={0.12} />
            <Tint pts={[D, ...arcBC]} color={ORG} o={l1} a={0.12} />
          </>
        }
      >
        <ArcLine pts={arcBC} color={ORG} p={l1} />
        <Ang v={A} a={B} b={Cc} color={ORG} o={l1} r={78} />
        <Ang v={D} a={B} b={Cc} color={ORG} o={l1} r={62} />
        <Ang v={E} a={A} b={B} color={TEAL} o={l2} r={50} />
        <Ang v={E} a={D} b={Cc} color={TEAL} o={l2} r={46} />
        <Lbl p={[546, 640]} text="2 parts" size={44} o={ease(f, L(5, 0.7), 8)} color={PINK} />
        <Lbl p={[727, 432]} text="1 part" size={42} o={ease(f, L(5, 0.45), 8)} color={PINK} />
        <Hl a={E} b={B} color={PINK} o={out5} />
        <Hl a={E} b={Cc} color={PINK} o={out5} />
      </Fig>
      <Eq y={130} start={L(0, 0.55)} tex={`${cl('#0cc281', '\\triangle AEB')} \\;\\text{and}\\; ${cl('#3c83f6', '\\triangle DEC')}`} size={54} />
      <Eq y={210} start={L(1, 0.25)} tex={'\\angle BAC = \\angle BDC'} size={54} />
      <Note y={232} x={1470} start={L(1, 0.45)} size={36} color={ORG}>same arc, equal angles</Note>
      <Eq y={300} start={L(2, 0.3)} tex={'\\angle AEB = \\angle DEC'} size={54} />
      <Note y={312} x={1470} start={L(2, 0.5)} size={36} color={TEAL}>vertical angles</Note>
      <Stage>
        <g opacity={pull}>
          <Pulled pts={T1} names={['A', 'E', 'B']} color={GREEN} o={pull} hl={out5 > 0 || f > L(5, 0.05) ? [1, 2] : undefined} />
          <Pulled pts={T2} names={['D', 'E', 'C']} color={BLU} o={pull} hl={f > L(5, 0.05) ? [1, 2] : undefined} />
          <Ang v={T1[0]} a={T1[1]} b={T1[2]} color={ORG} o={pull} r={40} />
          <Ang v={T2[0]} a={T2[1]} b={T2[2]} color={ORG} o={pull} r={26} />
          <Ang v={T1[1]} a={T1[0]} b={T1[2]} color={TEAL} o={pull} r={34} />
          <Ang v={T2[1]} a={T2[0]} b={T2[2]} color={TEAL} o={pull} r={22} />
          <Lbl p={away(T1[0], T1[2], T1[1], 40)} text="6" color={GREEN} o={ease(f, L(4, 0.1), 8)} />
          <Lbl p={away(T2[0], T2[2], T2[1], 34)} text="3" color={BLU} o={ease(f, L(4, 0.1), 8)} />
        </g>
      </Stage>
      <PillX x={X0} y={755} start={L(3, 0.55)} color={C.violet}>same shape = similar</PillX>
      <Eq y={385} start={L(4, 0.3)} tex={'6 = 2 \\times 3'} size={60} />
      <PillX x={1440} y={755} start={L(4, 0.65)} color={ORG}>×2 on every side</PillX>
    </>
  );
};

const Sol1Second: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L = (i: number, t = 0) => at(scene, i, t);
  const { A, B, C: Cc, D, E } = MAIN;
  const slide = ease(f, L(0, 0.3), 36);
  const pBE: Pt = [546, 640];
  const pDE: Pt = [580, 400];
  // the "2 parts" label travels BE -> E -> DE
  const via: Pt = [E[0] - 70, E[1] + 20];
  const sp: Pt = slide < 0.5 ? lerp(pBE, via, slide * 2) : lerp(via, pDE, (slide - 0.5) * 2);
  const flash = pulse(f, L(0, 0.55), L(0, 0.9));
  const m2 = ease(f, L(1, 0.2), 10);
  const fade1 = ease(f, L(1, 0.2), 10);
  const l2 = ease(f, L(2, 0.25), 10);
  const arcAB = arcPts(A, B, Cc);
  const relT = relPts(A, E, D);
  const E1: Pt = [1250, 620];
  const E2: Pt = [1700, 620];
  const T1 = pullPts(relT, E1, 0.55);
  const relS = relPts(B, E, Cc);
  const T2 = pullPts(relT, E2, 0.275);
  void relS;
  const pull = ease(f, L(3, 0.25), 14);
  const eight = ease(f, L(5, 0.85), 6);
  return (
    <>
      <Fig
        p={MAIN}
        nums={['6', '4', '3']}
        daText={eight > 0 ? '8' : '?'}
        daColor={eight > 0 ? C.green : VIO}
        ticksBD={1}
        eDot={1}
        eLabel={1}
        back={
          <>
            <Tint pts={[A, E, B]} color={GREEN} o={1 - fade1} />
            <Tint pts={[Cc, E, D]} color={BLU} o={1 - fade1} />
            <Tint pts={[A, E, D]} color={VIO} o={m2} />
            <Tint pts={[B, E, Cc]} color={AMB} o={m2} />
            <Tint pts={[Cc, ...arcAB]} color={ORG} o={l2} a={0.1} />
            <Tint pts={[D, ...arcAB]} color={ORG} o={l2} a={0.1} />
          </>
        }
      >
        <Ticks a={B} b={E} o={flash} color={C.red} />
        <Ticks a={D} b={E} o={flash} color={C.red} />
        <ArcLine pts={arcAB} color={ORG} p={l2} />
        <Ang v={E} a={A} b={D} color={TEAL} o={l2} r={50} />
        <Ang v={E} a={B} b={Cc} color={TEAL} o={l2} r={46} />
        <Ang v={D} a={A} b={B} color={ORG} o={l2} r={62} />
        <Ang v={Cc} a={A} b={B} color={ORG} o={l2} r={66} />
        <Lbl p={[727, 432]} text="1 part" size={42} color={PINK} />
        <Lbl p={pBE} text="2 parts" size={44} color={PINK} />
        {slide > 0 && <Lbl p={slide < 1 ? sp : pDE} text="2 parts" size={44} color={PINK} />}
      </Fig>
      <Eq y={150} start={L(0, 0.5)} tex={'DE = BE = 2 \\text{ parts}'} size={54} out={L(5, 0.05)} />
      <Eq y={230} start={L(1, 0.3)} tex={`${cl('#7b61ff', '\\triangle AED')} \\;\\text{and}\\; ${cl('#f59f0a', '\\triangle BEC')}`} size={54} out={L(5, 0.05)} />
      <Eq y={310} start={L(2, 0.3)} tex={'\\angle ADB = \\angle ACB'} size={54} out={L(5, 0.05)} />
      <Note y={332} x={1470} start={L(2, 0.5)} size={36} color={ORG} out={L(5, 0.05)}>same arc</Note>
      <Stage>
        <g opacity={pull}>
          <Pulled pts={T1} names={['A', 'E', 'D']} color={VIO} o={pull} />
          <Pulled pts={T2} names={['B', 'E', 'C']} color={AMB} o={pull} />
          <Lbl p={away(T1[1], T1[2], T1[0], 52)} text="2 parts" size={40} color={PINK} o={ease(f, L(3, 0.7), 8)} />
          <Lbl p={add(mid(T2[1], T2[2]), [34, 0])} anchor="start" text="1 part" size={40} color={PINK} o={ease(f, L(3, 0.7), 8)} />
          <Lbl p={away(T1[0], T1[2], T1[1], 40)} text="DA" color={VIO} o={ease(f, L(5, 0.05), 8)} size={46} />
          <Lbl p={away(T2[0], T2[2], T2[1], 34)} text="4" color={AMB} o={ease(f, L(5, 0.05), 8)} size={46} />
        </g>
      </Stage>
      <PillX x={X0} y={745} start={L(4, 0.3)} color={ORG} out={L(5, 0)}>×2 on every side</PillX>
      <Eq y={190} start={L(5, 0.3)} tex={`${cl('#7b61ff', 'DA')} = 2 \\times 4 ${eight > 0 ? '= 8' : ''}`} size={64} />
      <Chips x={X0} y={765} items={CHOICES.map((label, i) => ({ label, right: i === 3 ? L(5, 0.9) : undefined }))} start={L(5, 0.8)} />
      <Chime start={L(5, 0.9)} />
    </>
  );
};

const Sol2Equal: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L = (i: number, t = 0) => at(scene, i, t);
  const { A, B, C: Cc, D, E } = MAIN;
  const H1 = footOn(B, A, Cc);
  const H2 = footOn(D, A, Cc);
  const tri = ease(f, L(0, 0.35), 12);
  const hs = ease(f, L(1, 0.2), 14);
  const sm = ease(f, L(2, 0.2), 10);
  const bar = pulse(f, L(3, 0.2), L(3, 0.9));
  return (
    <>
      <Fig
        p={MAIN}
        nums={['6', '4', '3']}
        ac={1}
        ticksBD={ease(f, L(2, 0.4), 8)}
        eDot={1}
        eLabel={1}
        ePos={[40, 42]}
        back={
          <>
            <Tint pts={[A, B, Cc]} color={GREEN} o={tri} a={0.2} />
            <Tint pts={[A, D, Cc]} color={VIO} o={tri} a={0.2} />
            <Tint pts={[B, E, H1]} color={TEAL} o={sm} a={0.5} />
            <Tint pts={[D, E, H2]} color={TEAL} o={sm} a={0.5} />
          </>
        }
      >
        <Seg a={B} b={lerp(B, H1, hs)} color={INK} w={6} o={hs} dash="14 10" />
        <Seg a={D} b={lerp(D, H2, hs)} color={INK} w={6} o={hs} dash="14 10" />
        <RightMark foot={H1} toward={B} toward2={A} o={ease(f, L(1, 0.7), 8)} />
        <RightMark foot={H2} toward={D} toward2={Cc} o={ease(f, L(1, 0.7), 8)} />
        <Ang v={E} a={B} b={H1} color={TEAL} o={sm} r={48} />
        <Ang v={E} a={D} b={H2} color={TEAL} o={sm} r={48} />
        <Ticks a={B} b={H1} o={ease(f, L(3, 0.1), 8)} color={ORG} at={0.5} />
        <Ticks a={D} b={H2} o={ease(f, L(3, 0.1), 8)} color={ORG} at={0.5} />
        <Hl a={A} b={Cc} color={AMB} o={bar} />
      </Fig>
      <Eq y={150} start={L(0, 0.4)} tex={`${cl('#0cc281', '\\triangle ABC')} \\;\\text{and}\\; ${cl('#7b61ff', '\\triangle ADC')}`} size={56} />
      <Note y={250} start={L(1, 0.3)} color={C.ink} size={44}>height from B, height from D</Note>
      <Eq y={340} start={L(2, 0.35)} tex={'BE = DE'} size={56} />
      <Note y={430} start={L(2, 0.6)} color={TEAL} size={42}>same angles, same long side: same triangle</Note>
      <Note y={520} start={L(3, 0.25)} color={C.ink} size={44}>same base AC, same height</Note>
      <Eq y={600} start={L(3, 0.55)} tex={'\\text{area } ABC = \\text{area } ADC'} size={60} />
    </>
  );
};

const Sol2Heights: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L = (i: number, t = 0) => at(scene, i, t);
  const { A, B, C: Cc, D } = MAIN;
  const F = footOn(Cc, A, B);
  const G = footOn(Cc, A, D);
  const hG = ease(f, L(1, 0.05), 14);
  const ext = ease(f, L(1, 0.4), 12);
  const hF = ease(f, L(1, 0.65), 12);
  const arcADC = arcPts(A, Cc, B);
  const arcABC = arcPts(A, Cc, D);
  const s1 = ease(f, L(2, 0.2), 26);
  const s2 = ease(f, L(2, 0.45), 26);
  const angB = ease(f, L(2, 0.15), 10);
  const l4 = ease(f, L(4, 0.45), 10);
  const same = ease(f, L(4, 0.75), 10);
  const cpulse = pulse(f, L(0, 0.2), L(0, 0.6));
  const fade = 1 - ease(f, 4, 12);
  const H1 = footOn(B, A, Cc);
  const H2 = footOn(D, A, Cc);
  return (
    <>
      <Fig p={MAIN} nums={['6', '4', '3']} ac={0} eDot={1} eLabel={1} ticksBD={1}>
        <g opacity={fade}>
          <Seg a={B} b={H1} color={INK} w={6} dash="14 10" />
          <Seg a={D} b={H2} color={INK} w={6} dash="14 10" />
        </g>
        <Ring p={Cc} color={C.violet} o={cpulse} />
        <Seg a={Cc} b={lerp(Cc, G, hG)} color={INK} w={6} dash="14 10" o={hG} />
        <RightMark foot={G} toward={Cc} toward2={D} o={ease(f, L(1, 0.3), 8)} />
        <Seg a={B} b={lerp(B, F, ext)} color={INK} w={6} dash="3 14" o={ext} />
        <Seg a={Cc} b={lerp(Cc, F, hF)} color={INK} w={6} dash="14 10" o={hF} />
        <RightMark foot={F} toward={Cc} toward2={B} o={ease(f, L(1, 0.95), 6)} />
        <ArcLine pts={arcADC} color={ORG} p={s1} w={16} />
        <ArcLine pts={arcABC} color={TEAL} p={s2} w={16} />
        <Ang v={B} a={A} b={Cc} color={ORG} o={angB} r={58} />
        <Ang v={D} a={A} b={Cc} color={TEAL} o={angB} r={58} />
        <Ang v={B} a={Cc} b={F} color={ORG} o={l4} r={54} />
        <Lbl p={add(F, [40, 32])} text="F" size={50} o={ease(f, L(1, 0.65), 8)} />
        <Lbl p={add(G, [-30, -34])} text="G" size={50} o={ease(f, L(1, 0.05), 8)} />
      </Fig>
      <Note y={160} start={L(0, 0.3)} color={C.ink}>both heights from C</Note>
      <Eq y={260} start={L(2, 0.3)} tex={'\\text{angle on the circle} = \\dfrac12 \\times \\text{its arc}'} size={50} />
      <Eq y={380} start={L(3, 0.3)} tex={'\\angle B + \\angle D = \\dfrac12 \\times 360^\\circ = 180^\\circ'} size={50} />
      <Eq y={510} start={L(4, 0.1)} tex={'\\angle B + \\angle CBF = 180^\\circ'} size={52} />
      <Eq y={620} start={L(4, 0.6)} tex={`${cl('#ff7a1a', '\\angle CBF')} = ${cl('#ff7a1a', '\\angle D')}`} size={56} />
      <Stage>
        <Ang v={D} a={Cc} b={G} color={ORG} o={same} r={54} />
      </Stage>
    </>
  );
};

const Sol2Solve: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L = (i: number, t = 0) => at(scene, i, t);
  const { A, B, C: Cc, D } = MAIN;
  const F = footOn(Cc, A, B);
  const G = footOn(Cc, A, D);
  const fill = ease(f, L(0, 0.1), 10);
  const pull = ease(f, L(0, 0.35), 14) * (1 - ease(f, L(4, 0.55), 8));
  const rel1 = relPts(Cc, Cc, B);
  void rel1;
  // pulled-out right triangles, both drawn with C at the top: relative to C
  const o1: Pt = [1180, 500];
  const o2: Pt = [1620, 500];
  const k1 = 0.78;
  const rel = (a: Pt, b: Pt): [Pt, Pt, Pt] => [[0, 0], sub(a, Cc), sub(b, Cc)];
  const T1 = rel(B, F).map((r) => add(o1, mul(r, k1))) as [Pt, Pt, Pt];
  const T2 = rel(B, F).map((r) => add(o2, mul(r, k1 * 0.75))) as [Pt, Pt, Pt];
  const l1 = ease(f, L(1, 0.3), 8);
  const l2 = ease(f, L(2, 0.05), 10);
  const strike = L(3, 0.45);
  const eight = ease(f, L(4, 0.85), 6);
  const glow = (i: number) => pulse(f, L(5, 0.2 + i * 0.25), L(5, 0.42 + i * 0.25));
  return (
    <>
      <Fig
        p={MAIN}
        nums={['6', '4', '3']}
        daText={eight > 0 ? '8' : '?'}
        daColor={eight > 0 ? C.green : VIO}
        eDot={1}
        eLabel={1}
        ticksBD={1}
        back={
          <>
            <Tint pts={[Cc, B, F]} color={ORG} o={fill} a={0.35} />
            <Tint pts={[Cc, D, G]} color={ORG} o={fill} a={0.35} />
            <Tint pts={[A, B, Cc]} color={GREEN} o={l2} a={0.12} />
            <Tint pts={[A, D, Cc]} color={VIO} o={l2} a={0.12} />
          </>
        }
      >
        <Seg a={Cc} b={F} color={INK} w={6} dash="14 10" />
        <Lbl p={add(F, [40, 32])} text="F" size={50} />
        <Lbl p={add(G, [-30, -34])} text="G" size={50} />
        <Seg a={B} b={F} color={INK} w={6} dash="3 14" />
        <Seg a={Cc} b={G} color={INK} w={6} dash="14 10" />
        <RightMark foot={F} toward={Cc} toward2={B} o={1} />
        <RightMark foot={G} toward={Cc} toward2={D} o={1} />
        <Hl a={A} b={B} color={GREEN} o={l2 * pulse(f, L(2, 0.05), L(2, 0.6))} />
        <Hl a={D} b={A} color={VIO} o={l2 * pulse(f, L(2, 0.3), L(2, 0.8))} />
        <Hl a={A} b={B} color={GREEN} o={glow(0)} />
        <Hl a={B} b={Cc} color={AMB} o={glow(0)} />
        <Hl a={Cc} b={D} color={BLU} o={glow(1)} />
        <Hl a={D} b={A} color={VIO} o={glow(1)} />
      </Fig>
      <Stage>
        <g opacity={pull}>
          <Pulled pts={T1} names={['C', 'B', 'F']} color={ORG} o={pull} />
          <Pulled pts={T2} names={['C', 'D', 'G']} color={ORG} o={pull} />
          <Ang v={T1[1]} a={T1[0]} b={T1[2]} color={ORG} o={pull} r={44} />
          <Ang v={T2[1]} a={T2[0]} b={T2[2]} color={ORG} o={pull} r={36} />
          <Lbl p={away(T1[0], T1[1], T1[2], 36)} text="4" color={AMB} o={ease(f, L(0, 0.7), 8)} />
          <Lbl p={away(T2[0], T2[1], T2[2], 32)} text="3" color={BLU} o={ease(f, L(0, 0.7), 8)} />
          <Lbl p={add(mid(T1[0], T1[2]), [95, 0])} text="4 parts" size={44} color={AMB} o={l1} />
          <Lbl p={add(mid(T2[0], T2[2]), [95, 0])} text="3 parts" size={44} color={BLU} o={l1} />
        </g>
      </Stage>
      <Eq x={1000} y={130} start={L(2, 0.35)} tex={`${cl('#0cc281', '6')} \\times ${cl('#f59f0a', '4 \\text{ parts}')} = ${cl('#7b61ff', 'DA')} \\times ${cl('#3c83f6', '3 \\text{ parts}')}`} size={54} out={L(3, 0.45)} />
      <Eq x={1000} y={130} start={strike} tex={`${cl('#0cc281', '6')} \\times ${cl('#f59f0a', '4 \\;\\cancel{\\text{parts}}')} = ${cl('#7b61ff', 'DA')} \\times ${cl('#3c83f6', '3 \\;\\cancel{\\text{parts}}')}`} size={54} />
      <Eq x={1000} y={215} start={L(3, 0.7)} tex={'6 \\times 4 = 24 = 3 \\times DA'} size={58} />
      <Eq x={1000} y={300} start={L(4, 0.2)} tex={`24 = 3 \\times 8, \\quad DA = ${eight > 0 ? cl('#21c45d', '8') : '8'}`} size={58} />
      <Chips x={X0} y={745} items={CHOICES.map((label, i) => ({ label, right: i === 3 ? L(4, 0.9) : undefined }))} start={L(4, 0.8)} />
      <Chime start={L(4, 0.9)} />
      <div style={{ position: 'absolute', left: X0, top: 480, width: 900, boxSizing: 'border-box', background: C.card, border: `5px solid ${C.violet}`, borderRadius: 28, padding: '20px 20px 14px', textAlign: 'center', boxShadow: '0 8px 30px rgba(30,40,80,0.1)', ...fadeUp(f, L(5, 0.05)) }}>
        <Tex tex={`${cl('#0cc281', 'AB')} \\times ${cl('#f59f0a', 'BC')} = ${cl('#3c83f6', 'CD')} \\times ${cl('#7b61ff', 'DA')}`} size={56} />
        <div style={{ fontSize: 38, fontWeight: 800, color: C.muted, marginTop: 6 }}>when AC cuts BD in half</div>
      </div>
    </>
  );
};

const RedCard: React.FC<{ y?: number; title: string; start: number; out?: number }> = ({ y = 130, title, start, out }) => {
  const f = useCurrentFrame();
  const o = out === undefined ? 1 : 1 - ease(f, out, 10);
  if (f < start || o <= 0) return null;
  return (
    <div style={{ position: 'absolute', left: X0, top: y, background: C.card, border: `6px solid ${C.red}`, borderRadius: 26, padding: '10px 36px', fontSize: 64, fontWeight: 900, color: C.red, opacity: o, boxShadow: '0 8px 30px rgba(239,67,67,0.16)', ...fadeUp(f, start) }}>
      {title}
    </div>
  );
};
const Cross: React.FC<{ x: number; y: number; start: number; out?: number }> = ({ x, y, start, out }) => {
  const f = useCurrentFrame();
  const o = ease(f, start, 8) * (out === undefined ? 1 : 1 - ease(f, out, 10));
  if (o <= 0) return null;
  return (
    <svg width={64} height={64} viewBox="0 0 54 54" style={{ position: 'absolute', left: x, top: y, opacity: o }}>
      <circle cx={27} cy={27} r={27} fill={C.red} />
      <path d="M17 17 L37 37 M37 17 L17 37" stroke="#fff" strokeWidth={6} fill="none" strokeLinecap="round" />
    </svg>
  );
};

const Traps: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L = (i: number, t = 0) => at(scene, i, t);
  const { A, B, C: Cc, D, E } = MAIN;
  const mini = (ox: number, oy: number) => `translate(${ox} ${oy}) scale(0.5) translate(${-CX} ${-CY})`;
  const sCard = (a: number, b: number) => ease(f, L(a, 0), 8) * (1 - ease(f, L(b, 0), 8));
  const kite = { A: [200, 450] as Pt, B: [480, 250] as Pt, C: [800, 450] as Pt, D: [480, 650] as Pt };
  const par = { A: [180, 640] as Pt, B: [330, 260] as Pt, C: [780, 260] as Pt, D: [630, 640] as Pt };
  const sk = (P: { A: Pt; B: Pt; C: Pt; D: Pt }, cols: string[]) => (
    <>
      {[P.A, P.B, P.C, P.D].map((a, i) => (
        <Seg key={i} a={a} b={[P.B, P.C, P.D, P.A][i]} color={cols[i]} w={9} />
      ))}
      {(['A', 'B', 'C', 'D'] as const).map((k) => (
        <Lbl key={k} p={add(P[k], mul(unit(sub(P[k], cen(P.A, P.B, P.C, P.D))), 48))} text={k} />
      ))}
    </>
  );
  const blink = L(6, 0.5);
  const blinkO = ((Math.floor((f - blink) / 8) % 2 + 2) % 2 === 0 && f > blink) ? 1 : 0;
  const q4 = ease(f, L(4, 0), 8) * (1 - ease(f, L(5, 0), 8));
  const q5 = ease(f, L(5, 0), 8) * (1 - ease(f, L(6, 0), 8));
  const q6 = ease(f, L(6, 0), 8);
  return (
    <>
      <Stage>
        <g opacity={sCard(0, 2)}>
          {sk(kite, [GREEN, C.red, C.red, GREEN])}
          <Lbl p={away(kite.A, kite.B, kite.C, 44)} text="6" color={GREEN} />
          <Lbl p={away(kite.D, kite.A, kite.C, 44)} text="6" color={GREEN} />
          <Lbl p={away(kite.B, kite.C, kite.A, 44)} text={f > L(1, 0.5) ? '4' : 'BC'} color={C.red} o={ease(f, L(1, 0.05), 8)} size={f > L(1, 0.5) ? 54 : 46} />
          <Lbl p={away(kite.C, kite.D, kite.A, 44)} text={f > L(1, 0.5) ? '3' : 'CD'} color={C.red} o={ease(f, L(1, 0.05), 8)} size={f > L(1, 0.5) ? 54 : 46} />
        </g>
        <g opacity={sCard(2, 4)}>
          {sk(par, [C.red, AMB, C.red, AMB])}
          <Lbl p={away(par.B, par.C, par.A, 44)} text="4" color={AMB} />
          <Lbl p={away(par.D, par.A, par.C, 44)} text="4" color={AMB} />
          <Lbl p={away(par.A, par.B, par.C, 44)} text={f > L(3, 0.5) ? '6' : 'AB'} color={C.red} o={ease(f, L(3, 0.05), 8)} size={f > L(3, 0.5) ? 54 : 46} />
          <Lbl p={away(par.C, par.D, par.A, 44)} text={f > L(3, 0.5) ? '3' : 'CD'} color={C.red} o={ease(f, L(3, 0.05), 8)} size={f > L(3, 0.5) ? 54 : 46} />
        </g>
        <g opacity={q4}>
          <Base p={MAIN} nums={['6', '4', '3']} ticksBD={1} eDot={1} eLabel={1} />
        </g>
        <g opacity={q5}>
          <g transform={mini(300, 330)}>
            <Base p={MAIN} letters={0} daO={0} ticksAC={1} ac={1} acColor={C.red} eDot={1} />
          </g>
          <g transform={mini(660, 330)}>
            <Base p={MAIN} letters={0} daO={0} ticksBD={1} bd={1} bdColor={C.green} eDot={1} />
          </g>
          <Lbl p={[300, 560]} text="wrong diagonal" color={C.red} size={46} o={ease(f, L(5, 0.15), 8)} />
          <Lbl p={[660, 560]} text="the real one" color={C.green} size={46} o={ease(f, L(5, 0.6), 8)} />
        </g>
        <g opacity={q6}>
          <Base p={MAIN} nums={['6', '4', '3']} ticksBD={1} eDot={1} eLabel={1}>
            <Hl a={A} b={B} color={GREEN} o={blinkO} />
          </Base>
        </g>
      </Stage>
      {/* C: 6 */}
      <RedCard title="Choice C: 6" start={L(0, 0)} out={L(2, 0)} />
      <Eq y={260} start={L(0, 0.5)} tex={'DA = AB = 6'} size={60} out={L(2, 0)} />
      <Eq y={370} start={L(1, 0.1)} tex={'BC = CD\\;?'} size={60} out={L(2, 0)} />
      <Eq y={480} start={L(1, 0.55)} tex={'4 \\neq 3'} size={64} out={L(2, 0)} color={C.red} />
      <Cross x={1230} y={488} start={L(1, 0.75)} out={L(2, 0)} />
      {/* B: 4 */}
      <RedCard title="Choice B: 4" start={L(2, 0)} out={L(4, 0)} />
      <Eq y={260} start={L(2, 0.5)} tex={'DA = BC = 4'} size={60} out={L(4, 0)} />
      <Eq y={370} start={L(3, 0.1)} tex={'AB = CD\\;?'} size={60} out={L(4, 0)} />
      <Eq y={480} start={L(3, 0.55)} tex={'6 \\neq 3'} size={64} out={L(4, 0)} color={C.red} />
      <Cross x={1180} y={488} start={L(3, 0.75)} out={L(4, 0)} />
      {/* A: 2 */}
      <RedCard title="Choice A: 2" start={L(4, 0)} out={L(6, 0)} />
      <Eq y={260} start={L(4, 0.45)} tex={'6 \\times DA = 4 \\times 3'} size={60} out={L(6, 0)} />
      <Eq y={370} start={L(4, 0.8)} tex={'DA = 2'} size={60} out={L(6, 0)} color={C.red} />
      <Note y={500} start={L(5, 0.3)} x={X0} color={C.red} out={L(6, 0)} size={46}>that rule needs BD to cut AC</Note>
      {/* E: 12 */}
      <RedCard title="Choice E: 12" start={L(6, 0)} />
      <Eq y={260} start={L(6, 0.3)} tex={'4 \\times 3 = 12'} size={60} />
      <Note y={380} start={L(6, 0.55)} color={C.red} size={46}>side AB = 6 is never used</Note>
    </>
  );
};

const VariantQ: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L = (i: number, t = 0) => at(scene, i, t);
  return (
    <>
      <PromptVar start={L(0, 0)} />
      <Fig
        p={VAR}
        nums={['10', '8', '5']}
        numO={[ease(f, L(1, 0.15), 8), ease(f, L(1, 0.5), 8), ease(f, L(1, 0.8), 8)]}
        daO={ease(f, L(2, 0.75), 8)}
        bd={ease(f, L(2, 0.1), 8) > 0.5 ? 1 : 0}
        ticksAC={ease(f, L(2, 0.3), 8)}
        eDot={ease(f, L(2, 0.1), 8)}
        eLabel={ease(f, L(2, 0.1), 8)}
        letters={ease(f, 6, 10)}
        dLetter={[292, 150]}
      />
    </>
  );
};

const VariantA: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L = (i: number, t = 0) => at(scene, i, t);
  const { A, B, C: Cc, D, E } = VAR;
  const abd = ease(f, L(1, 0.15), 10);
  const cbd = ease(f, L(2, 0.15), 10);
  const done = ease(f, L(3, 0.86), 6);
  const bdG = pulse(f, L(0, 0.1), L(0, 0.8));
  const l1 = pulse(f, L(1, 0.3), L(1, 0.9));
  const l2 = pulse(f, L(2, 0.1), L(2, 0.5));
  const cp = pulse(f, L(2, 0.5), L(2, 0.8));
  const bad = ease(f, L(4, 0.2), 10);
  return (
    <>
      <Fig
        p={VAR}
        nums={['10', '8', '5']}
        daText={done > 0 ? '4' : '?'}
        daColor={done > 0 ? C.green : VIO}
        bd={1}
        ticksAC={1}
        eDot={1}
        eLabel={1}
        dLetter={[292, 150]}
        dashAc={bad > 0.2}
        acColor={bad > 0.2 ? C.red : INK}
        back={
          <>
            <Tint pts={[A, B, D]} color={GREEN} o={abd * (1 - cbd)} />
            <Tint pts={[Cc, B, D]} color={AMB} o={cbd} />
          </>
        }
      >
        <Hl a={B} b={D} color={C.violet} o={bdG} />
        <Hl a={A} b={B} color={GREEN} o={l1} />
        <Hl a={D} b={A} color={VIO} o={l1} />
        <Hl a={B} b={Cc} color={AMB} o={l2} />
        <Hl a={Cc} b={D} color={BLU} o={l2} />
        <Ring p={A} color={C.violet} o={cp} />
        <Ring p={Cc} color={C.violet} o={cp} />
      </Fig>
      <Eq y={150} start={L(1, 0.4)} tex={`${cl('#0cc281', 'AB')} \\text{ and } ${cl('#7b61ff', 'DA')}`} size={54} out={L(2, 0.1)} />
      <Eq y={150} start={L(2, 0.15)} tex={`${cl('#f59f0a', 'BC')} \\text{ and } ${cl('#3c83f6', 'CD')}`} size={54} />
      <Eq y={260} start={L(2, 0.5)} tex={'\\angle A + \\angle C = 180^\\circ'} size={54} />
      <Eq y={370} start={L(2, 0.82)} tex={'AB \\times DA = BC \\times CD'} size={56} />
      <Eq y={500} start={L(3, 0.25)} tex={'10 \\times DA = 8 \\times 5 = 40'} size={58} out={L(4, 0.1)} />
      <Eq y={610} start={L(3, 0.7)} tex={`DA = ${cl('#21c45d', '4')}`} size={64} out={L(4, 0.1)} />
      <Chime start={L(3, 0.88)} />
      <div style={{ position: 'absolute', left: X0, top: 500, background: C.card, border: `5px solid ${C.red}`, borderRadius: 24, padding: '14px 30px', opacity: bad, boxShadow: '0 8px 30px rgba(239,67,67,0.16)' }}>
        <Tex tex={'10 \\times 8 = 5 \\times 16'} size={56} color={C.red} />
        <div style={{ fontSize: 50, fontWeight: 900, color: C.red }}>DA = 16: wrong diagonal</div>
      </div>
    </>
  );
};

const Recap: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L = (i: number, t = 0) => at(scene, i, t);
  const { A, B, C: Cc, D } = MAIN;
  const t = ease(f, L(1, 0.2), 12);
  return (
    <>
      <Fig
        p={MAIN}
        nums={['6', '4', '3']}
        daText="8"
        daColor={C.green}
        ac={1}
        ticksBD={ease(f, L(0, 0.5), 8)}
        eDot={1}
        back={
          <>
            <Tint pts={[A, B, Cc]} color={GREEN} o={t} a={0.2} />
            <Tint pts={[A, D, Cc]} color={VIO} o={t} a={0.2} />
          </>
        }
      />
      <Text x={X0} y={150} w={940} size={50} weight={900} color={C.violet} style={fadeUp(f, L(1, 0.15))}>
        Inscribed + one diagonal cut in half:
      </Text>
      <Text x={X0} y={225} w={940} size={50} weight={900} color={C.ink} style={fadeUp(f, L(1, 0.3))}>
        multiply the outer sides of each triangle
      </Text>
      <Eq y={400} start={L(1, 0.55)} tex={'6 \\times 4 = 3 \\times 8'} size={80} />
      <SignOff start={at(scene, 2, 0.1)} text="You have got this!" />
    </>
  );
};

const SCENES: Record<string, SceneComponent> = {
  intro: Intro,
  question: Question,
  asked: Asked,
  try1: PauseScene(false, true),
  'sol1-first': Sol1First,
  'sol1-second': Sol1Second,
  'sol2-equal': Sol2Equal,
  'sol2-heights': Sol2Heights,
  'sol2-solve': Sol2Solve,
  traps: Traps,
  'variant-q': VariantQ,
  try2: PauseScene(true, false),
  'variant-a': VariantA,
  recap: Recap,
};

export const Video: React.FC<{ timeline: Timeline | null }> = ({ timeline }) =>
  timeline ? <Explainer timeline={timeline} scenes={SCENES} badge="AMC 10-style · Level 4" /> : null;

// YouTube thumbnail (`<slug>-thumb`): the quadrilateral with its three sides and both diagonals, no answer.
export const Thumb: React.FC = () => (
  <ThumbFrame chip="AMC 10 Practice" lines={['6, 4, 3…', <span style={{ color: C.red }}>What?</span>]}>
    <svg viewBox="70 90 820 720" style={{ width: '100%', height: '100%' }}>
      <Base p={MAIN} nums={['6', '4', '3']} ticksBD={1} scale={1.25} />
    </svg>
  </ThumbFrame>
);

export type { Scene };
