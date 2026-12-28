import React from 'react';
import { staticFile, useCurrentFrame } from 'remotion';
import { ease, fadeUp, fadeTo } from '../../lib/anim';
import { Explainer, at, type Scene, type SceneComponent, type Timeline } from '../../lib/Explainer';
import { Countdown } from '../../lib/PauseCard';
import { Stage, XMark, type Pt } from '../../lib/grid';
import { NUNITO } from '../../lib/fonts';
import { SignOff } from '../../lib/Brand';
import { Tex } from '../../lib/Tex';
import { Answer, Mark, Pill, Text } from '../../lib/ui';
import { C } from '../../lib/theme';
import { ThumbFrame } from '../../lib/Thumb';
import WORDS from './words.json';

export const SLUG = '2026-12-28-every-circle-touching-3-lines';
const CHIME = staticFile(`${SLUG}/sfx/fs-541985.mp3`); // Freesound CC0, see sfx/FREESOUND-CREDITS.md
const TICK = staticFile(`${SLUG}/sfx/fs-668355.mp3`);

// ---------- word timing (words.json) ----------
type Words = Record<string, [string, number][]>;
const WS = (s: Scene, i: number): [string, number][] =>
  (WORDS as unknown as Words)[`${s.id}:${i}`].flatMap(([w, f]) => w.split('-').map((p): [string, number] => [p, f]));

/** Scene frame of a spoken phrase in line i (`skip` = which word of the phrase, `off` = frames later, `nth` = which match). Throws when the phrase is not spoken. */
const wf = (s: Scene, i: number, phrase: string, skip = 0, off = 0, nth = 0) => {
  const ws = WS(s, i);
  const toks = phrase.toLowerCase().split(/[^a-z0-9']+/).filter(Boolean);
  let seen = 0;
  for (let k = 0; k + toks.length <= ws.length; k++) {
    if (toks.every((t, j) => ws[k + j][0] === t)) {
      if (seen++ < nth) continue;
      return s.lines[i].from + ws[k + skip][1] + off;
    }
  }
  throw new Error(`phrase "${phrase}" not in line ${i} of ${s.id}`);
};
/** Frame just after the last spoken word of line i (chimes go here). */
const lineEnd = (s: Scene, i: number) => {
  const ws = WS(s, i);
  return Math.min(s.lines[i].from + s.lines[i].frames - 4, s.lines[i].from + ws[ws.length - 1][1] + 14);
};
/** Frames of a run of spoken words in order. */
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

// ---------- geometry: maths plane, y up; screen = (ox + u x, oy - u y) ----------
type V = { ox: number; oy: number; u: number };
const mk = (v: V) => (x: number, y: number): Pt => [v.ox + v.u * x, v.oy - v.u * y];
const FULL: V = { ox: 320, oy: 590, u: 38 };
const CLIP = { x: 160, y: 114, w: 660, h: 736 };
const PANEL = 900;

const GREEN = C.primary; // inside circle
const PURPLE = C.violet; // across the slanted side
const ORANGE = '#f59e0b'; // left
const BLUE = '#3b82f6'; // below
const MAG = '#d946ef'; // tangent pieces from B
const CYAN = '#0891b2'; // tangent pieces from A
const LINE = '#4b5563';
const HALO = 'rgba(60,131,246,0.38)';
const RED = C.red;

type Circle = { c: [number, number]; r: number; color: string };
const INC: Circle = { c: [1, 1], r: 1, color: GREEN };
const BIG: Circle = { c: [6, 6], r: 6, color: PURPLE };
const LEFT: Circle = { c: [-2, 2], r: 2, color: ORANGE };
const LOW: Circle = { c: [3, -3], r: 3, color: BLUE };
const GHOST: Circle = { c: [-1.5, -1.5], r: 1.5, color: '#6b7280' };
const ALL = [INC, BIG, LEFT, LOW];

const win = (f: number, a: number, b: number) => ease(f, a, 10) * (1 - ease(f, b, 10));

// ---------- drawing helpers ----------

/** The figure: card, shading (under), triangle, the three lines, right-angle mark, then children. `lab` = opacity of O, A, B (one number or one per label). */
const Fig: React.FC<{
  v: V; id: string; ab?: [number, number, number]; tri?: number; hl?: [number, number, number]; lab?: number | [number, number, number]; showAB?: boolean; aOff?: [number, number]; bOff?: [number, number];
  under?: React.ReactNode; children?: React.ReactNode;
}> = ({ v, id, ab = [3, 4, 12], tri = 1, hl = [0, 0, 0], lab = 0, showAB = true, aOff = [-38, -8], bOff = [6, 48], under, children }) => {
  const P = mk(v);
  const B: Pt = [ab[2] / ab[0], 0];
  const A: Pt = [0, ab[2] / ab[1]];
  const yAt = (x: number) => (ab[2] - ab[0] * x) / ab[1];
  const l1 = P(-300, yAt(-300));
  const l2 = P(300, yAt(300));
  const O = P(0, 0);
  const lo = typeof lab === 'number' ? [lab, lab, lab] : lab;
  const ln = (a: Pt, b: Pt, w: number, color: string, o = 1) => <line x1={a[0]} y1={a[1]} x2={b[0]} y2={b[1]} stroke={color} strokeWidth={w} strokeLinecap="round" opacity={o} />;
  const axes: [Pt, Pt][] = [[P(-300, 0), P(300, 0)], [P(0, -300), P(0, 300)]];
  const rs = Math.max(14, Math.min(22, v.u * 0.4));
  return (
    <Stage>
      <defs>
        <clipPath id={`clip-${id}`}><rect x={CLIP.x} y={CLIP.y} width={CLIP.w} height={CLIP.h} rx={26} /></clipPath>
      </defs>
      <rect x={CLIP.x} y={CLIP.y} width={CLIP.w} height={CLIP.h} rx={26} fill="#fff" stroke={C.line} strokeWidth={3} />
      <g clipPath={`url(#clip-${id})`}>
        {under}
        {tri > 0 && <path d={`M ${O.join(' ')} L ${P(B[0], 0).join(' ')} L ${P(A[0], A[1]).join(' ')} Z`} fill={C.primary} opacity={0.15 * tri} />}
        {hl[0] > 0 && ln(axes[0][0], axes[0][1], 26, HALO, hl[0])}
        {hl[1] > 0 && ln(axes[1][0], axes[1][1], 26, HALO, hl[1])}
        {showAB && hl[2] > 0 && ln(l1, l2, 26, HALO, hl[2])}
        {ln(axes[0][0], axes[0][1], 6, LINE)}
        {ln(axes[1][0], axes[1][1], 6, LINE)}
        {showAB && ln(l1, l2, 6, LINE)}
        <path d={`M ${O[0] + rs} ${O[1]} L ${O[0] + rs} ${O[1] - rs} L ${O[0]} ${O[1] - rs}`} fill="none" stroke={LINE} strokeWidth={4} />
        {children}
        <Lab p={[O[0] - 36, O[1] + 38]} t="O" o={lo[0]} />
        <Lab p={P(0, A[1])} dx={aOff[0]} dy={aOff[1]} t="A" o={lo[1]} />
        <Lab p={P(B[0], 0)} dx={bOff[0]} dy={bOff[1]} t="B" o={lo[2]} />
      </g>
    </Stage>
  );
};

const Lab: React.FC<{ p: Pt; t: string; color?: string; size?: number; o?: number; dx?: number; dy?: number; anchor?: 'middle' | 'start' | 'end' }> = ({ p, t, color = C.ink, size = 52, o = 1, dx = 0, dy = 0, anchor = 'middle' }) =>
  o <= 0 ? null : (
    <text x={p[0] + dx} y={p[1] + dy} fill={color} opacity={o} fontFamily={NUNITO} fontWeight={900} fontSize={size} textAnchor={anchor} dominantBaseline="middle" paintOrder="stroke" stroke="#fff" strokeWidth={9} strokeLinejoin="round">
      {t}
    </text>
  );

const Dot: React.FC<{ p: Pt; color?: string; o?: number; r?: number }> = ({ p, color = C.ink, o = 1, r = 9 }) => (o <= 0 ? null : <circle cx={p[0]} cy={p[1]} r={r} fill={color} stroke="#fff" strokeWidth={3} opacity={o} />);

const Circ: React.FC<{ v: V; k: Circle; prog?: number; o?: number; fill?: number; w?: number; dashed?: boolean; color?: string }> = ({ v, k, prog = 1, o = 1, fill = 0.13, w = 7, dashed = false, color }) => {
  if (prog <= 0 || o <= 0) return null;
  const [cx, cy] = mk(v)(k.c[0], k.c[1]);
  const col = color ?? k.color;
  return (
    <g opacity={o}>
      <circle cx={cx} cy={cy} r={k.r * v.u} fill={col} opacity={fill * Math.min(1, prog * 1.5)} />
      <circle cx={cx} cy={cy} r={k.r * v.u} fill="none" stroke={col} strokeWidth={w} pathLength={1} strokeDasharray={dashed ? '0.03 0.02' : prog < 1 ? `${prog} 1` : undefined} transform={`rotate(-90 ${cx} ${cy})`} strokeLinecap={dashed ? 'butt' : 'round'} />
    </g>
  );
};

/** A thick segment with optional equal-length tick marks at its middle. */
const Seg: React.FC<{ a: Pt; b: Pt; color: string; o?: number; w?: number; prog?: number; ticks?: number }> = ({ a, b, color, o = 1, w = 12, prog = 1, ticks = 0 }) => {
  if (o <= 0 || prog <= 0) return null;
  const e: Pt = [a[0] + (b[0] - a[0]) * prog, a[1] + (b[1] - a[1]) * prog];
  const len = Math.hypot(b[0] - a[0], b[1] - a[1]);
  const [tx, ty] = [(b[0] - a[0]) / len, (b[1] - a[1]) / len];
  const [nx, ny] = [-ty, tx];
  const m: Pt = [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2];
  return (
    <g opacity={o} stroke={color} strokeLinecap="round">
      <line x1={a[0]} y1={a[1]} x2={e[0]} y2={e[1]} strokeWidth={w} />
      {prog >= 1 &&
        Array.from({ length: ticks }, (_, i) => {
          const off = (i - (ticks - 1) / 2) * 16;
          const [cx, cy] = [m[0] + tx * off, m[1] + ty * off];
          return <line key={i} x1={cx - nx * 20} y1={cy - ny * 20} x2={cx + nx * 20} y2={cy + ny * 20} strokeWidth={6} />;
        })}
    </g>
  );
};

/** Polygon in maths coordinates (used for the seven pieces). */
const Reg: React.FC<{ v: V; pts: [number, number][]; color: string; o: number }> = ({ v, pts, color, o }) => {
  const P = mk(v);
  return o <= 0 ? null : <path d={`M ${pts.map(([x, y]) => P(x, y).join(' ')).join(' L ')} Z`} fill={color} opacity={o} />;
};

const Glow: React.FC<{ p: Pt; o: number }> = ({ p, o }) => (
  <g opacity={o}>
    <defs>
      <radialGradient id="glowq">
        <stop offset="0%" stopColor="#fbbf24" stopOpacity={0.85} />
        <stop offset="100%" stopColor="#fbbf24" stopOpacity={0} />
      </radialGradient>
    </defs>
    <circle cx={p[0]} cy={p[1]} r={64} fill="url(#glowq)" />
    <Lab p={p} t="?" size={72} color="#b45309" />
  </g>
);

const Eq: React.FC<{ y: number; tex: string; start: number; x?: number; size?: number; color?: string; o?: number }> = ({ y, tex, start, x = PANEL, size = 56, color = C.ink, o = 1 }) => {
  const f = useCurrentFrame();
  const s = fadeUp(f, start);
  return (
    <div style={{ position: 'absolute', left: x, top: y, whiteSpace: 'nowrap', ...s, opacity: (s.opacity as number) * o }}>
      <Tex tex={tex} size={size} color={color} />
    </div>
  );
};

/** One equation whose parts appear each at its own frame (a total shows only when said). Later parts are held back with \phantom. */
const Prog: React.FC<{ y: number; parts: [string, number][]; x?: number; size?: number; color?: string; o?: number }> = ({ y, parts, x = PANEL, size = 56, color = C.ink, o = 1 }) => {
  const f = useCurrentFrame();
  return (
    <>
      {parts.map(([, start], k) => {
        const shown = parts.slice(0, k + 1).map((p) => p[0]).join('');
        const rest = parts.slice(k + 1).map((p) => p[0]).join('');
        const tex = rest ? `${shown}\\phantom{${rest}}` : shown;
        const s = k === 0 ? fadeUp(f, start) : { opacity: ease(f, start, 8) };
        return (
          <div key={k} style={{ position: 'absolute', left: x, top: y, whiteSpace: 'nowrap', ...s, opacity: (s.opacity as number) * o }}>
            <Tex tex={tex} size={size} color={color} />
          </div>
        );
      })}
    </>
  );
};

const Card: React.FC<{ x: number; y: number; w: number; start: number; color?: string; size?: number; children: React.ReactNode; o?: number }> = ({ x, y, w, start, color = C.violet, size = 52, children, o = 1 }) => {
  const f = useCurrentFrame();
  const s = fadeUp(f, start);
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, background: C.card, border: `6px solid ${color}`, borderRadius: 28, padding: '16px 30px', fontSize: size, fontWeight: 800, lineHeight: 1.25, boxShadow: '0 8px 30px rgba(30,40,80,0.07)', ...s, opacity: (s.opacity as number) * o }}>
      {children}
    </div>
  );
};

const Chip: React.FC<{ x: number; y: number; start: number; on?: number; children: React.ReactNode }> = ({ x, y, start, on = 0, children }) => {
  const f = useCurrentFrame();
  const s = fadeUp(f, start);
  return (
    <div style={{ position: 'absolute', left: x, top: y, background: on > 0.5 ? '#e0ecff' : C.card, border: `4px solid ${on > 0.5 ? C.blue : C.line}`, borderRadius: 22, padding: '4px 30px', whiteSpace: 'nowrap', boxShadow: '0 4px 14px rgba(30,40,80,0.07)', ...s }}>
      {children}
    </div>
  );
};

/** A panel that fades out at frame `end`. */
const Fade: React.FC<{ end: number; children: React.ReactNode }> = ({ end, children }) => {
  const f = useCurrentFrame();
  return <div style={{ position: 'absolute', left: 0, top: 0, width: 1920, height: 1080, opacity: 1 - ease(f, end, 8) }}>{children}</div>;
};

// ---------- the question (shown on the question, asked and pause cards) ----------
const CHOICES = ['7', '9', '10', '12', '13'];

const ChoiceRow: React.FC<{ x: number; y: number; start: (i: number) => number }> = ({ x, y, start }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x, top: y, display: 'flex', gap: 18 }}>
      {CHOICES.map((c, i) => (
        <div key={c} style={{ ...fadeUp(f, start(i), 10), background: C.card, borderRadius: 18, padding: '8px 22px', fontSize: 52, fontWeight: 800, boxShadow: '0 4px 14px rgba(30,40,80,0.07)', whiteSpace: 'nowrap' }}>
          <span style={{ color: C.muted, fontSize: 48, marginRight: 10 }}>{'ABCDE'[i]}</span>
          {c}
        </div>
      ))}
    </div>
  );
};

const QBar: React.FC<{ y: number; start: number; text?: string }> = ({ y, start, text = 'What is the sum of the radii of all circles tangent to all three lines?' }) => {
  const f = useCurrentFrame();
  return (
    <>
      <Text x={PANEL} y={y} w={940} size={48} weight={800} style={fadeUp(f, start)}>{text}</Text>
      <ChoiceRow x={PANEL} y={y + 140} start={(i) => start + 6 + i * 4} />
    </>
  );
};

// ---------- scenes ----------

const Intro: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const pulse = Math.sin(f / 7);
  const P = mk(FULL);
  const [cx, cy] = P(1, 1);
  return (
    <>
      <Fig v={FULL} id="intro">
        <circle cx={cx} cy={cy} r={FULL.u * (1 + 0.1 * Math.max(0, pulse))} fill={GREEN} opacity={0.14} />
        <circle cx={cx} cy={cy} r={FULL.u} fill="none" stroke={GREEN} strokeWidth={7 + 3 * Math.max(0, pulse)} />
      </Fig>
      <Text x={PANEL} y={190} w={940} size={88} weight={900} style={fadeUp(f, 4)}>
        How many circles touch <span style={{ color: C.violet }}>all 3 lines</span>?
      </Text>
      <Pill x={PANEL} y={640} color={C.violet} style={{ fontSize: 72, padding: '14px 50px', ...fadeUp(f, wf(scene, 1, 'guess')) }}>
        Guess now!
      </Pill>
    </>
  );
};

const Question: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const tx = wf(scene, 1, 'x equals zero');
  const ty = wf(scene, 1, 'y equals zero');
  const tl = wf(scene, 1, 'three x');
  const hy = win(f, tx, ty - 4); // x = 0: the VERTICAL axis
  const hx = win(f, ty, tl - 4); // y = 0: the horizontal axis
  const hab = win(f, tl, scene.lines[1].from + scene.lines[1].frames);
  return (
    <>
      <Fig v={FULL} id="question" hl={[hx, hy, hab]}>
        <Circ v={FULL} k={INC} />
      </Fig>
      <Chip x={PANEL} y={130} start={tx} on={hy}><Tex tex="x=0" size={54} /></Chip>
      <Chip x={PANEL + 250} y={130} start={ty} on={hx}><Tex tex="y=0" size={54} /></Chip>
      <Chip x={PANEL + 500} y={130} start={tl} on={hab}><Tex tex="3x+4y=12" size={54} /></Chip>
      <Card x={PANEL} y={290} w={940} start={-14} color={C.violet} size={50}>
        <Mark on={wf(scene, 2, 'what')}>What is the sum of the radii of all circles tangent to all three lines?</Mark>
      </Card>
      <Card x={PANEL} y={500} w={640} start={wf(scene, 2, 'tangent means')} color={C.primary} size={48}>
        tangent = just touching
      </Card>
      <ChoiceRow x={PANEL} y={680} start={() => -14} />
    </>
  );
};

const Asked: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const P = mk(FULL);
  const tAx = wf(scene, 0, 'axes');
  const tA = wf(scene, 0, 'at a');
  const tB = wf(scene, 0, 'and b');
  const [s3, s4, s5] = [wf(scene, 1, 'sides three', 1), wf(scene, 1, 'four and'), wf(scene, 1, 'and five', 1)];
  const e = (t: number) => ease(f, t, 10);
  return (
    <>
      <Fig v={FULL} id="asked" lab={[e(tAx), e(tA + 6), e(tB + 6)]}>
        <Circ v={FULL} k={INC} o={0.9} />
        <Lab p={P(11.6, 0)} dy={-42} t="x" color={C.muted} o={e(tAx)} />
        <Lab p={P(0, 11.2)} dx={-38} t="y" color={C.muted} o={e(tAx)} />
        <Dot p={P(0, 3)} o={e(tA)} color={CYAN} r={13} />
        <Dot p={P(4, 0)} o={e(tB)} color={MAG} r={13} />
        <Lab p={P(0, 1.5)} dx={-30} t="3" color={CYAN} o={e(s3)} />
        <Lab p={P(2, 0)} dy={50} t="4" color={MAG} o={e(s4)} />
        <Lab p={P(2, 1.5)} dx={38} dy={-30} t="5" color={C.ink} o={e(s5)} size={60} />
      </Fig>
      <QBar y={118} start={4} />
      <Eq y={410} tex={'A=(0,\\ 3)'} start={tA} color={CYAN} size={64} />
      <Eq y={410} x={PANEL + 420} tex={'B=(4,\\ 0)'} start={tB} color={MAG} size={64} />
      <Card x={PANEL} y={560} w={800} start={wf(scene, 1, 'right triangle')} color={C.primary} size={54}>
        Right triangle: sides <span style={{ color: CYAN }}>3</span>, <span style={{ color: MAG }}>4</span>, 5
      </Card>
    </>
  );
};

const VAR: [number, number, number] = [20, 21, 420];

/** The variant's triangle O, A = (0, 20), B = (21, 0) (small, no circles). */
const VariantFig: React.FC<{ id: string; children?: React.ReactNode }> = ({ id, children }) => (
  <Fig v={{ ox: 230, oy: 560, u: 14 }} id={id} ab={VAR} lab={1}>
    {children}
  </Fig>
);

const makePause = (variant: boolean): SceneComponent => ({ scene }) => {
  const f = useCurrentFrame();
  const P = mk(FULL);
  return (
    <>
      {variant ? <VariantFig id="try2" /> : (
        <Fig v={FULL} id="try1" lab={1}>
          <Circ v={FULL} k={INC} o={0.9} />
          <Lab p={P(2, 0)} dy={50} t="4" color={MAG} />
          <Lab p={P(0, 1.5)} dx={-30} t="3" color={CYAN} />
          <Lab p={P(2, 1.5)} dx={38} dy={-30} t="5" size={60} />
        </Fig>
      )}
      {variant ? (
        <Text x={PANEL} y={118} w={940} size={52} weight={800} style={fadeUp(f, 4)}>
          What is the sum of the radii of every circle touching <Tex tex="x=0" size={52} />, <Tex tex="y=0" size={52} /> and <Tex tex="20x+21y=420" size={52} />?
        </Text>
      ) : (
        <QBar y={118} start={4} />
      )}
      <Countdown scene={scene} seconds={5} x={1390} y={variant ? 600 : 606} tick={TICK} />
    </>
  );
};

// ---------- solution 1 ----------

const Where: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const P = mk(FULL);
  const l3 = (a: number) => at(scene, 3, a);
  const BIGV = 100;
  const tTri = wf(scene, 1, 'the triangle');
  const tCor = wf(scene, 1, 'three corners');
  const tAcr = wf(scene, 1, 'three across');
  const tri = ease(f, tTri, 12);
  const cA = ease(f, tCor, 10), cB = ease(f, tCor + 8, 10), cC = ease(f, tCor + 16, 10);
  const sA = ease(f, tAcr, 10), sB = ease(f, tAcr + 8, 10), sC = ease(f, tAcr + 16, 10);
  const GREY = 'rgba(138,145,160,0.5)';
  const PURP = 'rgba(123,97,255,0.2)';
  const tOnly = wf(scene, 2, 'only meets');
  const fadeCorner = fadeTo(f, l3(0), 0.45);
  const xo = ease(f, tOnly, 12);
  const [g1, g2, g3, g4] = [wf(scene, 3, 'inside the triangle'), wf(scene, 3, 'across'), wf(scene, 3, 'each of'), wf(scene, 3, 'three sides')];
  return (
    <>
      <Fig
        v={FULL}
        id="where"
        lab={[1 - ease(f, tOnly, 8) * fadeTo(f, l3(0), 0), 1, 1]}
        tri={0}
        under={
          <>
            <Reg v={FULL} pts={[[0, 0], [4, 0], [0, 3]]} color={C.primary} o={0.3 * tri} />
            <Reg v={FULL} pts={[[0, 0], [-BIGV, 0], [-BIGV, -BIGV], [0, -BIGV]]} color={GREY} o={cA * fadeCorner} />
            <Reg v={FULL} pts={[[0, 3], [0, BIGV], [-BIGV, BIGV], [-BIGV, 78]]} color={GREY} o={cB * fadeCorner} />
            <Reg v={FULL} pts={[[4, 0], [BIGV, 0], [BIGV, -72]]} color={GREY} o={cC * fadeCorner} />
            <Reg v={FULL} pts={[[0, 3], [4, 0], [BIGV, 0], [BIGV, BIGV], [0, BIGV]]} color={PURP} o={sA} />
            <Reg v={FULL} pts={[[0, 0], [0, 3], [-BIGV, 78], [-BIGV, 0]]} color={PURP} o={sB} />
            <Reg v={FULL} pts={[[0, 0], [4, 0], [BIGV, -72], [BIGV, -BIGV], [0, -BIGV]]} color={PURP} o={sC} />
          </>
        }
      >
        {/* L2: a circle in the corner touches both axes but misses the slanted line */}
        <Circ v={FULL} k={GHOST} dashed fill={0.08} o={ease(f, wf(scene, 2, 'inside it'), 12) * fadeTo(f, l3(0), 0)} />
        <XMark at={P(-1.5, -1.5)} size={46} opacity={xo * fadeTo(f, l3(0), 0)} />
        <XMark at={P(-3, 8.5)} size={46} opacity={xo * fadeTo(f, l3(0), 0)} />
        <XMark at={P(8.5, -2)} size={46} opacity={xo * fadeTo(f, l3(0), 0)} />
        <Glow p={P(1, 1)} o={ease(f, g1, 12)} />
        <Glow p={P(6, 6)} o={ease(f, g2, 12)} />
        <Glow p={P(-2, 2)} o={ease(f, g3, 12)} />
        <Glow p={P(3, -3)} o={ease(f, g4, 12)} />
      </Fig>
      <Text x={PANEL} y={150} w={940} size={70} weight={900} style={fadeUp(f, 4)}>
        Where can a circle sit?
      </Text>
      <div style={{ position: 'absolute', left: PANEL, top: 300, display: 'flex', flexDirection: 'column', gap: 26, fontSize: 52, fontWeight: 800 }}>
        <Swatch o={tri} color="rgba(12,194,129,0.5)">the triangle</Swatch>
        <Swatch o={cA} color="rgba(138,145,160,0.7)">3 corners</Swatch>
        <Swatch o={sA} color="rgba(123,97,255,0.45)">3 across the sides</Swatch>
      </div>
      <Card x={PANEL} y={630} w={940} start={tOnly} color={RED} size={48} o={1 - ease(f, l3(0), 10)}>
        A corner piece meets<br />only 2 of the lines
      </Card>
      <Card x={PANEL} y={630} w={940} start={wf(scene, 3, 'four spots')} color={C.primary} size={50}>
        4 spots: 1 inside + 3 across the sides
      </Card>
    </>
  );
};

const Swatch: React.FC<{ color: string; o: number; children: React.ReactNode }> = ({ color, o, children }) => (
  <div style={{ display: 'flex', alignItems: 'center', gap: 24, opacity: o }}>
    <div style={{ width: 60, height: 44, borderRadius: 12, background: color }} />
    {children}
  </div>
);

/** Tangent points from an outside point p to circle (c, r). */
const tangentPts = (p: Pt, c: Pt, r: number): [Pt, Pt] => {
  const d = Math.hypot(p[0] - c[0], p[1] - c[1]);
  const base = Math.atan2(p[1] - c[1], p[0] - c[0]);
  const a = Math.acos(r / d);
  return [
    [c[0] + r * Math.cos(base + a), c[1] + r * Math.sin(base + a)],
    [c[0] + r * Math.cos(base - a), c[1] + r * Math.sin(base - a)],
  ];
};

const Tools: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const V1: V = { ox: 400, oy: 690, u: 90 };
  const P = mk(V1);
  const K: Circle = { c: [2, 2], r: 2, color: GREEN };
  const tSq = wf(scene, 0, 'both axes');
  const tEach = wf(scene, 0, 'each one');
  const tDist = wf(scene, 0, 'distance');
  const tCorner = wf(scene, 0, 'corner');
  const O = P(0, 0), X = P(2, 0), Y = P(0, 2), Cc = P(2, 2);
  const cc: Pt = [1260, 640], rr = 110, pp: Pt = [1730, 470];
  const [t1, t2] = tangentPts(pp, cc, rr);
  const o2 = ease(f, wf(scene, 1, 'from any point'), 12);
  return (
    <>
      <Fig v={V1} id="tools" showAB={false} tri={0}>
        <Circ v={V1} k={K} prog={ease(f, 6, 24)} />
        <rect x={O[0]} y={Cc[1]} width={Cc[0] - O[0]} height={O[1] - Cc[1]} fill="none" stroke={C.muted} strokeWidth={4} strokeDasharray="12 10" opacity={ease(f, tSq, 12)} />
        <Seg a={O} b={X} color={GREEN} o={ease(f, tEach, 10)} />
        <Seg a={O} b={Y} color={GREEN} o={ease(f, tEach + 8, 10)} />
        <Dot p={X} color={GREEN} o={ease(f, tEach, 10)} />
        <Dot p={Y} color={GREEN} o={ease(f, tEach + 8, 10)} />
        <Lab p={[(O[0] + X[0]) / 2 + 50, O[1]]} dy={56} t="r from O" o={ease(f, tDist, 10)} color={GREEN} />
        <Lab p={[O[0], (O[1] + Y[1]) / 2]} dx={-12} t="r from O" anchor="end" o={ease(f, tDist + 8, 10)} color={GREEN} />
        <Lab p={Cc} dx={14} dy={-36} t="(r, r)" o={ease(f, tCorner, 10)} />
      </Fig>
      <Text x={PANEL} y={130} w={940} size={56} weight={900} style={fadeUp(f, 4)}>
        Tool 1: touch both axes
      </Text>
      <Eq y={215} tex={'(r,\\ 0)\\ \\text{and}\\ (0,\\ r)'} start={tEach} size={56} />
      <Text x={PANEL} y={330} w={940} size={56} weight={900} style={fadeUp(f, at(scene, 1, 0))}>
        Tool 2: two touching lines
      </Text>
      <Stage>
        <g opacity={o2}>
          <circle cx={cc[0]} cy={cc[1]} r={rr} fill={C.violet} opacity={0.14} />
          <circle cx={cc[0]} cy={cc[1]} r={rr} fill="none" stroke={C.violet} strokeWidth={7} />
          <Seg a={pp} b={t1} color={MAG} ticks={2} />
          <Seg a={pp} b={t2} color={MAG} ticks={2} />
          <Dot p={pp} color={C.ink} r={12} />
        </g>
        <Lab p={[1480, 790]} t="equal lengths" o={ease(f, wf(scene, 1, 'equally long'), 12)} color={MAG} size={54} />
      </Stage>
    </>
  );
};

const Inside: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const v: V = { ox: 360, oy: 730, u: 100 };
  const P = mk(v);
  const B = P(4, 0), A = P(0, 3), T = P(1.6, 1.8), X = P(1, 0), Y = P(0, 1);
  const tDist = wf(scene, 0, 'distance');
  const tB = wf(scene, 1, 'from b'), tA = wf(scene, 1, 'from point a');
  const [q4, q3] = [wf(scene, 1, 'four minus'), wf(scene, 1, 'three minus')];
  const s0 = ease(f, tDist, 10);
  const s1 = ease(f, tB, 14), s2 = ease(f, tA, 14);
  const [e1, e2] = [wf(scene, 2, 'four minus'), wf(scene, 2, 'equals five')];
  const tR = wf(scene, 2, 'r is one', 2);
  return (
    <>
      <Fig v={v} id="inside" lab={1}>
        <Circ v={v} k={INC} prog={ease(f, 4, 30)} w={8} />
        <Dot p={X} color={GREEN} o={s0} />
        <Dot p={Y} color={GREEN} o={s0} />
        <Seg a={P(0, 0)} b={X} color={GREEN} o={s0} w={10} />
        <Seg a={P(0, 0)} b={Y} color={GREEN} o={s0} w={10} />
        <Lab p={[(P(0, 0)[0] + X[0]) / 2, P(0, 0)[1]]} dy={44} t="r" color={GREEN} o={s0} />
        <Lab p={[P(0, 0)[0], (P(0, 0)[1] + Y[1]) / 2]} dx={-30} t="r" color={GREEN} o={s0} />
        <Seg a={B} b={X} color={MAG} o={s1} ticks={1} />
        <Seg a={B} b={T} color={MAG} o={s1} ticks={1} />
        <Seg a={A} b={Y} color={CYAN} o={s2} ticks={2} />
        <Seg a={A} b={T} color={CYAN} o={s2} ticks={2} />
        <Dot p={T} o={s1} />
        <Lab p={[(B[0] + X[0]) / 2, B[1]]} dy={56} t="4 − r" color={MAG} o={ease(f, q4, 12)} />
        <Lab p={[A[0], (A[1] + Y[1]) / 2]} dx={-38} anchor="end" t="3 − r" color={CYAN} o={ease(f, q3, 12)} />
        <Lab p={P(1, 1)} t="r = 1" color={GREEN} size={50} o={ease(f, tR, 12)} />
      </Fig>
      <Text x={PANEL} y={150} w={940} size={50} weight={800} style={fadeUp(f, tDist)}>
        Touching the legs: <span style={{ color: GREEN }}>r</span> from the corner
      </Text>
      <Eq y={270} tex={'\\text{from } B:\\ 4-r'} start={q4} color={MAG} />
      <Eq y={370} tex={'\\text{from } A:\\ 3-r'} start={q3} color={CYAN} />
      <Prog y={530} size={64} parts={[['(4-r)+(3-r)', e1], ['=5', e2]]} />
      <Eq y={630} tex={'7-2r=5'} start={e2 + 20} size={64} />
      <Eq y={740} tex={'r=1'} start={tR} size={72} color={C.green} />
    </>
  );
};

const Big: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const v: V = { ox: 240, oy: 745, u: 46 };
  const P = mk(v);
  const B = P(4, 0), A = P(0, 3), T = P(2.4, 1.2);
  const tBeyond = wf(scene, 0, 'beyond');
  const tB = wf(scene, 1, 'from b'), tA = wf(scene, 1, 'from point a');
  const [qB, qA] = [wf(scene, 1, 'r minus four'), wf(scene, 1, 'r minus three')];
  const [e1, e2, e3] = [wf(scene, 2, 'together'), wf(scene, 2, 'two r'), wf(scene, 2, 'r equals six')];
  const s0 = ease(f, tBeyond, 10);
  const s1 = ease(f, tB, 14), s2 = ease(f, tA, 14);
  return (
    <>
      <Fig v={v} id="big" lab={1}>
        <Circ v={v} k={BIG} prog={ease(f, 4, 40)} w={8} />
        <Dot p={P(6, 0)} color={PURPLE} o={s0} />
        <Dot p={P(0, 6)} color={PURPLE} o={s0} />
        <Seg a={B} b={P(6, 0)} color={MAG} o={s1} ticks={1} />
        <Seg a={A} b={P(0, 6)} color={CYAN} o={s2} ticks={2} />
        <Seg a={B} b={T} color={MAG} o={s1} ticks={1} />
        <Seg a={A} b={T} color={CYAN} o={s2} ticks={2} />
        <Dot p={T} o={s2} />
        <Lab p={P(5, 0)} dx={50} dy={-62} t="r − 4" color={MAG} o={ease(f, qB, 12)} />
        <Lab p={P(0, 4.5)} dx={58} anchor="start" t="r − 3" color={CYAN} o={ease(f, qA, 12)} />
        <Lab p={P(6, 6)} t="r = 6" color={PURPLE} size={64} o={ease(f, e3, 12)} />
      </Fig>
      <Text x={PANEL} y={150} w={940} size={50} weight={800} style={fadeUp(f, at(scene, 0, 0.2))}>
        Across the slanted side
      </Text>
      <Eq y={270} tex={'\\text{from } B:\\ r-4'} start={qB} color={MAG} />
      <Eq y={370} tex={'\\text{from } A:\\ r-3'} start={qA} color={CYAN} />
      <Eq y={520} tex={'(r-4)+(r-3)=5'} start={e1} size={64} />
      <Eq y={625} tex={'2r=12'} start={e2} size={64} />
      <Eq y={730} tex={'r=6'} start={e3} size={72} color={C.green} />
    </>
  );
};

const Left: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const v: V = { ox: 475, oy: 520, u: 75 };
  const P = mk(v);
  const B = P(4, 0), A = P(0, 3), T = P(-0.8, 3.6);
  const tL = wf(scene, 0, 'on the left');
  const t1 = wf(scene, 1, 'height r');
  const [q3] = [wf(scene, 1, 'three minus')];
  const t2 = wf(scene, 2, 'negative r');
  const q4 = wf(scene, 2, 'four plus');
  const t3 = wf(scene, 3, 'from b');
  const tS = wf(scene, 3, 'three minus');
  const [e1, e2, e3] = [wf(scene, 3, 'five'), wf(scene, 3, 'set them equal'), wf(scene, 3, 'r equals two')];
  const s1 = ease(f, t1, 12), s2 = ease(f, t2, 14), s3 = ease(f, t3, 14);
  return (
    <>
      <Fig v={v} id="left" lab={1} aOff={[34, -30]}>
        <Circ v={v} k={LEFT} prog={ease(f, 4, 36)} w={8} />
        <Dot p={P(0, 2)} color={ORANGE} o={s1} />
        <Dot p={P(-2, 0)} color={ORANGE} o={s2} />
        <Seg a={B} b={P(-2, 0)} color={MAG} o={s2} ticks={1} />
        <Seg a={B} b={A} color={MAG} o={s3} ticks={0} />
        <Seg a={A} b={P(0, 2)} color={CYAN} o={s1} ticks={2} />
        <Seg a={A} b={T} color={CYAN} o={s3} ticks={2} />
        <Dot p={T} o={s3} />
        <Lab p={P(0, 2.5)} dx={-44} anchor="end" t="3 − r" color={CYAN} o={ease(f, q3, 12)} />
        <Lab p={P(1, 0)} dy={56} t="4 + r" color={MAG} o={ease(f, q4, 12)} />
        <Lab p={P(2, 1.5)} dx={44} dy={-30} t="5" color={MAG} o={ease(f, e1, 12)} />
        <Lab p={P(-1, 3.75)} dx={34} dy={-40} anchor="start" t="3 − r" color={CYAN} o={ease(f, tS, 12)} />
        <Lab p={P(-2, 1.1)} t="r = 2" color={ORANGE} size={56} o={ease(f, e3, 12)} />
      </Fig>
      <Text x={PANEL} y={150} w={940} size={50} weight={800} style={fadeUp(f, tL - 40)}>
        Across the side on the y-axis
      </Text>
      <Eq y={250} tex={'\\text{from } A:\\ 3-r'} start={q3} color={CYAN} />
      <Eq y={350} tex={'\\text{from } B:\\ 4+r'} start={q4} color={MAG} />
      <Eq y={490} tex={'4+r=5+(3-r)'} start={tS + 8} size={64} />
      <Eq y={595} tex={'4+r=8-r'} start={e2 + 6} size={64} />
      <Eq y={700} tex={'r=2'} start={e3} size={72} color={C.green} />
    </>
  );
};

const Low: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const v: V = { ox: 300, oy: 375, u: 70 };
  const P = mk(v);
  const B = P(4, 0), A = P(0, 3), T = P(4.8, -0.6);
  const t0 = wf(scene, 0, 'on the x-axis');
  const t1 = wf(scene, 1, 'three plus r');
  const t2 = wf(scene, 2, 'five');
  const t2b = wf(scene, 2, 'four minus r');
  const [e1, e2] = [wf(scene, 3, 'three plus r'), wf(scene, 3, 'r equals three')];
  const s1 = ease(f, wf(scene, 1, 'from point a'), 12);
  const s2 = ease(f, t2, 14);
  return (
    <>
      <Fig v={v} id="low" lab={1} bOff={[44, -34]}>
        <Circ v={v} k={LOW} prog={ease(f, 4, 36)} w={8} />
        <Dot p={P(3, 0)} color={BLUE} o={ease(f, t0, 12)} />
        <Dot p={P(0, -3)} color={BLUE} o={ease(f, t0, 12)} />
        <Seg a={A} b={P(0, -3)} color={CYAN} o={s1} />
        <Seg a={A} b={B} color={CYAN} o={s2} />
        <Seg a={B} b={T} color={MAG} o={ease(f, t2b, 14)} ticks={1} />
        <Seg a={B} b={P(3, 0)} color={MAG} o={ease(f, t2b, 14)} ticks={1} />
        <Dot p={T} o={ease(f, t2b, 14)} />
        <Lab p={P(0, -1.5)} dx={-18} anchor="end" t="3 + r" color={CYAN} o={ease(f, t1, 12)} />
        <Lab p={P(2, 1.5)} dx={44} dy={-30} t="5" color={CYAN} o={s2} />
        <Lab p={P(3.5, 0)} dy={68} t="4 − r" color={MAG} o={ease(f, t2b, 12)} />
        <Lab p={T} dx={52} dy={2} anchor="start" t="4 − r" color={MAG} o={ease(f, t2b, 12)} />
        <Lab p={P(3, -3)} t="r = 3" color={BLUE} size={56} o={ease(f, e2, 12)} />
      </Fig>
      <Text x={PANEL} y={150} w={940} size={50} weight={800} style={fadeUp(f, wf(scene, 0, 'last'))}>
        Across the side on the x-axis
      </Text>
      <Eq y={250} tex={'\\text{from } A:\\ 3+r'} start={t1} color={CYAN} />
      <Prog y={350} parts={[['\\text{slant, from } A:\\ 5', t2], ['+(4-r)', t2b]]} color={CYAN} />
      <Eq y={500} tex={'3+r=9-r'} start={e1} size={64} />
      <Eq y={620} tex={'r=3'} start={e2} size={72} color={C.green} />
    </>
  );
};

const SolAnswer: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const P = mk(FULL);
  const times = sq(scene, 0, 'one six two three');
  const labels = ['1', '6', '2', '3'];
  const tSum = wf(scene, 0, 'their sum');
  const tTw = wf(scene, 0, 'twelve');
  return (
    <>
      <Fig v={FULL} id="answer" lab={1}>
        {ALL.map((k, i) => (
          <Circ key={i} v={FULL} k={k} prog={ease(f, times[i] - 4, 20)} />
        ))}
        {ALL.map((k, i) => (
          <Lab key={i} p={P(k.c[0], k.c[1])} t={labels[i]} color={k.color} size={i === 0 ? 52 : 72} o={ease(f, times[i], 8)} />
        ))}
      </Fig>
      <Prog y={300} size={84} parts={[['1+6+2+3', tSum], ['=12', tTw]]} />
      <Answer x={1500} y={640} value="D" chime={CHIME} start={lineEnd(scene, 0)} />
    </>
  );
};

// ---------- solution 2 ----------

const Setup: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const P = mk(FULL);
  const tDia = wf(scene, 1, 'center');
  const tPerp = wf(scene, 2, 'distance');
  const tR = wf(scene, 2, 'must also be');
  const d1 = ease(f, tDia, 12);
  const dots = ease(f, wf(scene, 1, 'r comma r'), 12) * (1 - ease(f, tPerp, 8));
  const foot: Pt = [1 + 0.6, 1 + 0.8];
  const perp = ease(f, tPerp + 6, 14);
  const [e1, e2, e3] = [wf(scene, 3, 'three x'), wf(scene, 3, 'drop'), wf(scene, 3, 'divide')];
  return (
    <>
      <Fig v={FULL} id="setup" lab={1}>
        <line x1={P(-9, -9)[0]} y1={P(-9, -9)[1]} x2={P(14, 14)[0]} y2={P(14, 14)[1]} stroke={C.muted} strokeWidth={4} strokeDasharray="14 10" opacity={d1} />
        <line x1={P(-9, 9)[0]} y1={P(-9, 9)[1]} x2={P(9, -9)[0]} y2={P(9, -9)[1]} stroke={C.muted} strokeWidth={4} strokeDasharray="14 10" opacity={d1} />
        <Lab p={P(9, 9)} dx={75} dy={50} t="y = x" color={C.muted} size={48} o={d1} />
        <Lab p={P(4.2, -4.2)} dx={110} dy={26} t="y = −x" color={C.muted} size={48} o={d1} />
        {[[2.5, 2.5], [-2.5, 2.5], [2.5, -2.5], [-2.5, -2.5]].map(([x, y], i) => (
          <Dot key={i} p={P(x, y)} color={PURPLE} o={dots} r={13} />
        ))}
        <Circ v={FULL} k={INC} o={0.9 * ease(f, tPerp, 10)} />
        <Seg a={P(1, 1)} b={P(foot[0], foot[1])} color={MAG} prog={perp} w={8} />
        <Dot p={P(1, 1)} color={GREEN} o={perp} />
        <Lab p={P(1.6, 1.8)} dx={56} dy={-34} t="= r" color={MAG} size={52} o={ease(f, tR, 12)} />
      </Fig>
      <Text x={PANEL} y={118} w={940} size={60} weight={900} style={fadeUp(f, 4)}>
        A faster way: algebra
      </Text>
      <Eq y={200} tex={'\\text{center }(\\pm r,\\ \\pm r)'} start={tDia} size={60} color={PURPLE} />
      <Eq y={278} tex={'\\text{distance to the line}=r'} start={tR} size={56} color={MAG} />
      <Eq y={358} tex={'3x+4y-12'} start={e1} size={60} />
      <Eq y={436} tex={'\\left|3x+4y-12\\right|'} start={e2} size={60} />
      <Eq y={550} tex={'\\text{distance}=\\dfrac{\\left|3x+4y-12\\right|}{5}'} start={e3} size={60} color={C.green} />
      <Eq y={750} tex={'\\sqrt{3^2+4^2}=5'} start={wf(scene, 4, 'square root')} size={60} color={C.violet} />
    </>
  );
};

const Cases: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const P = mk(FULL);
  const lit = (t: number, dur = 22) => ease(f, t, dur);
  const L = (i: number) => scene.lines[i].from;
  const s0 = wf(scene, 0, 'center');
  const [c6, cor, c1] = [wf(scene, 0, 'so r is six', 3), wf(scene, 0, 'or one'), wf(scene, 0, 'or one', 1)];
  const sFive = wf(scene, 0, 'five r');
  const s1 = wf(scene, 1, 'center');
  const s1b = wf(scene, 1, 'twelve minus r');
  const c2 = wf(scene, 1, 'r equals two', 2);
  const s2 = wf(scene, 2, 'center');
  const s2b = wf(scene, 2, 'r plus twelve');
  const c3 = wf(scene, 2, 'r equals three', 2);
  const s3 = wf(scene, 3, 'center');
  const s3b = wf(scene, 3, 'seven r plus');
  const tNo = wf(scene, 3, 'no positive');
  const ghost = ease(f, tNo, 14);
  const y = [150, 250, 350, 450];
  return (
    <>
      <Fig v={FULL} id="cases" lab={[1 - ghost, 1, 1]}>
        <Circ v={FULL} k={INC} prog={lit(c1)} w={8} />
        <Circ v={FULL} k={BIG} prog={lit(c6)} w={8} />
        <Circ v={FULL} k={LEFT} prog={lit(c2)} w={8} />
        <Circ v={FULL} k={LOW} prog={lit(c3)} w={8} />
        <Circ v={FULL} k={GHOST} dashed fill={0.05} o={ghost} />
        <XMark at={P(-1.5, -1.5)} size={44} opacity={ghost} />
      </Fig>
      <Fade end={L(1)}>
        <Eq y={y[0]} tex={'(r,\\ r):\\ \\left|7r-12\\right|=5r'} start={s0} />
        <Prog y={y[1]} parts={[['7r-12=5r', sFive], [`\\ \\Rightarrow\\ r=\\textcolor{${PURPLE}}{6}`, c6]]} />
        <Prog y={y[2]} parts={[['12-7r=5r', cor], [`\\ \\Rightarrow\\ r=\\textcolor{${GREEN}}{1}`, c1]]} />
      </Fade>
      <Fade end={L(2)}>
        <Eq y={y[0]} tex={'(-r,\\ r):\\ \\left|r-12\\right|=5r'} start={s1} />
        <Prog y={y[1]} parts={[['12-r=5r', s1b], [`\\ \\Rightarrow\\ r=\\textcolor{${ORANGE}}{2}`, c2]]} />
        <Eq y={y[2]} tex={'r-12=5r\\ \\Rightarrow\\ r<0'} start={s1b + 40} color={C.muted} />
      </Fade>
      <Fade end={L(3)}>
        <Eq y={y[0]} tex={'(r,\\ -r):\\ \\left|-r-12\\right|=5r'} start={s2} />
        <Prog y={y[1]} parts={[['r+12=5r', s2b], [`\\ \\Rightarrow\\ r=\\textcolor{${BLUE}}{3}`, c3]]} />
      </Fade>
      {/* each radius stays on screen after its own panel is gone */}
      <Prog y={640} size={64} parts={[[`\\text{radii: }\\textcolor{${PURPLE}}{6}`, c6], [`,\\ \\textcolor{${GREEN}}{1}`, c1], [`,\\ \\textcolor{${ORANGE}}{2}`, c2], [`,\\ \\textcolor{${BLUE}}{3}`, c3]]} />
      <Eq y={y[0]} tex={'(-r,\\ -r):\\ \\left|-7r-12\\right|=5r'} start={s3} />
      <Eq y={y[1]} tex={'7r+12=5r'} start={s3b} />
      <Eq y={y[2]} tex={`\\textcolor{${RED}}{\\text{no } r>0}`} start={tNo} />
    </>
  );
};

const Bonus: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const P = mk(FULL);
  const pul = (a: number) => 1 + 0.25 * win(f, a, a + 30);
  const [t3, t4, t5] = sq(scene, 0, 'three four five');
  const tSame = wf(scene, 0, 'same four');
  const tTw = wf(scene, 0, 'twelve');
  const tTw2 = wf(scene, 0, 'is twelve', 1);
  const on = ease(f, t3 - 4, 10);
  return (
    <>
      <Fig v={FULL} id="bonus" lab={1}>
        {ALL.map((k, i) => <Circ key={i} v={FULL} k={k} />)}
        <g opacity={on} transform={`translate(${P(0, 1.5)[0] - 34} ${P(0, 1.5)[1]}) scale(${pul(t3)})`}><Lab p={[0, 0]} t="3" color={CYAN} size={60} /></g>
        <g opacity={on} transform={`translate(${P(2, 0)[0]} ${P(2, 0)[1] + 50}) scale(${pul(t4)})`}><Lab p={[0, 0]} t="4" color={MAG} size={60} /></g>
        <g opacity={on} transform={`translate(${P(2, 1.5)[0] + 38} ${P(2, 1.5)[1] - 30}) scale(${pul(t5)})`}><Lab p={[0, 0]} t="5" size={60} /></g>
      </Fig>
      <Prog y={150} size={72} parts={[['1+6+2+3', tSame], ['=12', tTw]]} />
      <Prog y={260} size={72} parts={[['3+4+5', t3], ['=12', tTw2]]} color={C.green} />
      <Card x={PANEL} y={400} w={940} start={wf(scene, 1, 'every right triangle')} color={C.violet} size={52}>
        Every right triangle: the 4 radii add up to the perimeter
      </Card>
      <Card x={PANEL} y={640} w={940} start={wf(scene, 2, 'pick this way')} color={C.primary} size={50}>
        Hard to draw?<br />Use the distance formula
      </Card>
    </>
  );
};

const Struck: React.FC<{ children: React.ReactNode }> = ({ children }) => (
  <span style={{ position: 'relative', display: 'inline-block' }}>
    {children}
    <span style={{ position: 'absolute', left: -8, right: -8, top: '50%', height: 7, marginTop: -3, borderRadius: 4, background: RED }} />
  </span>
);

const TrapCard: React.FC<{ y: number; start: number; chip: string; sum: string }> = ({ y, start, chip, sum }) => (
  <Card x={PANEL} y={y} w={940} start={start} color={RED} size={52}>
    <span style={{ display: 'inline-flex', alignItems: 'center', gap: 40 }}>
      <Struck><Tex tex={chip} size={56} /></Struck>
      <Tex tex={sum} size={56} />
    </span>
  </Card>
);

const Traps: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const P = mk(FULL);
  const l = (i: number, a = 0) => at(scene, i, a);
  // [inside, big, left, low] opacity after each line
  const op = [[1, 1, 0.15, 0.15], [1, 1, 1, 0.15], [1, 1, 0.15, 1], [1, 1, 1, 1]];
  const cur = (k: number) => {
    let o = op[0][k];
    for (let i = 1; i < 4; i++) o += (op[i][k] - op[i - 1][k]) * ease(f, l(i, 0), 14);
    return o;
  };
  const tx = (i: number) => wf(scene, i, i === 0 ? 'one plus six' : i === 1 ? 'one plus two' : i === 2 ? 'one plus six' : 'twelve plus one');
  const dia = ease(f, wf(scene, 0, 'only tried'), 12) * (1 - ease(f, l(1, 0), 10));
  const q = (i: number, name: string) => ease(f, wf(scene, i, name), 12);
  const note = (i: number, text: string) => (
    <Fade key={i} end={i < 3 ? l(i + 1, 0) : 1e9}>
      <Text x={PANEL} y={710} w={940} size={52} weight={800} color={RED} style={fadeUp(f, l(i, 0.55))}>{text}</Text>
    </Fade>
  );
  return (
    <>
      <Fig v={FULL} id="traps" lab={1}>
        <line x1={P(-9, -9)[0]} y1={P(-9, -9)[1]} x2={P(14, 14)[0]} y2={P(14, 14)[1]} stroke={C.muted} strokeWidth={4} strokeDasharray="14 10" opacity={dia} />
        <Lab p={P(-1.8, -4.3)} t="y = x" color={C.muted} size={48} o={dia} />
        {ALL.map((k, i) => <Circ key={i} v={FULL} k={k} o={cur(i)} />)}
        <Lab p={P(3, -3)} t="?" size={80} color={RED} o={q(1, 'circle below') * (1 - ease(f, l(2, 0), 10))} />
        <Lab p={P(-2, 2)} t="?" size={80} color={RED} o={q(2, 'circle on the left') * (1 - ease(f, l(3, 0), 10))} />
        <circle cx={P(1, 1)[0]} cy={P(1, 1)[1]} r={FULL.u + 14} fill="none" stroke={RED} strokeWidth={6} strokeDasharray="12 8" opacity={q(3, 'counted')} />
        <Lab p={P(1, 1)} t="×2" size={48} color={RED} o={q(3, 'counted')} />
      </Fig>
      <TrapCard y={118} start={tx(0)} chip={'\\text{A}\\ 7'} sum={'1+6'} />
      <TrapCard y={258} start={tx(1)} chip={'\\text{B}\\ 9'} sum={'1+2+6'} />
      <TrapCard y={398} start={tx(2)} chip={'\\text{C}\\ 10'} sum={'1+6+3'} />
      <TrapCard y={538} start={tx(3)} chip={'\\text{E}\\ 13'} sum={'12+1'} />
      {note(0, 'Only the centers (r, r)')}
      {note(1, 'The circle below is missing')}
      {note(2, 'The circle on the left is missing')}
      {note(3, 'The inside circle counted twice')}
    </>
  );
};

// ---------- variant ----------

const Variant: SceneComponent = ({ scene }) => {
  return (
    <>
      <VariantFig id="variant" />
      <Chip x={PANEL} y={140} start={wf(scene, 0, 'your turn')}><Tex tex="x=0" size={54} /></Chip>
      <Chip x={PANEL + 250} y={140} start={wf(scene, 0, 'your turn', 0, 6)}><Tex tex="y=0" size={54} /></Chip>
      <Chip x={PANEL} y={260} start={wf(scene, 0, 'twenty x')}><Tex tex="20x+21y=420" size={54} /></Chip>
      <Card x={PANEL} y={440} w={940} start={at(scene, 1, 0.05)} color={C.violet} size={56}>
        <Mark on={wf(scene, 1, 'sum')}>Sum of the radii</Mark> of every circle touching all three?
      </Card>
    </>
  );
};

const VariantAnswer: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const v: V = { ox: 350, oy: 590, u: 6.4 };
  const P = mk(v);
  const K: Circle[] = [
    { c: [6, 6], r: 6, color: GREEN },
    { c: [35, 35], r: 35, color: PURPLE },
    { c: [-14, 14], r: 14, color: ORANGE },
    { c: [15, -15], r: 15, color: BLUE },
  ];
  const ex = ['(21-r)+(20-r)=29', '(r-21)+(r-20)=29', '21+r=29+(20-r)', '20+r=29+(21-r)'];
  const res = ['6', '35', '14', '15'];
  const ys = [110, 248, 386, 524];
  const sideO = ease(f, wf(scene, 0, 'twenty'), 10);
  const side29 = ease(f, wf(scene, 0, 'twenty nine'), 10);
  const tDraw = [1, 2, 3, 4].map((i) => scene.lines[i].from + 6);
  const tRes = [1, 2, 3, 4].map((i) => wf(scene, i, 'so r is', 3));
  const fin = sq(scene, 5, 'six thirty fourteen fifteen seventy');
  const tPer = wf(scene, 5, 'perimeter');
  return (
    <>
      <Fig v={v} id="vans" ab={VAR} lab={1}>
        {K.map((k, i) => <Circ key={i} v={v} k={k} prog={ease(f, tDraw[i], 30)} w={5} />)}
        <Lab p={P(0, 10)} dx={-36} t="20" color={CYAN} size={52} o={sideO} />
        <Lab p={P(10.5, 0)} dy={44} t="21" color={MAG} size={52} o={ease(f, wf(scene, 0, 'twenty one'), 10)} />
        <Lab p={P(10.5, 10)} dx={44} dy={-26} t="29" size={52} o={side29} />
      </Fig>
      <Fade end={scene.lines[1].from}>
        <Prog y={120} size={56} parts={[['20^2+21^2', wf(scene, 0, 'sides')], ['=841=29^2', wf(scene, 0, 'twenty nine')]]} />
      </Fade>
      {ex.map((t, i) => (
        <React.Fragment key={i}>
          <Eq y={ys[i]} tex={t} start={scene.lines[i + 1].from + 10} size={56} />
          <Eq y={ys[i] + 68} tex={`r=\\textcolor{${K[i].color}}{${res[i]}}`} start={tRes[i]} size={56} x={PANEL + 60} />
        </React.Fragment>
      ))}
      <Prog y={690} size={60} parts={[['6', fin[0]], ['+35', fin[1]], ['+14', fin[2]], ['+15', fin[3]], ['=70', fin[4]]]} />
      <Eq y={772} tex={'20+21+29=70'} start={tPer} size={60} color={C.green} />
      <Answer x={1742} y={640} value="70" chime={CHIME} start={lineEnd(scene, 5)} />
    </>
  );
};

// ---------- recap ----------

const Recap: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const tIn = wf(scene, 0, 'one inside');
  const tAc = wf(scene, 0, 'one across');
  return (
    <>
      <Fig v={FULL} id="recap" lab={1}>
        {ALL.map((k, i) => <Circ key={i} v={FULL} k={k} prog={ease(f, i === 0 ? tIn : tAc + (i - 1) * 14, 24)} />)}
      </Fig>
      <Card x={PANEL} y={190} w={940} start={wf(scene, 0, 'three lines')} color={C.primary} size={56}>
        3 lines → 4 touching circles:<br />1 inside + 1 across each side
      </Card>
      <Card x={PANEL} y={500} w={940} start={at(scene, 1, 0.1)} color={C.violet} size={56}>
        r from the corner<br />+ equal tangents
      </Card>
      <SignOff start={at(scene, 2, 0.1)} text="See you at the next one!" />
    </>
  );
};

const SCENES: Record<string, SceneComponent> = {
  intro: Intro,
  question: Question,
  asked: Asked,
  try1: makePause(false),
  'sol1-where': Where,
  'sol1-tools': Tools,
  'sol1-inside': Inside,
  'sol1-big': Big,
  'sol1-left': Left,
  'sol1-low': Low,
  'sol1-answer': SolAnswer,
  'sol2-setup': Setup,
  'sol2-cases': Cases,
  'sol2-bonus': Bonus,
  traps: Traps,
  variant: Variant,
  try2: makePause(true),
  'variant-answer': VariantAnswer,
  recap: Recap,
};

export const Video: React.FC<{ timeline: Timeline | null }> = ({ timeline }) =>
  timeline ? <Explainer timeline={timeline} scenes={SCENES} badge="AMC 10-style · Level 4" /> : null;

// YouTube thumbnail (`<slug>-thumb`): the three lines, the mint triangle and the green circle only. No other circles, no radii, no answer.
export const Thumb: React.FC = () => {
  const v: V = { ox: 150, oy: 430, u: 34 };
  const P = mk(v);
  return (
    <ThumbFrame chip="AMC 10 Practice" lines={['Add the', <span key="j" style={{ color: RED }}>Radii</span>]}>
      <svg viewBox="0 0 680 640" style={{ width: '100%', height: '100%' }}>
        <defs><clipPath id="tclip"><rect x={0} y={0} width={680} height={640} rx={20} /></clipPath></defs>
        <g clipPath="url(#tclip)">
          <path d={`M ${P(0, 0).join(' ')} L ${P(4, 0).join(' ')} L ${P(0, 3).join(' ')} Z`} fill={C.primary} opacity={0.2} />
          <line x1={P(-9, 0)[0]} y1={P(-9, 0)[1]} x2={P(20, 0)[0]} y2={P(20, 0)[1]} stroke={LINE} strokeWidth={8} />
          <line x1={P(0, -9)[0]} y1={P(0, -9)[1]} x2={P(0, 20)[0]} y2={P(0, 20)[1]} stroke={LINE} strokeWidth={8} />
          <line x1={P(-4, 6)[0]} y1={P(-4, 6)[1]} x2={P(13, -6.75)[0]} y2={P(13, -6.75)[1]} stroke={LINE} strokeWidth={8} />
          <circle cx={P(1, 1)[0]} cy={P(1, 1)[1]} r={v.u} fill={GREEN} opacity={0.2} />
          <circle cx={P(1, 1)[0]} cy={P(1, 1)[1]} r={v.u} fill="none" stroke={GREEN} strokeWidth={9} />
        </g>
      </svg>
    </ThumbFrame>
  );
};
