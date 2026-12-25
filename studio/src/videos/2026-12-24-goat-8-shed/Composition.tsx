import { Audio, Sequence, staticFile, useCurrentFrame } from 'remotion';
import { ease, fadeTo, fadeUp } from '../../lib/anim';
import { Explainer, at as atRaw, type Scene, type SceneComponent, type Timeline } from '../../lib/Explainer';
import { Countdown } from '../../lib/PauseCard';
import { Stage, type Pt } from '../../lib/grid';
import { NUNITO } from '../../lib/fonts';
import { SignOff } from '../../lib/Brand';
import { Tex } from '../../lib/Tex';
import { Answer, Confetti, Mark, Pill, Text } from '../../lib/ui';
import { C } from '../../lib/theme';
import { ThumbFrame } from '../../lib/Thumb';
import WORDS from './words.json';

export const SLUG = '2026-12-24-goat-8-shed';
const CHIME = staticFile(`${SLUG}/sfx/fs-541985.mp3`); // Freesound CC0, see sfx/FREESOUND-CREDITS.md
const TICK = staticFile(`${SLUG}/sfx/fs-668355.mp3`);

// ---------- cues (a missing line or phrase throws) ----------
const at = (s: Scene, i: number, t = 0) => {
  if (!s.lines[i]) throw new Error(`no line ${i} in ${s.id}`);
  return atRaw(s, i, t);
};
/** Scene-relative frame of a spoken phrase in line i (word timing, words.json); skip = word within the phrase. */
const wf = (s: Scene, i: number, phrase: string, skip = 0) => {
  const ws = (WORDS as unknown as Record<string, [string, number][]>)[`${s.id}:${i}`].flatMap(([w, fr]) => w.split('-').map((x): [string, number] => [x, fr]));
  const toks = phrase.toLowerCase().split(/[^a-z0-9']+/).filter(Boolean);
  for (let k = 0; k + toks.length <= ws.length; k++) if (toks.every((t, j) => ws[k + j][0] === t)) return s.lines[i].from + ws[k + skip][1];
  throw new Error(`phrase "${phrase}" not in line ${i} of ${s.id}`);
};

// ---------- geometry (maths coordinates, y up) ----------
// Tie point O = (0, 0) = the shed's bottom-left corner. Shed = [0, W] x [0, H]. Rope L.
type Geo = { W: number; H: number; L: number; U: number; ox: number; oy: number };
const GG: Geo = { W: 6, H: 4, L: 8, U: 44, ox: 480, oy: 466 };
const GV: Geo = { W: 8, H: 6, L: 12, U: 28, ox: 480, oy: 466 };
const mk = (g: Geo) => (x: number, y: number): Pt => [g.ox + g.U * x, g.oy - g.U * y];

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
  big?: number; // sweep progress of the green fill (0..1); fillOp scales the opacity
  topP?: number;
  rightP?: number;
  bigOp?: number;
  topOp?: number;
  rightOp?: number;
  shedOp?: number; // shed opacity (the fix scene ghosts it)
  walls?: number; // wall number labels + "shed"
  wallHL?: { left?: string; bottom?: string; top?: string; right?: string };
  lost?: number; // red hatched lost quarter
  children?: React.ReactNode;
  over?: React.ReactNode; // drawn above the tie dot
};

const Fig: React.FC<FigProps> = ({ g = GG, big = 0, topP = 0, rightP = 0, bigOp = 1, topOp = 1, rightOp = 1, shedOp = 1, walls = 1, wallHL = {}, lost = 0, children, over }) => {
  const m = mk(g);
  const O = m(0, 0);
  const a = m(0, g.H);
  const b = m(g.W, 0);
  const c = m(g.W, g.H);
  const outline = (d: string, col: string, op: number) => <path d={d} fill="none" stroke={col} strokeWidth={4} strokeLinejoin="round" opacity={op} />;
  return (
    <Stage>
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
      <rect x={a[0]} y={a[1]} width={c[0] - a[0]} height={O[1] - a[1]} fill={GREY} opacity={shedOp} />
      <rect x={a[0]} y={a[1]} width={c[0] - a[0]} height={O[1] - a[1]} fill="none" stroke={C.ink} strokeWidth={4} strokeLinejoin="round" opacity={Math.max(shedOp, 0.35)} />
      {/* wall highlights */}
      {wallHL.left && <Seg a={O} b={a} color={wallHL.left} width={12} />}
      {wallHL.bottom && <Seg a={O} b={b} color={wallHL.bottom} width={12} />}
      {wallHL.top && <Seg a={a} b={c} color={wallHL.top} width={12} />}
      {wallHL.right && <Seg a={b} b={c} color={wallHL.right} width={12} />}
      <Label p={[(O[0] + b[0]) / 2, O[1] - 28]} text={String(g.W)} size={48} color={wallHL.bottom ?? C.ink} opacity={walls * shedOp} />
      <Label p={[O[0] + 28, (O[1] + a[1]) / 2]} text={String(g.H)} size={48} color={wallHL.left ?? C.ink} opacity={walls * shedOp} />
      <Label p={[(O[0] + b[0]) / 2 + 12, (O[1] + a[1]) / 2 - 8]} text="shed" size={48} color={C.muted} opacity={walls * shedOp * (g.U === GG.U ? 1 : 0)} />
      {children}
      <circle cx={O[0]} cy={O[1]} r={8} fill={C.ink} />
      {over}
    </Stage>
  );
};

/** Where the goat idles (shed units): clearly nearer than the rope length (verify.py IDLE). */
const idleXY = (g: Geo): Pt => (g.L === 8 ? [-3.8, -3.2] : [-5.7, -4.8]);
const idleEnd = (g: Geo): Pt => mk(g)(...idleXY(g));
/** Wavy rope from a to b; amp = 0 is taut. */
const Wavy: React.FC<{ a: Pt; b: Pt; amp?: number; width?: number }> = ({ a, b, amp = 24, width = 5 }) => {
  const dx = b[0] - a[0];
  const dy = b[1] - a[1];
  const l = Math.hypot(dx, dy) || 1;
  const pts: Pt[] = Array.from({ length: 41 }, (_, i) => {
    const t = i / 40;
    const w = amp * Math.sin(t * Math.PI * 4);
    return [a[0] + dx * t - (dy / l) * w, a[1] + dy * t + (dx / l) * w];
  });
  return <Rope pts={pts} width={width} />;
};
const ropeMid = (a: Pt, b: Pt): Pt => [(a[0] + b[0]) / 2 - 46, (a[1] + b[1]) / 2 - 46];
/** Rope label beside the middle of a taut rope at angle deg, on the side away from the shed. */
const sideMid = (a: Pt, b: Pt, deg: number): Pt => {
  const k = deg <= 180 ? -46 : 46;
  return [(a[0] + b[0]) / 2 + k * Math.sin(deg * RAD), (a[1] + b[1]) / 2 + k * Math.cos(deg * RAD)];
};
const IdleRope: React.FC<{ g?: Geo; label?: number; bob?: number; goatSize?: number; width?: number }> = ({ g = GG, label = 1, bob = 0, goatSize = 1, width = 5 }) => {
  const O = mk(g)(0, 0);
  const e = idleEnd(g);
  return (
    <>
      <Wavy a={O} b={e} width={width} />
      <Label p={ropeMid(O, e)} text={String(g.L)} size={56} color={ROPE} opacity={label} />
      <Goat p={[e[0] - 8, e[1] + 2]} s={goatSize} bob={bob} />
    </>
  );
};

/** A maths line on the right panel; each [rhs, frame] part stays hidden (but keeps its space) until its frame. */
const Eq: React.FC<{ y: number; tex: string; res?: [string, number][]; start: number; end?: number; x?: number; size?: number; color?: string }> = ({ y, tex, res = [], start, end = 1e9, x = PX, size = 56, color = C.ink }) => {
  const f = useCurrentFrame();
  const s = fadeUp(f, start);
  const o = (s.opacity as number) * (1 - ease(f, end, 10));
  return (
    <div style={{ position: 'absolute', left: x, top: y, whiteSpace: 'nowrap', ...s, opacity: o }}>
      <Tex tex={tex + res.map(([r, from]) => (f >= from ? r : `\\phantom{${r}}`)).join('')} size={size} color={color} />
    </div>
  );
};

const Chip: React.FC<{ x: number; y?: number; tex: string; color: string; start: number }> = ({ x, y = 112, tex, color, start }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x, top: y, background: C.card, borderRadius: 22, padding: '6px 26px', border: `4px solid ${color}`, boxShadow: '0 4px 14px rgba(30,40,80,0.07)', whiteSpace: 'nowrap', ...fadeUp(f, start) }}>
      <Tex tex={tex} size={56} color={color} />
    </div>
  );
};

const Tag: React.FC<{ x: number; y: number; color: string; start: number; end?: number; size?: number; children: React.ReactNode }> = ({ x, y, color, start, end = 1e9, size = 48, children }) => {
  const f = useCurrentFrame();
  const s = fadeUp(f, start);
  return (
    <div style={{ position: 'absolute', left: x, top: y, background: color, color: '#fff', borderRadius: 999, padding: '8px 28px', fontSize: size, fontWeight: 900, whiteSpace: 'nowrap', ...s, opacity: (s.opacity as number) * (1 - ease(f, end, 10)) }}>
      {children}
    </div>
  );
};

const CHOICES = ['48\\pi', '49\\pi', '52\\pi', '53\\pi', '64\\pi'];
const ChoicePanel: React.FC<{ x: number; y: number; start?: (i: number) => number; good?: number; w?: number }> = ({ x, y, start = () => 0, good = 0, w = 940 }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, display: 'flex', flexWrap: 'nowrap', gap: 14 }}>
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
              padding: '4px 14px',
              fontSize: 48,
              fontWeight: 800,
              boxShadow: '0 4px 14px rgba(30,40,80,0.07)',
              whiteSpace: 'nowrap',
              display: 'flex',
              alignItems: 'center',
              gap: 10,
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

// ---------- scenes ----------

const Intro: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const m = mk(GG);
  return (
    <>
      <Fig walls={0}>
        <rect x={m(0, 4)[0] - 6} y={m(0, 4)[1] - 6} width={GG.W * GG.U + 12} height={GG.H * GG.U + 12} rx={8} fill="none" stroke={C.violet} strokeWidth={8} opacity={pulse(f, wf(scene, 0, 'one shed'), 30)} />
        <IdleRope label={0} bob={pulse(f, wf(scene, 0, 'one goat'), 22)} width={5 + 4 * pulse(f, wf(scene, 0, 'one rope'), 30)} />
      </Fig>
      <Text x={PX} y={330} w={900} size={96} weight={900} color={C.ink} style={fadeUp(f, 4)}>
        <span style={{ color: GREEN }}>Where</span> can the goat go?
      </Text>
    </>
  );
};

const Card: React.FC<{ x?: number; y?: number; w?: number; rope?: number; shed?: number; area?: number }> = ({ x = PX, y = 190, w = 940, rope = 1e9, shed = 1e9, area = 1e9 }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, boxSizing: 'border-box', background: C.card, borderRadius: 32, padding: '22px 36px', fontSize: 48, fontWeight: 600, lineHeight: 1.35, boxShadow: '0 8px 30px rgba(30,40,80,0.07)', ...fadeUp(f, 2) }}>
      A goat is tied with a rope of <Mark on={rope}>length 8</Mark> to a corner of a <Mark on={shed}>6 by 4</Mark> shed. The goat must stay outside the shed, and the rope cannot pass through it. What is the <Mark on={area}>area of the region</Mark> the goat can reach?
    </div>
  );
};

const Question: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const O = mk(GG)(0, 0);
  return (
    <>
      <Fig walls={1}>
        <IdleRope />
        <circle cx={O[0]} cy={O[1]} r={26} fill="none" stroke={GREEN} strokeWidth={6} opacity={pulse(f, wf(scene, 0, 'corner'), 40)} />
        <rect x={O[0]} y={O[1] - GG.H * GG.U} width={GG.W * GG.U} height={GG.H * GG.U} fill="none" stroke={C.violet} strokeWidth={8} opacity={pulse(f, wf(scene, 1, 'six'), 50)} />
      </Fig>
      <Pill x={PX} y={92} color={C.violet} style={{ ...fadeUp(f, 0), fontSize: 48 }}>AMC 8-style</Pill>
      <Card rope={wf(scene, 0, 'length')} shed={wf(scene, 1, 'six')} area={wf(scene, 2, 'area')} />
      <ChoicePanel x={PX} y={700} start={(i) => 6 + i * 4} />
    </>
  );
};

const Asked: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const m = mk(GG);
  const hz = ease(f, wf(scene, 0, 'area'), 20) * (1 - ease(f, at(scene, 1), 12));
  const a = m(0, GG.H);
  return (
    <>
      <Fig walls={1}>
        <IdleRope />
        <Label p={m(-3.2, 5.4)} text="?" size={110} color={GREEN} opacity={hz} />
        <rect x={a[0]} y={a[1]} width={GG.W * GG.U} height={GG.H * GG.U} fill="none" stroke={C.violet} strokeWidth={8} opacity={pulse(f, wf(scene, 1, 'shed'), 40)} />
      </Fig>
      <Card area={wf(scene, 0, 'area')} />
      <ChoicePanel x={PX} y={700} />
    </>
  );
};

const PauseG: SceneComponent = ({ scene }) => (
  <>
    <Fig g={{ ...GG, ox: 285 }} walls={1}>
      <IdleRope g={{ ...GG, ox: 285 }} />
    </Fig>
    <Card x={580} y={110} w={808} />
    <ChoicePanel x={580} y={690} />
    <Countdown scene={scene} seconds={5} x={1640} y={420} tick={TICK} />
  </>
);

// ----- Solution 1 -----

const Big: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const g = GG;
  const m = mk(g);
  const O = m(0, 0);
  const [ix, iy] = idleXY(g);
  const idleAng = Math.atan2(iy, ix) / RAD + 360;
  const pull = wf(scene, 1, 'pulls');
  const go = wf(scene, 1, 'sweeps');
  const swing = smooth(prog(f, pull, go));
  const sweep = smooth(prog(f, go, at(scene, 1, 1)));
  const walk = 6 * Math.sin(Math.PI * 2 * prog(f, wf(scene, 0, 'walk'), pull));
  const phase2 = f >= go;
  const ang = phase2 ? 90 + 270 * sweep : idleAng + walk + (90 - idleAng) * swing;
  const len = Math.hypot(ix, iy) + (g.L - Math.hypot(ix, iy)) * swing;
  const end = m(len * Math.cos(ang * RAD), len * Math.sin(ang * RAD));
  const out = 1 - ease(f, at(scene, 3), 10);
  const corner = wf(scene, 2, 'corner');
  const hits = [20, 45, 70].map((d) => {
    const t = Math.min(g.W / Math.cos(d * RAD), g.H / Math.sin(d * RAD));
    return { d, hit: m(t * Math.cos(d * RAD), t * Math.sin(d * RAD)) };
  });
  const lab = ease(f, wf(scene, 2, 'three'), 12);
  return (
    <>
      <Fig big={phase2 ? Math.max(0.0001, sweep) : 0} lost={0.9 * pulse(f, wf(scene, 2, 'blocks'), 90)} walls={1 - 0.7 * pulse(f, corner, at(scene, 3) - corner)}>
        <Wavy a={O} b={end} amp={24 * (1 - swing)} width={6} />
        <Label p={sideMid(O, end, ang)} text="8" size={56} color={ROPE} />
        <Goat p={[end[0] + (ang > 180 && ang < 300 ? -8 : 8), Math.max(end[1] + 2, 178)]} bob={pulse(f, wf(scene, 0, 'goat'), 20)} />
        <RightMark p={O} a={m(1, 0)} b={m(0, 1)} size={34} color={C.red} opacity={ease(f, corner, 10) * out} />
        {hits.map(({ d, hit }, i) => (
          <g key={d}>
            <Seg a={O} b={hit} color={C.red} width={5} progress={ease(f, corner + i * 8, 14)} opacity={out} />
            <circle cx={hit[0]} cy={hit[1]} r={9} fill={C.red} opacity={ease(f, corner + 12 + i * 8, 8) * out} />
          </g>
        ))}
        <Label p={m(-3.6, -3.6)} text="3/4" size={96} color={GREEN} opacity={lab} />
      </Fig>
      <Eq y={230} start={wf(scene, 3, 'area')} tex="\pi \times 8 \times 8" res={[['= 64\\pi', wf(scene, 3, 'sixty')]]} />
      <Eq y={350} start={at(scene, 4)} color={GREEN} tex="\dfrac{3}{4} \times 64\pi" res={[['= 48\\pi', wf(scene, 4, 'forty')]]} />
      <Chip x={PX} tex="48\pi" color={GREEN} start={wf(scene, 4, 'forty') + 20} />
    </>
  );
};

const bigFull = { big: 1 };

const Top: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const g = GG;
  const m = mk(g);
  const O = m(0, 0);
  const A = m(0, g.H);
  const walk = smooth(prog(f, at(scene, 0, 0.45), at(scene, 0, 0.95)));
  const swing = smooth(prog(f, at(scene, 2, 0.25), at(scene, 2, 0.92)));
  const atA = f >= at(scene, 1, 0);
  const tail = topEnd(g, swing);
  const gy = O[1] + (A[1] - O[1]) * walk;
  const goatP: Pt = f >= at(scene, 2, 0) ? [tail[0] - 10 + 46 * swing, Math.max(tail[1] - 6 - 30 * swing, 178)] : [O[0] - 34, atA ? A[1] : gy];
  const rope: Pt[] = f >= at(scene, 2, 0) ? [O, A, tail] : [O, [O[0], atA ? A[1] : gy]];
  const wl = ease(f, at(scene, 1, 0.1), 10);
  return (
    <>
      <Fig {...bigFull} topP={f >= at(scene, 2, 0.25) ? Math.max(0.001, swing) : 0} wallHL={wl > 0.5 ? { left: VIOLET } : {}} walls={1}>
        <Rope pts={rope} width={6} />
        <Goat p={goatP} bob={pulse(f, at(scene, 0, 0.1), 20)} />
        <RightMark p={A} a={m(0, g.H + 1)} b={m(1, g.H)} size={30} opacity={ease(f, at(scene, 2, 0.55), 10)} />
        <Label p={[A[0] + 72, A[1] - 72]} text="r = 4" size={48} color={VIOLET} opacity={ease(f, at(scene, 3, 0.3), 10)} />
        <Seg a={A} b={m(g.L - g.H, g.H)} color={VIOLET} width={6} progress={1} opacity={ease(f, at(scene, 3, 0.3), 10) * 0.9} />
      </Fig>
      <Chip x={PX} tex="48\pi" color={GREEN} start={0} />
      <Chip x={PX + 230} tex="4\pi" color={VIOLET} start={wf(scene, 4, 'four four pi', 1) + 15} />
      <Eq y={260} start={wf(scene, 1, 'eight minus')} color={VIOLET} tex="8 - 4" res={[['= 4', wf(scene, 1, 'length four', 1)]]} />
      <Eq y={390} start={at(scene, 4)} color={VIOLET} tex="\dfrac{1}{4} \times \pi \times 4 \times 4" res={[['= \\dfrac{16\\pi}{4}', wf(scene, 4, 'sixteen')], ['= 4\\pi', wf(scene, 4, 'four four pi', 1)]]} />
    </>
  );
};

const Right: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const g = GG;
  const m = mk(g);
  const O = m(0, 0);
  const B = m(g.W, 0);
  const walk = smooth(prog(f, at(scene, 0, 0.35), at(scene, 0, 0.92)));
  const swing = smooth(prog(f, at(scene, 1, 0.2), at(scene, 1, 0.9)));
  const tail = rightEnd(g, swing);
  const goatX = O[0] + (B[0] - O[0]) * walk;
  const goatP: Pt = f >= at(scene, 1, 0) ? [tail[0] + 8 + 34 * swing, tail[1] - 14 * swing] : [goatX, O[1] + 40];
  const rope: Pt[] = f >= at(scene, 1, 0) ? [O, B, tail] : [O, [goatX, O[1]]];
  const wl = ease(f, at(scene, 0, 0.4), 10);
  return (
    <>
      <Fig {...bigFull} topP={1} rightP={f >= at(scene, 1, 0.2) ? Math.max(0.001, swing) : 0} wallHL={wl > 0.5 ? { bottom: AMBER } : {}} walls={1}>
        <Rope pts={rope} width={6} />
        <Goat p={goatP} bob={pulse(f, at(scene, 0, 0.1), 20)} />
        <RightMark p={B} a={m(g.W + 1, 0)} b={m(g.W, 1)} size={30} opacity={ease(f, at(scene, 1, 0.55), 10)} />
        <Label p={[B[0] + 26, B[1] + 42]} text="r = 2" size={48} color={AMBER} opacity={ease(f, at(scene, 2, 0.3), 10)} />
        <Seg a={B} b={m(g.L, 0)} color={AMBER} width={6} opacity={ease(f, at(scene, 2, 0.3), 10) * 0.9} />
      </Fig>
      <Chip x={PX} tex="48\pi" color={GREEN} start={0} />
      <Chip x={PX + 230} tex="4\pi" color={VIOLET} start={0} />
      <Chip x={PX + 460} tex="\pi" color={AMBER} start={wf(scene, 3, 'just pi', 1) + 15} />
      <Eq y={260} start={wf(scene, 0, 'eight minus')} color={AMBER} tex="8 - 6" res={[['= 2', wf(scene, 0, 'just two', 1)]]} />
      <Eq y={390} start={at(scene, 3)} color={AMBER} tex="\dfrac{1}{4} \times \pi \times 2 \times 2" res={[['= \\dfrac{4\\pi}{4}', wf(scene, 3, 'four pi')], ['= \\pi', wf(scene, 3, 'just pi', 1)]]} />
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
  const s1 = ease(f, at(scene, 0, 0.35), 12) * (1 - ease(f, at(scene, 1, 0.0), 10) * 0.6);
  const s2 = ease(f, at(scene, 1, 0.35), 12);
  const pl = pulse(f, at(scene, 2, 0.15), 60);
  const pl2 = pulse(f, at(scene, 2, 0.5), 60);
  const end3 = wf(scene, 4, 'fifty');
  return (
    <>
      <Fig {...bigFull} topP={1} rightP={1} walls={0}>
        {/* top wall: 4 < 6 */}
        <Seg a={A} b={topEndPt} color={VIOLET} width={14} progress={ease(f, at(scene, 0, 0.3), 14)} />
        <Seg a={topEndPt} b={Cc} color={C.muted} width={14} dashed opacity={ease(f, at(scene, 0, 0.5), 10)} />
        <Label p={[(A[0] + Cc[0]) / 2, A[1] + 52]} text="4 < 6" size={48} color={VIOLET} opacity={s1} />
        {/* right wall: 2 < 4 */}
        <Seg a={B} b={rightEndPt} color={AMBER} width={14} progress={ease(f, at(scene, 1, 0.3), 14)} />
        <Seg a={rightEndPt} b={Cc} color={C.muted} width={14} dashed opacity={ease(f, at(scene, 1, 0.5), 10)} />
        <Label p={[Cc[0] - 80, (B[1] + Cc[1]) / 2 + 40]} text="2 < 4" size={48} color={AMBER} opacity={s2} />
        <circle cx={Cc[0]} cy={Cc[1]} r={22} fill="none" stroke={C.muted} strokeWidth={5} strokeDasharray="8 7" opacity={s2 * (1 - ease(f, at(scene, 2, 0.0), 10))} />
        {/* the two pieces are in separate places */}
        <path d={topPath(g, 1)} fill={VIOLET} opacity={0.35 * pl} />
        <path d={rightPath(g, 1)} fill={AMBER} opacity={0.4 * pl2} />
      </Fig>
      <Chip x={PX} tex="48\pi" color={GREEN} start={0} />
      <Chip x={PX + 230} tex="4\pi" color={VIOLET} start={0} />
      <Chip x={PX + 460} tex="\pi" color={AMBER} start={0} />
      <Eq y={300} start={wf(scene, 3, 'forty')} tex="48\pi + 4\pi + \pi" res={[['= 53\\pi', end3]]} />
      <ChoicePanel x={PX} y={470} good={ease(f, end3, 10)} />
      <Confetti x={1560} y={720} start={end3} seed={5} />
      <Answer x={1560} y={720} value="D" start={end3} chime={CHIME} />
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
  const ghost = 1 - 0.75 * seen(f, wf(scene, 0, 'pretend'), at(scene, 1), 14);
  const circ = ease(f, wf(scene, 0, 'pretend'), 40);
  const circFade = 1 - ease(f, wf(scene, 1, 'loses'), 14) * 0.6;
  const lost = ease(f, wf(scene, 1, 'loses'), 18);
  const circLen = 2 * Math.PI * R;
  const kept = ease(f, wf(scene, 2, 'forty'), 16); // the 48π that stays
  const topF = ease(f, wf(scene, 3, 'four pi'), 16);
  const rightF = ease(f, wf(scene, 3, 'and pi'), 16);
  const tickOn = ease(f, wf(scene, 5, 'sixteen') + 15, 10);
  return (
    <>
      <Fig big={kept > 0 ? 1 : 0} bigOp={kept} lost={lost} shedOp={ghost} walls={ghost > 0.9 ? 1 : 0}>
        <circle cx={O[0]} cy={O[1]} r={R} fill="none" stroke={C.muted} strokeWidth={5} strokeDasharray={`${circLen * circ} ${circLen * 2}`} opacity={circFade} transform={`rotate(-90 ${O[0]} ${O[1]})`} />
        <path d={topPath(g, 1)} fill={VIOLET} opacity={0.4 * topF} />
        <path d={rightPath(g, 1)} fill={AMBER} opacity={0.45 * rightF} />
        <path d={topPath(g, 1)} fill="none" stroke={VIOLET} strokeWidth={4} opacity={topF} />
        <path d={rightPath(g, 1)} fill="none" stroke={AMBER} strokeWidth={4} opacity={rightF} />
        <Label p={m(1.7, 5.3)} text="4π" size={48} color={VIOLET} opacity={topF} />
        <Label p={m(6.8, 0.75)} text="π" size={48} color={AMBER} opacity={rightF} />
      </Fig>
      <Tag x={PX} y={96} color={C.muted} start={wf(scene, 0, 'pretend')} end={at(scene, 1)}>
        no shed
      </Tag>
      <Eq y={212} start={wf(scene, 0, 'full')} end={at(scene, 4)} tex="\pi \times 8 \times 8" res={[['= 64\\pi', wf(scene, 0, 'sixty')]]} />
      <Eq y={330} start={at(scene, 2)} end={at(scene, 4)} color={C.red} tex="\dfrac{64\pi}{4}" res={[['= 16\\pi', wf(scene, 2, 'sixteen')]]} />
      <Eq y={500} start={wf(scene, 2, 'sixty')} end={at(scene, 4)} color={GREEN} tex="64\pi - 16\pi" res={[['= 48\\pi', wf(scene, 2, 'forty')]]} />
      <Eq y={230} start={at(scene, 4)} end={wf(scene, 5, 'five')} tex="64\pi - 16\pi + 4\pi + \pi" res={[['= 53\\pi', wf(scene, 4, 'fifty')]]} />
      <Tag x={PX} y={400} color={VIOLET} start={wf(scene, 5, 'quick')}>
        quick check
      </Tag>
      <Eq y={520} start={wf(scene, 5, 'five')} tex="4\pi + \pi = 5\pi" res={[['< 16\\pi', wf(scene, 5, 'sixteen')]]} />
      <div style={{ position: 'absolute', left: PX + 600, top: 520, width: 72, height: 72, borderRadius: '50%', background: C.green, color: '#fff', fontSize: 48, fontWeight: 900, display: 'flex', alignItems: 'center', justifyContent: 'center', opacity: tickOn }}>✓</div>
    </>
  );
};

// ----- Traps -----

const TrapCard: React.FC<{ start: number; end?: number; tex?: string; plain?: string; sub?: string; color?: string }> = ({ start, end = 1e9, tex, plain, sub, color = C.red }) => {
  const f = useCurrentFrame();
  const s = fadeUp(f, start);
  return (
    <div style={{ position: 'absolute', left: PX, top: 250, width: 900, background: C.card, border: `6px solid ${color}`, borderRadius: 28, padding: '22px 34px', boxShadow: '0 8px 30px rgba(30,40,80,0.08)', ...s, opacity: (s.opacity as number) * (1 - ease(f, end, 10)) }}>
      {tex && <Tex tex={tex} size={56} color={C.ink} />}
      {plain && <div style={{ fontSize: 52, fontWeight: 900, color: C.ink }}>{plain}</div>}
      {sub && <div style={{ fontSize: 48, fontWeight: 800, color, marginTop: 8 }}>{sub}</div>}
    </div>
  );
};

const Missed: React.FC<{ d: string; color: string; op: number; label: string; at: Pt }> = ({ d, color, op, label, at: p }) => (
  <g opacity={op}>
    <path d={d} fill="none" stroke={color} strokeWidth={6} strokeDasharray="12 9" />
    <Label p={p} text={label} size={48} color={color} />
  </g>
);

const Traps: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const g = GG;
  const m = mk(g);
  const O = m(0, 0);
  const t = [0, 1, 2, 3, 4].map((i) => seen(f, at(scene, i, 0.0), i < 4 ? at(scene, i + 1, 0.0) : 1e9, 10));
  const R = g.L * g.U;
  return (
    <>
      <Fig big={t[0] + t[1] + t[2] > 0.01 ? 1 : 0} bigOp={Math.min(1, t[0] + t[1] + t[2])} topP={t[2] > 0.01 ? 1 : 0} topOp={t[2]} rightP={t[1] > 0.01 ? 1 : 0} rightOp={t[1]} walls={1 - 0.6 * t[3]}>
        {/* A: only three quarters; both corner pieces missing */}
        <Missed d={topPath(g, 1)} color={C.red} op={t[0] + t[1]} label="missed" at={m(5.5, 6.6)} />
        <Missed d={rightPath(g, 1)} color={C.red} op={t[0] + t[2]} label="missed" at={m(8, 2.75)} />
        {/* E: the full circle straight through the shed */}
        <circle cx={O[0]} cy={O[1]} r={R} fill={C.red} opacity={0.12 * t[3]} />
        <circle cx={O[0]} cy={O[1]} r={R} fill="none" stroke={C.red} strokeWidth={5} opacity={t[3]} />
        <g opacity={t[3]}>
          <line x1={m(1.6, 3.3)[0]} y1={m(1.6, 3.3)[1]} x2={m(4.4, 0.8)[0]} y2={m(4.4, 0.8)[1]} stroke={C.red} strokeWidth={14} strokeLinecap="round" />
          <line x1={m(4.4, 3.3)[0]} y1={m(4.4, 3.3)[1]} x2={m(1.6, 0.8)[0]} y2={m(1.6, 0.8)[1]} stroke={C.red} strokeWidth={14} strokeLinecap="round" />
        </g>
        {/* habit: the bends */}
        <g opacity={t[4]}>
          <path d={bigPath(g, 1)} fill={GREEN} opacity={0.2} />
          <path d={topPath(g, 1)} fill={VIOLET} opacity={0.3} />
          <path d={rightPath(g, 1)} fill={AMBER} opacity={0.35} />
          <circle cx={m(0, g.H)[0]} cy={m(0, g.H)[1]} r={16} fill="none" stroke={C.ink} strokeWidth={5} />
          <circle cx={m(g.W, 0)[0]} cy={m(g.W, 0)[1]} r={16} fill="none" stroke={C.ink} strokeWidth={5} />
        </g>
      </Fig>
      <TrapCard start={at(scene, 0, 0.15)} end={at(scene, 1, 0.0)} tex="\text{A: } 48\pi" sub="three quarters of the circle only" />
      <TrapCard start={at(scene, 1, 0.1)} end={at(scene, 2, 0.0)} tex="\text{B: } 48\pi + \pi = 49\pi" sub="the top piece is missing" />
      <TrapCard start={at(scene, 2, 0.1)} end={at(scene, 3, 0.0)} tex="\text{C: } 48\pi + 4\pi = 52\pi" sub="the right piece is missing" />
      <TrapCard start={at(scene, 3, 0.1)} end={at(scene, 4, 0.0)} tex="\text{E: } 64\pi" sub="the full circle, shed ignored" />
      <TrapCard start={at(scene, 4, 0.15)} plain="At every corner:" sub="how much rope is left?" color={GREEN} />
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
        <circle cx={O[0]} cy={O[1]} r={26} fill="none" stroke={GREEN} strokeWidth={6} opacity={pulse(f, wf(scene, 1, 'corner'), 40)} />
      </Fig>
      <Pill x={PX} y={92} color={C.violet} style={{ ...fadeUp(f, 0), fontSize: 48 }}>Your turn</Pill>
      <div style={{ position: 'absolute', left: PX, top: 200, width: 900, background: C.card, borderRadius: 32, padding: '26px 40px', fontSize: 50, fontWeight: 700, lineHeight: 1.4, boxShadow: '0 8px 30px rgba(30,40,80,0.07)', ...fadeUp(f, 4) }}>
        Shed <Mark on={wf(scene, 0, 'eight')}>8 by 6</Mark>, rope of <Mark on={wf(scene, 0, 'twelve')}>length 12</Mark>, same corner. What area can the goat reach?
      </div>
    </>
  );
};

const PauseV: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  return (
    <>
      <Fig g={GV}>
        <IdleRope g={GV} goatSize={0.85} />
      </Fig>
      <div style={{ position: 'absolute', left: PX, top: 110, width: 760, fontSize: 50, fontWeight: 800, lineHeight: 1.35, ...fadeUp(f, 6) }}>
        Shed <span style={{ color: C.violet }}>8 by 6</span>, rope <span style={{ color: ROPE }}>12</span>, same corner. What area can the goat reach?
      </div>
      <Countdown scene={scene} seconds={5} x={1400} y={590} tick={TICK} />
    </>
  );
};

const VariantAnswer: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const g = GV;
  const m = mk(g);
  const O = m(0, 0);
  const [ix, iy] = idleXY(g);
  const idleAng = Math.atan2(iy, ix) / RAD + 360;
  const t0 = at(scene, 1);
  const t1 = wf(scene, 1, 'three quarters');
  const swing = smooth(prog(f, t0, t1));
  const bigS = smooth(prog(f, t1, at(scene, 1, 0.95)));
  const ang = bigS > 0 ? 90 + 270 * bigS : idleAng + (90 - idleAng) * swing;
  const len = Math.hypot(ix, iy) + (g.L - Math.hypot(ix, iy)) * swing;
  const ropeEnd = m(len * Math.cos(ang * RAD), len * Math.sin(ang * RAD));
  const ropeOp = 1 - ease(f, at(scene, 2), 10);
  const up = wf(scene, 2, 'quarter');
  const side = wf(scene, 3, 'quarter');
  const topS = smooth(prog(f, up, up + 45));
  const rightS = smooth(prog(f, side, side + 45));
  const A = m(0, g.H);
  const B = m(g.W, 0);
  const Cc = m(g.W, g.H);
  const topEndPt = m(g.L - g.H, g.H);
  const rightEndPt = m(g.W, g.L - g.W);
  const c1 = wf(scene, 4, 'six is');
  const c2 = wf(scene, 4, 'four is');
  const end6 = wf(scene, 6, 'one hundred');
  return (
    <>
      <Fig g={g} big={bigS > 0 ? bigS : 0} topP={topS > 0 ? topS : 0} rightP={rightS > 0 ? rightS : 0} walls={1 - ease(f, c1, 12)}>
        <g opacity={ropeOp}>
          <Wavy a={O} b={ropeEnd} amp={24 * (1 - swing)} width={6} />
          <Label p={sideMid(O, ropeEnd, ang)} text="12" size={56} color={ROPE} />
          <Goat p={[ropeEnd[0] + (ang > 180 && ang < 300 ? -8 : 8), Math.max(ropeEnd[1] + 2, 168)]} s={0.85} />
        </g>
        <Seg a={A} b={topEndPt} color={VIOLET} width={12} progress={ease(f, c1, 14)} />
        <Seg a={topEndPt} b={Cc} color={C.muted} width={12} dashed opacity={ease(f, c1 + 10, 12)} />
        <Label p={[(A[0] + Cc[0]) / 2, A[1] + 50]} text="6 < 8" size={48} color={VIOLET} opacity={ease(f, c1, 12)} />
        <Seg a={B} b={rightEndPt} color={AMBER} width={12} progress={ease(f, c2, 14)} />
        <Seg a={rightEndPt} b={Cc} color={C.muted} width={12} dashed opacity={ease(f, c2 + 10, 12)} />
        <Label p={[Cc[0] - 80, (B[1] + Cc[1]) / 2 + 26]} text="4 < 6" size={48} color={AMBER} opacity={ease(f, c2, 12)} />
      </Fig>
      <Eq y={240} start={wf(scene, 0, 'pi times')} end={at(scene, 2)} tex="\pi \times 12 \times 12" res={[['= 144\\pi', wf(scene, 0, 'one hundred')]]} />
      <Eq y={360} start={t1} end={at(scene, 2)} color={GREEN} tex="\dfrac{3}{4} \times 144\pi" res={[['= 108\\pi', wf(scene, 1, 'is one hundred eight', 1)]]} />
      <Chip x={PX} tex="108\pi" color={GREEN} start={wf(scene, 1, 'is one hundred eight', 1) + 20} />
      <Eq y={260} start={wf(scene, 2, 'twelve minus')} end={wf(scene, 3, 'twelve minus') - 8} color={VIOLET} tex="12 - 6" res={[['= 6', wf(scene, 2, 'is six', 1)]]} />
      <Eq y={380} start={up} end={wf(scene, 3, 'twelve minus') - 8} color={VIOLET} tex="\dfrac{1}{4} \times \pi \times 6 \times 6" res={[['= 9\\pi', wf(scene, 2, 'nine')]]} />
      <Chip x={PX + 330} tex="9\pi" color={VIOLET} start={wf(scene, 2, 'nine') + 15} />
      <Eq y={260} start={wf(scene, 3, 'twelve minus')} end={at(scene, 5)} color={AMBER} tex="12 - 8" res={[['= 4', wf(scene, 3, 'is four', 1)]]} />
      <Eq y={380} start={side} end={at(scene, 5)} color={AMBER} tex="\dfrac{1}{4} \times \pi \times 4 \times 4" res={[['= 4\\pi', wf(scene, 3, 'four four pi', 1)]]} />
      <Chip x={PX + 560} tex="4\pi" color={AMBER} start={wf(scene, 3, 'four four pi', 1) + 15} />
      <Eq y={300} start={at(scene, 5)} tex="108\pi + 9\pi + 4\pi" />
      <Sequence from={end6} durationInFrames={60} layout="none">
        <Audio src={CHIME} volume={0.3} />
      </Sequence>
      <div style={{ position: 'absolute', left: PX, top: 470, opacity: ease(f, end6, 10), transform: `scale(${0.85 + 0.15 * ease(f, end6, 10)})`, transformOrigin: 'left center', background: C.green, borderRadius: 30, padding: '8px 44px', boxShadow: '0 12px 30px rgba(33,196,93,0.35)', whiteSpace: 'nowrap' }}>
        <Tex tex="121\pi" size={96} color="#fff" />
      </div>
    </>
  );
};

// ----- Recap -----

const Recap: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const g = GG;
  const m = mk(g);
  const cardOut = fadeTo(f, at(scene, 1, 0.02));
  return (
    <>
      <div style={{ opacity: cardOut }}>
        <Fig big={1} topP={1} rightP={1} walls={1}>
          <Label p={m(-3.6, -3.6)} text="48π" size={56} color={GREEN} opacity={ease(f, wf(scene, 0, 'split'), 12)} />
          <Label p={m(1.7, 5.4)} text="4π" size={48} color={VIOLET} opacity={ease(f, wf(scene, 0, 'circle'), 12)} />
          <Label p={m(6.9, 0.8)} text="π" size={48} color={AMBER} opacity={ease(f, wf(scene, 0, 'pieces'), 12)} />
        </Fig>
        <Text x={PX} y={350} w={900} size={64} weight={900} color={C.ink} style={fadeUp(f, wf(scene, 0, 'split'))}>
          Split the ground
          <br />
          into <span style={{ color: GREEN }}>circle pieces</span>
        </Text>
      </div>
      <SignOff start={at(scene, 1, 0.1)} text="Say hi to the goat!" />
      <Confetti x={960} y={380} start={at(scene, 1, 0.2)} seed={7} />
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

// Thumbnail: the shed, goat and slack rope with a "?". No reach region, no choices.
export const Thumb: React.FC = () => {
  const g: Geo = { W: 6, H: 4, L: 8, U: 50, ox: 300, oy: 370 };
  const m = mk(g);
  const O = m(0, 0);
  const a = m(0, g.H);
  const b = m(g.W, 0);
  const c = m(g.W, g.H);
  const e = idleEnd(g);
  return (
    <ThumbFrame chip="AMC 8 Practice" lines={[<span key="a">Rope of 8.</span>, <span key="b" style={{ color: GREEN }}>What area?</span>]}>
      <svg viewBox="0 0 680 640" style={{ width: '100%', height: '100%' }}>
        <rect x={a[0]} y={a[1]} width={c[0] - a[0]} height={O[1] - a[1]} fill={GREY} stroke={C.ink} strokeWidth={7} strokeLinejoin="round" />
        <Label p={[(O[0] + b[0]) / 2, O[1] - 36]} text="6" size={64} />
        <Label p={[O[0] + 40, (O[1] + a[1]) / 2]} text="4" size={64} />
        <Wavy a={O} b={e} width={8} />
        <Label p={ropeMid(O, e)} text="8" size={72} color={ROPE} />
        <Goat p={[e[0] - 8, e[1] + 4]} s={1.5} />
        <circle cx={O[0]} cy={O[1]} r={11} fill={C.ink} />
        <Label p={m(-2.6, 3.6)} text="?" size={190} color={C.red} />
      </svg>
    </ThumbFrame>
  );
};
