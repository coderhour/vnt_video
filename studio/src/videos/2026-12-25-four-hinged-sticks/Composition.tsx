import { staticFile, useCurrentFrame, Audio, Sequence } from 'remotion';
import { clamp, ease, fadeTo, fadeUp, pop } from '../../lib/anim';
import { Explainer, at, type Scene, type SceneComponent, type Timeline } from '../../lib/Explainer';
import { Countdown } from '../../lib/PauseCard';
import { Poly, Stage, type Pt } from '../../lib/grid';
import { NUNITO } from '../../lib/fonts';
import { SignOff } from '../../lib/Brand';
import { Tex } from '../../lib/Tex';
import { Pill } from '../../lib/ui';
import { C } from '../../lib/theme';
import { ThumbFrame } from '../../lib/Thumb';

export const SLUG = '2026-12-25-four-hinged-sticks';
const CHIME = staticFile(`${SLUG}/sfx/fs-541985.mp3`); // Freesound CC0, see sfx/FREESOUND-CREDITS.md
const TICK = staticFile(`${SLUG}/sfx/fs-668355.mp3`);

const INK = '#1f2430';
const XC = '#b45309'; // the letter x
const YC = '#0f766e'; // the letter y
const PINK = '#e8479b';
const TEAL = '#14b8a6';
const GREY = '#9aa1b0';

// ---------- geometry (maths units, y up; see brief.md) ----------
type Corner = 'A' | 'B' | 'C' | 'D';
type SegName = 'AB' | 'BC' | 'CD' | 'DA' | 'BD' | 'AC';
type Pts = Record<Corner, Pt>;
const MA: Pt = [16, 0], MB: Pt = [36, 15], MC: Pt = [0, 63], MD: Pt = [0, 0], MF: Pt = [36, 0], MG: Pt = [36, 63], MO: Pt = [8, 31.5];
const R_PX = 32.5 * 9.5;
const O_PX: Pt = [476, 470.75];

/** Maths -> screen: the upright view turned `deg` counterclockwise about the circle's centre. */
const view = (deg: number, s = 9.5, ox = 476, oy = 470.75) => (p: Pt): Pt => {
  const u = p[0] - MO[0], v = p[1] - MO[1], t = (deg * Math.PI) / 180;
  return [ox + s * (u * Math.cos(t) - v * Math.sin(t)), oy - s * (u * Math.sin(t) + v * Math.cos(t))];
};
const quad = (m: (p: Pt) => Pt): Pts => ({ A: m(MA), B: m(MB), C: m(MC), D: m(MD) });
const TILT = 35;
const TP = quad(view(TILT));
const UP = quad(view(0));
const UF = view(0)(MF), UG = view(0)(MG);

// variant view
const VPTS: Pts = { A: [290, 758], B: [458, 758], C: [674, 470], D: [290, 182] };
const VO: Pt = [374, 470];

const lerp = (a: Pt, b: Pt, t: number): Pt => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t];
const out = (p: Pt, from: Pt, d: number): Pt => {
  const dx = p[0] - from[0], dy = p[1] - from[1], l = Math.hypot(dx, dy) || 1;
  return [p[0] + (dx / l) * d, p[1] + (dy / l) * d];
};
const avg = (ps: Pt[]): Pt => [ps.reduce((a, p) => a + p[0], 0) / ps.length, ps.reduce((a, p) => a + p[1], 0) / ps.length];
const ends = (pts: Pts, n: SegName): [Pt, Pt] => [pts[n[0] as Corner], pts[n[1] as Corner]];
const midOf = (pts: Pts, n: SegName): Pt => { const [a, b] = ends(pts, n); return lerp(a, b, 0.5); };

// hinge motion (intro): A and C on the tilted line AC, t apart, centred on the circle's centre; B and D on their own sides.
const EX: Pt = (() => { const dx = TP.C[0] - TP.A[0], dy = TP.C[1] - TP.A[1], l = Math.hypot(dx, dy); return [dx / l, dy / l]; })();
const EY: Pt = [-EX[1], EX[0]];
const SB = Math.sign((TP.B[0] - TP.A[0]) * EY[0] + (TP.B[1] - TP.A[1]) * EY[1]);
const SD = Math.sign((TP.D[0] - TP.A[0]) * EY[0] + (TP.D[1] - TP.A[1]) * EY[1]);
const hinge = (t: number): Pts => {
  const s = 9.5;
  const A: Pt = [O_PX[0] - EX[0] * (t * s) / 2, O_PX[1] - EX[1] * (t * s) / 2];
  const Cc: Pt = [O_PX[0] + EX[0] * (t * s) / 2, O_PX[1] + EX[1] * (t * s) / 2];
  const third = (len: number, other: number, sg: number): Pt => {
    const a = (len * len + t * t - other * other) / (2 * t), h = Math.sqrt(Math.max(0, len * len - a * a));
    return [A[0] + (EX[0] * a + EY[0] * sg * h) * s, A[1] + (EX[1] * a + EY[1] * sg * h) * s];
  };
  return { A, B: third(25, 60, SB), C: Cc, D: third(16, 63, SD) };
};

// ---------- drawing helpers ----------
const Lab: React.FC<{ p: Pt; t: React.ReactNode; color?: string; size?: number; op?: number; weight?: number }> = ({ p, t, color = INK, size = 52, op = 1, weight = 900 }) =>
  op <= 0 ? null : (
    <text x={p[0]} y={p[1]} fill={color} opacity={op} fontFamily={NUNITO} fontWeight={weight} fontSize={size} textAnchor="middle" dominantBaseline="central" paintOrder="stroke" stroke="#fff" strokeWidth={11} strokeLinejoin="round">
      {t}
    </text>
  );

const Ln: React.FC<{ a: Pt; b: Pt; color: string; w?: number; p?: number; op?: number; glow?: number; dash?: string }> = ({ a, b, color, w = 9, p = 1, op = 1, glow = 0, dash }) => {
  if (p <= 0 || op <= 0) return null;
  const e = lerp(a, b, p);
  return (
    <g opacity={op}>
      {glow > 0 && <line x1={a[0]} y1={a[1]} x2={e[0]} y2={e[1]} stroke={color} strokeWidth={w + 20} opacity={0.32 * glow} strokeLinecap="round" />}
      <line x1={a[0]} y1={a[1]} x2={e[0]} y2={e[1]} stroke={color} strokeWidth={w} strokeLinecap="round" strokeDasharray={dash} />
    </g>
  );
};

const NB: Record<Corner, [Corner, Corner]> = { A: ['B', 'D'], B: ['A', 'C'], C: ['B', 'D'], D: ['A', 'C'] };
const unit = (a: Pt, b: Pt): Pt => { const dx = b[0] - a[0], dy = b[1] - a[1], l = Math.hypot(dx, dy) || 1; return [dx / l, dy / l]; };

const Right: React.FC<{ v: Pt; p: Pt; q: Pt; op: number; dash?: boolean; ask?: boolean; size?: number; color?: string }> = ({ v, p, q, op, dash, ask, size = 40, color = INK }) => {
  if (op <= 0) return null;
  const u = unit(v, p), w = unit(v, q);
  const a: Pt = [v[0] + u[0] * size, v[1] + u[1] * size], b: Pt = [a[0] + w[0] * size, a[1] + w[1] * size], c: Pt = [v[0] + w[0] * size, v[1] + w[1] * size];
  const qp: Pt = [v[0] + (u[0] + w[0]) * size * 1.9, v[1] + (u[1] + w[1]) * size * 1.9];
  return (
    <g opacity={op}>
      <path d={`M ${a.join(' ')} L ${b.join(' ')} L ${c.join(' ')}`} fill={dash ? 'none' : 'rgba(31,36,48,0.12)'} stroke={color} strokeWidth={6} strokeDasharray={dash ? '9 7' : undefined} strokeLinejoin="round" />
      {ask && <Lab p={qp} t="?" size={54} color={C.red} />}
    </g>
  );
};

type FigP = {
  pts: Pts; o?: Pt; r?: number;
  circle?: number; circleOp?: number; circleCol?: string;
  stickP?: number; stickOp?: number; sw?: number;
  col?: Partial<Record<SegName, string>>;
  hl?: Partial<Record<SegName, number>>;
  bd?: { op?: number; p?: number; w?: number };
  ac?: { op?: number; p?: number; w?: number };
  dots?: number; pulse?: number | Partial<Record<Corner, number>>;
  letters?: Partial<Record<Corner, number>>;
  nums?: number[]; numText?: string[]; numCol?: string[];
  tint?: [number, number];
  marks?: Partial<Record<Corner, { op: number; dash?: boolean; ask?: boolean }>>;
  lo?: number; ls?: number; letterAt?: Partial<Record<Corner, Pt>>;
};
const SIDE4: SegName[] = ['AB', 'BC', 'CD', 'DA'];
const SCOL: Record<SegName, string> = { AB: C.primary, BC: C.primary, CD: C.violet, DA: C.violet, BD: INK, AC: C.amber };

const Fig: React.FC<FigP> = ({
  pts, o = O_PX, r = R_PX, circle = 0, circleOp = 1, circleCol = GREY, stickP = 1, stickOp = 1, sw = 9, col = {}, hl = {}, bd, ac, dots = 1, pulse = 0,
  letters = {}, nums = [0, 0, 0, 0], numText = ['25', '60', '63', '16'], numCol, tint = [0, 0], marks = {}, lo = 52, ls = 54, letterAt = {},
}) => {
  const cen = avg([pts.A, pts.B, pts.C, pts.D]);
  const pl = (c: Corner) => (typeof pulse === 'number' ? pulse : pulse[c] ?? 0);
  const cl = (n: SegName) => col[n] ?? SCOL[n];
  return (
    <g>
      {circle > 0 && <circle cx={o[0]} cy={o[1]} r={r} fill="none" stroke={circleCol} strokeWidth={6} opacity={circleOp} pathLength={1} strokeDasharray={1} strokeDashoffset={1 - circle} transform={`rotate(-90 ${o[0]} ${o[1]})`} />}
      {tint[0] > 0 && <path d={`M ${pts.A.join(' ')} L ${pts.B.join(' ')} L ${pts.C.join(' ')} Z`} fill={C.primary} opacity={0.14 * tint[0]} />}
      {tint[1] > 0 && <path d={`M ${pts.C.join(' ')} L ${pts.D.join(' ')} L ${pts.A.join(' ')} Z`} fill={C.violet} opacity={0.14 * tint[1]} />}
      {SIDE4.map((n) => { const [a, b] = ends(pts, n); return <Ln key={n} a={a} b={b} color={cl(n)} w={sw} p={stickP} op={stickOp} glow={hl[n] ?? 0} />; })}
      {bd && (() => { const [a, b] = ends(pts, 'BD'); return <Ln a={a} b={b} color={cl('BD')} w={bd.w ?? 11} p={bd.p ?? 1} op={bd.op ?? 1} glow={hl.BD ?? 0} />; })()}
      {ac && (() => { const [a, b] = ends(pts, 'AC'); return <Ln a={a} b={b} color={cl('AC')} w={ac.w ?? 10} p={ac.p ?? 1} op={ac.op ?? 1} glow={hl.AC ?? 0} />; })()}
      {(Object.keys(marks) as Corner[]).map((c) => {
        const m = marks[c]!;
        const [p, q] = NB[c];
        return <Right key={c} v={pts[c]} p={pts[p]} q={pts[q]} op={m.op} dash={m.dash} ask={m.ask} />;
      })}
      {dots > 0 && (['A', 'B', 'C', 'D'] as Corner[]).map((c) => (
        <g key={c} opacity={dots}>
          {pl(c) > 0 && <circle cx={pts[c][0]} cy={pts[c][1]} r={13 + 26 * pl(c)} fill={C.amber} opacity={0.35 * (1 - 0.3 * pl(c))} />}
          <circle cx={pts[c][0]} cy={pts[c][1]} r={13 * (1 + 0.5 * pl(c))} fill="#fff" stroke={INK} strokeWidth={5} />
        </g>
      ))}
      {SIDE4.map((n, i) => (nums[i] ?? 0) > 0 ? <Lab key={n} p={out(midOf(pts, n), cen, 46)} t={numText[i]} color={numCol?.[i] ?? cl(n)} size={ls} op={nums[i]} /> : null)}
      {(Object.keys(letters) as Corner[]).map((c) => ((letters[c] ?? 0) > 0 ? <Lab key={c} p={letterAt[c] ?? clampTop(out(pts[c], o, lo), pts[c])} t={c} size={56} op={letters[c]} /> : null))}
    </g>
  );
};

// keep letters clear of the chapter pill (top-left)
const clampTop = (p: Pt, v: Pt): Pt => (p[1] < 142 && p[0] < 560 ? [v[0] - 40, 150] : p);
const ALL = (v: number): Partial<Record<Corner, number>> => ({ A: v, B: v, C: v, D: v });
const Chime: React.FC<{ at: number }> = ({ at: a }) => (
  <Sequence from={a} durationInFrames={60} layout="none">
    <Audio src={CHIME} volume={0.3} />
  </Sequence>
);

const Eq: React.FC<{ y: number; start: number; tex: string; x?: number; size?: number; color?: string; dim?: number; dimAt?: number; end?: number }> = ({ y, start, tex, x = 940, size = 54, color = INK, dim = 0.45, dimAt, end }) => {
  const f = useCurrentFrame();
  const o = (dimAt === undefined ? 1 : 1 - (1 - dim) * ease(f, dimAt, 10)) * (end === undefined ? 1 : fadeTo(f, end, 0, 10));
  return (
    <div style={{ position: 'absolute', left: x, top: y, whiteSpace: 'nowrap', ...fadeUp(f, start), opacity: ease(f, start, 14) * o }}>
      <Tex tex={tex} size={size} color={color} />
    </div>
  );
};

const Card: React.FC<{ x: number; y: number; w: number; h: number; start?: number; children: React.ReactNode; style?: React.CSSProperties }> = ({ x, y, w, h, start = 0, children, style }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, height: h, background: C.card, borderRadius: 32, boxShadow: '0 10px 40px rgba(30,40,80,0.08)', boxSizing: 'border-box', padding: '24px 34px', ...fadeUp(f, start), ...style }}>{children}</div>
  );
};

const CHOICES = ['36', '38', '39', '52', '65'];
const Chips: React.FC<{ x: number; y: number; w?: number; start: number; size?: number; lit?: number; litAt?: number; crossed?: number[]; crossAt?: number }> = ({ x, y, w = 940, start, size = 44, lit, litAt = 0, crossed = [], crossAt = 0 }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, display: 'flex', flexWrap: 'wrap', gap: 16, ...fadeUp(f, start) }}>
      {CHOICES.map((c, i) => {
        const on = lit === i ? ease(f, litAt, 10) : 0;
        const cr = crossed.includes(i) ? ease(f, crossAt, 10) : 0;
        return (
          <div key={c} style={{ position: 'relative', background: on > 0.5 ? C.green : C.card, color: on > 0.5 ? '#fff' : INK, borderRadius: 18, padding: '10px 24px', fontSize: size, fontWeight: 800, boxShadow: '0 4px 14px rgba(30,40,80,0.07)', opacity: 1 - 0.55 * cr, transform: `scale(${1 + 0.12 * on})` }}>
            <span style={{ color: on > 0.5 ? '#fff' : C.muted, fontSize: size * 0.72, marginRight: 10 }}>{'ABCDE'[i]}</span>{c}
          </div>
        );
      })}
    </div>
  );
};

const PROMPT = 'Quadrilateral ABCD is inscribed in a circle, with AB = 25, BC = 60, CD = 63, and DA = 16. What is the length of diagonal BD?';
const stage = (children: React.ReactNode) => <Stage>{children}</Stage>;

// ---------- scenes ----------
const Intro: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const sw0 = at(scene, 1);
  const t = f < sw0 ? 65 - 11 * Math.cos((2 * Math.PI * f) / sw0) : 54 + 11 * ease(f, sw0, 50);
  const pts = hinge(t);
  const cp = ease(f, sw0 + 48, 40);
  const pl = Math.sin(Math.PI * Math.min(1, Math.max(0, (f - at(scene, 1, 0.5)) / 40)));
  return (
    <>
      {stage(<Fig pts={pts} circle={cp} dots={1} pulse={pl} sw={11} />)}
      <div style={{ position: 'absolute', left: 940, top: 360, fontSize: 84, fontWeight: 900, lineHeight: 1.15, ...fadeUp(f, 6) }}>
        <div>4 sticks,</div>
        <div style={{ color: C.violet }}>4 hinges</div>
      </div>
      <div style={{ position: 'absolute', left: 940, top: 640, fontSize: 46, fontWeight: 800, color: C.muted, ...fadeUp(f, at(scene, 1, 0.2)) }}>same order, sides not crossing</div>
    </>
  );
};

const Question: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L = (i: number) => ease(f, at(scene, 0, 0.5 + 0.1 * i), 8);
  const n = (k: number) => ease(f, at(scene, 1, 0.18 + 0.22 * k), 10);
  const w = ease(f, at(scene, 0, 0.5), 30);
  return (
    <>
      {stage(
        <Fig pts={TP} circle={1} circleCol={`rgba(12,194,129,${0.55 + 0.45 * w})`} letters={{ A: L(0), B: L(1), C: L(2), D: L(3) }} nums={[n(0), n(1), n(2), n(3)]} bd={{ op: ease(f, at(scene, 2, 0.3), 12), p: ease(f, at(scene, 2, 0.25), 20) }} />,
      )}
      {stage(<Lab p={[midOf(TP, 'BD')[0] + 38, midOf(TP, 'BD')[1] - 20]} t="?" size={70} color={C.red} op={ease(f, at(scene, 2, 0.5), 8)} />)}
      <Card x={940} y={120} w={940} h={300}>
        <div style={{ fontSize: 46, fontWeight: 700, lineHeight: 1.3 }}>{PROMPT}</div>
      </Card>
      <Chips x={940} y={470} start={4} />
    </>
  );
};

const Asked: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const pulse = Math.sin(Math.PI * Math.min(1, Math.max(0, (f - at(scene, 0, 0.1)) / 40)));
  const glow = Math.sin(Math.PI * Math.min(1, Math.max(0, (f - at(scene, 0, 0.35)) / 40)));
  const q = Math.sin(Math.PI * Math.min(1, Math.max(0, (f - at(scene, 0, 0.55)) / 36)));
  const bdg = Math.sin(Math.PI * Math.min(1, Math.max(0, (f - at(scene, 0, 0.8)) / 50)));
  const bdPts = TP;
  return (
    <>
      {stage(
        <>
          <Fig pts={TP} circle={1} dots={1} pulse={pulse} letters={ALL(1)} nums={[1, 1, 1, 1]} hl={{ AB: glow, BC: glow, CD: glow, DA: glow, BD: bdg }} bd={{ op: 1 }} marks={{ A: { op: q, dash: true, ask: true }, B: { op: q, dash: true, ask: true }, C: { op: q, dash: true, ask: true }, D: { op: q, dash: true, ask: true } }} />
          <Lab p={[midOf(bdPts, 'BD')[0] + 38, midOf(bdPts, 'BD')[1] - 20]} t="?" size={70} color={C.red} />
        </>,
      )}
      <Pill x={940} y={170} color={C.primary} style={fadeUp(f, at(scene, 0, 0.15))}>We know: 4 sides</Pill>
      <Pill x={940} y={290} color={C.muted} style={fadeUp(f, at(scene, 0, 0.45))}>Don't know: any angle</Pill>
      <Pill x={940} y={410} color={INK} style={fadeUp(f, at(scene, 0, 0.75))}>We want: BD</Pill>
    </>
  );
};

const makePause = (prompt: string, variant: boolean): SceneComponent => ({ scene }) => {
  const f = useCurrentFrame();
  return (
    <>
      {stage(
        variant ? (
          <>
            <Fig pts={VPTS} o={VO} r={300} circle={1} letters={ALL(1)} nums={[1, 1, 1, 1]} numText={['7', '15', '20', '24']} ac={{ op: 1 }} sw={9} lo={50} />
            <Lab p={[lerp(VPTS.A, VPTS.C, 0.62)[0] - 10, lerp(VPTS.A, VPTS.C, 0.62)[1] - 50]} t="?" size={64} color={C.red} />
          </>
        ) : (
          <>
            <Fig pts={TP} circle={1} letters={ALL(1)} nums={[1, 1, 1, 1]} bd={{ op: 1 }} />
            <Lab p={[midOf(TP, 'BD')[0] + 38, midOf(TP, 'BD')[1] - 20]} t="?" size={70} color={C.red} />
          </>
        ),
      )}
      <div style={{ position: 'absolute', left: 940, top: 110, width: 940, fontSize: 40, fontWeight: 700, lineHeight: 1.3, ...fadeUp(f, 4) }}>{prompt}</div>
      {!variant && <Chips x={940} y={230} start={8} size={38} />}
      <Countdown scene={scene} seconds={5} x={1410} y={variant ? 520 : 600} tick={TICK} />
    </>
  );
};

const KeySquares: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const g1 = Math.sin(Math.PI * Math.min(1, Math.max(0, (f - at(scene, 1, 0.1)) / 120)));
  const g2 = Math.sin(Math.PI * Math.min(1, Math.max(0, (f - at(scene, 2, 0.1)) / 120)));
  const flash = Math.sin(Math.PI * Math.min(1, Math.max(0, (f - at(scene, 2, 0.8)) / 30)));
  const p3 = ease(f, at(scene, 3, 0.1), 30);
  const marks = { B: { op: ease(f, at(scene, 0, 0.5), 10), dash: true, ask: true }, D: { op: ease(f, at(scene, 0, 0.6), 10), dash: true, ask: true } };
  const box = (y: number, col: string, st: number, tex: string, res: string, rs: number, fl: number) => (
    <>
      <Eq y={y} start={st} tex={tex} color={col} size={54} />
      <div style={{ position: 'absolute', left: 1690, top: y - 4, borderRadius: 16, padding: '2px 22px', border: `5px solid ${C.amber}`, background: `rgba(245,159,10,${0.1 + 0.4 * fl})`, fontSize: 54, fontWeight: 800, opacity: ease(f, rs, 10), transform: `scale(${1 + 0.1 * fl})` }}>{res}</div>
    </>
  );
  return (
    <>
      {stage(
        <Fig pts={TP} circle={1} dots={1} letters={ALL(1)} nums={[1, 1, 1, 1]} hl={{ AB: g1, BC: g1, CD: g2, DA: g2 }} bd={{ op: 0.22, w: 5 }} ac={{ op: p3, p: p3 }} tint={[p3, p3]} marks={marks} />,
      )}
      {stage(<Lab p={[midOf(TP, 'AC')[0] + 36, midOf(TP, 'AC')[1] - 40]} t="65" color={XC} size={56} op={p3} />)}
      <Pill x={940} y={110} color={C.violet} style={fadeUp(f, at(scene, 0, 0.3))}>Test for right angles</Pill>
      {box(220, C.primary, at(scene, 1, 0.1), '25^2 + 60^2 = 625 + 3600 =', '4225', at(scene, 1, 0.75), flash)}
      {box(330, C.violet, at(scene, 2, 0.1), '63^2 + 16^2 = 3969 + 256 =', '4225', at(scene, 2, 0.75), flash)}
      <Eq y={450} start={at(scene, 3, 0.1)} tex="4225 = 65^2" color={XC} size={64} />
      <Card x={940} y={580} w={940} h={190} start={at(scene, 3, 0.35)}>
        <Tex tex={'\\text{IF } \\angle B = 90^\\circ \\text{ and } \\angle D = 90^\\circ\\text{:}'} size={46} />
        <div style={{ marginTop: 8 }}><Tex tex={'AC = 65 \\text{ from both sides}'} size={50} color={XC} /></div>
      </Card>
    </>
  );
};

// ----- key-seesaw -----
const arcPts = (o: Pt, r: number, a: Pt, c: Pt, via: Pt, n = 48): Pt[] => {
  const ang = (p: Pt) => Math.atan2(p[1] - o[1], p[0] - o[0]);
  const T = Math.PI * 2, md = (x: number) => ((x % T) + T) % T;
  const a0 = ang(a), dc = md(ang(c) - a0), dv = md(ang(via) - a0);
  const tot = dv < dc ? dc : dc - T;
  return Array.from({ length: n + 1 }, (_, i) => [o[0] + r * Math.cos(a0 + (tot * i) / n), o[1] + r * Math.sin(a0 + (tot * i) / n)] as Pt);
};
const Beam: React.FC<{ v: Pt; arc: Pt[]; color: string; p: number; op?: number }> = ({ v, arc, color, p, op = 1 }) => {
  if (p <= 0) return null;
  const k = Math.max(1, Math.round(arc.length * p));
  const sub = arc.slice(0, k);
  const d = `M ${v.join(' ')} L ${sub.map((q) => q.join(' ')).join(' L ')} Z`;
  return (
    <g opacity={op}>
      <path d={d} fill={color} opacity={0.2} />
      <path d={`M ${sub.map((q) => q.join(' ')).join(' L ')}`} fill="none" stroke={color} strokeWidth={14} strokeLinecap="round" />
    </g>
  );
};

const KT = 4.2;
const acB = (b: number) => Math.sqrt(25 * 25 + 60 * 60 - 2 * 25 * 60 * Math.cos((b * Math.PI) / 180));
const acD = (d: number) => Math.sqrt(63 * 63 + 16 * 16 - 2 * 63 * 16 * Math.cos((d * Math.PI) / 180));
const TwoTri: React.FC<{ beta: number; delta: number; op: number; showEq?: number; showNe?: number }> = ({ beta, delta, op, showNe = 0 }) => {
  const rad = (d: number) => (d * Math.PI) / 180;
  const B: Pt = [110, 440], Cl: Pt = [110 + 60 * KT, 440];
  const A1: Pt = [B[0] + 25 * KT * Math.cos(rad(beta)), B[1] - 25 * KT * Math.sin(rad(beta))];
  const D: Pt = [500, 440], Cr: Pt = [500 + 63 * KT, 440];
  const A2: Pt = [D[0] + 16 * KT * Math.cos(rad(delta)), D[1] - 16 * KT * Math.sin(rad(delta))];
  const ref = 65 * KT;
  const bar = (x: number, len: number, y: number) => <rect x={x} y={y} width={len * KT} height={26} rx={8} fill={C.amber} />;
  const refLine = (x: number) => (
    <g>
      <line x1={x + ref} y1={545} x2={x + ref} y2={640} stroke={INK} strokeWidth={5} strokeDasharray="9 7" />
      <Lab p={[x + ref, 668]} t="65" size={44} />
    </g>
  );
  const s = Math.abs(acB(beta) - 65) > 0.5;
  void s;
  return (
    <g opacity={op}>
      <path d={`M ${B.join(' ')} L ${Cl.join(' ')} L ${A1.join(' ')} Z`} fill={C.primary} opacity={0.14} />
      <path d={`M ${D.join(' ')} L ${Cr.join(' ')} L ${A2.join(' ')} Z`} fill={C.violet} opacity={0.14} />
      <Ln a={B} b={A1} color={C.primary} w={9} />
      <Ln a={B} b={Cl} color={C.primary} w={9} />
      <Ln a={D} b={A2} color={C.violet} w={9} />
      <Ln a={D} b={Cr} color={C.violet} w={9} />
      <Ln a={A1} b={Cl} color={C.amber} w={8} />
      <Ln a={A2} b={Cr} color={C.amber} w={8} />
      <Lab p={[B[0] - 12, B[1] + 46]} t="B" size={48} /><Lab p={[Cl[0] + 22, Cl[1] + 46]} t="C" size={48} />
      <Lab p={[D[0] - 12, D[1] + 46]} t="D" size={48} /><Lab p={[Cr[0] + 22, Cr[1] + 46]} t="C" size={48} />
      <Lab p={[A1[0], A1[1] - 40]} t="A" size={48} /><Lab p={[A2[0] - 8, A2[1] - 40]} t="A" size={48} />
      <Lab p={[(B[0] + Cl[0]) / 2, B[1] + 46]} t="60" size={44} color={C.primary} /><Lab p={[(D[0] + Cr[0]) / 2, D[1] + 46]} t="63" size={44} color={C.violet} />
      <Lab p={[B[0] + (A1[0] - B[0]) / 2 - 36, B[1] + (A1[1] - B[1]) / 2]} t="25" size={44} color={C.primary} />
      <Lab p={[D[0] + (A2[0] - D[0]) / 2 - 36, D[1] + (A2[1] - D[1]) / 2 - 10]} t="16" size={44} color={C.violet} />
      {bar(110, acB(beta), 560)}
      {bar(500, acD(delta), 560)}
      {refLine(110)}
      {refLine(500)}
      <Lab p={[452, 573]} t="≠" size={90} color={C.red} op={showNe} />
    </g>
  );
};

const KeySeesaw: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  // angle B / D over time
  const L2 = at(scene, 2), L3 = at(scene, 3), L4 = at(scene, 4), L5 = at(scene, 5);
  const beta = 90 - 20 * ease(f, at(scene, 2, 0.35), 40) + 40 * ease(f, at(scene, 4, 0.5), 50) - 20 * ease(f, at(scene, 5, 0.0), 30);
  const delta = 90 + 20 * ease(f, at(scene, 3, 0.35), 40) - 40 * ease(f, at(scene, 4, 0.5), 50) + 20 * ease(f, at(scene, 5, 0.0), 30);
  const circleView = 1 - ease(f, L2, 14) + ease(f, at(scene, 5, 0.18), 16);
  const panel = ease(f, L2 + 6, 16) * (1 - ease(f, at(scene, 5, 0.12), 14));
  const ne1 = ease(f, L4, 8) * (1 - ease(f, at(scene, 4, 0.45), 8)), ne2 = ease(f, at(scene, 4, 0.8), 8) * (1 - ease(f, at(scene, 5, 0.0), 8));
  const bB = Beam, ang = 0;
  void bB; void ang;
  const arcB = arcPts(O_PX, R_PX, TP.A, TP.C, TP.D);
  const arcD = arcPts(O_PX, R_PX, TP.A, TP.C, TP.B);
  const b0 = ease(f, at(scene, 0, 0.25), 40), d1 = ease(f, at(scene, 1, 0.1), 40);
  const joined = ease(f, at(scene, 1, 0.55), 20);
  const beamOp = (1 - ease(f, L2, 10)) ;
  const snap = ease(f, at(scene, 5, 0.3), 10);
  const pm = pop(f, at(scene, 5, 0.3));
  const acP = ease(f, at(scene, 5, 0.5), 10);
  const sx = Math.sin(Math.PI * Math.min(1, Math.max(0, (f - at(scene, 5, 0.3)) / 30)));
  return (
    <>
      <g style={{ opacity: Math.min(1, circleView) }}>
        {stage(
          <>
            <Fig pts={TP} circle={1} circleOp={0.9 - 0.5 * joined} letters={ALL(1)} nums={[1, 1, 1, 1]} bd={{ op: 0.22, w: 5 }} ac={{ op: 1 }} tint={[1, 1]} marks={{ B: { op: snap > 0 ? pm : 0 }, D: { op: snap > 0 ? pm : 0 } }} pulse={{ B: sx, D: sx }} />
            <Beam v={TP.B} arc={arcB} color={C.blue} p={b0} op={beamOp} />
            <Beam v={TP.D} arc={arcD} color={PINK} p={d1} op={beamOp} />
            {joined > 0 && <circle cx={O_PX[0]} cy={O_PX[1]} r={R_PX} fill="none" stroke={C.green} strokeWidth={12} opacity={joined * beamOp} />}
            <Lab p={[midOf(TP, 'AC')[0] + 36, midOf(TP, 'AC')[1] - 40]} t="65" color={XC} size={56} op={acP} />
          </>,
        )}
      </g>
      {stage(<TwoTri beta={beta} delta={delta} op={panel} showNe={Math.max(ne1, ne2)} />)}
      <Eq y={130} start={at(scene, 0, 0.35)} tex={'\\text{angle} = \\dfrac{1}{2} \\times \\text{its arc}'} size={56} end={L2} />
      <Eq y={270} start={at(scene, 1, 0.6)} tex={'\\angle B + \\angle D = \\dfrac{1}{2} \\times \\text{full circle} = 180^\\circ'} size={52} color={C.green} end={L2} />
      <Eq y={130} start={at(scene, 2, 0.35)} tex={'\\angle B < 90^\\circ'} color={C.primary} size={60} end={L5} />
      <Eq y={240} start={at(scene, 2, 0.7)} tex={'AC < 65'} color={XC} size={60} end={L5} />
      <Eq y={350} start={at(scene, 3, 0.4)} tex={'\\angle D > 90^\\circ'} color={C.violet} size={60} end={L5} />
      <Eq y={460} start={at(scene, 3, 0.75)} tex={'AC > 65'} color={XC} size={60} end={L5} />
      <Eq y={600} start={at(scene, 4, 0.55)} tex={'\\angle B > 90^\\circ: \\; AC > 65'} color={C.primary} size={52} end={L5} />
      <Eq y={700} start={at(scene, 4, 0.7)} tex={'\\angle D < 90^\\circ: \\; AC < 65'} color={C.violet} size={52} end={L5} />
      <Eq y={170} start={at(scene, 5, 0.5)} tex={'AC = 65'} color={XC} size={76} />
      <div style={{ position: 'absolute', left: 940, top: 300, fontSize: 48, fontWeight: 800, color: C.muted, ...fadeUp(f, at(scene, 5, 0.7)) }}>so AC is a diameter</div>
    </>
  );
};

// ----- solution 1: the box -----
const BoxFig: React.FC<{
  theta?: number; box?: number; boxP?: [number, number, number]; marks?: number; bd?: { op: number; w?: number }; q?: number; faint?: number; labels?: number;
  hl?: Partial<Record<SegName, number>>; extra?: React.ReactNode; tri?: number; boxLabels?: Record<string, number>; letters?: number; lettersFG?: number; nums?: number[]; numText?: string[]; numCol?: string[];
}> = ({ theta = 0, boxP = [0, 0, 0], marks = 0, bd = { op: 0.25 }, q = 0, faint = 1, hl = {}, extra, tri = 0, letters = 1, lettersFG = 0, nums = [0, 0, 0, 0], numText, numCol }) => {
  const m = view(theta);
  const P = quad(m), F = m(MF), G = m(MG);
  const bw = 7;
  const bcol = '#5b6478';
  return (
    <>
      <Fig pts={P} circle={1} circleOp={0.25 * faint + 0.75 * (1 - faint)} ac={{ op: 0.25 * faint }} bd={bd} letters={{ A: letters, B: letters, C: letters, D: letters }} letterAt={theta < 1 ? { B: [P.B[0] + 58, P.B[1] - 34] } : {}} hl={hl} nums={nums} numText={numText} numCol={numCol} />
      <Ln a={P.A} b={F} color={bcol} w={bw} p={boxP[0]} />
      <Ln a={F} b={G} color={bcol} w={bw} p={boxP[1]} />
      <Ln a={G} b={P.C} color={bcol} w={bw} p={boxP[2]} />
      {tri > 0 && <path d={`M ${P.D.join(' ')} L ${F.join(' ')} L ${P.B.join(' ')} Z`} fill={C.blue} opacity={0.2 * tri} stroke={C.blue} strokeWidth={8} strokeLinejoin="round" />}
      <Right v={F} p={P.A} q={P.B} op={marks * (boxP[1] > 0.3 ? 1 : 0)} size={34} />
      <Right v={G} p={F} q={P.C} op={marks * (boxP[2] > 0.5 ? 1 : 0)} size={34} />
      <Lab p={[F[0] + 40, F[1] + 44]} t="F" size={56} op={lettersFG * (boxP[0] > 0.8 ? 1 : 0)} />
      <Lab p={[G[0] + 36, G[1] - 40]} t="G" size={56} op={lettersFG * (boxP[2] > 0.1 ? 1 : 0)} />
      {q > 0 && <Lab p={[(P.B[0] + P.D[0]) / 2 + 30, (P.B[1] + P.D[1]) / 2 - 52]} t="?" size={72} color={C.red} op={q} />}
      {extra}
    </>
  );
};

const Sol1Box: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const th = TILT * (1 - ease(f, at(scene, 0, 0.35), 60));
  const b = (a: number, c: number) => ease(f, at(scene, 1, a), c);
  const boxP: [number, number, number] = [b(0.1, 20), b(0.3, 24), b(0.55, 24)];
  const faint = 1 - ease(f, 4, 20);
  const tri = ease(f, at(scene, 2, 0.5), 16);
  const pl = Math.sin(Math.PI * Math.min(1, Math.max(0, (f - at(scene, 2, 0.6)) / 50)));
  return (
    <>
      {stage(<BoxFig theta={th} faint={faint} bd={{ op: ease(f, at(scene, 2, 0.1), 10) * 0.75 + 0.25, w: 5 + 6 * tri }} boxP={boxP} marks={1} q={ease(f, at(scene, 2, 0.4), 10)} tri={tri} lettersFG={1} hl={{ DA: 0 }} extra={<>
        <Ln a={UP.D} b={UF} color={C.red} w={5} op={0} />
        {pl > 0 && <Lab p={[(UP.D[0] + UF[0]) / 2, UF[1] - 30]} t="?" size={60} color={C.red} op={pl} />}
        {pl > 0 && <Lab p={[UF[0] + 40, (UF[1] + UP.B[1]) / 2]} t="?" size={60} color={C.red} op={pl} />}
      </>} />)}
      <div style={{ position: 'absolute', left: 940, top: 230, fontSize: 70, fontWeight: 900, lineHeight: 1.15, ...fadeUp(f, at(scene, 0, 0.15)) }}>Right angles <span style={{ color: C.primary }}>love boxes</span></div>
      <Pill x={940} y={480} color={C.blue} style={fadeUp(f, at(scene, 1, 0.45))}>Box corners F and G</Pill>
      <Pill x={940} y={600} color={INK} style={fadeUp(f, at(scene, 2, 0.55))}>Need DF and FB</Pill>
    </>
  );
};

const SIDE_LABEL_COL = { x: XC, y: YC };
// side labels of the box (5x, 12x, 5y, 12y, 16, 63) at a given opacity each
const BoxLabels: React.FC<{ ops: number[]; texts?: string[] }> = ({ ops, texts = ['5x', '12x', '5y', '12y', '16', '63'] }) => {
  const pos: Pt[] = [
    [(UP.A[0] + UF[0]) / 2, UF[1] + 48], // AF
    [UF[0] + 62, (UP.B[1] + UG[1]) / 2], // BG
    [UF[0] + 62, (UF[1] + UP.B[1]) / 2], // FB
    [(UG[0] + UP.C[0]) / 2, UG[1] - 46], // GC
    [(UP.D[0] + UP.A[0]) / 2, UF[1] + 48], // DA
    [UP.D[0] - 54, (UP.D[1] + UP.C[1]) / 2], // DC
  ];
  const cols = [XC, XC, YC, YC, C.violet, C.violet];
  return <>{pos.map((p, i) => <Lab key={i} p={p} t={texts[i]} color={cols[i]} size={54} op={ops[i] ?? 0} />)}</>;
};
void SIDE_LABEL_COL;

const Sol1Twins: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const m = view(0);
  const P = quad(m), F = UF, G = UG;
  const arc = (v: Pt, p: Pt, q: Pt, rad: number, color: string, op: number) => {
    if (op <= 0) return null;
    const a0 = Math.atan2(p[1] - v[1], p[0] - v[0]), a1 = Math.atan2(q[1] - v[1], q[0] - v[0]);
    let d = a1 - a0; while (d > Math.PI) d -= 2 * Math.PI; while (d < -Math.PI) d += 2 * Math.PI;
    const pts: Pt[] = Array.from({ length: 21 }, (_, i) => [v[0] + rad * Math.cos(a0 + (d * i) / 20), v[1] + rad * Math.sin(a0 + (d * i) / 20)] as Pt);
    return (
      <g opacity={op}>
        <path d={`M ${v.join(' ')} L ${pts.map((q2) => q2.join(' ')).join(' L ')} Z`} fill={color} opacity={0.3} />
        <path d={`M ${pts.map((q2) => q2.join(' ')).join(' L ')}`} fill="none" stroke={color} strokeWidth={7} />
      </g>
    );
  };
  const lines = ease(f, 0, 14);
  const a1 = ease(f, at(scene, 0, 0.55), 12), a2 = ease(f, at(scene, 1, 0.1), 12), a3 = ease(f, at(scene, 1, 0.4), 12);
  const same = ease(f, at(scene, 2, 0.1), 12);
  const u = ease(f, at(scene, 2, 0.35), 70);
  const copy = ease(f, at(scene, 2, 0.3), 10) * (1 - ease(f, at(scene, 3, 0.1), 14));
  const s = 1 + 1.4 * u, rot = 90 * u;
  const pp = lerp(P.A, P.B, u);
  const ratio = ease(f, at(scene, 3, 0.15), 12);
  const l4 = (i: number) => ease(f, at(scene, 4, 0.1 + 0.22 * i), 10);
  const pairs = Math.sin(Math.PI * Math.min(1, Math.max(0, (f - at(scene, 4, 0.55)) / 90)));
  const blocks = (n: number, y: number, col: string, st: number, lab: string) => (
    <>
      <div style={{ position: 'absolute', left: 940, top: y + 6, fontSize: 54, fontWeight: 900, color: col, opacity: ease(f, st, 10) }}>{lab}</div>
      {Array.from({ length: n }, (_, i) => (
        <div key={i} style={{ position: 'absolute', left: 1080 + i * 66, top: y, width: 60, height: 70, borderRadius: 12, background: col, opacity: ease(f, st + i * 3, 8) * 0.9, color: '#fff', fontSize: 40, fontWeight: 900, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>5</div>
      ))}
    </>
  );
  return (
    <>
      {stage(
        <>
          <Fig pts={P} circle={1} circleOp={0.2} ac={{ op: 0.2 }} bd={{ op: 0.35, w: 5 }} letters={ALL(1)} letterAt={{ B: [P.B[0] + 58, P.B[1] - 34] }} nums={[ratio, ratio, 0, 0]} numText={['25', '60', '', '']} />
          <Ln a={P.A} b={F} color="#5b6478" w={7} />
          <Ln a={F} b={G} color="#5b6478" w={7} />
          <Ln a={G} b={P.C} color="#5b6478" w={7} />
          <Lab p={[F[0] + 40, F[1] + 44]} t="F" size={56} /><Lab p={[G[0] + 36, G[1] - 40]} t="G" size={56} />
          <Right v={F} p={P.A} q={P.B} op={1} size={34} /><Right v={G} p={F} q={P.C} op={1} size={34} />
          <Right v={P.B} p={P.A} q={P.C} op={lines} size={34} />
          {arc(P.B, P.A, F, 80, C.blue, a1)}
          {arc(P.B, P.C, G, 100, TEAL, a1)}
          {/* the angle at A in AFB, same mark as angle CBG */}
          {arc(P.A, P.B, F, 70, TEAL, same)}
          {copy > 0 && (
            <g opacity={0.8 * copy} transform={`translate(${pp[0]} ${pp[1]}) rotate(${-rot}) scale(${s}) translate(${-P.A[0]} ${-P.A[1]})`}>
              <path d={`M ${P.A.join(' ')} L ${F.join(' ')} L ${P.B.join(' ')} Z`} fill={C.blue} opacity={0.3} stroke={C.blue} strokeWidth={6 / s} strokeLinejoin="round" />
            </g>
          )}
          <BoxLabels ops={[l4(0), l4(1), l4(2), l4(3), 0, 0]} />
          {pairs > 0 && <>
            <Ln a={P.A} b={F} color={XC} w={8} glow={pairs} /><Ln a={P.B} b={G} color={XC} w={8} glow={pairs} />
          </>}
        </>,
      )}
      <Eq y={150} start={at(scene, 1, 0.1)} tex={'\\angle ABF + \\angle CBG = 90^\\circ'} color={C.blue} size={56} />
      <Eq y={260} start={at(scene, 1, 0.45)} tex={'\\angle ABF + \\angle BAF = 90^\\circ'} color={C.blue} size={56} />
      <Eq y={370} start={at(scene, 2, 0.1)} tex={'\\angle BAF = \\angle CBG'} color={TEAL} size={62} />
      {blocks(5, 520, C.primary, at(scene, 3, 0.3), 'AB')}
      {blocks(12, 610, C.primary, at(scene, 3, 0.45), 'BC')}
      <Eq y={720} start={at(scene, 3, 0.3)} tex={'25 : 60 = 5 : 12'} color={C.primary} size={64} />
    </>
  );
};

const Sol1Solve: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const ops = [1, 1, 1, 1, 1, 1];
  const g = (a: number, b: number) => Math.sin(Math.PI * Math.min(1, Math.max(0, (f - a) / b)));
  const gl1 = g(at(scene, 0, 0.1), 140), gl2 = g(at(scene, 1, 0.1), 130);
  const dimAt = (i: number) => at(scene, i + 1, 0);
  const ys = [118, 190, 262, 334, 406, 478, 550, 622, 694];
  const k = ease(f, at(scene, 3, 0.15), 24);
  const fly = lerp([1010, ys[2] + 30], [1010, ys[3] + 30], k);
  const swap = ease(f, at(scene, 3, 0.45), 10);
  return (
    <>
      {stage(
        <BoxFig bd={{ op: 0.6, w: 6 }} q={1} boxP={[1, 1, 1]} marks={1} lettersFG={1} nums={[1, 1, 0, 0]} numText={['25', '60', '', '']} numCol={[C.primary, C.primary]}
          hl={{ DA: gl1, CD: gl2 }} faint={1}
          extra={<>
            <BoxLabels ops={ops} />
            <Ln a={UG} b={UP.C} color={YC} w={8} glow={gl1} op={gl1 > 0 ? 1 : 0} />
            <Ln a={UP.A} b={UF} color={XC} w={8} glow={gl1} op={gl1 > 0 ? 1 : 0} />
            <Ln a={UF} b={UG} color={YC} w={8} glow={gl2} op={gl2 > 0 ? 1 : 0} />
          </>} />,
      )}
      <Eq y={ys[0]} start={at(scene, 0, 0.35)} tex={'16 + 5x = 12y'} color={INK} dimAt={dimAt(1)} />
      <Eq y={ys[1]} start={at(scene, 1, 0.35)} tex={'5y + 12x = 63'} color={INK} dimAt={dimAt(2)} />
      <Eq y={ys[2]} start={at(scene, 2, 0.35)} tex={'\\times 5: \\; 80 + 25x = 60y'} color={XC} dimAt={dimAt(3)} />
      {f < at(scene, 3, 0.45) && <Eq y={ys[3]} start={at(scene, 2, 0.7)} tex={'\\times 12: \\; 60y + 144x = 756'} color={YC} dimAt={dimAt(3)} />}
      <Eq y={ys[3]} start={at(scene, 3, 0.45)} tex={'80 + 25x + 144x = 756'} color={INK} dimAt={dimAt(4)} />
      <Eq y={ys[4]} start={at(scene, 3, 0.8)} tex={'80 + 169x = 756'} color={INK} dimAt={dimAt(4)} />
      <Eq y={ys[5]} start={at(scene, 4, 0.1)} tex={'169x = 756 - 80 = 676'} color={INK} dimAt={dimAt(5)} />
      <Eq y={ys[6]} start={at(scene, 4, 0.6)} tex={'x = 4'} color={XC} size={64} />
      <Eq y={ys[7]} start={at(scene, 5, 0.1)} tex={'12y = 16 + 5 \\cdot 4 = 16 + 20 = 36'} color={INK} />
      <Eq y={ys[8]} start={at(scene, 5, 0.7)} tex={'y = 3'} color={YC} size={64} />
      {k > 0 && k < 1 && (
        <div style={{ position: 'absolute', left: fly[0], top: fly[1] - 30, opacity: 1 - 0.3 * k, whiteSpace: 'nowrap' }}>
          <Tex tex="80 + 25x" size={54} color={XC} />
        </div>
      )}
      {swap < 0 && null}
    </>
  );
};

const Sol1Finish: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const tri = ease(f, at(scene, 1, 0.1), 16);
  const g = (a: number, b: number) => Math.sin(Math.PI * Math.min(1, Math.max(0, (f - a) / b)));
  const gl = g(at(scene, 0, 0.15), 120);
  const ans = at(scene, 2, 0.5);
  const land = pop(f, ans);
  const mid = midOf(UP, 'BD');
  return (
    <>
      {stage(
        <BoxFig bd={{ op: 1, w: 12 }} q={f < ans ? 1 : 0} boxP={[1, 1, 1]} marks={1} lettersFG={1} tri={tri}
          extra={<>
            <Ln a={UP.D} b={UF} color={XC} w={9} glow={gl} op={gl > 0 ? 1 : 0} />
            <Ln a={UF} b={UP.B} color={YC} w={9} glow={gl} op={gl > 0 ? 1 : 0} />
            {f >= ans && <g transform={`translate(${mid[0] + 30} ${mid[1] - 52}) scale(${land})`}><Lab p={[0, 0]} t="39" size={76} color={C.green} /></g>}
          </>} />,
      )}
      <Eq y={130} start={at(scene, 0, 0.35)} tex={'DF = 16 + 20 = 36'} color={XC} size={58} />
      <Eq y={235} start={at(scene, 0, 0.7)} tex={'FB = 5 \\cdot 3 = 15'} color={YC} size={58} />
      <Eq y={340} start={at(scene, 1, 0.25)} tex={'BD^2 = 36^2 + 15^2'} color={INK} size={54} />
      <Eq y={430} start={at(scene, 1, 0.6)} tex={'= 1296 + 225 = 1521'} color={INK} size={54} />
      <Eq y={550} start={ans} tex={'BD = \\sqrt{1521} = 39'} color={C.green} size={66} />
      <Chips x={940} y={700} start={at(scene, 0, 0.8)} lit={2} litAt={ans + 4} />
      <Chime at={at(scene, 2, 0.9)} />
    </>
  );
};

// ----- solution 2: Ptolemy -----
const Sol2Rule: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const pul = (i: number) => Math.sin(Math.PI * Math.min(1, Math.max(0, (f - at(scene, 0, 0.3 + 0.12 * i)) / 22)));
  const g = Math.sin(Math.PI * Math.min(1, Math.max(0, (f - at(scene, 1, 0.1)) / 60)));
  const pr1 = ease(f, at(scene, 1, 0.45), 10), pr2 = ease(f, at(scene, 1, 0.7), 10);
  const col: Partial<Record<SegName, string>> = { AB: pr1 > 0 ? PINK : C.primary, CD: pr1 > 0 ? PINK : C.violet, BC: pr2 > 0 ? C.blue : C.primary, DA: pr2 > 0 ? C.blue : C.violet };
  const rc: Pt = [1400, 640], rw = 130, rh = 75, rr = Math.hypot(rw, rh);
  const rect = ease(f, at(scene, 2, 0.1), 14);
  return (
    <>
      {stage(<Fig pts={UP} circle={1} dots={1} pulse={{ A: pul(0), B: pul(1), C: pul(2), D: pul(3) }} letters={ALL(1)} col={col} hl={{ AB: pr1 * 0.8, CD: pr1 * 0.8, BC: pr2 * 0.8, DA: pr2 * 0.8, AC: g, BD: g }} ac={{ op: 1 }} bd={{ op: 1 }} />)}
      <Pill x={940} y={110} color={C.violet} style={fadeUp(f, at(scene, 0, 0.1))}>Ptolemy's theorem</Pill>
      <Eq y={220} start={at(scene, 1, 0.1)} tex={'AC \\cdot BD'} size={50} color={INK} />
      <Eq y={220} x={1215} start={at(scene, 1, 0.4)} tex={'= \\textcolor{#e8479b}{AB \\cdot CD} + \\textcolor{#3c83f6}{BC \\cdot DA}'} size={50} />
      {rect > 0 && (
        <>
          <Eq y={330} start={at(scene, 2, 0.35)} tex={'c \\cdot c = a \\cdot a + b \\cdot b'} size={60} color={INK} />
          <svg viewBox="0 0 1920 1080" style={{ position: 'absolute', inset: 0, width: '100%', height: '100%', opacity: rect }}>
            <circle cx={rc[0]} cy={rc[1]} r={rr} fill="none" stroke={GREY} strokeWidth={6} />
            <rect x={rc[0] - rw} y={rc[1] - rh} width={rw * 2} height={rh * 2} fill="none" stroke={INK} strokeWidth={8} />
            <line x1={rc[0] - rw} y1={rc[1] - rh} x2={rc[0] + rw} y2={rc[1] + rh} stroke={C.amber} strokeWidth={8} />
            <line x1={rc[0] + rw} y1={rc[1] - rh} x2={rc[0] - rw} y2={rc[1] + rh} stroke={C.amber} strokeWidth={8} />
            <Lab p={[rc[0], rc[1] - rh - 36]} t="a" size={56} /><Lab p={[rc[0] + rw + 36, rc[1]]} t="b" size={56} />
            <Lab p={[rc[0] - 70, rc[1] - 20]} t="c" size={56} color={XC} /><Lab p={[rc[0] + 70, rc[1] - 20]} t="c" size={56} color={XC} />
          </svg>
        </>
      )}
    </>
  );
};

const Sol2Use: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const sides = [midOf(UP, 'AB'), midOf(UP, 'BC'), midOf(UP, 'CD'), midOf(UP, 'DA')];
  const cen = avg([UP.A, UP.B, UP.C, UP.D]);
  const sp = sides.map((s) => out(s, cen, 46));
  const ac = lerp(UP.A, UP.C, 0.3);
  // token slots: "65 × BD = 25 × 63 + 60 × 16", fixed widths
  const widths = [80, 56, 110, 56, 80, 56, 80, 56, 80, 56, 80];
  const toks = ['65', '×', 'BD', '=', '25', '×', '63', '+', '60', '×', '16'];
  const xs: number[] = []; let acc = 940;
  widths.forEach((w) => { xs.push(acc + w / 2); acc += w; });
  const y = 150;
  // which side flies to which token: 65 <- AC; 25 <- AB(0); 63 <- CD(2); 60 <- BC(1); 16 <- DA(3)
  const src: Record<number, Pt> = { 0: ac, 4: sp[0], 6: sp[2], 8: sp[1], 10: sp[3] };
  const t0 = at(scene, 0, 0.3), dur = 30;
  const order = [0, 4, 6, 8, 10];
  const ac3 = ease(f, at(scene, 2, 0.2), 10);
  const done = at(scene, 2, 0.45);
  return (
    <>
      {stage(
        <>
          <Fig pts={UP} circle={1} circleOp={0.6} letters={ALL(1)} nums={[1, 1, 1, 1]} ac={{ op: 1 }} hl={{ AC: Math.sin(Math.PI * Math.min(1, Math.max(0, (f - at(scene, 0, 0.5)) / 60))) }} bd={{ op: 1 }} />
          <Lab p={[ac[0] + 44, ac[1] - 38]} t="65" size={54} color={XC} />
          {f < done ? <Lab p={[midOf(UP, 'BD')[0] + 30, midOf(UP, 'BD')[1] - 52]} t="?" size={70} color={C.red} /> : <Lab p={[midOf(UP, 'BD')[0] + 30, midOf(UP, 'BD')[1] - 52]} t="39" size={70} color={C.green} />}
        </>,
      )}
      {/* flying factors */}
      {toks.map((tk, i) => {
        const isFly = src[i] !== undefined;
        const k = isFly ? ease(f, t0 + order.indexOf(i) * 20, dur) : ease(f, t0 + 60 + i * 3, 12);
        const from = isFly ? src[i] : [xs[i], y + 40];
        const p = lerp(from as Pt, [xs[i], y + 40], k);
        const shown = isFly ? ease(f, t0 + order.indexOf(i) * 20 - 6, 6) : k;
        const bdTok = tk === 'BD' && f >= done;
        return (
          <div key={i} style={{ position: 'absolute', left: p[0] - widths[i] / 2, top: p[1] - 40, width: widths[i], textAlign: 'center', fontSize: 62, fontWeight: 900, color: bdTok ? C.green : i === 0 ? XC : INK, opacity: shown }}>{tk}</div>
        );
      })}
      <Eq y={270} start={at(scene, 1, 0.55)} tex={'= 1575 + 960 = 2535'} size={60} />
      <Eq y={390} start={at(scene, 2, 0.15)} tex={'BD = \\dfrac{2535}{65} = 39'} size={66} color={C.green} />
      <div style={{ position: 'absolute', left: 1720, top: 400, ...fadeUp(f, done) }}>
        <svg width={70} height={70} viewBox="0 0 54 54"><circle cx={27} cy={27} r={27} fill={C.primary} /><path d="M15 28 L24 37 L40 19" stroke="#fff" strokeWidth={6} fill="none" strokeLinecap="round" strokeLinejoin="round" /></svg>
      </div>
      <Card x={940} y={595} w={940} h={120} start={at(scene, 3, 0.2)}>
        <div style={{ fontSize: 54, fontWeight: 900, color: C.violet }}>4 sides + 1 diagonal → Ptolemy</div>
      </Card>
      <Chime at={at(scene, 2, 0.93)} />
      {ac3 < 0 && null}
    </>
  );
};

// ----- traps -----
const Traps: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const th = TILT * (1 - ease(f, at(scene, 1, 0.0), 40));
  const m = view(th);
  const P = quad(m), F = m(MF), G = m(MG);
  const e = ease(f, at(scene, 0, 0.3), 12), a = ease(f, at(scene, 1, 0.3), 12), d = ease(f, at(scene, 2, 0.4), 12), b = ease(f, at(scene, 3, 0.4), 12);
  const box = ease(f, at(scene, 1, 0.2), 20);
  const pulseDA = Math.sin(Math.PI * Math.min(1, Math.max(0, (f - at(scene, 2, 0.5)) / 60)));
  const l4 = ease(f, at(scene, 4, 0.1), 14), trace = ease(f, at(scene, 4, 0.2), 60);
  const cardY = [120, 248, 376, 504];
  const card = (i: number, ch: string, v: string, st: number, body: React.ReactNode, cross = 0, tag?: string) => (
    <Card x={940} y={cardY[i]} w={940} h={116} start={st} style={{ padding: '14px 30px', opacity: ease(f, st, 14) * (1 - 0.5 * cross) }}>
      <div style={{ display: 'flex', alignItems: 'center', gap: 26, height: '100%', position: 'relative' }}>
        <div style={{ background: C.red, color: '#fff', borderRadius: 16, padding: '4px 22px', fontSize: 48, fontWeight: 900 }}>{ch} · {v}</div>
        <div style={{ position: 'relative' }}>{body}</div>
        {tag && <div style={{ fontSize: 34, fontWeight: 800, color: C.muted, opacity: 1 - cross }}>{tag}</div>}
        {cross > 0 && <div style={{ position: 'absolute', right: 6, top: 4, fontSize: 80, fontWeight: 900, color: C.red, opacity: cross }}>✗</div>}
      </div>
    </Card>
  );
  const tr = (p: Pt, q: Pt, t: number): Pt => lerp(p, q, t);
  const path1 = tr(P.B, P.A, Math.min(1, trace * 2)), path2 = tr(P.A, P.D, Math.max(0, trace * 2 - 1));
  return (
    <>
      {stage(
        <>
          <Fig pts={P} circle={1} circleOp={0.5} letters={ALL(1)} bd={{ op: 1, w: 12 }} col={{ BD: e > 0 && a === 0 ? C.green : INK }} ac={{ op: e * (1 - ease(f, at(scene, 1, 0.1), 10)) }} hl={{ AC: e * (1 - ease(f, at(scene, 1, 0.1), 10)), DA: pulseDA, AB: b * 0.7, CD: b * 0.7 }} />
          <Ln a={P.B} b={P.D} color={C.green} w={12} glow={e + a > 0 ? 1 : 0} op={e > 0 ? 1 : 0} />
          <Ln a={P.A} b={F} color="#5b6478" w={6} p={box} op={0.8} /><Ln a={F} b={G} color="#5b6478" w={6} p={box} op={0.8} /><Ln a={G} b={P.C} color="#5b6478" w={6} p={box} op={0.8} />
          {a > 0 && <Ln a={P.D} b={F} color={C.red} w={10} glow={a} op={a} />}
          <Ln a={P.D} b={P.A} color={C.violet} w={12} glow={1} op={pulseDA} />
          {l4 > 0 && <><Ln a={P.B} b={path1} color={C.amber} w={10} /><Ln a={P.A} b={path2} color={C.amber} w={10} op={trace > 0.5 ? 1 : 0} /></>}
          <Lab p={[midOf(P, 'AC')[0] + 36, midOf(P, 'AC')[1] - 40]} t="65" size={54} color={C.red} op={e * (1 - ease(f, at(scene, 1, 0.1), 10))} />
          <Lab p={[F[0] + 40, F[1] + 44]} t="F" size={56} op={box} />
        </>,
      )}
      {card(0, 'E', '65', at(scene, 0, 0.1), <div style={{ fontSize: 48, fontWeight: 800, color: C.red }}>AC, not BD</div>, ease(f, at(scene, 4, 0.5), 10))}
      {card(1, 'A', '36', at(scene, 1, 0.1), <Tex tex={'DF = 16 + 20 = 36'} size={50} color={C.red} />)}
      {card(2, 'D', '52', at(scene, 2, 0.1), <Tex tex={'36 + 16 = 52'} size={50} color={C.red} />, ease(f, at(scene, 4, 0.5), 10), '16 already counted')}
      {card(3, 'B', '38', at(scene, 3, 0.1), <div style={{ position: 'relative' }}><Tex tex={'63 - 25 = 38'} size={50} color={C.red} /><div style={{ position: 'absolute', left: -6, right: -6, top: '52%', height: 7, background: C.red, borderRadius: 4, opacity: ease(f, at(scene, 3, 0.75), 10) }} /></div>)}
      <Eq y={640} start={at(scene, 4, 0.25)} tex={'25 + 16 = 41'} color={C.amber === '' ? INK : XC} size={54} />
      <Eq y={730} start={at(scene, 4, 0.55)} tex={'BD < 41'} color={C.green} size={60} />
      {void d}
    </>
  );
};

// ----- variant -----
const VarFig: React.FC<{ nums: number[]; ac?: number; q?: number; glow?: Partial<Record<SegName, number>>; marks?: number; bd?: number; pulse?: number; acq?: boolean; acDone?: number }> = ({ nums, ac = 0, glow = {}, marks = 0, bd = 0, pulse = 0, acq = false, acDone = 0 }) => (
  <>
    <Fig pts={VPTS} o={VO} r={300} circle={1} letters={ALL(1)} nums={nums} numText={['7', '15', '20', '24']} ac={{ op: ac, p: ac }} bd={{ op: bd, p: bd }} hl={glow} pulse={pulse} lo={50} marks={{ A: { op: marks }, C: { op: marks } }} />
    {acq && <Lab p={lerp(VPTS.A, VPTS.C, 0.62).map((v, i) => v + (i ? -50 : -10)) as Pt} t="?" size={64} color={C.red} op={ac} />}
    {acDone > 0 && <Lab p={lerp(VPTS.A, VPTS.C, 0.62).map((v, i) => v + (i ? -50 : -10)) as Pt} t="20" size={64} color={C.green} op={acDone} />}
  </>
);
const VCARD = 'Quadrilateral ABCD is inscribed in a circle, with AB = 7, BC = 15, CD = 20, DA = 24. What is the length of diagonal AC?';

const Variant: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const n = (k: number) => ease(f, at(scene, 0, 0.4 + 0.14 * k), 10);
  const ac = ease(f, at(scene, 1, 0.15), 24);
  const pulse = Math.sin(Math.PI * Math.min(1, Math.max(0, (f - at(scene, 1, 0.5)) / 50)));
  return (
    <>
      {stage(<VarFig nums={[n(0), n(1), n(2), n(3)]} ac={ac} acq pulse={pulse} />)}
      <Card x={940} y={150} w={940} h={300} start={4}><div style={{ fontSize: 46, fontWeight: 700, lineHeight: 1.3 }}>{VCARD}</div></Card>
    </>
  );
};

const Try2: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  return (
    <>
      {stage(<VarFig nums={[1, 1, 1, 1]} ac={1} acq />)}
      <div style={{ position: 'absolute', left: 940, top: 110, width: 940, fontSize: 40, fontWeight: 700, lineHeight: 1.3, ...fadeUp(f, 4) }}>{VCARD}</div>
      <Countdown scene={scene} seconds={5} x={1410} y={600} tick={TICK} />
    </>
  );
};

const VariantSol: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const g = (a: number, b: number) => Math.sin(Math.PI * Math.min(1, Math.max(0, (f - a) / b)));
  const g0 = g(at(scene, 0, 0.05), 120), g1 = g(at(scene, 1, 0.05), 120);
  const marksP = ease(f, at(scene, 1, 0.3), 12);
  const bd = ease(f, at(scene, 1, 0.6), 20);
  const doneAt = at(scene, 3, 0.83);
  return (
    <>
      {stage(<VarFig nums={[1, 1, 1, 1]} ac={1} acq={f < doneAt} acDone={ease(f, doneAt, 8)} glow={{ AB: g0, DA: g0, BC: g1, CD: g1 }} marks={marksP} bd={bd} />)}
      <Eq y={130} start={at(scene, 0, 0.35)} tex={'7^2 + 24^2 = 49 + 576 = 625'} color={C.primary} size={54} dimAt={at(scene, 2, 0)} />
      <Eq y={240} start={at(scene, 1, 0.3)} tex={'15^2 + 20^2 = 225 + 400 = 625'} color={C.violet} size={54} dimAt={at(scene, 2, 0)} />
      <Eq y={350} start={at(scene, 1, 0.75)} tex={'BD = \\sqrt{625} = 25'} color={INK} size={58} dimAt={at(scene, 2, 0)} />
      <Eq y={480} start={at(scene, 2, 0.4)} tex={'25 \\times AC = 7 \\times 20 + 15 \\times 24'} size={54} dimAt={at(scene, 3, 0)} />
      <Eq y={590} start={at(scene, 3, 0.1)} tex={'= 140 + 360 = 500'} size={54} />
      <Eq y={700} start={doneAt} tex={'AC = \\dfrac{500}{25} = 20'} color={C.green} size={66} />
      <Chime at={at(scene, 3, 0.93)} />
    </>
  );
};

const Recap: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const m = view(0, 8, 476, 470);
  const P = quad(m), F = m(MF), G = m(MG);
  const pul = Math.sin(Math.PI * Math.min(1, Math.max(0, (f - at(scene, 0, 0.5)) / 60)));
  const mk = ease(f, at(scene, 1, 0.1), 12);
  const bx = ease(f, at(scene, 1, 0.35), 16), ci = ease(f, at(scene, 1, 0.6), 24);
  const out2 = fadeTo(f, at(scene, 2, 0.05), 0, 12);
  return (
    <>
      <div style={{ opacity: out2 }}>
        {stage(
          <>
            <Fig pts={P} o={[476, 470]} r={32.5 * 8} circle={ci} dots={1} pulse={{ B: pul, D: pul }} letters={ALL(1)} nums={[1, 1, 1, 1]} ac={{ op: ci }} bd={{ op: ci, w: 9 }} marks={{ B: { op: mk }, D: { op: mk } }} />
            <Ln a={P.A} b={F} color="#5b6478" w={6} p={bx} /><Ln a={F} b={G} color="#5b6478" w={6} p={bx} /><Ln a={G} b={P.C} color="#5b6478" w={6} p={bx} />
          </>,
        )}
        <Eq y={200} start={at(scene, 0, 0.1)} tex={'25^2 + 60^2 = 63^2 + 16^2'} size={64} color={C.primary} />
        <div style={{ position: 'absolute', left: 940, top: 360, fontSize: 54, fontWeight: 800, color: C.violet, ...fadeUp(f, at(scene, 1, 0.1)) }}>equal totals → right angles</div>
        <div style={{ position: 'absolute', left: 940, top: 470, fontSize: 54, fontWeight: 800, color: INK, ...fadeUp(f, at(scene, 1, 0.5)) }}>then a box or Ptolemy</div>
      </div>
      <SignOff start={at(scene, 2, 0.1)} text="Keep that pencil moving!" />
    </>
  );
};

const SCENES: Record<string, SceneComponent> = {
  intro: Intro,
  question: Question,
  asked: Asked,
  try1: makePause('AB = 25, BC = 60, CD = 63, DA = 16. How long is BD?', false),
  'key-squares': KeySquares,
  'key-seesaw': KeySeesaw,
  'sol1-box': Sol1Box,
  'sol1-twins': Sol1Twins,
  'sol1-solve': Sol1Solve,
  'sol1-finish': Sol1Finish,
  'sol2-rule': Sol2Rule,
  'sol2-use': Sol2Use,
  traps: Traps,
  variant: Variant,
  try2: Try2,
  'variant-sol': VariantSol,
  recap: Recap,
};

export const Video: React.FC<{ timeline: Timeline | null }> = ({ timeline }) =>
  timeline ? <Explainer timeline={timeline} scenes={SCENES} badge="AMC 10-style · Level 4" /> : null;

// YouTube thumbnail (`2026-12-25-four-hinged-sticks-thumb`): the four sticks on a circle, BD with a big "?", no letters, no AC, no answer.
export const Thumb: React.FC = () => {
  const m = view(TILT, 8.3, 330, 330);
  const P = quad(m);
  const cen = avg([P.A, P.B, P.C, P.D]);
  const mid = midOf(P, 'BD');
  return (
    <ThumbFrame chip="AMC 10 Practice" lines={['How far', <span style={{ color: C.red }}>across?</span>]}>
      <svg viewBox="0 0 680 660" style={{ width: '100%', height: '100%' }}>
        <Fig pts={P} o={[330, 330]} r={32.5 * 8.3} circle={1} sw={16} bd={{ op: 1, w: 18 }} nums={[1, 1, 1, 1]} ls={58} />
        <circle cx={mid[0]} cy={mid[1]} r={46} fill="#fff" stroke={C.red} strokeWidth={6} />
        <Lab p={mid} t="?" size={78} color={C.red} />
        {void cen}
      </svg>
    </ThumbFrame>
  );
};
void clamp; void pop; void Pill; void Poly;
