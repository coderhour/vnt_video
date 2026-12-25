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

export const SLUG = '2026-12-24-goat-10-barn';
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
/** Frames of a run of spoken words in order (other words in between are skipped). */
const sq = (s: Scene, i: number, words: string, after?: string) => {
  const ws = WS(s, i);
  let cur = 0;
  if (after) {
    const toks = after.toLowerCase().split(/[^a-z0-9']+/).filter(Boolean);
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


// ---------- geometry (maths coordinates, y up) ----------
// Tie point P = (0, 0) = the barn's bottom-left corner. Barn = [0, W] x [0, H]. Rope L.
type Geo = { W: number; H: number; L: number; U: number; ox: number; oy: number };
const GG: Geo = { W: 8, H: 6, L: 10, U: 33, ox: 490, oy: 492 };
const GV: Geo = { W: 10, H: 6, L: 12, U: 27, ox: 480, oy: 482 };
const mk = (g: Geo) => (x: number, y: number): Pt => [g.ox + g.U * x, g.oy - g.U * y];
/** Distance from P (barn metres) of the idle goat on its slack rope. Asserted in verify.py: the figure is off-scale. */
const IDLE_D = 6.6;

const GREEN = C.primary;
const VIOLET = C.violet;
const AMBER = C.amber;
const ROPE = '#8a5a2b';
const GREY = '#e6e6e6';
const PX = 940; // right panel x
const f2 = (n: number) => n.toFixed(2);
const P = (p: Pt) => `${f2(p[0])} ${f2(p[1])}`;
const RAD = Math.PI / 180;

const pulse = (f: number, s: number, d = 24) => {
  const t = (f - s) / d;
  return t < 0 || t > 1 ? 0 : Math.sin(Math.PI * t);
};
/** 0 -> 1 across [a, b] frames (clamped). */
const prog = (f: number, a: number, b: number) => (b <= a ? (f >= a ? 1 : 0) : Math.min(1, Math.max(0, (f - a) / (b - a))));
const smooth = (t: number) => t * t * (3 - 2 * t);
const seen = (f: number, a: number, b = 1e9, d = 10) => ease(f, a, d) * (1 - ease(f, b, d));

// ---------- region paths ----------
type Sec = { fill: string; stroke: string; d: string };
/** Big region: from straight up, counter-clockwise by p * 270 degrees (p = 1 is the whole three-quarter circle). */
const bigPath = (g: Geo, p: number) => {
  const m = mk(g);
  const O = m(0, 0);
  const deg = 270 * p;
  const a = (90 + deg) * RAD;
  const end = m(g.L * Math.cos(a), g.L * Math.sin(a));
  const R = g.L * g.U;
  return `M ${P(O)} L ${P(m(0, g.L))} A ${R} ${R} 0 ${deg > 180 ? 1 : 0} 0 ${P(end)} Z`;
};
/** Top piece: centre A = (0, H), radius r = L - H, from straight up swinging right (p = 1 lies along the top wall). */
const topEnd = (g: Geo, p: number) => {
  const r = g.L - g.H;
  const a = 90 * (1 - p) * RAD;
  return mk(g)(r * Math.cos(a), g.H + r * Math.sin(a));
};
const topPath = (g: Geo, p: number) => {
  const m = mk(g);
  const r = (g.L - g.H) * g.U;
  return `M ${P(m(0, g.H))} L ${P(m(0, g.L))} A ${r} ${r} 0 0 1 ${P(topEnd(g, p))} Z`;
};
/** Right piece: centre B = (W, 0), radius r = L - W, from pointing right swinging up (p = 1 lies along the right wall). */
const rightEnd = (g: Geo, p: number) => {
  const r = g.L - g.W;
  const a = 90 * p * RAD;
  return mk(g)(g.W + r * Math.cos(a), r * Math.sin(a));
};
const rightPath = (g: Geo, p: number) => {
  const m = mk(g);
  const r = (g.L - g.W) * g.U;
  return `M ${P(m(g.W, 0))} L ${P(m(g.L, 0))} A ${r} ${r} 0 0 0 ${P(rightEnd(g, p))} Z`;
};
const lostPath = (g: Geo) => {
  const m = mk(g);
  const R = g.L * g.U;
  return `M ${P(m(0, 0))} L ${P(m(g.L, 0))} A ${R} ${R} 0 0 0 ${P(m(0, g.L))} Z`;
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

const RightMark: React.FC<{ p: Pt; a: Pt; b: Pt; size?: number; color?: string; width?: number; opacity?: number }> = ({ p, a, b, size = 30, color = C.ink, width = 5, opacity = 1 }) => {
  if (opacity <= 0) return null;
  const un = (q: Pt): Pt => {
    const l = Math.hypot(q[0] - p[0], q[1] - p[1]);
    return [(q[0] - p[0]) / l, (q[1] - p[1]) / l];
  };
  const u = un(a);
  const v = un(b);
  const P1 = [p[0] + size * u[0], p[1] + size * u[1]];
  const P2 = [p[0] + size * (u[0] + v[0]), p[1] + size * (u[1] + v[1])];
  const P3 = [p[0] + size * v[0], p[1] + size * v[1]];
  return <path d={`M ${P1.join(' ')} L ${P2.join(' ')} L ${P3.join(' ')}`} fill="none" stroke={color} strokeWidth={width} strokeLinejoin="round" opacity={opacity} />;
};

/** A simple drawn goat (no emoji), facing left. Centre at p. */
const Goat: React.FC<{ p: Pt; s?: number; opacity?: number; bob?: number }> = ({ p, s = 1, opacity = 1, bob = 0 }) =>
  opacity <= 0 ? null : (
    <g transform={`translate(${f2(p[0])} ${f2(p[1] - bob * 12)}) scale(${s})`} opacity={opacity} stroke="#333" strokeWidth={3.5} strokeLinecap="round" strokeLinejoin="round">
      <line x1={-18} y1={12} x2={-18} y2={34} />
      <line x1={-6} y1={14} x2={-6} y2={34} />
      <line x1={14} y1={14} x2={14} y2={34} />
      <line x1={26} y1={12} x2={26} y2={34} />
      <path d="M 34 -8 Q 46 -16 42 -26" fill="none" />
      <ellipse cx={4} cy={0} rx={34} ry={20} fill="#fff" />
      <path d="M -30 -10 L -44 -34 L -22 -22 Z" fill="#fff" />
      <ellipse cx={-42} cy={-18} rx={17} ry={13} fill="#fff" />
      <path d="M -50 -30 Q -56 -52 -44 -52" fill="none" />
      <path d="M -40 -30 Q -38 -52 -28 -50" fill="none" />
      <path d="M -52 -8 L -56 6" fill="none" />
      <circle cx={-47} cy={-21} r={3} fill="#333" stroke="none" />
    </g>
  );

/** Rope polyline; dashed when slack. */
const Rope: React.FC<{ pts: Pt[]; dashed?: boolean; opacity?: number; width?: number }> = ({ pts, dashed, opacity = 1, width = 5 }) => (
  <polyline points={pts.map(P).join(' ')} fill="none" stroke={ROPE} strokeWidth={width} strokeLinecap="round" strokeLinejoin="round" strokeDasharray={dashed ? '12 10' : undefined} opacity={opacity} />
);


type FigProps = {
  g?: Geo;
  big?: number; // sweep progress of the green fill (0..1)
  topP?: number;
  rightP?: number;
  bigOp?: number;
  topOp?: number;
  rightOp?: number;
  barnOp?: number;
  walls?: number; // wall numbers + "barn"
  wallHL?: { left?: string; bottom?: string };
  lost?: number; // red hatched lost quarter
  pLabel?: number;
  children?: React.ReactNode;
};

/** The figure's contents, without the <Stage>. */
const FigG: React.FC<FigProps> = ({ g = GG, big = 0, topP = 0, rightP = 0, bigOp = 1, topOp = 1, rightOp = 1, barnOp = 1, walls = 1, wallHL = {}, lost = 0, pLabel = 1, children }) => {
  const m = mk(g);
  const O = m(0, 0);
  const a = m(0, g.H);
  const b = m(g.W, 0);
  const c = m(g.W, g.H);
  const outline = (d: string, col: string, op: number) => <path d={d} fill="none" stroke={col} strokeWidth={4} strokeLinejoin="round" opacity={op} />;
  return (
    <>
      <defs>
        <pattern id="hatch" width={16} height={16} patternUnits="userSpaceOnUse" patternTransform="rotate(45)">
          <rect width={16} height={16} fill="rgba(239,67,67,0.10)" />
          <line x1={0} y1={0} x2={0} y2={16} stroke={C.red} strokeWidth={4} opacity={0.55} />
        </pattern>
      </defs>
      {big > 0 && (
        <>
          <path d={bigPath(g, big)} fill={GREEN} opacity={0.25 * bigOp} />
          {outline(bigPath(g, big), GREEN, bigOp)}
        </>
      )}
      {topP > 0 && (
        <>
          <path d={topPath(g, topP)} fill={VIOLET} opacity={0.28 * topOp} />
          {outline(topPath(g, topP), VIOLET, topOp)}
        </>
      )}
      {rightP > 0 && (
        <>
          <path d={rightPath(g, rightP)} fill={AMBER} opacity={0.3 * rightOp} />
          {outline(rightPath(g, rightP), AMBER, rightOp)}
        </>
      )}
      {lost > 0 && (
        <>
          <path d={lostPath(g)} fill="url(#hatch)" opacity={lost} />
          <path d={lostPath(g)} fill="none" stroke={C.red} strokeWidth={4} strokeDasharray="14 10" opacity={lost} />
        </>
      )}
      <rect x={a[0]} y={a[1]} width={c[0] - a[0]} height={O[1] - a[1]} fill={GREY} opacity={barnOp} />
      <rect x={a[0]} y={a[1]} width={c[0] - a[0]} height={O[1] - a[1]} fill="none" stroke={C.ink} strokeWidth={4} strokeLinejoin="round" opacity={Math.max(barnOp, 0.35)} />
      {wallHL.left && <Seg a={O} b={a} color={wallHL.left} width={12} />}
      {wallHL.bottom && <Seg a={O} b={b} color={wallHL.bottom} width={12} />}
      <Label p={[(O[0] + b[0]) / 2, O[1] - 30]} text={String(g.W)} color={wallHL.bottom ?? C.ink} opacity={walls * barnOp} />
      <Label p={[O[0] + 30, (O[1] + a[1]) / 2]} text={String(g.H)} color={wallHL.left ?? C.ink} opacity={walls * barnOp} />
      <Label p={[(O[0] + b[0]) / 2 + 16, (O[1] + a[1]) / 2 - 8]} text="barn" color={C.muted} opacity={walls * barnOp} />
      {children}
      <circle cx={O[0]} cy={O[1]} r={8} fill={C.ink} />
      <Label p={[O[0] + 24, O[1] + 36]} text="P" opacity={pLabel} />
    </>
  );
};
const Fig: React.FC<FigProps> = (p) => (
  <Stage>
    <FigG {...p} />
  </Stage>
);

/** Idle pose: slack (curved, dashed) rope to the lower left, goat IDLE_D from P, rope length labelled. */
const idleEnd = (g: Geo): Pt => mk(g)(-IDLE_D * Math.SQRT1_2, -IDLE_D * Math.SQRT1_2);
const idleLabel = (g: Geo): Pt => {
  const O = mk(g)(0, 0);
  const e = idleEnd(g);
  return [(O[0] + e[0]) / 2 - 36, (O[1] + e[1]) / 2 - 36];
};
const IdleRope: React.FC<{ g?: Geo; thick?: number; label?: number; bob?: number; goatSize?: number }> = ({ g = GG, thick = 0, label = 1, bob = 0, goatSize = 1 }) => {
  const O = mk(g)(0, 0);
  const e = idleEnd(g);
  const d = `M ${P(O)} Q ${P([(O[0] + e[0]) / 2 + 55, (O[1] + e[1]) / 2 + 55])} ${P(e)}`;
  return (
    <>
      <path d={d} fill="none" stroke={ROPE} strokeWidth={5 + 5 * thick} strokeLinecap="round" strokeDasharray="12 10" />
      <Label p={idleLabel(g)} text={String(g.L)} size={52} color={ROPE} opacity={label} />
      <Goat p={[e[0] - 8, e[1] + 2]} s={goatSize} bob={bob} />
    </>
  );
};

/** A maths line on the right panel: parts appear one by one, each at its own frame. */
const Eq: React.FC<{ y: number; parts: Part[]; end?: number; x?: number; size?: number; color?: string }> = ({ y, parts, end = 1e9, x = PX, size = 56, color = C.ink }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x, top: y, whiteSpace: 'nowrap', display: 'flex', alignItems: 'center', gap: 16, opacity: 1 - ease(f, end, 10) }}>
      {parts.map(([tex, start], i) => (
        <div key={i} style={fadeUp(f, start)}>
          <Tex tex={tex} size={size} color={color} />
        </div>
      ))}
    </div>
  );
};
type Part = [string, number];

const Chip: React.FC<{ x: number; y?: number; tex: string; color: string; start: number }> = ({ x, y = 118, tex, color, start }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x, top: y, background: C.card, borderRadius: 22, padding: '6px 26px', border: `4px solid ${color}`, boxShadow: '0 4px 14px rgba(30,40,80,0.07)', whiteSpace: 'nowrap', ...fadeUp(f, start) }}>
      <Tex tex={tex} size={56} color={color} />
    </div>
  );
};

const Tag: React.FC<{ x: number; y: number; color: string; start: number; end?: number; size?: number; children: React.ReactNode }> = ({ x, y, color, start, end = 1e9, size = 50, children }) => {
  const f = useCurrentFrame();
  const s = fadeUp(f, start);
  return (
    <div style={{ position: 'absolute', left: x, top: y, background: color, color: '#fff', borderRadius: 999, padding: '8px 28px', fontSize: size, fontWeight: 900, whiteSpace: 'nowrap', ...s, opacity: (s.opacity as number) * (1 - ease(f, end, 10)) }}>
      {children}
    </div>
  );
};

const CHOICES = ['75\\pi', '76\\pi', '79\\pi', '80\\pi', '100\\pi'];
const ChoicePanel: React.FC<{ x: number; y: number; start?: (i: number) => number; good?: number; w?: number }> = ({ x, y, start = () => 0, good = 0, w = 940 }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, display: 'flex', flexWrap: 'nowrap', gap: 12 }}>
      {CHOICES.map((c, i) => {
        const g = i === 3 ? good : 0;
        return (
          <div
            key={c}
            style={{
              ...fadeUp(f, start(i), 10),
              background: g > 0.05 ? 'rgba(33,196,93,0.2)' : C.card,
              border: `4px solid ${g > 0.05 ? C.green : 'transparent'}`,
              borderRadius: 18,
              padding: '4px 9px',
              fontSize: 48,
              fontWeight: 800,
              boxShadow: '0 4px 14px rgba(30,40,80,0.07)',
              whiteSpace: 'nowrap',
              display: 'flex',
              alignItems: 'center',
              gap: 8,
            }}
          >
            <span style={{ color: C.muted, fontSize: 48 }}>{'ABCDE'[i]}</span>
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
    A goat is tied with a <Mark on={m1}>10 meter rope</Mark> to corner <i>P</i> of an <Mark on={m2}>8 by 6 meter</Mark> barn, as shown. The goat must stay outside the barn. What is the{' '}
    <Mark on={m3}>area of the grass the goat can reach</Mark>, in square meters?
  </>
);

// ---------- scenes ----------

const Intro: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const bob = pulse(f, wf(scene, 0, 'goat'), 22);
  const barn = pulse(f, wf(scene, 0, 'barn'), 30);
  const rope = pulse(f, wf(scene, 0, 'ten meters'), 34);
  const a = mk(GG)(0, GG.H);
  return (
    <>
      <Fig>
        <rect x={a[0] - 6} y={a[1] - 6} width={GG.W * GG.U + 12} height={GG.H * GG.U + 12} rx={8} fill="none" stroke={VIOLET} strokeWidth={8} opacity={barn} />
        <IdleRope thick={rope} label={ease(f, wf(scene, 0, 'ten meters'), 10)} bob={bob} />
      </Fig>
      <Text x={PX} y={330} w={900} size={96} weight={900} color={C.ink} style={fadeUp(f, wf(scene, 0, 'how much'))}>
        <span style={{ color: GREEN }}>How much grass</span> can the goat reach?
      </Text>
    </>
  );
};

const Question: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const O = mk(GG)(0, 0);
  const a = mk(GG)(0, GG.H);
  return (
    <>
      <Fig>
        <IdleRope />
        <circle cx={O[0]} cy={O[1]} r={26} fill="none" stroke={GREEN} strokeWidth={6} opacity={pulse(f, wf(scene, 0, 'corner p'), 40)} />
        <rect x={a[0]} y={a[1]} width={GG.W * GG.U} height={GG.H * GG.U} fill="none" stroke={VIOLET} strokeWidth={8} opacity={pulse(f, wf(scene, 1, 'eight by'), 50)} />
      </Fig>
      <Pill x={PX} y={110} color={VIOLET} style={{ ...fadeUp(f, 0), fontSize: 48 }}>AMC 8-style</Pill>
      <div style={{ ...card, left: PX, top: 208, width: 940, ...fadeUp(f, 2) }}>
        <Prompt m1={wf(scene, 0, 'ten meter rope')} m2={wf(scene, 1, 'eight by')} m3={wf(scene, 2, 'area')} />
      </div>
      <ChoicePanel x={PX} y={720} start={(i) => 6 + i * 4} />
    </>
  );
};

const Asked: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const m = mk(GG);
  const hz = ease(f, wf(scene, 0, 'every spot'), 20);
  const a = m(0, GG.H);
  return (
    <>
      <Fig>
        <IdleRope />
        <Label p={m(-4.5, 6)} text="?" size={130} color={GREEN} opacity={hz} />
        <rect x={a[0]} y={a[1]} width={GG.W * GG.U} height={GG.H * GG.U} fill="none" stroke={VIOLET} strokeWidth={8} opacity={pulse(f, wf(scene, 1, 'barn'), 40)} />
      </Fig>
      <Text x={PX} y={300} w={900} size={64} weight={900} color={GREEN} style={fadeUp(f, wf(scene, 0, 'every spot'))}>
        Every spot of grass the goat can reach
      </Text>
      <Text x={PX} y={520} w={900} size={52} weight={800} color={C.ink} style={fadeUp(f, wf(scene, 1, 'every place'))}>
        Where can the rope go?
      </Text>
    </>
  );
};

const PauseCardScene: React.FC<{ scene: Scene; g: Geo; children: React.ReactNode; choices?: boolean }> = ({ scene, g, children, choices }) => {
  const f = useCurrentFrame();
  const small: Geo = { ...g, U: g.W > 8 ? 25 : 28, ox: 290, oy: 690 };
  return (
    <>
      <Fig g={small}>
        <IdleRope g={small} goatSize={0.8} />
      </Fig>
      <div style={{ ...card, left: 60, top: 140, width: 1290, ...fadeUp(f, 2) }}>{children}</div>
      {choices && <ChoicePanel x={600} y={680} w={900} />}
      <Countdown scene={scene} seconds={5} x={1640} y={440} tick={TICK} />
    </>
  );
};

const PauseG: SceneComponent = ({ scene }) => (
  <PauseCardScene scene={scene} g={GG} choices>
    <Prompt m1={0} m2={0} m3={0} />
  </PauseCardScene>
);

// ----- Solution 1 -----

const Big: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const g = GG;
  const m = mk(g);
  const O = m(0, 0);
  const t0 = wf(scene, 1, 'rope');
  const tSweep = wf(scene, 1, 'sweeps');
  const pull = smooth(prog(f, t0, tSweep));
  const sweep = smooth(prog(f, tSweep, scene.lines[1].from + scene.lines[1].frames));
  const moving = f >= t0;
  const ang = f >= tSweep ? 90 + 270 * sweep : 225 - 135 * pull;
  const len = IDLE_D + (g.L - IDLE_D) * pull;
  const end = m(len * Math.cos(ang * RAD), len * Math.sin(ang * RAD));
  const tRight = wf(scene, 2, 'right angle');
  const tHit = wf(scene, 2, 'every direction');
  const tOut = scene.lines[3].from;
  const rayOp = 1 - ease(f, tOut, 10);
  // Blocked at once: short stubs with a cross at the tip, never a ray running through the barn.
  const hits = [18, 45, 72].map((d) => ({ d, hit: m(2.8 * Math.cos(d * RAD), 2.8 * Math.sin(d * RAD)) }));
  const tBlock = wf(scene, 3, 'blocks');
  const lab = ease(f, wf(scene, 3, 'three quarters'), 12);
  const mid: Pt = [(O[0] + end[0]) / 2 + (ang <= 180 ? -40 : ang < 280 ? -36 : 36), (O[1] + end[1]) / 2 + (ang >= 280 ? 40 : -10)];
  return (
    <>
      <Fig big={f >= tSweep ? Math.max(0.0001, sweep) : 0} lost={pulse(f, tBlock, 90) * 0.9} walls={1 - seen(f, tHit, tOut)}>
        {moving ? (
          <>
            <Rope pts={[O, end]} width={6} />
            <Label p={mid} text="10" size={52} color={ROPE} />
            <Goat p={[end[0] + (ang > 180 && ang < 300 ? -8 : 8), end[1] + 2]} />
          </>
        ) : (
          <IdleRope bob={pulse(f, wf(scene, 0, 'goat'), 30)} />
        )}
        <RightMark p={O} a={m(1, 0)} b={m(0, 1)} size={34} color={C.red} opacity={seen(f, tRight, tOut)} />
        {hits.map(({ d, hit }, i) => (
          <g key={d}>
            <Seg a={O} b={hit} color={C.red} width={5} progress={ease(f, tHit + i * 8, 14)} opacity={rayOp} />
            <path d={`M ${hit[0] - 10} ${hit[1] - 10} l 20 20 M ${hit[0] + 10} ${hit[1] - 10} l -20 20`} stroke={C.red} strokeWidth={7} strokeLinecap="round" opacity={ease(f, tHit + 14 + i * 8, 8) * rayOp} />
          </g>
        ))}
        <Label p={m(-4, -4)} text="3/4" size={96} color={GREEN} opacity={lab} />
      </Fig>
      <Eq y={230} parts={[['\\pi \\times 10 \\times 10', wf(scene, 4, 'pi times')], ['= 100\\pi', wf(scene, 4, 'one hundred pi')]]} />
      <Eq y={360} color={GREEN} parts={[['\\dfrac{3}{4} \\times 100\\pi', wf(scene, 5, 'three quarters')], ['= 75\\pi', wf(scene, 5, 'seventy five')]]} />
      <Chip x={PX} tex="75\pi" color={GREEN} start={lineEnd(scene, 5)} />
    </>
  );
};

const Top: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const g = GG;
  const m = mk(g);
  const O = m(0, 0);
  const A = m(0, g.H);
  const walk = smooth(prog(f, wf(scene, 0, 'walk'), scene.lines[1].from + 30));
  const tSwing = wf(scene, 2, 'swing');
  const swing = smooth(prog(f, tSwing, scene.lines[2].from + scene.lines[2].frames));
  const phase = f >= scene.lines[2].from;
  const out = smooth(prog(f, scene.lines[2].from, scene.lines[2].from + 36)); // rope pulls out past the corner, no jump
  const te = topEnd(g, swing);
  const tail: Pt = [A[0] + (te[0] - A[0]) * out, A[1] + (te[1] - A[1]) * out];
  const gy = O[1] + (A[1] - O[1]) * walk;
  const goatP: Pt = phase ? [tail[0] - 52 + 42 * out + 30 * swing, tail[1] + 14 * out - 50 * swing] : [O[0] - 52, gy];
  const rope: Pt[] = phase ? [O, A, tail] : [O, [O[0], gy]];
  const rad = ease(f, wf(scene, 3, 'radius four'), 10);
  return (
    <>
      <Fig big={1} topP={f >= tSwing ? Math.max(0.001, swing) : 0} wallHL={f >= wf(scene, 1, 'left wall') ? { left: VIOLET } : {}}>
        <Rope pts={rope} width={6} />
        <Goat p={goatP} bob={pulse(f, wf(scene, 0, 'goat'), 20)} />
        <RightMark p={A} a={m(0, g.H + 1)} b={m(1, g.H)} size={30} opacity={ease(f, wf(scene, 3, 'quarter turn'), 10)} />
        <Seg a={A} b={m(g.L - g.H, g.H)} color={VIOLET} width={6} opacity={rad} />
        <Label p={[A[0] - 90, A[1] - 80]} text="r = 4" color={VIOLET} opacity={rad} />
      </Fig>
      <Chip x={PX} tex="75\pi" color={GREEN} start={0} />
      <Chip x={PX + 240} tex="4\pi" color={VIOLET} start={lineEnd(scene, 4)} />
      <Eq y={270} color={VIOLET} parts={[['10 - 6', wf(scene, 1, 'ten minus six')], ['= 4', wf(scene, 1, 'four meters')]]} />
      <Eq y={400} color={VIOLET} size={56} parts={[['\\dfrac{1}{4} \\times \\pi \\times 4 \\times 4', wf(scene, 4, 'one quarter')], ['= \\dfrac{16\\pi}{4}', wf(scene, 4, 'sixteen pi')], ['= 4\\pi', wf(scene, 4, 'four pi', 0, 0, 0) > wf(scene, 4, 'over four') ? wf(scene, 4, 'four pi') : wf(scene, 4, 'four pi', 0, 0, 1)]]} />
    </>
  );
};

const Right: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const g = GG;
  const m = mk(g);
  const O = m(0, 0);
  const B = m(g.W, 0);
  const walk = smooth(prog(f, wf(scene, 0, 'walk'), scene.lines[0].from + scene.lines[0].frames - 20));
  const tSwing = wf(scene, 1, 'swings');
  const swing = smooth(prog(f, tSwing, scene.lines[1].from + scene.lines[1].frames));
  const phase = f >= scene.lines[1].from;
  const out = smooth(prog(f, scene.lines[1].from, scene.lines[1].from + 36)); // rope pulls out past the corner, no jump
  const te = rightEnd(g, swing);
  const tail: Pt = [B[0] + (te[0] - B[0]) * out, B[1] + (te[1] - B[1]) * out];
  const goatX = O[0] + (B[0] - O[0]) * walk;
  const goatP: Pt = phase ? [tail[0] + 8 * out + 58 * swing, tail[1] + 56 * (1 - out) - 14 * swing] : [goatX, O[1] + 56];
  const rope: Pt[] = phase ? [O, B, tail] : [O, [goatX, O[1]]];
  const rad = ease(f, lineEnd(scene, 1), 10);
  return (
    <>
      <Fig big={1} topP={1} rightP={f >= tSwing ? Math.max(0.001, swing) : 0} wallHL={f >= wf(scene, 0, 'bottom wall') ? { bottom: AMBER } : {}} pLabel={0}>
        <Rope pts={rope} width={6} />
        <Goat p={goatP} bob={pulse(f, wf(scene, 0, 'walk'), 20)} />
        <RightMark p={B} a={m(g.W + 1, 0)} b={m(g.W, 1)} size={30} opacity={ease(f, wf(scene, 1, 'quarter turn'), 10)} />
        <Seg a={B} b={m(g.L, 0)} color={AMBER} width={6} opacity={rad} />
        <Label p={[B[0] + 70, B[1] + 70]} text="r = 2" color={AMBER} opacity={rad} />
      </Fig>
      <Chip x={PX} tex="75\pi" color={GREEN} start={0} />
      <Chip x={PX + 240} tex="4\pi" color={VIOLET} start={0} />
      <Chip x={PX + 450} tex="\pi" color={AMBER} start={lineEnd(scene, 2)} />
      <Eq y={270} color={AMBER} parts={[['10 - 8', wf(scene, 0, 'ten minus eight')], ['= 2', wf(scene, 0, 'two meters')]]} />
      <Eq y={400} color={AMBER} size={56} parts={[['\\dfrac{1}{4} \\times \\pi \\times 2 \\times 2', wf(scene, 2, 'one quarter')], ['= \\dfrac{4\\pi}{4}', wf(scene, 2, 'four pi')], ['= \\pi', wf(scene, 2, 'just pi')]]} />
    </>
  );
};

const Check: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const g = GG;
  const m = mk(g);
  const A = m(0, g.H);
  const B = m(g.W, 0);
  const Cc = m(g.W, g.H);
  const topEndPt = m(g.L - g.H, g.H);
  const rightEndPt = m(g.W, g.L - g.W);
  const s1 = ease(f, wf(scene, 0, 'less than'), 12);
  const s2 = ease(f, wf(scene, 1, 'less than'), 12);
  const tD = wf(scene, 4, 'd');
  return (
    <>
      <Fig big={1} topP={1} rightP={1} walls={0}>
        <Seg a={A} b={topEndPt} color={VIOLET} width={14} progress={ease(f, wf(scene, 0, 'four meters'), 14)} />
        <Seg a={topEndPt} b={Cc} color={C.muted} width={14} dashed opacity={s1} />
        <Label p={[(A[0] + Cc[0]) / 2 + 30, A[1] + 45]} text="4 < 8" color={VIOLET} opacity={s1} />
        <Seg a={B} b={rightEndPt} color={AMBER} width={14} progress={ease(f, wf(scene, 1, 'two meters'), 14)} />
        <Seg a={rightEndPt} b={Cc} color={C.muted} width={14} dashed opacity={s2} />
        <Label p={[Cc[0] - 80, (B[1] + Cc[1]) / 2 + 20]} text="2 < 6" color={AMBER} opacity={s2} />
        <path d={topPath(g, 1)} fill={VIOLET} opacity={0.4 * pulse(f, wf(scene, 2, 'above'), 45)} />
        <path d={rightPath(g, 1)} fill={AMBER} opacity={0.45 * pulse(f, wf(scene, 2, 'right'), 45)} />
      </Fig>
      <Chip x={PX} tex="75\pi" color={GREEN} start={0} />
      <Chip x={PX + 240} tex="4\pi" color={VIOLET} start={0} />
      <Chip x={PX + 450} tex="\pi" color={AMBER} start={0} />
      <Eq y={300} parts={[['75\\pi', wf(scene, 3, 'seventy five')], ['+\\,4\\pi', wf(scene, 3, 'plus four')], ['+\\,\\pi', wf(scene, 3, 'plus pi')], ['= 80\\pi', wf(scene, 4, 'eighty')]]} size={64} />
      <ChoicePanel x={PX} y={470} good={ease(f, tD, 10)} />
      <Confetti x={1410} y={700} start={tD} seed={5} />
      <Answer x={1410} y={710} value="D" start={tD} chime={CHIME} />
    </>
  );
};

// ----- Solution 2 -----

const Fix: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const g = GG;
  const m = mk(g);
  const O = m(0, 0);
  const R = g.L * g.U;
  const tFull = wf(scene, 0, 'pretend');
  const tBack = wf(scene, 1, 'barn back');
  const ghost = 1 - 0.75 * seen(f, tFull, tBack, 14);
  const circ = ease(f, tFull, 45);
  const lost = ease(f, wf(scene, 1, 'blocks'), 18);
  const circLen = 2 * Math.PI * R;
  const tTop = wf(scene, 2, 'four pi');
  const tRightP = wf(scene, 2, 'and pi', 1);
  const topF = ease(f, tTop, 16);
  const rightF = ease(f, tRightP, 16);
  const l3 = scene.lines[3].from;
  return (
    <>
      <Fig lost={lost} barnOp={ghost} walls={ghost > 0.9 ? 1 : 0}>
        <circle cx={O[0]} cy={O[1]} r={R} fill="none" stroke={C.muted} strokeWidth={5} strokeDasharray={`${circLen * circ} ${circLen * 2}`} opacity={1 - 0.6 * ease(f, tBack, 14)} transform={`rotate(-90 ${O[0]} ${O[1]})`} />
        <path d={topPath(g, 1)} fill={VIOLET} opacity={0.4 * topF} />
        <path d={rightPath(g, 1)} fill={AMBER} opacity={0.45 * rightF} />
        <path d={topPath(g, 1)} fill="none" stroke={VIOLET} strokeWidth={4} opacity={topF} />
        <path d={rightPath(g, 1)} fill="none" stroke={AMBER} strokeWidth={4} opacity={rightF} />
        <Label p={m(1.7, 7.3)} text="4π" color={VIOLET} opacity={topF} />
        <Label p={m(9, 0.8)} text="π" color={AMBER} opacity={rightF} />
      </Fig>
      <Tag x={PX} y={118} color={C.muted} start={tFull} end={tBack}>
        no barn
      </Tag>
      <Eq y={220} end={l3} parts={[['\\pi \\times 10 \\times 10', wf(scene, 0, 'full')], ['= 100\\pi', wf(scene, 0, 'one hundred pi')]]} />
      <Eq y={340} end={l3} color={C.red} parts={[['\\dfrac{100\\pi}{4}', wf(scene, 1, 'one quarter')], ['= 25\\pi', wf(scene, 1, 'twenty five')]]} />
      <Eq y={500} end={l3} color={GREEN} parts={[['100\\pi - 25\\pi', lineEnd(scene, 1) - 30], ['= 75\\pi', wf(scene, 1, 'seventy five')]]} />
      <Eq y={630} end={l3} parts={[['+\\,4\\pi', tTop], ['+\\,\\pi', tRightP]]} />
      <Eq y={300} parts={[['100\\pi', wf(scene, 3, 'one hundred')], ['-\\,25\\pi', wf(scene, 3, 'minus')], ['+\\,4\\pi', wf(scene, 3, 'plus four')], ['+\\,\\pi', wf(scene, 3, 'plus one')], ['= 80\\pi', wf(scene, 3, 'eighty')]]} />
      <Tag x={PX} y={470} color={VIOLET} start={wf(scene, 4, 'quick check')}>
        quick check
      </Tag>
      <Eq y={600} size={64} parts={[['75\\pi <', wf(scene, 4, 'seventy five')], ['80\\pi', wf(scene, 4, 'seventy five') + 2], ['< 100\\pi', wf(scene, 4, 'one hundred')]]} />
    </>
  );
};

// ----- Traps -----

const TrapCard: React.FC<{ start: number; end?: number; tex?: string; plain?: string; sub?: string; color?: string }> = ({ start, end = 1e9, tex, plain, sub, color = C.red }) => {
  const f = useCurrentFrame();
  const s = fadeUp(f, start);
  return (
    <div style={{ position: 'absolute', left: PX, top: 260, width: 860, background: C.card, border: `6px solid ${color}`, borderRadius: 28, padding: '22px 34px', boxShadow: '0 8px 30px rgba(30,40,80,0.08)', ...s, opacity: (s.opacity as number) * (1 - ease(f, end, 10)) }}>
      {tex && <Tex tex={tex} size={64} color={C.ink} />}
      {plain && <div style={{ fontSize: 56, fontWeight: 900, color: C.ink }}>{plain}</div>}
      {sub && <div style={{ fontSize: 48, fontWeight: 800, color, marginTop: 8 }}>{sub}</div>}
    </div>
  );
};

const Missed: React.FC<{ d: string; color: string; op: number; at: Pt }> = ({ d, color, op, at: p }) => (
  <g opacity={op}>
    <path d={d} fill="none" stroke={color} strokeWidth={6} strokeDasharray="12 9" />
    <Label p={p} text="missed" color={color} />
  </g>
);

const Traps: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const g = GG;
  const m = mk(g);
  const O = m(0, 0);
  const L = scene.lines;
  const t = [0, 1, 2, 3, 4].map((i) => seen(f, L[i].from, i < 4 ? L[i + 1].from : 1e9, 10));
  const R = g.L * g.U;
  const abc = Math.min(1, t[0] + t[1] + t[2]);
  return (
    <>
      <Fig big={abc > 0.01 ? 1 : 0} bigOp={abc} topP={t[2] > 0.01 ? 1 : 0} topOp={t[2]} rightP={t[1] > 0.01 ? 1 : 0} rightOp={t[1]} walls={1 - 0.6 * t[3]}>
        <Missed d={topPath(g, 1)} color={C.red} op={t[0] + t[1]} at={m(6.6, 9)} />
        <Missed d={rightPath(g, 1)} color={C.red} op={t[0] + t[2]} at={m(10.75, 3.4)} />
        <circle cx={O[0]} cy={O[1]} r={R} fill={C.red} opacity={0.12 * t[3]} />
        <circle cx={O[0]} cy={O[1]} r={R} fill="none" stroke={C.red} strokeWidth={5} opacity={t[3]} />
        <g opacity={t[3]}>
          <line x1={m(2, 5)[0]} y1={m(2, 5)[1]} x2={m(6, 1)[0]} y2={m(6, 1)[1]} stroke={C.red} strokeWidth={14} strokeLinecap="round" />
          <line x1={m(6, 5)[0]} y1={m(6, 5)[1]} x2={m(2, 1)[0]} y2={m(2, 1)[1]} stroke={C.red} strokeWidth={14} strokeLinecap="round" />
        </g>
        <g opacity={t[4]}>
          <path d={bigPath(g, 1)} fill={GREEN} opacity={0.2} />
          <path d={topPath(g, 1)} fill={VIOLET} opacity={0.3} />
          <path d={rightPath(g, 1)} fill={AMBER} opacity={0.35} />
          <circle cx={m(0, g.H)[0]} cy={m(0, g.H)[1]} r={16} fill="none" stroke={C.ink} strokeWidth={5} />
          <circle cx={m(g.W, 0)[0]} cy={m(g.W, 0)[1]} r={16} fill="none" stroke={C.ink} strokeWidth={5} />
        </g>
      </Fig>
      <TrapCard start={wf(scene, 0, 'seventy five')} end={L[1].from} tex="\text{A: } 75\pi" sub="three quarters of the circle only" />
      <TrapCard start={wf(scene, 1, 'seventy six')} end={L[2].from} tex="\text{B: } 75\pi + \pi = 76\pi" sub="the top piece is missing" />
      <TrapCard start={wf(scene, 2, 'seventy nine')} end={L[3].from} tex="\text{C: } 75\pi + 4\pi = 79\pi" sub="the right piece is missing" />
      <TrapCard start={wf(scene, 3, 'one hundred')} end={L[4].from} tex="\text{E: } 100\pi" sub="the full circle, barn ignored" />
      <TrapCard start={wf(scene, 4, 'every corner')} plain="At every corner:" sub="How much rope is left?" color={GREEN} />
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
        <IdleRope g={GV} goatSize={0.85} />
        <circle cx={O[0]} cy={O[1]} r={26} fill="none" stroke={GREEN} strokeWidth={6} opacity={pulse(f, wf(scene, 1, 'same corner'), 40)} />
      </Fig>
      <Pill x={PX} y={130} color={VIOLET} style={{ ...fadeUp(f, 0), fontSize: 48 }}>Your turn</Pill>
      <div style={{ ...card, left: PX, top: 250, width: 900, fontSize: 56, fontWeight: 700, ...fadeUp(f, 4) }}>
        Barn <Mark on={wf(scene, 0, 'ten by')}>10 by 6 m</Mark>, rope <Mark on={wf(scene, 0, 'twelve meters')}>12 m</Mark>, same corner <i>P</i>. What area can the goat reach?
      </div>
    </>
  );
};

const PauseV: SceneComponent = ({ scene }) => (
  <PauseCardScene scene={scene} g={GV}>
    Barn <b>10 by 6 m</b>, rope <b>12 m</b>, same corner <i>P</i>. The goat stays outside the barn. What area of grass can it reach?
  </PauseCardScene>
);

const VariantAnswer: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const g = GV;
  const m = mk(g);
  const L = scene.lines;
  const tPull = wf(scene, 0, 'radius');
  const pull = smooth(prog(f, tPull, tPull + 20));
  const bigS = smooth(prog(f, L[1].from, wf(scene, 1, 'three quarters') + 20));
  const moving = f >= tPull;
  const ang = bigS > 0 ? 90 + 270 * bigS : 225 - 135 * pull;
  const len = IDLE_D + (g.L - IDLE_D) * pull;
  const ropeEnd = m(len * Math.cos(ang * RAD), len * Math.sin(ang * RAD));
  const ropeOp = 1 - ease(f, L[2].from, 10);
  const topS = smooth(prog(f, wf(scene, 2, 'quarter'), L[3].from - 4));
  const rightS = smooth(prog(f, wf(scene, 3, 'quarter'), L[4].from - 4));
  const A = m(0, g.H);
  const B = m(g.W, 0);
  const Cc = m(g.W, g.H);
  const topEndPt = m(g.L - g.H, g.H);
  const rightEndPt = m(g.W, g.L - g.W);
  const b1 = ease(f, wf(scene, 4, 'less than'), 12);
  const b2 = ease(f, wf(scene, 4, 'less than', 0, 0, 1), 12);
  const end6 = L[6].from;
  return (
    <>
      <Fig g={g} big={bigS > 0 ? bigS : 0} topP={topS > 0 ? topS : 0} rightP={rightS > 0 ? rightS : 0} walls={1 - ease(f, L[4].from, 10)}>
        {moving ? (
          <g opacity={ropeOp}>
            <Rope pts={[m(0, 0), ropeEnd]} width={6} />
            <Label p={[(m(0, 0)[0] + ropeEnd[0]) / 2 + (ang < 280 ? -40 : 36), (m(0, 0)[1] + ropeEnd[1]) / 2 + (ang >= 280 ? 40 : -10)]} text="12" size={52} color={ROPE} />
            <Goat p={[ropeEnd[0] + (ang > 180 && ang < 300 ? -8 : 8), ropeEnd[1] + (ang < 150 ? 12 : 2)]} s={0.85} />
          </g>
        ) : (
          <IdleRope g={g} goatSize={0.85} />
        )}
        <Seg a={A} b={topEndPt} color={VIOLET} width={12} progress={ease(f, wf(scene, 4, 'six'), 14)} />
        <Seg a={topEndPt} b={Cc} color={C.muted} width={12} dashed opacity={b1} />
        <Label p={[(A[0] + Cc[0]) / 2 + 40, A[1] + 42]} text="6 < 10" color={VIOLET} opacity={b1} />
        <Seg a={B} b={rightEndPt} color={AMBER} width={12} progress={ease(f, wf(scene, 4, 'two'), 14)} />
        <Seg a={rightEndPt} b={Cc} color={C.muted} width={12} dashed opacity={b2} />
        <Label p={[Cc[0] - 70, (B[1] + Cc[1]) / 2 + 15]} text="2 < 6" color={AMBER} opacity={b2} />
      </Fig>
      <Eq y={230} end={L[2].from} parts={[['\\pi \\times 12 \\times 12', wf(scene, 0, 'pi times')], ['= 144\\pi', wf(scene, 0, 'one hundred forty four')]]} />
      <Eq y={380} end={L[2].from} color={GREEN} parts={[['\\dfrac{3}{4} \\times 144\\pi', wf(scene, 1, 'three quarters')], ['= 108\\pi', wf(scene, 1, 'one hundred eight')]]} />
      <Chip x={PX} tex="108\pi" color={GREEN} start={lineEnd(scene, 1)} />
      <Eq y={270} end={L[3].from} color={VIOLET} parts={[['12 - 6', wf(scene, 2, 'twelve minus')], ['= 6', wf(scene, 2, 'is six')]]} />
      <Eq y={400} end={L[3].from} color={VIOLET} parts={[['\\dfrac{1}{4} \\times \\pi \\times 6 \\times 6', wf(scene, 2, 'quarter')], ['= 9\\pi', wf(scene, 2, 'nine')]]} />
      <Chip x={PX + 280} tex="9\pi" color={VIOLET} start={lineEnd(scene, 2)} />
      <Eq y={270} end={L[4].from} color={AMBER} parts={[['12 - 10', wf(scene, 3, 'twelve minus')], ['= 2', wf(scene, 3, 'is two')]]} />
      <Eq y={400} end={L[4].from} color={AMBER} parts={[['\\dfrac{1}{4} \\times \\pi \\times 2 \\times 2', wf(scene, 3, 'quarter')], ['= \\pi', wf(scene, 3, 'just pi')]]} />
      <Chip x={PX + 500} tex="\pi" color={AMBER} start={lineEnd(scene, 3)} />
      <Eq y={300} size={64} parts={[['108\\pi', wf(scene, 5, 'one hundred eight')], ['+\\,9\\pi', wf(scene, 5, 'plus nine')], ['+\\,\\pi', wf(scene, 5, 'plus pi')]]} />
      <Sequence from={end6} durationInFrames={60} layout="none">
        <Audio src={CHIME} volume={0.3} />
      </Sequence>
      <div style={{ position: 'absolute', left: PX, top: 470, opacity: ease(f, end6, 10), transform: `scale(${0.85 + 0.15 * ease(f, end6, 10)})`, transformOrigin: 'left center', background: C.green, borderRadius: 30, padding: '8px 44px', boxShadow: '0 12px 30px rgba(33,196,93,0.35)', whiteSpace: 'nowrap' }}>
        <Tex tex="118\pi" size={96} color="#fff" />
      </div>
    </>
  );
};

// ----- Recap -----

const Recap: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const g = GG;
  const m = mk(g);
  const A = m(0, g.H);
  const B = m(g.W, 0);
  const cardOut = fadeTo(f, scene.lines[2].from);
  const bend = ease(f, wf(scene, 1, 'bends'), 14);
  const c1 = ease(f, wf(scene, 0, 'circle pieces'), 12);
  return (
    <>
      <div style={{ opacity: cardOut }}>
        <Fig big={1} topP={1} rightP={1}>
          <circle cx={A[0]} cy={A[1]} r={18} fill="none" stroke={C.ink} strokeWidth={5} opacity={bend} />
          <circle cx={B[0]} cy={B[1]} r={18} fill="none" stroke={C.ink} strokeWidth={5} opacity={bend} />
          <Label p={m(-4, -4)} text="3/4 circle" color={GREEN} opacity={c1} />
          <Label p={m(6.6, 9)} text="quarter" color={VIOLET} opacity={c1} />
          <Label p={m(11.1, 3.4)} text="quarter" color={AMBER} opacity={c1} />
        </Fig>
        <Text x={PX + 80} y={300} w={840} size={56} weight={900} color={C.ink} style={fadeUp(f, wf(scene, 0, 'split'))}>
          Split the grass into <span style={{ color: GREEN }}>circle pieces</span>
        </Text>
        <Tag x={PX + 80} y={540} color={VIOLET} start={wf(scene, 1, 'leftover')} size={48}>
          leftover rope → smaller piece
        </Tag>
      </div>
      <SignOff start={wf(scene, 2, 'save')} text="Save some grass for the cows!" />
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
  top: Top,
  right: Right,
  check: Check,
  fix: Fix,
  traps: Traps,
  variant: Variant,
  try2: PauseV,
  'variant-answer': VariantAnswer,
  recap: Recap,
};

export const Video: React.FC<{ timeline: Timeline | null }> = ({ timeline }) =>
  timeline ? <Explainer timeline={timeline} scenes={SCENES} badge="AMC 8-style · Level 5" /> : null;

// Thumbnail: barn, goat, slack rope and a "?". No reach region, no answer.
export const Thumb: React.FC = () => {
  const g: Geo = { ...GG, U: 40, ox: 290, oy: 360 };
  const m = mk(g);
  return (
    <ThumbFrame chip="AMC 8 Practice" lines={[<span key="a">10 Meters</span>, <span key="b" style={{ color: GREEN }}>of Rope</span>]}>
      <svg viewBox="0 0 680 640" style={{ width: '100%', height: '100%' }}>
        <FigG g={g}>
          <IdleRope g={g} goatSize={1.4} />
          <Label p={m(-3.5, 5)} text="?" size={190} color={C.red} />
        </FigG>
      </svg>
    </ThumbFrame>
  );
};
