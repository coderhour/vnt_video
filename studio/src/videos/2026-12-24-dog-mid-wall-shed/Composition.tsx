import { Audio, Sequence, staticFile, useCurrentFrame } from 'remotion';
import { ease, fadeTo, fadeUp } from '../../lib/anim';
import { Explainer, at, type Scene, type SceneComponent, type Timeline } from '../../lib/Explainer';
import { Countdown } from '../../lib/PauseCard';
import { Stage, type Pt } from '../../lib/grid';
import { NUNITO } from '../../lib/fonts';
import { SignOff } from '../../lib/Brand';
import { Tex } from '../../lib/Tex';
import { Answer, Confetti, Mark, Pill, Text } from '../../lib/ui';
import { C } from '../../lib/theme';
import { ThumbFrame } from '../../lib/Thumb';
import WORDS from './words.json';

export const SLUG = '2026-12-24-dog-mid-wall-shed';
const CHIME = staticFile(`${SLUG}/sfx/fs-541985.mp3`); // Freesound CC0, see sfx/FREESOUND-CREDITS.md
const TICK = staticFile(`${SLUG}/sfx/fs-668355.mp3`);

type Words = Record<string, [string, number][]>;
const WS = (s: Scene, i: number): [string, number][] =>
  (WORDS as unknown as Words)[`${s.id}:${i}`].flatMap(([w, f]) => w.split('-').map((p): [string, number] => [p, f]));

/** Scene-relative frame of a spoken phrase in line i (word timing, words.json). */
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
/** Frame just after the last spoken word of line i (answer chimes go here). */
const lineEnd = (s: Scene, i: number) => {
  const ws = WS(s, i);
  return Math.min(s.lines[i].from + s.lines[i].frames - 4, s.lines[i].from + ws[ws.length - 1][1] + 14);
};

// ---------- geometry (maths coordinates, y up) ----------
// Tie point P = (0, 0) = the middle of the shed's front wall. Shed = [-W/2, W/2] x [-H, 0]. Leash L. D = P to the idle dog
// (shed metres) on its slack leash: the pre-pause figures are off-scale (GG.D asserted in verify.py).
type Geo = { W: number; H: number; L: number; D: number; U: number; ox: number; oy: number };
const GG: Geo = { W: 12, H: 4, L: 10, D: 6.6, U: 35, ox: 480, oy: 490 };
const GV: Geo = { W: 16, H: 7, L: 14, D: 9, U: 26, ox: 480, oy: 490 };
const mk = (g: Geo) => (x: number, y: number): Pt => [g.ox + g.U * x, g.oy - g.U * y];

const GREEN = C.primary;
const VIOLET = C.violet;
const AMBER = C.amber;
const LEASH = '#8a5a2b';
const GREY = '#e6e6e6';
const PX = 940; // right panel x
const f2 = (n: number) => n.toFixed(2);
const P = (p: Pt) => `${f2(p[0])} ${f2(p[1])}`;
const RAD = Math.PI / 180;

const pulse = (f: number, s: number, d = 24) => {
  const t = (f - s) / d;
  return t < 0 || t > 1 ? 0 : Math.sin(Math.PI * t);
};
/** 0 -> 1 across [a, b] frames (clamped, smooth). */
const prog = (f: number, a: number, b: number) => {
  const t = Math.min(1, Math.max(0, (f - a) / (b - a)));
  return t * t * (3 - 2 * t);
};
const seen = (f: number, a: number, b = 1e9, d = 10) => ease(f, a, d) * (1 - ease(f, b, d));

// ---------- region paths ----------
/** Point at distance r from P (or from (cx, 0)) at `deg` degrees. */
const polar = (g: Geo, r: number, deg: number, cx = 0) => mk(g)(cx + r * Math.cos(deg * RAD), r * Math.sin(deg * RAD));
/** Half circle in front, sweeping from the left wall line over the top to the right (p = 1 is all of it). */
const halfPath = (g: Geo, p: number) => {
  const R = g.L * g.U;
  return `M ${P(mk(g)(0, 0))} L ${P(polar(g, g.L, 180))} A ${R} ${R} 0 0 1 ${P(polar(g, g.L, 180 * (1 - p)))} Z`;
};
type Side = 1 | -1; // 1 = right front corner, -1 = left
/** End of the leash after bending `p` of a quarter turn around the front corner. */
const sideEnd = (g: Geo, s: Side, p: number): Pt => {
  const r = g.L - g.W / 2;
  return mk(g)(s * (g.W / 2 + r * Math.cos(90 * p * RAD)), -r * Math.sin(90 * p * RAD));
};
const sidePath = (g: Geo, s: Side, p: number) => {
  const r = (g.L - g.W / 2) * g.U;
  return `M ${P(mk(g)((s * g.W) / 2, 0))} L ${P(mk(g)(s * g.L, 0))} A ${r} ${r} 0 0 ${s === 1 ? 1 : 0} ${P(sideEnd(g, s, p))} Z`;
};
/** Trap D: a half circle at the front corner; its inner half lies on the shed. */
const wrongHalf = (g: Geo, s: Side) => {
  const r = g.L - g.W / 2;
  return `M ${P(mk(g)(s * g.L, 0))} A ${r * g.U} ${r * g.U} 0 0 ${s === 1 ? 1 : 0} ${P(mk(g)(s * (g.W / 2 - r), 0))} Z`;
};

// ---------- drawing pieces ----------
const Label: React.FC<{ p: Pt; text: string; color?: string; size?: number; opacity?: number }> = ({ p, text, color = C.ink, size = 48, opacity = 1 }) =>
  opacity <= 0 ? null : (
    <text x={p[0]} y={p[1]} fill={color} opacity={opacity} fontFamily={NUNITO} fontWeight={900} fontSize={size} textAnchor="middle" dominantBaseline="middle" paintOrder="stroke" stroke={C.bg} strokeWidth={8}>
      {text}
    </text>
  );

const Seg: React.FC<{ a: Pt; b: Pt; color: string; width?: number; progress?: number; opacity?: number; dashed?: boolean }> = ({ a, b, color, width = 9, progress = 1, opacity = 1, dashed }) =>
  progress <= 0 || opacity <= 0 ? null : (
    <line x1={a[0]} y1={a[1]} x2={a[0] + (b[0] - a[0]) * progress} y2={a[1] + (b[1] - a[1]) * progress} stroke={color} strokeWidth={width} strokeLinecap="round" opacity={opacity} strokeDasharray={dashed ? '14 12' : undefined} />
  );

const Cross: React.FC<{ p: Pt; r?: number; opacity: number }> = ({ p, r = 30, opacity }) => (
  <path d={`M ${p[0] - r} ${p[1] - r} l ${2 * r} ${2 * r} M ${p[0] + r} ${p[1] - r} l ${-2 * r} ${2 * r}`} stroke={C.red} strokeWidth={Math.max(7, r / 2.5)} strokeLinecap="round" opacity={opacity} />
);

/** A simple drawn dog in side view, facing left (face = 1: right). Centre at p, about 110 x 80 px; the tail wags. */
const Dog: React.FC<{ p: Pt; s?: number; face?: 1 | -1 }> = ({ p, s = 1, face = -1 }) => {
  const f = useCurrentFrame();
  return (
    <g transform={`translate(${f2(p[0])} ${f2(p[1])}) scale(${-face * s} ${s})`} stroke="#5b3a1a" strokeWidth={3.5} strokeLinecap="round" strokeLinejoin="round">
      <path d="M 34 -6 Q 50 -14 50 -32" fill="none" strokeWidth={8} transform={`rotate(${f2(12 * Math.sin(f / 4))} 34 -6)`} />
      {[-18, -6, 20, 32].map((x) => <line key={x} x1={x} y1={8} x2={x} y2={32} strokeWidth={8} />)}
      <rect x={-26} y={-14} width={64} height={30} rx={15} fill="#e0a960" />
      <path d="M -20 -10 L -34 -24" strokeWidth={18} stroke="#e0a960" />
      <rect x={-60} y={-28} width={26} height={16} rx={8} fill="#f3d3a2" />
      <circle cx={-32} cy={-28} r={16} fill="#e0a960" />
      <path d="M -26 -40 Q -10 -38 -14 -14 Q -26 -14 -28 -30 Z" fill="#a86a2c" />
      <circle cx={-58} cy={-24} r={4} fill="#333" stroke="none" />
      <circle cx={-38} cy={-32} r={3} fill="#333" stroke="none" />
      <path d="M -30 -10 L -18 -18" stroke={C.red} strokeWidth={7} />
    </g>
  );
};

const Leash: React.FC<{ pts: Pt[] }> = ({ pts }) => <polyline points={pts.map(P).join(' ')} fill="none" stroke={LEASH} strokeWidth={6} strokeLinecap="round" strokeLinejoin="round" />;

/** Leash from P to e; slack = 1 is a loose S (always in front of the wall), 0 is pulled straight. */
const LooseLeash: React.FC<{ g: Geo; e: Pt; slack: number; thick?: number }> = ({ g, e, slack, thick = 0 }) => {
  const O = mk(g)(0, 0);
  const [dx, dy] = [e[0] - O[0], e[1] - O[1]];
  const k = 0.75 * slack;
  const c1: Pt = [O[0] + dx / 3 - k * dy, O[1] + dy / 3 + k * dx];
  const c2: Pt = [O[0] + (2 * dx) / 3 + k * dy, O[1] + (2 * dy) / 3 - k * dx];
  return <path d={`M ${P(O)} C ${P(c1)} ${P(c2)} ${P(e)}`} fill="none" stroke={LEASH} strokeWidth={6 + 5 * thick} strokeLinecap="round" />;
};

type FigProps = {
  g?: Geo;
  half?: number; // sweep progress of the green half circle (0..1)
  right?: number;
  left?: number;
  halfOp?: number;
  rightOp?: number;
  leftOp?: number;
  walls?: number; // the numbers W and H + "shed"
  hCol?: string; // colour of the short wall's number
  pLabel?: number;
  pDx?: number;
  children?: React.ReactNode;
};

/** The figure's contents, without the <Stage>. */
const FigG: React.FC<FigProps> = ({ g = GG, half = 0, right = 0, left = 0, halfOp = 1, rightOp = 1, leftOp = 1, walls = 1, hCol = C.ink, pLabel = 1, pDx = 0, children }) => {
  const m = mk(g);
  const O = m(0, 0);
  const a = m(-g.W / 2, 0);
  const c = m(g.W / 2, -g.H);
  const region = (d: string, col: string, op: number) => (
    <g opacity={op}>
      <path d={d} fill={col} opacity={0.28} />
      <path d={d} fill="none" stroke={col} strokeWidth={4} strokeLinejoin="round" />
    </g>
  );
  return (
    <>
      {half > 0 && region(halfPath(g, half), GREEN, halfOp)}
      {right > 0 && region(sidePath(g, 1, right), VIOLET, rightOp)}
      {left > 0 && region(sidePath(g, -1, left), AMBER, leftOp)}
      <rect x={a[0]} y={a[1]} width={c[0] - a[0]} height={c[1] - a[1]} fill={GREY} stroke={C.ink} strokeWidth={4} strokeLinejoin="round" />
      <Label p={[O[0], c[1] - 28]} text={String(g.W)} opacity={walls} />
      <Label p={[c[0] - 30, (a[1] + c[1]) / 2]} text={String(g.H)} color={hCol} opacity={walls} />
      <Label p={[a[0] + 74, c[1] - 30]} text="shed" color={C.muted} opacity={walls} />
      {children}
      <circle cx={O[0]} cy={O[1]} r={9} fill={C.ink} />
      <Label p={[O[0] + pDx, O[1] + 36]} text="P" opacity={pLabel} />
    </>
  );
};
const Fig: React.FC<FigProps> = (p) => (
  <Stage>
    <FigG {...p} />
  </Stage>
);

/** Idle pose: slack leash, dog g.D from P at IDLE_DEG, leash length labelled. */
const IDLE_DEG = 125;
const IdleDog: React.FC<{ g?: Geo; thick?: number; dogSize?: number; font?: number }> = ({ g = GG, thick = 0, dogSize = 1, font = 52 }) => {
  const O = mk(g)(0, 0);
  const e = polar(g, g.D, IDLE_DEG);
  return (
    <>
      <LooseLeash g={g} e={e} slack={1} thick={thick} />
      <Label p={[(O[0] + e[0]) / 2 + 1.7 * font, (O[1] + e[1]) / 2 - 0.5 * font]} text={String(g.L)} size={font} color={LEASH} />
      <Dog p={e} s={dogSize} />
    </>
  );
};

type Part = [string, number];
/** A maths line on the right panel: parts appear one by one, each at its own frame. */
const Eq: React.FC<{ y: number; parts: Part[]; end?: number; size?: number; color?: string }> = ({ y, parts, end = 1e9, size = 56, color = C.ink }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: PX, top: y, whiteSpace: 'nowrap', display: 'flex', alignItems: 'center', gap: 16, opacity: 1 - ease(f, end, 10) }}>
      {parts.map(([tex, start], i) => (
        <div key={i} style={fadeUp(f, start)}>
          <Tex tex={tex} size={size} color={color} />
        </div>
      ))}
    </div>
  );
};

const Chip: React.FC<{ x: number; tex: string; color: string; start: number }> = ({ x, tex, color, start }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x, top: 118, background: C.card, borderRadius: 22, padding: '6px 26px', border: `4px solid ${color}`, boxShadow: '0 4px 14px rgba(30,40,80,0.07)', whiteSpace: 'nowrap', ...fadeUp(f, start) }}>
      <Tex tex={tex} size={56} color={color} />
    </div>
  );
};

const Tag: React.FC<{ x: number; y: number; color: string; start: number; children: React.ReactNode }> = ({ x, y, color, start, children }) => {
  const f = useCurrentFrame();
  return <div style={{ position: 'absolute', left: x, top: y, background: color, color: '#fff', borderRadius: 999, padding: '8px 28px', fontSize: 48, fontWeight: 900, whiteSpace: 'nowrap', ...fadeUp(f, start) }}>{children}</div>;
};

const CHOICES = ['50\\pi', '54\\pi', '58\\pi', '66\\pi', '100\\pi'];
const ChoicePanel: React.FC<{ x: number; y: number; start?: (i: number) => number; good?: number; hot?: number }> = ({ x, y, start = () => 0, good = 0, hot = 0 }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x, top: y, display: 'flex', flexWrap: 'nowrap', gap: 12 }}>
      {CHOICES.map((c, i) => {
        const g = i === 2 ? good : 0;
        return (
          <div key={c} style={{ ...fadeUp(f, start(i), 10), background: g > 0.05 ? 'rgba(33,196,93,0.2)' : C.card, border: `4px solid ${g > 0.05 ? C.green : hot > 0.05 ? VIOLET : 'transparent'}`, borderRadius: 18, padding: '4px 9px', fontSize: 48, fontWeight: 800, boxShadow: '0 4px 14px rgba(30,40,80,0.07)', whiteSpace: 'nowrap', display: 'flex', alignItems: 'center', gap: 8 }}>
            <span style={{ color: C.muted }}>{'ABCDE'[i]}</span>
            <Tex tex={c} size={48} />
          </div>
        );
      })}
    </div>
  );
};

const card: React.CSSProperties = { position: 'absolute', background: C.card, borderRadius: 32, padding: '22px 36px', fontSize: 48, fontWeight: 600, lineHeight: 1.36, boxShadow: '0 8px 30px rgba(30,40,80,0.07)' };

const Prompt: React.FC<{ m1: number; m2: number; m3: number }> = ({ m1, m2, m3 }) => (
  <>
    A dog is tied with a <Mark on={m1}>10 meter leash</Mark> to point <i>P</i>, the middle of one long side of a <Mark on={m2}>12 by 4 meter</Mark> shed, as shown. The dog must stay outside the shed. What is the{' '}
    <Mark on={m3}>area the dog can reach</Mark>, in square meters?
  </>
);

const ShedPulse: React.FC<{ op: number }> = ({ op }) => {
  const a = mk(GG)(-GG.W / 2, 0);
  return <rect x={a[0]} y={a[1]} width={GG.W * GG.U} height={GG.H * GG.U} fill="none" stroke={VIOLET} strokeWidth={10} opacity={op} />;
};

// ---------- scenes ----------

const Intro: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  return (
    <>
      <Fig>
        <ShedPulse op={pulse(f, wf(scene, 0, 'shed'), 34)} />
        <IdleDog thick={pulse(f, wf(scene, 0, 'long leash'), 34)} />
        <Label p={mk(GG)(5, 6)} text="?" size={130} color={GREEN} opacity={ease(f, wf(scene, 0, 'how much'), 10)} />
      </Fig>
      <Text x={PX} y={330} w={900} size={96} weight={900} color={C.ink} style={fadeUp(f, 4)}>
        How much <span style={{ color: GREEN }}>room to play</span>?
      </Text>
    </>
  );
};

const Question: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const O = mk(GG)(0, 0);
  return (
    <>
      <Fig>
        <ShedPulse op={pulse(f, wf(scene, 1, 'twelve by'), 50)} />
        <IdleDog thick={pulse(f, wf(scene, 0, 'ten meter leash'), 40)} />
        <circle cx={O[0]} cy={O[1]} r={26} fill="none" stroke={GREEN} strokeWidth={7} opacity={pulse(f, wf(scene, 0, 'point p'), 60)} />
      </Fig>
      <Pill x={PX} y={110} color={VIOLET} style={{ ...fadeUp(f, 0), fontSize: 48 }}>AMC 8-style</Pill>
      <div style={{ ...card, left: PX, top: 208, width: 940, ...fadeUp(f, 2) }}>
        <Prompt m1={wf(scene, 0, 'ten meter leash')} m2={wf(scene, 1, 'twelve by')} m3={wf(scene, 2, 'area')} />
      </div>
      <ChoicePanel x={PX} y={720} start={(i) => 6 + i * 4} hot={pulse(f, wf(scene, 2, 'here are'), 45)} />
    </>
  );
};

const Asked: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const m = mk(GG);
  const hz = ease(f, wf(scene, 0, 'every spot'), 20);
  return (
    <>
      <Fig>
        <ShedPulse op={pulse(f, wf(scene, 1, 'shed'), 60)} />
        <IdleDog />
        {[m(5, 5.5), m(-8.8, 1), m(8.8, -1.2), m(0, -6.6)].map((p, i) => <Label key={i} p={p} text="?" size={110} color={GREEN} opacity={hz} />)}
      </Fig>
      <div style={{ ...card, left: PX, top: 130, width: 920 }}>
        <b>10 m</b> leash tied at <i>P</i>, <b>12 by 4 m</b> shed. What area can the dog reach?
      </div>
      <Text x={PX} y={390} w={920} size={60} weight={900} color={GREEN} style={fadeUp(f, wf(scene, 0, 'every spot'))}>
        Every spot the dog can get to
      </Text>
      <Text x={PX} y={520} w={900} size={56} weight={800} color={C.ink} style={fadeUp(f, wf(scene, 1, 'every place'))}>
        Where can the leash go?
      </Text>
      <ChoicePanel x={PX} y={720} />
    </>
  );
};

const PauseCardScene: React.FC<{ scene: Scene; g: Geo; children: React.ReactNode; choices?: boolean }> = ({ scene, g, children, choices }) => {
  const f = useCurrentFrame();
  return (
    <>
      <Fig g={g}>
        <IdleDog g={g} dogSize={0.9} font={48} />
      </Fig>
      <div style={{ ...card, left: 60, top: 130, width: 1290, ...fadeUp(f, 2) }}>{children}</div>
      {choices && <ChoicePanel x={600} y={680} />}
      <Countdown scene={scene} seconds={5} x={1640} y={440} tick={TICK} />
    </>
  );
};

const PauseG: SceneComponent = ({ scene }) => (
  <PauseCardScene scene={scene} g={{ ...GG, U: 34, ox: 300, oy: 700 }} choices>
    <Prompt m1={0} m2={0} m3={0} />
  </PauseCardScene>
);

// ----- Solution 1 -----

/** The dog's leash pulls straight (a -> b), then sweeps from the left wall line over the top to the right (b -> c). */
const Sweep: React.FC<{ g: Geo; a: number; b: number; c: number; dogSize?: number }> = ({ g, a, b, c, dogSize = 1 }) => {
  const f = useCurrentFrame();
  const pull = prog(f, a, b);
  const deg = f >= b ? 180 * (1 - prog(f, b, c)) : IDLE_DEG + (180 - IDLE_DEG) * pull;
  const e = polar(g, g.D + (g.L - g.D) * pull, deg);
  const O = mk(g)(0, 0);
  if (f < a) return <IdleDog g={g} dogSize={dogSize} />;
  return (
    <>
      <LooseLeash g={g} e={e} slack={1 - pull} />
      <Label p={[(O[0] + e[0]) / 2, (O[1] + e[1]) / 2 - 42 * Math.cos(deg * RAD) ** 2]} text={String(g.L)} size={52} color={LEASH} />
      <Dog p={[e[0], Math.max(160, e[1])]} s={dogSize} face={deg < 90 ? 1 : -1} />
    </>
  );
};

const Big: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const g = GG;
  const O = mk(g)(0, 0);
  const tSweep = wf(scene, 1, 'sweeps');
  const tEnd = scene.lines[2].from;
  const tHit = wf(scene, 2, 'every direction');
  const tOut = scene.lines[3].from;
  const R = g.L * g.U;
  return (
    <>
      <Fig half={prog(f, tSweep, tEnd)} walls={1 - seen(f, tHit - 8, tOut)} pLabel={1 - seen(f, tHit - 8, tOut)}>
        <path d={`M ${O[0] - R} ${O[1]} A ${R} ${R} 0 0 0 ${O[0] + R} ${O[1]}`} fill="none" stroke={C.muted} strokeWidth={5} strokeDasharray="14 12" opacity={ease(f, wf(scene, 3, 'half of all'), 14)} />
        <Sweep g={g} a={wf(scene, 1, 'leash pulls')} b={tSweep} c={tEnd} />
        <Seg a={mk(g)(-g.W / 2, 0)} b={mk(g)(g.W / 2, 0)} color={C.red} width={12} opacity={seen(f, wf(scene, 2, 'straight wall'), tOut)} />
        {[-22, -56, -90, -124, -158].map((d, i) => {
          const e = polar(g, 2.6, d);
          return (
            <g key={d} opacity={1 - ease(f, tOut, 10)}>
              <Seg a={O} b={e} color={C.red} width={6} progress={ease(f, tHit + i * 5, 12)} />
              <Cross p={e} r={11} opacity={ease(f, tHit + 12 + i * 5, 6)} />
            </g>
          );
        })}
        <Label p={mk(g)(0, 5.4)} text="½" size={110} color={GREEN} opacity={ease(f, wf(scene, 3, 'half circle'), 12)} />
      </Fig>
      <Eq y={260} parts={[['\\pi \\times 10 \\times 10', wf(scene, 4, 'pi times')], ['= 100\\pi', wf(scene, 4, 'one hundred pi')]]} />
      <Eq y={390} color={GREEN} parts={[['\\dfrac{1}{2} \\times 100\\pi', wf(scene, 5, 'half of')], ['= 50\\pi', wf(scene, 5, 'fifty pi')]]} />
      <Chip x={PX} tex="50\pi" color={GREEN} start={lineEnd(scene, 5)} />
    </>
  );
};

/** Dog on the leash bent around a front corner by `p` of a quarter turn; it stands beside the wall, never on the shed. */
const BentDog: React.FC<{ g: Geo; s: Side; p: number; dogSize?: number }> = ({ g, s, p, dogSize = 1 }) => {
  const m = mk(g);
  const e = sideEnd(g, s, p);
  return (
    <>
      <Leash pts={[m(0, 0), m((s * g.W) / 2, 0), e]} />
      <Dog p={[e[0] + s * 66 * dogSize * p, e[1]]} s={dogSize} face={s} />
    </>
  );
};

const Corner: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const g = GG;
  const m = mk(g);
  const O = m(0, 0);
  const B = m(6, 0);
  const A = m(-6, 0);
  const L = scene.lines;
  const tWalk = wf(scene, 0, 'walk');
  const tBend = wf(scene, 0, 'leash bends');
  const tSwing = wf(scene, 3, 'swing');
  const swing = prog(f, tSwing, wf(scene, 3, 'short wall', 1));
  const wiggle = 0.3 * pulse(f, tBend, L[1].from + 14 - tBend); // a first look at the bend, and back
  // Walking along the wall: the 10 m leash bows out in front until it is pulled straight.
  const cx = 100 + (g.L * g.U - 100) * prog(f, tWalk, tBend);
  const lift = Math.min(1, (g.L * g.U - cx) / 80); // past the corner the dog steps down onto the wall line, where BentDog takes over
  const bow = Math.sqrt((3 * cx * (g.L * g.U - cx)) / 8);
  const tHalf = wf(scene, 1, 'six meters');
  const tSix = wf(scene, 2, 'six meters');
  const tFill = wf(scene, 4, 'leftover');
  const tRad = wf(scene, 4, 'radius four');
  const l6 = L[6].from;
  const swingL = prog(f, wf(scene, 6, 'four meters'), wf(scene, 6, 'another four'));
  const hl = (on: number) => seen(f, on, l6);
  return (
    <>
      <Fig half={1} right={f >= tFill ? prog(f, tFill, tRad - 10) : 0} left={f >= wf(scene, 6, 'four meters') ? swingL : 0}>
        <Seg a={O} b={B} color={VIOLET} width={14} opacity={hl(tSix)} progress={ease(f, tSix, 20)} />
        <Seg a={O} b={A} color={AMBER} width={14} progress={ease(f, wf(scene, 6, 'six meters'), 20)} />
        <Label p={m(3, -1.05)} text="6" color={VIOLET} opacity={ease(f, tHalf, 10)} />
        <Label p={m(-3, -1.05)} text="6" color={AMBER} opacity={ease(f, tHalf, 10)} />
        {f < tBend ? (
          <>
            <path d={`M ${P(O)} Q ${f2(O[0] + cx / 2)} ${f2(O[1] - 2 * bow)} ${f2(O[0] + cx)} ${f2(O[1] - 14 * lift)}`} fill="none" stroke={LEASH} strokeWidth={6} strokeLinecap="round" />
            <Dog p={[O[0] + cx, O[1] - 38 * lift]} face={1} />
          </>
        ) : f < l6 ? (
          <BentDog g={g} s={1} p={Math.max(wiggle, swing)} />
        ) : (
          <BentDog g={g} s={-1} p={swingL} />
        )}
        <Seg a={B} b={m(10, 0)} color={VIOLET} width={8} opacity={hl(tRad)} />
        <Label p={m(7.4, 1.1)} text="4" color={VIOLET} size={56} opacity={seen(f, wf(scene, 2, 'leaves four', 1), tSwing + 15)} />
        <Label p={m(8, 1.1)} text="r = 4" color={VIOLET} opacity={hl(tRad)} />
        <path d={`M ${B[0] + 30} ${B[1]} v 30 h -30`} fill="none" stroke={C.ink} strokeWidth={5} opacity={hl(wf(scene, 4, 'quarter turn'))} />
      </Fig>
      <Chip x={PX} tex="50\pi" color={GREEN} start={0} />
      <Chip x={PX + 240} tex="4\pi" color={VIOLET} start={lineEnd(scene, 5)} />
      <Chip x={PX + 440} tex="4\pi" color={AMBER} start={wf(scene, 6, 'four pi')} />
      <Eq y={260} parts={[['12 \\div 2', wf(scene, 1, 'middle')], ['= 6', tHalf]]} />
      <Eq y={370} color={VIOLET} parts={[['10 - 6', wf(scene, 2, 'ten minus')], ['= 4', wf(scene, 2, 'leaves four', 1)]]} />
      <Eq y={490} color={VIOLET} parts={[['\\dfrac{1}{4} \\times \\pi \\times 4 \\times 4', wf(scene, 5, 'one quarter')], ['= \\dfrac{16\\pi}{4}', wf(scene, 5, 'sixteen pi')], ['= 4\\pi', wf(scene, 5, 'four pi')]]} />
    </>
  );
};

const Check: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const g = GG;
  const m = mk(g);
  const B = m(6, 0);
  const K = m(6, -4);
  const L = scene.lines;
  const tShort = wf(scene, 0, 'short wall');
  const l2 = L[2].from;
  const op = 1 - ease(f, l2, 10);
  const end = lineEnd(scene, 4);
  return (
    <>
      <Fig half={1} right={1} left={1} hCol={f >= tShort && f < l2 ? C.red : C.ink}>
        <g opacity={op}>
          <Seg a={B} b={K} color={C.red} width={14} opacity={seen(f, tShort, L[1].from)} />
          <Leash pts={[m(0, 0), B]} />
          <Seg a={B} b={K} color={LEASH} width={8} progress={ease(f, wf(scene, 1, 'leftover leash'), 36)} />
          <Label p={m(6.8, -1)} text="4" color={LEASH} opacity={ease(f, wf(scene, 1, 'four meters'), 10)} />
          <circle cx={K[0]} cy={K[1]} r={22} fill="none" stroke={C.red} strokeWidth={6} opacity={ease(f, wf(scene, 0, 'back corner'), 10)} />
          <Label p={[K[0] + 60, K[1] + 60]} text="0 m left" color={C.red} opacity={ease(f, wf(scene, 1, 'nothing left'), 10)} />
        </g>
        <path d={halfPath(g, 1)} fill={GREEN} opacity={0.45 * pulse(f, wf(scene, 2, 'front'), 40)} />
        <path d={sidePath(g, 1, 1)} fill={VIOLET} opacity={0.6 * pulse(f, wf(scene, 2, 'one is on'), 36)} />
        <path d={sidePath(g, -1, 1)} fill={AMBER} opacity={0.6 * pulse(f, wf(scene, 2, 'each side'), 36)} />
      </Fig>
      <Chip x={PX} tex="50\pi" color={GREEN} start={0} />
      <Chip x={PX + 240} tex="4\pi" color={VIOLET} start={0} />
      <Chip x={PX + 440} tex="4\pi" color={AMBER} start={0} />
      <Eq y={300} size={64} parts={[['50\\pi', wf(scene, 3, 'fifty pi')], ['+\\,4\\pi', wf(scene, 3, 'plus four')], ['+\\,4\\pi', wf(scene, 3, 'plus four', 0, 0, 1)], ['= 58\\pi', wf(scene, 4, 'fifty eight')]]} />
      <ChoicePanel x={PX} y={470} good={ease(f, wf(scene, 4, 'choice c', 1), 10)} />
      <Confetti x={1410} y={700} start={end} seed={5} />
      <Answer x={1410} y={710} value="C" start={end} chime={CHIME} />
    </>
  );
};

// ----- Solution 2 -----

const Half: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const g = GG;
  const m = mk(g);
  const tMirror = wf(scene, 0, 'mirror image');
  const tBack = wf(scene, 4, 'other half');
  const wash = seen(f, wf(scene, 1, 'right half'), tBack, 20);
  const t25 = wf(scene, 2, 'twenty five');
  const t4 = wf(scene, 3, 'four pi');
  const back = ease(f, tBack, 20);
  return (
    <>
      <Fig half={1} right={1} left={1} walls={0} pDx={36}>
        <rect x={40} y={116} width={g.ox - 40} height={600} fill={C.bg} opacity={0.82 * wash} />
        <path d={`M ${P(m(0, 0))} L ${P(m(0, 10))} A ${10 * g.U} ${10 * g.U} 0 0 1 ${P(m(10, 0))} Z`} fill={GREEN} opacity={0.4 * pulse(f, wf(scene, 2, 'quarter circle'), 60)} />
        <path d={sidePath(g, 1, 1)} fill={VIOLET} opacity={0.5 * pulse(f, wf(scene, 3, 'quarter circle'), 60)} />
        <Seg a={m(0, 10.3)} b={m(0, -5.4)} color={C.ink} width={5} dashed opacity={ease(f, tMirror, 14)} />
        <Label p={m(3.6, 4)} text="25π" size={60} color={GREEN} opacity={ease(f, t25, 10)} />
        <Label p={m(7.5, -1.45)} text="4π" color={VIOLET} opacity={ease(f, t4, 10)} />
        <Label p={m(-3.6, 4)} text="25π" size={60} color={GREEN} opacity={back} />
        <Label p={m(-7.5, -1.45)} text="4π" color={AMBER} opacity={back} />
      </Fig>
      <Eq y={180} color={GREEN} parts={[['100\\pi \\div 4', wf(scene, 2, 'quarter circle')], ['= 25\\pi', t25]]} />
      <Eq y={300} parts={[['25\\pi + 4\\pi', wf(scene, 3, 'together')], ['= 29\\pi', wf(scene, 3, 'twenty nine')]]} />
      <Eq y={420} size={72} color="#17a34a" parts={[['2 \\times 29\\pi', wf(scene, 4, 'two times')], ['= 58\\pi', wf(scene, 4, 'fifty eight')]]} />
      <Tag x={PX} y={590} color={VIOLET} start={wf(scene, 5, 'mirror line')}>
        Mirror line? Do half, then double
      </Tag>
    </>
  );
};

// ----- Traps -----

const TrapCard: React.FC<{ start: number; end?: number; tex: string; sub: React.ReactNode }> = ({ start, end = 1e9, tex, sub }) => {
  const f = useCurrentFrame();
  const s = fadeUp(f, start);
  return (
    <div style={{ position: 'absolute', left: PX, top: 260, width: 920, whiteSpace: 'nowrap', background: C.card, border: `6px solid ${C.red}`, borderRadius: 28, padding: '22px 34px', boxShadow: '0 8px 30px rgba(30,40,80,0.08)', ...s, opacity: (s.opacity as number) * (1 - ease(f, end, 10)) }}>
      <Tex tex={tex} size={60} color={C.ink} />
      <div style={{ fontSize: 48, fontWeight: 800, color: C.red, marginTop: 8, lineHeight: 1.3 }}>{sub}</div>
    </div>
  );
};

const Missed: React.FC<{ s: Side; op: number }> = ({ s, op }) => (
  <g opacity={op}>
    <path d={sidePath(GG, s, 1)} fill="none" stroke={C.red} strokeWidth={6} strokeDasharray="12 9" />
    <Label p={mk(GG)(s * 8.4, -5.1)} text="missed" color={C.red} />
  </g>
);

const Traps: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const g = GG;
  const m = mk(g);
  const O = m(0, 0);
  const L = scene.lines;
  const [a, b, d, e] = [[0, 1], [1, 2], [2, 4], [4, 5]].map(([i, j]) => seen(f, i ? L[i].from : -20, j < 5 ? L[j].from : 1e9, 10));
  const R = g.L * g.U;
  const abd = Math.min(1, a + b + d);
  const tHalf = ease(f, wf(scene, 2, 'half circle'), 14);
  const tStop = wf(scene, 3, 'stops');
  const red = (path: string) => (
    <>
      <path d={path} fill={C.red} opacity={0.22} />
      <path d={path} fill="none" stroke={C.red} strokeWidth={5} />
    </>
  );
  return (
    <>
      <Fig half={abd > 0.01 ? 1 : 0} halfOp={abd} right={b > 0.01 ? 1 : 0} rightOp={b} walls={1 - Math.min(1, d + e)} pLabel={1 - e}>
        <Missed s={1} op={a} />
        <Missed s={-1} op={a + b} />
        <g opacity={d * tHalf}>
          {red(wrongHalf(g, 1))}
          {red(wrongHalf(g, -1))}
        </g>
        {([1, -1] as Side[]).map((s) => (
          <g key={s} opacity={d}>
            <Seg a={m(6 * s, 0)} b={m(6 * s, -4)} color={C.ink} width={14} opacity={ease(f, wf(scene, 3, 'short wall'), 8)} />
            <Cross p={m(4.3 * s, -1.5)} opacity={ease(f, tStop, 10)} />
          </g>
        ))}
        <g opacity={e}>
          {red(`M ${O[0] - R} ${O[1]} a ${R} ${R} 0 1 1 ${2 * R} 0 a ${R} ${R} 0 1 1 ${-2 * R} 0 Z`)}
          <Cross p={m(0, -2)} r={44} opacity={ease(f, wf(scene, 4, 'no shed'), 10)} />
        </g>
      </Fig>
      <TrapCard start={wf(scene, 0, 'fifty pi')} end={L[1].from} tex="\text{A: } 50\pi" sub="the half circle alone" />
      <TrapCard start={wf(scene, 1, 'fifty four')} end={L[2].from} tex="\text{B: } 50\pi + 4\pi = 54\pi" sub="only one corner piece" />
      <TrapCard
        start={wf(scene, 2, 'sixty six')}
        end={L[4].from}
        tex="\text{D: } 50\pi + 8\pi + 8\pi = 66\pi"
        sub={<>a half circle at each corner:<div style={{ color: C.ink, marginTop: 14 }}><Tex tex="\dfrac{1}{2} \times 16\pi = 8\pi" size={56} /></div></>}
      />
      <TrapCard start={wf(scene, 4, 'one hundred')} tex="\text{E: } 100\pi" sub="the full circle, shed ignored" />
    </>
  );
};

// ----- Variant -----

const Variant: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const O = mk(GV)(0, 0);
  return (
    <>
      <Fig g={GV}>
        <IdleDog g={GV} thick={pulse(f, wf(scene, 0, 'leash'), 50)} />
        <circle cx={O[0]} cy={O[1]} r={26} fill="none" stroke={GREEN} strokeWidth={7} opacity={pulse(f, wf(scene, 1, 'middle'), 50)} />
      </Fig>
      <Pill x={PX} y={130} color={VIOLET} style={{ ...fadeUp(f, 0), fontSize: 48 }}>Your turn</Pill>
      <div style={{ ...card, left: PX, top: 250, width: 900, fontSize: 56, fontWeight: 700, ...fadeUp(f, 4) }}>
        Shed <Mark on={wf(scene, 0, 'sixteen by')}>16 by 7 m</Mark>, leash <Mark on={wf(scene, 0, 'fourteen meters')}>14 m</Mark>, tied at <i>P</i>, the <Mark on={wf(scene, 1, 'middle')}>middle of a long side</Mark>. What area can the dog reach?
      </div>
    </>
  );
};

const PauseV: SceneComponent = ({ scene }) => (
  <PauseCardScene scene={scene} g={{ ...GV, U: 23, ox: 300, oy: 675 }}>
    Shed <b>16 by 7 m</b>, leash <b>14 m</b>, tied at <i>P</i>, the middle of a long side. The dog stays outside the shed. What area can it reach, in square meters?
  </PauseCardScene>
);

const VariantAnswer: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const g = GV;
  const m = mk(g);
  const O = m(0, 0);
  const L = scene.lines;
  const tHalf = wf(scene, 0, 'half is');
  const tDone = L[1].from + 30;
  const t8 = wf(scene, 1, 'eight meters');
  const tQ = wf(scene, 3, 'one quarter');
  const tTwo = wf(scene, 3, 'two corners');
  const l5 = L[5].from;
  const gap = seen(f, wf(scene, 2, 'less than'), L[3].from);
  const K = m(8, -7);
  return (
    <>
      <Fig g={g} half={prog(f, tHalf, tDone)} right={f >= tQ ? 1 : 0} rightOp={ease(f, tQ, 16)} left={f >= tTwo ? 1 : 0} leftOp={ease(f, tTwo, 16)}>
        <Seg a={O} b={m(8, 0)} color={VIOLET} width={14} opacity={seen(f, t8, L[2].from)} progress={ease(f, t8, 20)} />
        <Label p={[m(4, 0)[0], O[1] + 38]} text="8" color={VIOLET} opacity={ease(f, t8, 10)} />
        <Label p={[m(-4, 0)[0], O[1] + 38]} text="8" color={AMBER} opacity={ease(f, t8, 10)} />
        {f < tDone ? (
          <Sweep g={g} a={wf(scene, 0, 'full circle')} b={tHalf} c={tDone} />
        ) : (
          <g opacity={1 - ease(f, tTwo, 10)}>
            <BentDog g={g} s={1} p={prog(f, L[2].from, wf(scene, 2, 'less than'))} />
          </g>
        )}
        <Label p={m(10, 1.6)} text="6" size={56} color={VIOLET} opacity={seen(f, wf(scene, 1, 'leaves six', 1), L[2].from)} />
        <Label p={m(8.9, -2.6)} text="6" color={LEASH} opacity={gap} />
        <Seg a={m(8, -6)} b={K} color={C.red} width={10} opacity={gap} />
        <circle cx={K[0]} cy={K[1]} r={18} fill="none" stroke={C.red} strokeWidth={6} opacity={gap} />
      </Fig>
      <Eq y={260} end={L[1].from} parts={[['\\pi \\times 14 \\times 14', wf(scene, 0, 'pi times')], ['= 196\\pi', wf(scene, 0, 'one hundred')]]} />
      <Eq y={390} end={L[1].from} color={GREEN} parts={[['\\dfrac{1}{2} \\times 196\\pi', tHalf], ['= 98\\pi', wf(scene, 0, 'ninety eight')]]} />
      <Chip x={PX} tex="98\pi" color={GREEN} start={lineEnd(scene, 0)} />
      <Eq y={260} end={L[3].from} parts={[['16 \\div 2', wf(scene, 1, 'sixteen')], ['= 8', wf(scene, 1, 'is eight', 1)]]} />
      <Eq y={370} end={L[3].from} color={VIOLET} parts={[['14 - 8', wf(scene, 1, 'fourteen minus')], ['= 6', wf(scene, 1, 'leaves six', 1)]]} />
      <Eq y={480} end={L[3].from} color={C.red} parts={[['6 < 7', wf(scene, 2, 'seven')]]} />
      <Eq y={260} end={L[4].from} color={VIOLET} parts={[['\\dfrac{1}{4} \\times \\pi \\times 6 \\times 6', tQ], ['= 9\\pi', wf(scene, 3, 'nine')]]} />
      <Eq y={420} end={L[4].from} parts={[['9\\pi + 9\\pi', tTwo], ['= 18\\pi', wf(scene, 3, 'eighteen')]]} />
      <Chip x={PX + 260} tex="18\pi" color={VIOLET} start={lineEnd(scene, 3)} />
      <Eq y={300} size={72} parts={[['98\\pi', wf(scene, 4, 'ninety eight')], ['+\\,18\\pi', wf(scene, 4, 'plus eighteen')]]} />
      <Sequence from={lineEnd(scene, 5)} durationInFrames={60} layout="none">
        <Audio src={CHIME} volume={0.3} />
      </Sequence>
      <div style={{ position: 'absolute', left: PX, top: 440, opacity: ease(f, l5, 10), transform: `scale(${0.85 + 0.15 * ease(f, l5, 10)})`, transformOrigin: 'left center', background: C.green, borderRadius: 30, padding: '8px 44px', boxShadow: '0 12px 30px rgba(33,196,93,0.35)', whiteSpace: 'nowrap' }}>
        <Tex tex="= 116\pi" size={96} color="#fff" />
      </div>
    </>
  );
};

// ----- Recap -----

const Recap: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const g = GG;
  const m = mk(g);
  const bend = ease(f, wf(scene, 1, 'bends'), 14);
  const c1 = ease(f, wf(scene, 0, 'circle pieces'), 12);
  return (
    <>
      <div style={{ opacity: fadeTo(f, scene.lines[2].from) }}>
        <Fig half={1} right={1} left={1}>
          {([1, -1] as Side[]).map((s) => (
            <g key={s} opacity={bend}>
              <Leash pts={[m(0, 0), m(6 * s, 0), sideEnd(g, s, 0.5)]} />
              <circle cx={m(6 * s, 0)[0]} cy={m(6 * s, 0)[1]} r={18} fill="none" stroke={C.ink} strokeWidth={5} />
            </g>
          ))}
          <Label p={m(0, 4.6)} text="half circle" color={GREEN} opacity={c1} />
          <Label p={m(8.4, -5.1)} text="quarter" color={VIOLET} opacity={c1} />
          <Label p={m(-8.4, -5.1)} text="quarter" color={AMBER} opacity={c1} />
        </Fig>
        <Text x={PX + 40} y={260} w={860} size={64} weight={900} color={C.ink} style={fadeUp(f, wf(scene, 0, 'split'))}>
          Split the ground<br />into <span style={{ color: GREEN }}>circle pieces</span>
        </Text>
        <Tag x={PX + 40} y={500} color={VIOLET} start={wf(scene, 1, 'leftover')}>
          leftover leash → smaller piece
        </Tag>
      </div>
      <SignOff start={wf(scene, 2, 'treat')} text="See you next time!" />
      <Confetti x={960} y={380} start={wf(scene, 2, 'see you')} seed={7} />
    </>
  );
};

const SCENES: Record<string, SceneComponent> = {
  intro: Intro,
  question: Question,
  asked: Asked,
  try1: PauseG,
  big: Big,
  corner: Corner,
  check: Check,
  half: Half,
  traps: Traps,
  variant: Variant,
  try2: PauseV,
  'variant-answer': VariantAnswer,
  recap: Recap,
};

export const Video: React.FC<{ timeline: Timeline | null }> = ({ timeline }) =>
  timeline ? <Explainer timeline={timeline} scenes={SCENES} badge="AMC 8-style · Level 5" /> : null;

// Thumbnail: shed, dog, slack leash and a "?". No reach region, no answer.
export const Thumb: React.FC = () => {
  const g: Geo = { ...GG, U: 50, ox: 340, oy: 395 };
  return (
    <ThumbFrame chip="AMC 8 Practice" lines={[<span key="a">Where</span>, <span key="b">Can It</span>, <span key="c" style={{ color: C.red }}>Go?</span>]}>
      <svg viewBox="0 0 680 640" style={{ width: '100%', height: '100%' }}>
        <FigG g={g}>
          <IdleDog g={g} dogSize={1.6} font={72} />
          <Label p={mk(g)(5, 4.8)} text="?" size={200} color={C.red} />
        </FigG>
      </svg>
    </ThumbFrame>
  );
};
