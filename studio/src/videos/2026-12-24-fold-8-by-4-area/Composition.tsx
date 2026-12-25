import { Audio, Sequence, staticFile, useCurrentFrame } from 'remotion';
import { ease, fadeUp, pop } from '../../lib/anim';
import { Explainer, at, type Scene, type SceneComponent, type Timeline } from '../../lib/Explainer';
import { Countdown } from '../../lib/PauseCard';
import { SignOff } from '../../lib/Brand';
import { Tex } from '../../lib/Tex';
import { Confetti, Mark } from '../../lib/ui';
import { Stage, type Pt } from '../../lib/grid';
import { NUNITO } from '../../lib/fonts';
import { C } from '../../lib/theme';
import { ThumbFrame } from '../../lib/Thumb';
import WORDS from './words.json';

export const SLUG = '2026-12-24-fold-8-by-4-area';
const CHIME = staticFile(`${SLUG}/sfx/fs-541985.mp3`); // Freesound CC0, see sfx/FREESOUND-CREDITS.md
const TICK = staticFile(`${SLUG}/sfx/fs-668355.mp3`);
const T_ = String.raw;
const INF = 1e9;

// ---------- word timing ----------
type Words = Record<string, [string, number][]>;
const WS = (s: Scene, i: number): [string, number][] =>
  (WORDS as unknown as Words)[`${s.id}:${i}`].flatMap(([w, f]) => w.split('-').map((p): [string, number] => [p, f]));
/** Scene-relative frame of word number `skip` of a spoken phrase in line i (nth = which occurrence). */
const wf = (s: Scene, i: number, phrase: string, skip = 0, nth = 0) => {
  const ws = WS(s, i);
  const toks = phrase.toLowerCase().split(/[^a-z0-9']+/).filter(Boolean);
  let seen = 0;
  for (let k = 0; k + toks.length <= ws.length; k++) {
    if (toks.every((t, j) => ws[k + j][0] === t)) {
      if (seen++ < nth) continue;
      return s.lines[i].from + ws[k + skip][1];
    }
  }
  throw new Error(`phrase "${phrase}" not in line ${i} of ${s.id}`);
};

// ---------- geometry: maths coordinates, y up ----------
type Mp = (x: number, y: number) => Pt;
const mkMap = (ox: number, oy: number, k: number): Mp => (x, y) => [ox + k * x, oy - k * y];
type Dims = { W: number; H: number; E: Pt; F: Pt; Dp: Pt };
const MAIN: Dims = { W: 8, H: 4, E: [5, 0], F: [3, 4], Dp: [4.8, 6.4] };
const VAR: Dims = { W: 18, H: 6, E: [10, 0], F: [8, 6], Dp: [14.4, 10.8] };
const M0 = mkMap(110, 740, 80);
const MV = mkMap(90, 760, 44);
const PA = 900;
const PV = 1030;

const lerp = (a: Pt, b: Pt, t: number): Pt => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t];
const mid = (a: Pt, b: Pt): Pt => lerp(a, b, 0.5);
const add = (p: Pt, x: number, y: number): Pt => [p[0] + x, p[1] + y];
const unit = (p: Pt, q: Pt): Pt => {
  const l = Math.hypot(q[0] - p[0], q[1] - p[1]);
  return [(q[0] - p[0]) / l, (q[1] - p[1]) / l];
};
const dpath = (pts: Pt[]) => `M ${pts.map((q) => q.join(' ')).join(' L ')} Z`;
const pulse = (f: number, s: number, d = 30) => {
  const t = (f - s) / d;
  return t < 0 || t > 1 ? 0 : Math.sin(Math.PI * t);
};
/** 0..1 window [a, b). */
const win = (f: number, a: number, b = INF) => (f < a ? 0 : ease(f, a, 8) * (b >= INF ? 1 : 1 - ease(f, b - 8, 8)));

// ---------- SVG helpers ----------
const Label: React.FC<{ p: Pt; text: string; color?: string; size?: number; o?: number }> = ({ p, text, color = C.ink, size = 52, o = 1 }) =>
  o <= 0 ? null : (
    <text x={p[0]} y={p[1]} fill={color} opacity={o} fontFamily={NUNITO} fontWeight={900} fontSize={Math.max(48, size)} textAnchor="middle" dominantBaseline="middle" paintOrder="stroke" stroke={C.bg} strokeWidth={9}>
      {text}
    </text>
  );
const Seg: React.FC<{ a: Pt; b: Pt; color: string; w?: number; o?: number; p?: number; dashed?: boolean }> = ({ a, b, color, w = 9, o = 1, p = 1, dashed }) =>
  o <= 0 || p <= 0 ? null : <line x1={a[0]} y1={a[1]} x2={a[0] + (b[0] - a[0]) * p} y2={a[1] + (b[1] - a[1]) * p} stroke={color} strokeWidth={w} opacity={o} strokeLinecap="round" strokeDasharray={dashed ? '16 12' : undefined} />;
const Fill: React.FC<{ pts: Pt[]; color: string; o: number; stroke?: string }> = ({ pts, color, o, stroke }) =>
  o <= 0 ? null : (
    <g>
      <path d={dpath(pts)} fill={color} fillOpacity={o} />
      {stroke && <path d={dpath(pts)} fill="none" stroke={stroke} strokeWidth={7} strokeLinejoin="round" opacity={Math.min(1, o * 4)} />}
    </g>
  );
const Ticks: React.FC<{ a: Pt; b: Pt; color: string; o?: number }> = ({ a, b, color, o = 1 }) => {
  if (o <= 0) return null;
  const u = unit(a, b);
  const c = mid(a, b);
  return (
    <g stroke={color} strokeWidth={7} strokeLinecap="round" opacity={o}>
      {[-8, 8].map((d) => {
        const p = add(c, u[0] * d, u[1] * d);
        return <line key={d} x1={p[0] + u[1] * 15} y1={p[1] - u[0] * 15} x2={p[0] - u[1] * 15} y2={p[1] + u[0] * 15} />;
      })}
    </g>
  );
};
const RightMark: React.FC<{ p: Pt; a: Pt; b: Pt; o?: number; size?: number }> = ({ p, a, b, o = 1, size = 30 }) => {
  if (o <= 0) return null;
  const u = unit(p, a);
  const v = unit(p, b);
  return <path d={`M ${add(p, size * u[0], size * u[1]).join(' ')} L ${add(p, size * (u[0] + v[0]), size * (u[1] + v[1])).join(' ')} L ${add(p, size * v[0], size * v[1]).join(' ')}`} fill="none" stroke={C.ink} strokeWidth={6} opacity={o} />;
};
/** Bracket under a stretch of the bottom edge. */
const Brace: React.FC<{ a: Pt; b: Pt; label: string; color: string; o?: number }> = ({ a, b, label, color, o = 1 }) =>
  o <= 0 ? null : (
    <g opacity={o}>
      <path d={`M ${a[0] + 4} ${a[1] + 20} L ${a[0] + 4} ${a[1] + 36} L ${b[0] - 4} ${b[1] + 36} L ${b[0] - 4} ${b[1] + 20}`} stroke={color} strokeWidth={6} fill="none" strokeLinecap="round" strokeLinejoin="round" />
      <Label p={[(a[0] + b[0]) / 2, a[1] + 78]} text={label} color={color} size={54} />
    </g>
  );

/** The flat sheet as shown before the pause: deliberately NOT to scale (no crease, no folded outline). */
const Flat: React.FC<{ x: number; y: number; w: number; h: number; wl?: string; hl?: string; wo?: number; ho?: number; arrow?: number; lift?: number; size?: number; children?: React.ReactNode }> = ({
  x, y, w, h, wl = '8', hl = '4', wo = 1, ho = 1, arrow = 0, lift = 0, size = 52, children,
}) => {
  const A: Pt = [x, y], B: Pt = [x + w, y], Cc: Pt = [x + w, y - h], D: Pt = [x, y - h];
  const a = add(A, 40, -36), b = add(Cc, -44, 30), ctrl: Pt = [x + w * 0.22, y - h * 0.95];
  const u = unit(ctrl, b);
  const head = (s: number): string => {
    const r = ((180 + s) * Math.PI) / 180;
    return `${b[0] + 34 * (u[0] * Math.cos(r) - u[1] * Math.sin(r))} ${b[1] + 34 * (u[0] * Math.sin(r) + u[1] * Math.cos(r))}`;
  };
  const l = 46 * lift;
  return (
    <g>
      <path d={dpath([A, B, Cc, D])} fill={C.card} stroke={C.ink} strokeWidth={8} strokeLinejoin="round" />
      {lift > 0 && <path d={`M ${x} ${y - l} Q ${x + l * 1.1} ${y - l * 1.1} ${x + l} ${y} Z`} fill={C.primarySoft} stroke={C.primary} strokeWidth={6} strokeLinejoin="round" />}
      {arrow > 0 && (
        <g stroke={C.primary} strokeWidth={9} fill="none" strokeLinecap="round" strokeLinejoin="round">
          <path d={`M ${a.join(' ')} Q ${ctrl.join(' ')} ${b.join(' ')}`} pathLength={1} strokeDasharray={1} strokeDashoffset={1 - arrow} />
          {arrow > 0.95 && <path d={`M ${head(28)} L ${b.join(' ')} L ${head(-28)}`} />}
        </g>
      )}
      {children}
      <Label p={[x + w / 2, y + 48]} text={wl} o={wo} size={size} />
      <Label p={[x + w + 46, y - h / 2]} text={hl} o={ho} size={size} />
      <Label p={add(A, -34, 34)} text="A" size={size} />
      <Label p={add(B, 36, 34)} text="B" size={size} />
      <Label p={add(Cc, 36, -28)} text="C" size={size} />
      <Label p={add(D, -36, -28)} text="D" size={size} />
    </g>
  );
};

/** The true-to-scale sheet; fold 0 = flat, 1 = A on C. */
const Paper: React.FC<{ m: Mp; d?: Dims; fold?: number; crease?: number; e?: number; f?: number; under?: React.ReactNode; children?: React.ReactNode }> = ({
  m, d = MAIN, fold = 0, crease = 0, e = 0, f = 0, under, children,
}) => {
  const A = m(0, 0), B = m(d.W, 0), Cc = m(d.W, d.H), D = m(0, d.H), E = m(...d.E), F = m(...d.F), Dp = m(...d.Dp);
  const Ap = lerp(A, Cc, fold);
  const Dt = lerp(D, Dp, fold);
  return (
    <g>
      <path d={dpath(fold > 0 ? [E, B, Cc, F] : [A, B, Cc, D])} fill={C.card} stroke={C.ink} strokeWidth={8} strokeLinejoin="round" />
      {fold > 0 && (
        <>
          <path d={dpath([A, E, F, D])} fill={C.bg} stroke={C.muted} strokeWidth={5} strokeDasharray="12 10" />
          <path d={dpath([Ap, E, F, Dt])} fill={C.blue} fillOpacity={0.2} stroke={C.blue} strokeWidth={8} strokeLinejoin="round" />
        </>
      )}
      {under}
      <Seg a={E} b={F} color={C.primary} w={9} p={crease} dashed />
      {children}
      <Label p={add(A, -34, 34)} text="A" o={1 - Math.min(1, fold * 3)} />
      <Label p={add(B, 30, 36)} text="B" />
      <Label p={add(Cc, 38, -24)} text="C" />
      <Label p={fold > 0.5 ? add(Dt, 4, -40) : add(Dt, -36, -28)} text="D" />
      <Label p={add(E, 0, 44)} text="E" o={e} color={C.primary} />
      <Label p={add(F, -10, -38)} text="F" o={f} color={C.primary} />
    </g>
  );
};

// ---------- HTML helpers ----------
/** KaTeX parts on one baseline, each fading in when spoken. */
const Eq: React.FC<{ y: number; x?: number; parts: [string, number][]; size?: number; color?: string; end?: number }> = ({ y, x = PA, parts, size = 58, color = C.ink, end = INF }) => {
  const f = useCurrentFrame();
  if (f < parts[0][1] || f >= end) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, display: 'flex', gap: 14, alignItems: 'center', whiteSpace: 'nowrap', opacity: win(f, parts[0][1], end) }}>
      {parts.map(([t, s], i) => (
        <span key={i} style={{ opacity: ease(f, s, 8), display: 'inline-block', transform: `translateY(${(1 - ease(f, s, 10)) * 14}px)` }}>
          <Tex tex={t} size={size} color={color} />
        </span>
      ))}
    </div>
  );
};
const Chip: React.FC<{ x: number; y: number; start: number; end?: number; color: string; size?: number; soft?: boolean; children: React.ReactNode }> = ({ x, y, start, end = INF, color, size = 50, soft, children }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, transform: `scale(${pop(f, start)})`, transformOrigin: '0 50%', opacity: win(f, start, end), whiteSpace: 'nowrap', background: soft ? '#fff' : color, color: soft ? color : '#fff', border: `4px solid ${color}`, borderRadius: 999, padding: '8px 30px', fontSize: Math.max(48, size), fontWeight: 900, boxShadow: '0 4px 14px rgba(30,40,80,0.1)' }}>
      {children}
    </div>
  );
};
const Badge: React.FC<{ x: number; y: number; w?: number; text: string; start: number }> = ({ x, y, w = 420, text, start }) => {
  const f = useCurrentFrame();
  if (f < start) return null;
  return (
    <>
      <Sequence from={start} durationInFrames={60} layout="none">
        <Audio src={CHIME} volume={0.3} />
      </Sequence>
      <div style={{ position: 'absolute', left: x - w / 2, top: y - 70, width: w, height: 140, borderRadius: 70, background: C.green, color: '#fff', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 84, fontWeight: 900, whiteSpace: 'pre', transform: `scale(${pop(f, start)})`, boxShadow: '0 16px 40px rgba(33,196,93,0.35)' }}>{text}</div>
    </>
  );
};
/** Red trap header: the wrong chip, struck. */
const Trap: React.FC<{ letter: string; value: string; start: number; end?: number; cross: number }> = ({ letter, value, start, end = INF, cross }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  return (
    <div style={{ position: 'absolute', left: PA, top: 150, display: 'flex', alignItems: 'center', gap: 28, opacity: win(f, start, end) }}>
      <div style={{ background: C.red, color: '#fff', borderRadius: 999, padding: '10px 40px', fontSize: 62, fontWeight: 900, whiteSpace: 'pre' }}>{letter}   {value}</div>
      <svg width={70} height={70} viewBox="0 0 64 64" style={{ opacity: ease(f, cross, 8) }}>
        <path d="M10 10 L54 54 M54 10 L10 54" stroke={C.red} strokeWidth={13} strokeLinecap="round" />
      </svg>
    </div>
  );
};

// ---------- question card ----------
const QCard: React.FC<{ x: number; y: number; w: number; size?: number; m?: number[] }> = ({ x, y, w, size = 48, m = [] }) => {
  const f = useCurrentFrame();
  const mk = (i: number, c: React.ReactNode) => (m[i] === undefined ? <span>{c}</span> : <Mark on={m[i]}>{c}</Mark>);
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, boxSizing: 'border-box', background: C.card, borderRadius: 30, padding: '20px 40px', fontSize: size, fontWeight: 700, lineHeight: 1.38, boxShadow: '0 8px 30px rgba(30,40,80,0.07)', ...fadeUp(f, 0) }}>
      Rectangle ABCD has {mk(0, 'AB = 8')} and {mk(1, <span style={{ whiteSpace: 'nowrap' }}>BC = 4</span>)}. It is folded so that {mk(2, 'corner A lands exactly on corner C')}. {mk(3, 'What is the area of the folded shape?')}
    </div>
  );
};
const VALUES = ['10', '12', '16', '22', '32'];
const Choice: React.FC<{ i: number; hot: number }> = ({ i, hot }) => (
  <div style={{ whiteSpace: 'nowrap', background: hot > 0.05 ? C.primarySoft : C.card, border: `4px solid ${hot > 0.05 ? C.primary : 'transparent'}`, borderRadius: 18, padding: '2px 22px', fontSize: 52, fontWeight: 900, boxShadow: '0 4px 14px rgba(30,40,80,0.08)', transform: `scale(${1 + 0.1 * hot})` }}>
    <span style={{ color: C.violet, fontSize: 48, marginRight: 14 }}>{'ABCDE'[i]}</span>{VALUES[i]}
  </div>
);
/** asked + try1: question on top, flat figure lower left, choices stacked beside it. */
const Card: React.FC = () => {
  const f = useCurrentFrame();
  return (
    <>
      <QCard x={60} y={140} w={1240} />
      <Stage>
        <Flat x={120} y={762} w={480} h={276} arrow={1} />
      </Stage>
      <div style={{ position: 'absolute', left: 860, top: 400, display: 'flex', flexDirection: 'column', gap: 6, ...fadeUp(f, 0) }}>
        {VALUES.map((v, i) => <Choice key={v} i={i} hot={0} />)}
      </div>
    </>
  );
};

// ---------- scenes ----------
const Intro: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const tC = wf(scene, 0, 'corner onto corner');
  const tH = wf(scene, 0, 'how much');
  return (
    <>
      <Stage>
        <Flat x={560} y={690} w={800} h={460} wo={0} ho={0} arrow={ease(f, tC, 24)} lift={ease(f, 8, 16)} size={60} />
      </Stage>
      <div style={{ position: 'absolute', left: 0, width: 1920, top: 760, textAlign: 'center', fontSize: 68, fontWeight: 900, ...fadeUp(f, tH) }}>How much table does it cover?</div>
    </>
  );
};

const Question: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const t8 = wf(scene, 1, 'eight');
  const t4 = wf(scene, 1, 'four');
  const tFold = wf(scene, 2, 'folded');
  const tQ = wf(scene, 3, 'what is');
  const tCh = wf(scene, 3, 'here are');
  return (
    <>
      <Stage>
        <Flat x={110} y={740} w={640} h={368} wo={ease(f, t8, 8)} ho={ease(f, t4, 8)} arrow={ease(f, tFold, 30)} />
      </Stage>
      <QCard x={880} y={170} w={1000} size={52} m={[t8, t4, tFold, tQ]} />
      <div style={{ position: 'absolute', left: 880, top: 660, display: 'flex', gap: 14, ...fadeUp(f, 2) }}>
        {VALUES.map((v, i) => <Choice key={v} i={i} hot={pulse(f, tCh + i * 6, 20)} />)}
      </div>
    </>
  );
};

const Asked: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const tSee = wf(scene, 0, 'see');
  const L2 = at(scene, 1);
  const tOnce = wf(scene, 1, 'once');
  return (
    <>
      <Card />
      <Stage>
        <g opacity={win(f, tSee)}>
          <path d="M 1430 210 Q 1570 100 1710 210 Q 1570 320 1430 210 Z" fill={C.card} stroke={C.violet} strokeWidth={10} strokeLinejoin="round" />
          <circle cx={1570} cy={210} r={38} fill={C.violet} />
          <Seg a={[1570, 290]} b={[1570, 350]} color={C.violet} />
          <path d="M 1545 328 L 1570 354 L 1595 328" fill="none" stroke={C.violet} strokeWidth={9} strokeLinecap="round" />
        </g>
        <g opacity={win(f, L2)}>
          <rect x={1430} y={500} width={200} height={140} rx={8} fill={C.blue} fillOpacity={0.3} stroke={C.blue} strokeWidth={7} />
          <rect x={1520} y={560} width={200} height={140} rx={8} fill={C.blue} fillOpacity={0.3} stroke={C.blue} strokeWidth={7} />
          <rect x={1520} y={560} width={110} height={80} fill={C.violet} fillOpacity={0.5} />
        </g>
      </Stage>
      <Chip x={1380} y={380} start={tSee} color={C.violet} soft>seen from above</Chip>
      <Chip x={1390} y={740} start={tOnce} color={C.violet}>counts once</Chip>
    </>
  );
};

const Try1: SceneComponent = ({ scene }) => (
  <>
    <Card />
    <Countdown scene={scene} seconds={5} x={1600} y={520} tick={TICK} />
  </>
);

const Sol1: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const A = M0(0, 0), B = M0(8, 0), Cc = M0(8, 4), E = M0(5, 0), F = M0(3, 4), X = M0(3.4, 3.2);
  const tX = wf(scene, 0, 'points on the crease');
  const tA = wf(scene, 0, 'from a');
  const tC = wf(scene, 0, 'from c');
  const tCr = wf(scene, 0, 'crease');
  const tE = wf(scene, 1, 'call it e', 2);
  const tAE = wf(scene, 1, 'call a e x', 3);
  const tEC = wf(scene, 2, 'e c is x');
  const tEB = wf(scene, 2, 'e b is');
  const tTri = wf(scene, 3, 'triangle');
  const tRt = wf(scene, 3, 'right angle');
  const tL1 = wf(scene, 3, 'eight minus x');
  const tL2 = wf(scene, 3, 'and four', 1);
  const xo = win(f, tX, at(scene, 1));
  return (
    <>
      <Stage>
        <Paper m={M0} crease={ease(f, tCr, 16)} e={win(f, tE)}>
          <Fill pts={[E, B, Cc]} color={C.primary} o={0.18 * win(f, tTri)} />
          <Seg a={X} b={A} color={C.violet} o={win(f, tA, at(scene, 1))} />
          <Seg a={X} b={Cc} color={C.violet} o={win(f, tC, at(scene, 1))} />
          <Ticks a={X} b={A} color={C.violet} o={win(f, tA, at(scene, 1))} />
          <Ticks a={X} b={Cc} color={C.violet} o={win(f, tC, at(scene, 1))} />
          {xo > 0 && <circle cx={X[0]} cy={X[1]} r={13} fill={C.primary} opacity={xo} />}
          <Seg a={E} b={Cc} color={C.violet} p={ease(f, tEC, 16)} />
          <RightMark p={B} a={E} b={Cc} o={win(f, tRt)} />
          <Brace a={A} b={E} label="x" color={C.primary} o={win(f, tAE)} />
          <Brace a={E} b={B} label="8−x" color={C.amber} o={win(f, tEB)} />
          <Label p={add(mid(E, Cc), -44, -10)} text="x" color={C.violet} o={win(f, tEC)} />
          <Seg a={E} b={B} color={C.amber} w={16} o={pulse(f, tL1, 36)} />
          <Seg a={B} b={Cc} color={C.amber} w={16} o={pulse(f, tL2, 36)} />
          <Label p={add(M0(4, 0), 0, 48)} text="8" o={1 - ease(f, tAE - 9, 8)} />
          <Label p={add(M0(8, 2), 46, 0)} text="4" />
        </Paper>
      </Stage>
      <Eq y={170} parts={[[T_`AE = x`, tAE]]} color={C.primary} />
      <Eq y={270} parts={[[T_`EC = x`, tEC]]} color={C.violet} />
      <Eq y={370} parts={[[T_`EB = 8 - x`, tEB]]} />
      <Eq y={520} size={66} parts={[[T_`(8 - x)^2`, wf(scene, 4, 'eight minus x')], [T_`+\;4^2`, wf(scene, 4, 'plus four')], [T_`=x^2`, wf(scene, 4, 'equals')]]} />
    </>
  );
};

/** Flat sheet with the solution-1 marks (AE, EC either "x" or 5). */
const Sol1Paper: React.FC<{ five: boolean; children?: React.ReactNode }> = ({ five, children }) => {
  const A = M0(0, 0), B = M0(8, 0), Cc = M0(8, 4), E = M0(5, 0);
  return (
    <Paper m={M0} crease={1} e={1}>
      <Fill pts={[E, B, Cc]} color={C.primary} o={0.18} />
      <Seg a={E} b={Cc} color={C.violet} />
      <RightMark p={B} a={E} b={Cc} />
      <Brace a={A} b={E} label={five ? '5' : 'x'} color={C.primary} />
      <Brace a={E} b={B} label="8−x" color={C.amber} />
      <Label p={add(mid(E, Cc), -44, -10)} text={five ? '5' : 'x'} color={C.violet} />
      <Label p={add(M0(8, 2), 46, 0)} text="4" />
      {children}
    </Paper>
  );
};

const Sol1b: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L2 = at(scene, 2);
  const t5 = wf(scene, 2, 'x is five', 2);
  const tCan = wf(scene, 1, 'cancels');
  return (
    <>
      <Stage>
        <Sol1Paper five={f >= t5} />
      </Stage>
      <Eq y={170} end={L2} parts={[[T_`(8 - x)^2 =`, wf(scene, 0, 'eight minus x')], [T_`64`, wf(scene, 0, 'sixty four')], [T_`-\,16x`, wf(scene, 0, 'minus sixteen')], [T_`+\,x^2`, wf(scene, 0, 'plus x')]]} />
      <Eq y={290} end={L2} parts={[[T_`4^2 = 16`, wf(scene, 1, 'sixteen')]]} />
      <Eq y={420} end={tCan} parts={[[T_`64 - 16x + x^2 + 16 = x^2`, wf(scene, 1, 'x squared sits')]]} />
      <Eq y={420} end={L2} color={C.red} parts={[[T_`64 - 16x + \cancel{x^2} + 16 = \cancel{x^2}`, tCan]]} />
      <Eq y={540} end={L2} parts={[[T_`64 - 16x + 16 = 0`, tCan + 8]]} />
      <Eq y={170} parts={[[T_`64 - 16x + 16 = 0`, L2]]} />
      <Eq y={310} size={66} parts={[[T_`16x =`, wf(scene, 2, 'sixteen x is')], [T_`64`, wf(scene, 2, 'sixty four')], [T_`+\,16`, wf(scene, 2, 'plus sixteen')], [T_`= 80`, wf(scene, 2, 'eighty')]]} />
      <Eq y={450} size={80} color={C.primary} parts={[[T_`x = 5`, t5]]} />
    </>
  );
};

const Sol1c: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const A = M0(0, 0), B = M0(8, 0), Cc = M0(8, 4), E = M0(5, 0), F = M0(3, 4), Mc = M0(4, 2);
  const tF = wf(scene, 0, 'end f', 1);
  const tSpin = wf(scene, 0, 'spin');
  const tDone = wf(scene, 1, 'lands right back');
  const t5 = wf(scene, 1, 'five');
  const L2 = at(scene, 2);
  const tFold = wf(scene, 2, 'fold');
  const tTri = wf(scene, 2, 'triangle');
  const tDbl = wf(scene, 2, 'doubled');
  const tH = wf(scene, 3, 'height');
  const t4 = wf(scene, 3, "paper's four", 1);
  const tAway = wf(scene, 4, 'take it away');
  const t22 = wf(scene, 5, 'twenty two');
  const tD = wf(scene, 5, 'is d', 1);
  const spin = 180 * ease(f, tSpin, Math.max(30, tDone - tSpin));
  const shr = 1 - 0.25 * Math.sin((Math.PI * spin) / 180) ** 2;
  const ghost = win(f, tSpin, L2);
  const fold = ease(f, tFold, 36);
  const before = f < tFold;
  return (
    <>
      <Stage>
        <Paper m={M0} fold={fold} crease={1} e={1} f={win(f, tF)}>
          {before && (
            <>
              <Brace a={A} b={E} label="5" color={C.primary} />
              <Brace a={E} b={B} label="8−x" color={C.amber} />
            </>
          )}
          <Fill pts={[E, Cc, F]} color={C.violet} o={0.3 * win(f, tTri)} stroke={C.violet} />
          {ghost > 0 && (
            <g opacity={0.75 * ghost} stroke={C.violet} strokeWidth={8} fill="none" transform={`translate(${Mc[0]} ${Mc[1]}) rotate(${spin}) scale(${shr}) translate(${-Mc[0]} ${-Mc[1]})`}>
              <path d={dpath([A, B, Cc, M0(0, 4)])} />
              <line x1={E[0]} y1={E[1]} x2={F[0]} y2={F[1]} strokeDasharray="14 10" />
              <line x1={A[0]} y1={A[1]} x2={E[0]} y2={E[1]} stroke={C.primary} strokeWidth={18} />
            </g>
          )}
          <Seg a={F} b={Cc} color={C.primary} w={14} o={win(f, t5)} />
          <Label p={f < tFold ? add(M0(5.5, 4), 0, -46) : add(M0(4.1, 4), 0, 40)} text="5" color={C.primary} o={win(f, t5)} size={58} />
          <Label p={M0(5.35, 2.35)} text="2 layers" color={C.violet} o={win(f, tDbl, at(scene, 3))} />
          <Seg a={M0(5, 4)} b={E} color={C.ink} dashed w={7} p={ease(f, tH, 14)} />
          <RightMark p={M0(5, 4)} a={E} b={Cc} o={win(f, tH)} size={24} />
          <Label p={M0(5.45, 1.9)} text="4" o={win(f, t4)} size={58} />
          <Label p={add(M0(8, 2), 46, 0)} text="4" />
          <Label p={add(M0(4, 0), 0, 70)} text="8" o={win(f, wf(scene, 4, 'eight'))} />
        </Paper>
      </Stage>
      <Eq y={170} end={t5} parts={[[T_`AE = 5`, 0]]} color={C.primary} />
      <Eq y={170} end={wf(scene, 3, 'half')} parts={[[T_`CF = AE = 5`, t5]]} color={C.primary} />
      <Eq y={170} parts={[[T_`\dfrac12`, wf(scene, 3, 'half')], [T_`\times 5`, wf(scene, 3, 'of five', 1)], [T_`\times 4`, wf(scene, 3, 'times four', 1)], [T_`= 10`, wf(scene, 3, 'is ten', 1)]]} />
      <Eq y={350} parts={[[T_`8 \times 4 = 32`, wf(scene, 4, 'thirty two')]]} />
      <Eq y={470} size={70} parts={[[T_`32 - 10`, tAway], [T_`= 22`, t22]]} />
      <Confetti x={1350} y={680} start={tD} seed={21} />
      <Badge x={1350} y={680} text="D   22" start={tD} />
    </>
  );
};

// ---------- the folded shape as three triangles ----------
const Tri3: React.FC<{ sep?: number; o1?: number; o2?: number; o3?: number; children?: React.ReactNode }> = ({ sep = 0, o1 = 0.25, o2 = 0.3, o3 = 0.35, children }) => {
  const B = M0(8, 0), Cc = M0(8, 4), E = M0(5, 0), F = M0(3, 4), Dp = M0(4.8, 6.4);
  const mv = (pts: Pt[], x: number, y: number) => pts.map((p) => add(p, x * sep, y * sep));
  return (
    <Paper m={M0} fold={1} crease={1} e={1} f={1}>
      {sep > 0 && <path d={dpath([E, B, Cc, Dp, F])} fill={C.bg} stroke={C.bg} strokeWidth={16} strokeLinejoin="round" opacity={sep} />}
      <Fill pts={mv([E, B, Cc], 16, 0)} color={C.primary} o={o1} stroke={C.primary} />
      <Fill pts={mv([E, Cc, F], -18, 0)} color={C.violet} o={o2} stroke={C.violet} />
      <Fill pts={mv([Cc, Dp, F], 0, -18)} color={C.amber} o={o3} stroke={C.amber} />
      {children}
    </Paper>
  );
};

const Sol2: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L = Array.from({ length: 10 }, (_, i) => at(scene, i));
  const A = M0(0, 0), B = M0(8, 0), Cc = M0(8, 4), D = M0(0, 4), E = M0(5, 0), F = M0(3, 4), Dp = M0(4.8, 6.4);
  const t3 = wf(scene, 0, 'three triangles');
  const sep = ease(f, t3, 14) * (1 - ease(f, L[1] - 14, 14));
  const tEq = wf(scene, 1, 'e c equals e a');
  const tSum = wf(scene, 1, 'so e b plus');
  const tLeg = wf(scene, 2, 'one leg is four', 3);
  const tT = wf(scene, 2, 'try three');
  const t3b = wf(scene, 2, 'try three', 1);
  const t5 = wf(scene, 2, 'five');
  const tFit = wf(scene, 2, 'fits');
  const t6a = wf(scene, 4, 'is six', 1);
  const tD = wf(scene, 5, 'corner d');
  const tRt = wf(scene, 5, 'right angle');
  const t4b = wf(scene, 6, 'four');
  const t3c = wf(scene, 6, 'three');
  const t6b = wf(scene, 6, 'six');
  const t10 = wf(scene, 7, 'ten');
  const fly = ease(f, tD, 30);
  const hi = (a: number, b: number) => (f >= a && f < b ? 1 : 0);
  // which triangle is in focus
  const one = hi(L[1], L[5]), two = hi(L[5], L[7]), three = hi(L[7], L[8]);
  const any = one + two + three;
  const op = (on: number) => (any ? (on ? 0.4 : 0.07) : 0.3);
  return (
    <>
      <Stage>
        <Tri3 sep={sep} o1={op(one)} o2={op(three)} o3={op(two)}>
          <Seg a={A} b={E} color={C.amber} w={14} o={win(f, tEq, L[2])} />
          <Seg a={E} b={Cc} color={C.amber} w={14} o={win(f, tEq, L[2])} />
          <Ticks a={A} b={E} color={C.ink} o={win(f, tEq, L[2])} />
          <Ticks a={E} b={Cc} color={C.ink} o={win(f, tEq, L[2])} />
          <RightMark p={B} a={E} b={Cc} o={win(f, L[1], L[5])} />
          <Label p={add(A, -34, 34)} text="A" color={C.muted} o={win(f, L[1], L[2])} />
          <Label p={add(M0(8, 2), 46, 0)} text="4" o={win(f, tLeg)} />
          <Label p={add(mid(E, B), 0, 48)} text="3" color={C.primary} o={win(f, t3b)} size={58} />
          <Label p={add(mid(E, Cc), -34, -20)} text="5" color={C.violet} o={win(f, t5)} size={58} />
          <Label p={M0(7.15, 1.2)} text="6" color={C.primary} o={win(f, t6a)} size={64} />
          {f >= tD && f < L[6] && <circle cx={lerp(D, Dp, fly)[0]} cy={lerp(D, Dp, fly)[1]} r={18} fill={C.amber} opacity={win(f, tD, L[6])} />}
          <RightMark p={Dp} a={F} b={Cc} o={win(f, tRt)} />
          <Label p={add(mid(Cc, Dp), 34, -30)} text="4" o={win(f, t4b)} size={58} />
          <Label p={add(mid(Dp, F), -40, -18)} text="3" o={win(f, t3c)} size={58} />
          <Label p={M0(5.3, 4.75)} text="6" color={C.ink} o={win(f, t6b)} size={64} />
          <Label p={add(M0(5.5, 4), 0, 34)} text="5" color={C.violet} o={win(f, wf(scene, 7, 'base five', 1))} />
          <Label p={M0(4.55, 2.75)} text="10" color={C.violet} o={win(f, t10)} size={64} />
        </Tri3>
      </Stage>
      <Eq y={170} end={L[3]} parts={[[T_`EC = EA`, tEq]]} />
      <Eq y={280} end={L[3]} parts={[[T_`EB + EC`, tSum], [T_`= 8`, wf(scene, 1, 'eight')]]} />
      <Eq y={420} end={L[3]} parts={[[T_`3,\,4,\,5:`, tT], [T_`3 + 5 = 8\ \checkmark`, tFit]]} color={C.primary} />
      <Eq y={170} end={L[4]} parts={[[T_`3 + 5 = 8\ \checkmark`, L[3]]]} color={C.primary} />
      <Chip x={PA} y={300} start={wf(scene, 3, 'e b grew')} end={L[4]} color={C.amber} soft>EB longer</Chip>
      <Chip x={PA} y={420} start={wf(scene, 3, 'e c')} end={L[4]} color={C.violet} soft>→ EC longer</Chip>
      <Chip x={PA} y={540} start={wf(scene, 3, 'sum')} end={L[4]} color={C.red} soft>→ sum passes 8</Chip>
      <Eq y={200} end={L[5]} size={70} parts={[[T_`\dfrac12 \times 3 \times 4`, wf(scene, 4, 'half')], [T_`= 6`, t6a]]} />
      <Chip x={PA} y={170} start={wf(scene, 5, 'corner d')} end={L[6]} color={C.amber}>corner D, folded</Chip>
      <Eq y={170} end={L[7]} parts={[[T_`DF = 8 - 5`, wf(scene, 6, 'eight minus five')], [T_`= 3`, t3c]]} />
      <Eq y={310} end={L[7]} size={66} parts={[[T_`\dfrac12 \times 4 \times 3`, wf(scene, 6, 'so its area')], [T_`= 6`, t6b]]} />
      <Eq y={200} end={L[8]} size={70} parts={[[T_`\dfrac12 \times 5 \times 4`, wf(scene, 7, 'base five')], [T_`= 10`, t10]]} />
      <Eq y={220} size={76} parts={[[T_`6`, wf(scene, 8, 'six')], [T_`+\,6`, wf(scene, 8, 'plus six')], [T_`+\,10`, wf(scene, 8, 'plus ten')], [T_`= 22`, wf(scene, 8, 'twenty two')]]} />
      <Confetti x={1350} y={300} start={wf(scene, 8, 'twenty two')} seed={7} />
      <Chip x={PA} y={430} start={wf(scene, 9, 'three')} color={C.violet}>Spot a 3-4-5 triangle</Chip>
    </>
  );
};

const Traps: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L = Array.from({ length: 6 }, (_, i) => at(scene, i));
  const B = M0(8, 0), Cc = M0(8, 4), E = M0(5, 0), F = M0(3, 4), Dp = M0(4.8, 6.4);
  const flat = f >= L[1] - 1 && f < L[3];
  const back = wf(scene, 5, 'top');
  const toB = L[4] + 24; // "16 + 6" stays up 2 s
  return (
    <>
      <Stage>
        {f < L[1] && (
          <Tri3 o1={0.04} o2={0.55} o3={0.04}>
            <Label p={M0(5.3, 2.4)} text="10" size={64} />
          </Tri3>
        )}
        {flat && (
          <Paper m={M0}>
            {f < L[2] && <Fill pts={[M0(0, 0), B, Cc, M0(0, 4)]} color={C.amber} o={0.25 * win(f, wf(scene, 1, 'whole'))} />}
            {f >= L[2] && (
              <>
                <Fill pts={[M0(0, 0), M0(4, 0), M0(4, 4), M0(0, 4)]} color={C.amber} o={0.3 * win(f, wf(scene, 2, 'half'))} />
                <Seg a={M0(4, 0)} b={M0(4, 4)} color={C.ink} dashed p={ease(f, wf(scene, 2, 'half'), 12)} />
              </>
            )}
            <Label p={add(M0(4, 0), 0, 48)} text="8" />
            <Label p={add(M0(8, 2), 46, 0)} text="4" />
          </Paper>
        )}
        {f >= L[3] && f < toB && (
          <Paper m={M0} fold={1} crease={1} e={1} f={1}>
            <Fill pts={[E, B, Cc, F]} color={C.primary} o={0.45} stroke={C.primary} />
            <Label p={M0(5.6, 2)} text="16" size={64} />
            <Fill pts={[Cc, Dp, F]} color={C.red} o={0.45 * win(f, wf(scene, 3, 'sticks'))} stroke={C.red} />
            <Label p={M0(5.3, 4.75)} text="+6" o={win(f, wf(scene, 3, 'six'))} size={64} />
          </Paper>
        )}
        {f >= toB && f < L[5] && (
          <Tri3>
            <Label p={M0(5.3, 2.4)} text="10" size={64} />
          </Tri3>
        )}
        {f >= L[5] && (
          <Tri3 o1={0.45} o2={f >= back ? 0.45 : 0.04} o3={0.45}>
            <Label p={M0(7.15, 1.2)} text="6" size={64} />
            <Label p={M0(5.3, 4.75)} text="6" size={64} />
            <Label p={M0(5.3, 2.4)} text="+10" o={win(f, back)} size={64} />
          </Tri3>
        )}
      </Stage>
      <Trap letter="A" value="10" start={0} end={L[1]} cross={wf(scene, 0, 'still have')} />
      <Chip x={PA} y={320} start={wf(scene, 0, 'only')} end={L[1]} color={C.violet} soft>only the doubled triangle</Chip>
      <Eq y={470} end={L[1]} parts={[[T_`32 - 10`, wf(scene, 0, 'take it away')]]} />
      <Trap letter="E" value="32" start={L[1]} end={L[2]} cross={wf(scene, 1, 'forgets')} />
      <Chip x={PA} y={320} start={wf(scene, 1, 'whole')} end={L[2]} color={C.violet} soft>the flat paper</Chip>
      <Chip x={PA} y={450} start={wf(scene, 1, 'fold hides')} end={L[2]} color={C.red} soft>the fold hides a part</Chip>
      <Trap letter="C" value="16" start={L[2]} end={toB} cross={L[3]} />
      <Eq y={320} end={L[3]} parts={[[T_`32 \div 2 = 16`, wf(scene, 2, 'half')]]} />
      <Chip x={PA} y={320} start={wf(scene, 3, 'halves')} end={L[4]} color={C.red} soft>the halves don't line up</Chip>
      <Eq y={470} end={toB} size={70} parts={[[T_`16`, wf(scene, 3, 'halves')], [T_`+\,6`, wf(scene, 3, 'six')]]} />
      <Trap letter="B" value="12" start={toB} cross={wf(scene, 4, 'twice')} />
      <Eq y={320} end={L[5]} parts={[[T_`32`, wf(scene, 4, 'get')], [T_`-\,10`, wf(scene, 4, 'ten')], [T_`-\,10`, wf(scene, 4, 'twice')], [T_`= 12`, wf(scene, 4, 'twice') + 12]]} />
      <Chip x={PA} y={320} start={wf(scene, 5, 'still shows')} color={C.violet} soft>the top layer still shows</Chip>
      <Eq y={470} size={70} parts={[[T_`6 + 6`, L[5]], [T_`+\,10`, back]]} />
    </>
  );
};

// ---------- variant ----------
const VQ: React.FC<{ w: number }> = ({ w }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: 60, top: 225, width: w, boxSizing: 'border-box', background: C.card, borderRadius: 30, padding: '20px 40px', fontSize: 48, fontWeight: 700, lineHeight: 1.38, boxShadow: '0 8px 30px rgba(30,40,80,0.07)', ...fadeUp(f, 0) }}>
      Rectangle ABCD has AB = 18 and BC = 6. Fold corner A onto corner C. What is the area of the folded shape?
    </div>
  );
};
const Variant: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  return (
    <>
      <Chip x={60} y={125} start={0} color={C.primary} size={52}>Your turn!</Chip>
      <VQ w={1800} />
      <Stage>
        <Flat x={520} y={762} w={810} h={240} wl="18" hl="6" wo={ease(f, wf(scene, 0, 'eighteen'), 8)} ho={ease(f, wf(scene, 0, 'six'), 8)} arrow={ease(f, wf(scene, 0, 'fold a'), 24)} />
      </Stage>
      <Chip x={1480} y={610} start={wf(scene, 1, 'area')} color={C.violet} size={64}>area = ?</Chip>
    </>
  );
};
const Try2: SceneComponent = ({ scene }) => (
  <>
    <Chip x={60} y={125} start={0} color={C.primary} size={52}>Your turn!</Chip>
    <VQ w={1240} />
    <Stage>
      <Flat x={240} y={790} w={700} h={220} wl="18" hl="6" arrow={1} />
    </Stage>
    <Countdown scene={scene} seconds={5} x={1600} y={520} tick={TICK} />
  </>
);

const VarSol: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L = Array.from({ length: 6 }, (_, i) => at(scene, i));
  const A = MV(0, 0), B = MV(18, 0), Cc = MV(18, 6), E = MV(10, 0), F = MV(8, 6);
  const tAE = wf(scene, 0, 'call a e x', 3);
  const tSq = wf(scene, 0, 'eighteen minus x');
  const t10 = wf(scene, 2, 'x ten', 1);
  const tFold = wf(scene, 3, 'doubled');
  const tBase = wf(scene, 3, 'base ten', 1);
  const tH = wf(scene, 3, 'height');
  const t78 = wf(scene, 5, 'seventy eight');
  const fold = ease(f, tFold, 30);
  const len = f >= t10 ? '10' : 'x';
  return (
    <>
      <Stage>
        <Paper m={MV} d={VAR} fold={fold} crease={ease(f, tAE - 10, 14)} e={win(f, tAE - 10)} f={win(f, tFold)}>
          <Fill pts={[E, B, Cc]} color={C.primary} o={0.16 * win(f, tSq, L[3])} />
          <Fill pts={[E, Cc, F]} color={C.violet} o={0.3 * win(f, tFold)} stroke={C.violet} />
          {f < tFold && (
            <>
              <Seg a={E} b={Cc} color={C.violet} p={ease(f, tSq - 10, 14)} />
              <RightMark p={B} a={E} b={Cc} o={win(f, tSq)} />
              <Brace a={A} b={E} label={len} color={C.primary} o={win(f, tAE)} />
              <Brace a={E} b={B} label="18−x" color={C.amber} o={win(f, tSq)} />
              <Label p={add(mid(E, Cc), -30, -26)} text={len} color={C.violet} o={win(f, tSq)} />
              <Label p={add(MV(18, 3), 44, 0)} text="6" />
            </>
          )}
          <Label p={add(MV(13, 6), 0, 40)} text="10" color={C.violet} o={win(f, tBase)} />
          <Seg a={MV(10, 6)} b={E} color={C.ink} dashed w={7} p={ease(f, tH, 14)} />
          <Label p={MV(10.9, 2.8)} text="6" o={win(f, tH)} />
        </Paper>
      </Stage>
      <Eq x={PV} y={180} end={L[3]} size={62} parts={[[T_`(18 - x)^2`, tSq], [T_`+\;6^2`, wf(scene, 0, 'plus six')], [T_`=x^2`, wf(scene, 0, 'equals')]]} />
      <Eq x={PV} y={310} end={L[2]} size={56} parts={[[T_`18^2 = 324`, wf(scene, 1, 'three hundred')]]} />
      <Eq x={PV} y={410} end={L[2]} size={56} parts={[[T_`2 \times 18 = 36`, wf(scene, 1, 'thirty six')]]} />
      <Eq x={PV} y={510} end={L[2]} size={56} parts={[[T_`6^2 = 36`, wf(scene, 1, 'six squared')]]} />
      <Eq x={PV} y={330} end={L[3]} size={56} parts={[[T_`36x =`, wf(scene, 2, 'thirty six x')], [T_`324 + 36`, wf(scene, 2, 'three hundred twenty four')], [T_`= 360`, wf(scene, 2, 'three hundred sixty')]]} />
      <Eq x={PV} y={460} end={tBase} size={80} color={C.primary} parts={[[T_`x = 10`, t10]]} />
      <Eq x={PV} y={460} end={L[4]} size={66} color={C.primary} parts={[[T_`CF = AE = 10`, tBase]]} />
      <Eq x={PV} y={180} size={66} parts={[[T_`\dfrac12 \times 10`, wf(scene, 3, 'half')], [T_`\times 6`, wf(scene, 3, 'times six', 1)], [T_`= 30`, wf(scene, 3, 'thirty')]]} />
      <Eq x={PV} y={375} size={66} parts={[[T_`18 \times 6 = 108`, wf(scene, 4, 'one hundred eight')]]} />
      <Eq x={PV} y={495} size={72} parts={[[T_`108 - 30`, wf(scene, 4, 'take away')], [T_`= 78`, t78]]} />
      <Confetti x={1400} y={690} start={t78} seed={13} />
      <Badge x={1400} y={690} w={340} text="78" start={t78} />
    </>
  );
};

const Recap: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const tW = wf(scene, 0, 'whole paper');
  const tM = wf(scene, 0, 'minus');
  return (
    <>
      <Stage>
        <Paper m={M0} fold={1} crease={1} e={1} f={1}>
          <Fill pts={[M0(5, 0), M0(8, 4), M0(3, 4)]} color={C.violet} o={0.4 * win(f, tM)} stroke={C.violet} />
          <Label p={M0(5.35, 2.4)} text="2 layers" color={C.ink} o={win(f, wf(scene, 0, 'doubled'))} />
        </Paper>
      </Stage>
      <Chip x={PA} y={220} start={wf(scene, 0, 'area')} color={C.blue} size={60}>area you see</Chip>
      <Chip x={PA} y={370} start={tW} color={C.primary} soft size={60}>= whole paper</Chip>
      <Chip x={PA} y={520} start={tM} color={C.violet} size={60}>− doubled part</Chip>
      <SignOff start={at(scene, 1, 0.1)} text="Happy folding!" />
    </>
  );
};

const SCENES: Record<string, SceneComponent> = {
  intro: Intro,
  question: Question,
  asked: Asked,
  try1: Try1,
  sol1: Sol1,
  sol1b: Sol1b,
  sol1c: Sol1c,
  sol2: Sol2,
  traps: Traps,
  variant: Variant,
  try2: Try2,
  'variant-sol': VarSol,
  recap: Recap,
};

export const Video: React.FC<{ timeline: Timeline | null }> = ({ timeline }) =>
  timeline ? <Explainer timeline={timeline} scenes={SCENES} badge="AMC 8-style · Level 5" /> : null;

export const Thumb: React.FC = () => (
  <ThumbFrame chip="AMC 8 Practice" lines={['What\u2019s', 'still', <span key="s" style={{ color: C.red }}>showing?</span>]}>
    <svg viewBox="0 0 680 500" style={{ width: '100%', height: '100%' }}>
      <Flat x={70} y={420} w={540} h={310} arrow={1} lift={1.6} size={56} />
    </svg>
  </ThumbFrame>
);
