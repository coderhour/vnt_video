import { Audio, Sequence, staticFile, useCurrentFrame } from 'remotion';
import { ease, fadeTo, fadeUp } from '../../lib/anim';
import { Explainer, type Scene, type SceneComponent, type Timeline } from '../../lib/Explainer';
import { Countdown } from '../../lib/PauseCard';
import { Stage, type Pt } from '../../lib/grid';
import { NUNITO } from '../../lib/fonts';
import { SignOff } from '../../lib/Brand';
import { Tex } from '../../lib/Tex';
import { Answer, Confetti, Mark, Text } from '../../lib/ui';
import { C } from '../../lib/theme';
import { ThumbFrame } from '../../lib/Thumb';
import WORDS from './words.json';

export const SLUG = '2026-12-24-square-under-semicircle';
const CHIME = staticFile(`${SLUG}/sfx/fs-541985.mp3`); // Freesound CC0, see sfx/FREESOUND-CREDITS.md
const TICK = staticFile(`${SLUG}/sfx/fs-668355.mp3`);
const INF = 1e9;

// ---------- geometry (maths coordinates, y up) ----------
// Half circle radius 5 centred at O = (0, 0); square corners (+-sqrt5, 0) and (+-sqrt5, 2 sqrt5), so h = sqrt5 and the side is 2h.
const S5 = Math.sqrt(5);
type M = (x: number, y: number) => Pt;
const plane = (ox: number, oy: number, unit: number): M => (x, y) => [ox + x * unit, oy - y * unit];
const mS = plane(560, 700, 90); // true-scale figure: arc from x 110 to 1010, top y 250
const BLUE = C.blue;
const AMBER = C.amber;
const PX = 1100; // right panel x
const rowY = (i: number) => 250 + 105 * i;
const CHOICES = [16, 20, 25, 40, 50];

const pulse = (f: number, s: number, d = 24) => {
  const t = (f - s) / d;
  return t < 0 || t > 1 ? 0 : Math.sin(Math.PI * t);
};
const sub = (p: number, a: number, b: number) => Math.max(0, Math.min(1, (p - a) / (b - a)));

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

const T = String.raw;

// ---------- drawing helpers ----------
const Label: React.FC<{ p: Pt; text: string; color?: string; size?: number; opacity?: number }> = ({ p, text, color = C.ink, size = 52, opacity = 1 }) =>
  opacity <= 0 ? null : (
    <text x={p[0]} y={p[1]} fill={color} opacity={opacity} fontFamily={NUNITO} fontWeight={900} fontSize={size} textAnchor="middle" dominantBaseline="middle" paintOrder="stroke" stroke={C.bg} strokeWidth={8}>
      {text}
    </text>
  );

const Seg: React.FC<{ a: Pt; b: Pt; color: string; width?: number; progress?: number; opacity?: number; dashed?: boolean }> = ({ a, b, color, width = 9, progress = 1, opacity = 1, dashed }) =>
  progress <= 0 || opacity <= 0 ? null : (
    <line x1={a[0]} y1={a[1]} x2={a[0] + (b[0] - a[0]) * progress} y2={a[1] + (b[1] - a[1]) * progress} stroke={color} strokeWidth={width} strokeLinecap="round" opacity={opacity} strokeDasharray={dashed ? '14 12' : undefined} />
  );

const polyPath = (pts: Pt[]) => `M ${pts.map((p) => p.join(' ')).join(' L ')} Z`;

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

/** Dashed rectangle (maths: x from -w to w, y from 0 to hgt) drawn side by side, progress 0..1. */
const GhostRect: React.FC<{ m: M; w: number; hgt: number; p: number; opacity?: number; color?: string; width?: number }> = ({ m, w, hgt, p, opacity = 1, color = C.red, width = 7 }) => {
  const a = m(-w, 0);
  const b = m(-w, hgt);
  const c = m(w, hgt);
  const d = m(w, 0);
  return (
    <g>
      <Seg a={a} b={b} color={color} width={width} dashed progress={sub(p, 0, 1 / 3)} opacity={opacity} />
      <Seg a={b} b={c} color={color} width={width} dashed progress={sub(p, 1 / 3, 2 / 3)} opacity={opacity} />
      <Seg a={c} b={d} color={color} width={width} dashed progress={sub(p, 2 / 3, 1)} opacity={opacity} />
    </g>
  );
};

/**
 * The half circle with the square. t = 0 is the pre-pause figure (OFF-scale: a flattened half ellipse, so no ruler
 * helps), t = 1 is true scale (matches mS at k = 1, O = (560, 700)).
 */
const Fig: React.FC<{ ox?: number; oy?: number; k?: number; t?: number; green?: number; label?: string; labelOp?: number; labelPulse?: number; qm?: number; oPulse?: number; children?: React.ReactNode }> = ({
  ox = 560, oy = 700, k = 1, t = 1, green = 0, label = '5', labelOp = 0, labelPulse = 0, qm = 0, oPulse = 0, children,
}) => {
  const R = 450 * k;
  const ry = (414 + 36 * t) * k;
  const hw = (188 + 13.25 * t) * k;
  const sh = (376 + 26.5 * t) * k;
  const half = `M ${ox - R} ${oy} A ${R} ${ry} 0 0 1 ${ox + R} ${oy} Z`;
  const sq: Pt[] = [[ox - hw, oy], [ox + hw, oy], [ox + hw, oy - sh], [ox - hw, oy - sh]];
  return (
    <Stage>
      <path d={half} fill={C.card} />
      <path d={polyPath(sq)} fill={C.primary} opacity={0.12} />
      <path d={polyPath(sq)} fill={C.green} opacity={0.26 * green} />
      <path d={half} fill="none" stroke={C.ink} strokeWidth={5} strokeLinejoin="round" />
      <path d={polyPath(sq)} fill="none" stroke={C.ink} strokeWidth={5} strokeLinejoin="round" />
      {labelOp > 0 && (
        <g opacity={labelOp}>
          <Seg a={[ox, oy]} b={[ox - R, oy]} color={C.violet} width={11 + 7 * labelPulse} />
          <Label p={[ox - R * 0.68, oy + 52]} text={label} color={C.violet} size={56} />
        </g>
      )}
      <circle cx={ox} cy={oy} r={8 + 9 * oPulse} fill={C.ink} />
      <Label p={[ox, oy + 48]} text="O" size={48} />
      <Label p={[ox, oy - sh / 2]} text="?" color={C.violet} size={120} opacity={qm} />
      {children}
    </Stage>
  );
};

type Part = [string | React.ReactNode, number];
/** Several parts on one baseline, each fading in at its own frame (a total shows only when said). Strings are KaTeX. */
const EqSplit: React.FC<{ x: number; y: number; parts: Part[]; size?: number; center?: boolean; color?: string; lastColor?: string; end?: number }> = ({
  x, y, parts, size = 60, center = false, color = C.ink, lastColor, end = INF,
}) => {
  const f = useCurrentFrame();
  if (f < parts[0][1] || f >= end) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, whiteSpace: 'nowrap', display: 'flex', gap: 14, alignItems: 'center', transform: `translateX(${center ? '-50%' : '0'})`, opacity: 1 - ease(f, end - 7, 7) }}>
      {parts.map(([t, s], i) => (
        <span key={i} style={{ display: 'inline-block', opacity: ease(f, s, 8), transform: `translateY(${(1 - ease(f, s, 10)) * 14}px)`, fontSize: Math.max(48, size * 0.78), fontWeight: 800, color: i === parts.length - 1 && lastColor ? lastColor : color }}>
          {typeof t === 'string' ? <Tex tex={t} size={size} color={i === parts.length - 1 && lastColor ? lastColor : color} /> : t}
        </span>
      ))}
    </div>
  );
};

type TriProps = {
  m?: M;
  sweep?: number; // dot + ray sweeping along the arc, 0..1 (1 = at the top right corner)
  rayLabel?: string;
  rayOn?: number; // label + dot on the corner
  side?: number;
  tri?: number;
  mark?: number;
  mirror?: number;
  ticks?: number;
  corners?: number;
  hLab?: number;
  tallLab?: number;
  hLeft?: number;
};

/** The radius to the top right corner and the right triangle with legs h and 2h. */
const TriLayer: React.FC<TriProps> = ({ m = mS, sweep = 0, rayLabel = '5', rayOn = 0, side = 0, tri = 0, mark = 0, mirror = 0, ticks = 0, corners = 0, hLab = 0, tallLab = 0, hLeft = 0 }) => {
  const O = m(0, 0);
  const R = m(5, 0)[0] - O[0];
  const B = m(S5, 0);
  const A = m(-S5, 0);
  const T = m(S5, 2 * S5);
  const TL = m(-S5, 2 * S5);
  const thT = Math.atan2(2 * S5, S5);
  const th = Math.PI - (Math.PI - thT) * sweep;
  const dot: Pt = [O[0] + R * Math.cos(th), O[1] - R * Math.sin(th)];
  const lock = rayOn;
  const mid: Pt = [(O[0] + dot[0]) / 2 - 38, (O[1] + dot[1]) / 2 - 30];
  const tick = (x: number) => (
    <g stroke={C.ink} strokeWidth={5} strokeLinecap="round">
      <line x1={x - 6} y1={O[1] - 16} x2={x - 6} y2={O[1] + 16} />
      <line x1={x + 6} y1={O[1] - 16} x2={x + 6} y2={O[1] + 16} />
    </g>
  );
  return (
    <>
      <path d={polyPath([O, B, T])} fill={C.violet} opacity={0.16 * tri} />
      <Seg a={[O[0], O[1]]} b={[O[0], TL[1]]} color={C.muted} width={5} dashed opacity={mirror} />
      {sweep > 0 && <Seg a={O} b={dot} color={C.violet} width={lock > 0 ? 11 : 7} opacity={lock > 0 ? 1 : 0.7} />}
      {sweep > 0 && <circle cx={dot[0]} cy={dot[1]} r={13} fill={C.violet} />}
      <Label p={mid} text={rayLabel} color={C.violet} size={54} opacity={sweep > 0 ? 1 : 0} />
      <Seg a={B} b={T} color={AMBER} width={14} opacity={side} />
      <Seg a={O} b={B} color={BLUE} width={14} opacity={hLab} />
      <RightMark p={B} a={O} b={T} size={30} opacity={mark} />
      <g opacity={ticks}>
        {tick((O[0] + B[0]) / 2)}
        {tick((O[0] + A[0]) / 2)}
      </g>
      <g opacity={corners}>
        <circle cx={T[0]} cy={T[1]} r={20} fill={C.primary} opacity={0.5} />
        <circle cx={TL[0]} cy={TL[1]} r={20} fill={C.primary} opacity={0.5} />
        <circle cx={T[0]} cy={T[1]} r={9} fill={C.primary} />
        <circle cx={TL[0]} cy={TL[1]} r={9} fill={C.primary} />
      </g>
      <Label p={[(O[0] + B[0]) / 2, O[1] + 100]} text="h" color={BLUE} size={56} opacity={hLab} />
      <Label p={[(O[0] + A[0]) / 2, O[1] + 100]} text="h" color={BLUE} size={56} opacity={hLeft} />
      <Label p={[B[0] + 62, (B[1] + T[1]) / 2]} text="2h" color={AMBER} size={56} opacity={tallLab} />
    </>
  );
};

/** A maths line on the right panel. */
const Eq: React.FC<{ y: number; tex: string; start: number; x?: number; size?: number; color?: string; opacity?: number }> = ({ y, tex, start, x = PX, size = 56, color = C.ink, opacity = 1 }) => {
  const f = useCurrentFrame();
  const s = fadeUp(f, start);
  return (
    <div style={{ position: 'absolute', left: x, top: y, whiteSpace: 'nowrap', ...s, opacity: (s.opacity as number) * opacity }}>
      <Tex tex={tex} size={size} color={color} />
    </div>
  );
};

const Boxed: React.FC<{ x: number; y: number; w: number; h: number; start: number; opacity?: number }> = ({ x, y, w, h, start, opacity = 1 }) => {
  const f = useCurrentFrame();
  return <div style={{ position: 'absolute', left: x, top: y, width: w, height: h, border: `6px solid ${C.green}`, borderRadius: 20, opacity: ease(f, start, 12) * opacity }} />;
};

const Chips: React.FC<{ x: number; y: number; column?: boolean; hl?: (i: number) => number; show?: number }> = ({ x, y, column = false, hl = () => 0, show = 0 }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x, top: y, display: 'flex', flexDirection: column ? 'column' : 'row', gap: column ? 12 : 14, ...fadeUp(f, show) }}>
      {CHOICES.map((c, i) => {
        const b = hl(i);
        return (
          <div key={c} style={{ background: b > 0.05 ? C.primarySoft : C.card, border: `4px solid ${b > 0.05 ? C.primary : 'transparent'}`, borderRadius: 18, padding: '0 16px', fontSize: 48, fontWeight: 900, lineHeight: '66px', boxShadow: '0 4px 14px rgba(30,40,80,0.07)', whiteSpace: 'nowrap', display: 'flex', gap: 12, alignItems: 'center', transform: `scale(${1 + 0.08 * b})` }}>
            <span style={{ color: C.muted }}>{'ABCDE'[i]}</span>
            {c}
          </div>
        );
      })}
    </div>
  );
};

const QCard: React.FC<{ x: number; y: number; w: number; marks?: number[] }> = ({ x, y, w, marks = [INF, INF, INF, INF] }) => (
  <div style={{ position: 'absolute', left: x, top: y, width: w, boxSizing: 'border-box', background: C.card, borderRadius: 32, padding: '16px 34px', fontSize: 48, fontWeight: 600, lineHeight: 1.3, boxShadow: '0 8px 30px rgba(30,40,80,0.07)' }}>
    A square sits inside a half circle with <Mark on={marks[0]}>radius 5</Mark>. <Mark on={marks[1]}>One side is on the diameter</Mark>, and the <Mark on={marks[2]}>other two corners are on the curved edge</Mark>. What is the <Mark on={marks[3]}>area of the square</Mark>?
  </div>
);

// ---------- scenes ----------

const Intro: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  return (
    <>
      <Fig t={0} labelOp={1} qm={ease(f, wf(scene, 0, 'how big'), 10)} />
      <QCard x={1050} y={170} w={820} />
      <Chips x={1050} y={710} />
    </>
  );
};

const Question: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const corners = pulse(f, wf(scene, 1, 'top corners'), 50);
  const base = pulse(f, wf(scene, 1, 'bottom side'), 50);
  const read = sq(scene, 2, 'sixteen twenty twenty forty fifty');
  return (
    <>
      <Fig t={0} labelOp={1} labelPulse={pulse(f, wf(scene, 0, 'radius five'), 40)} qm={1}>
        <Seg a={[372, 700]} b={[748, 700]} color={C.primary} width={16} opacity={base} />
        <g opacity={corners}>
          {[372, 748].map((x) => <circle key={x} cx={x} cy={324} r={24} fill={C.primary} opacity={0.6} />)}
        </g>
      </Fig>
      <QCard x={1050} y={170} w={820} marks={[wf(scene, 0, 'radius'), wf(scene, 1, 'on the diameter'), wf(scene, 1, 'two top corners'), wf(scene, 2, 'area')]} />
      <Chips x={1050} y={710} hl={(i) => pulse(f, read[i], 30)} />
    </>
  );
};

const Asked: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const run = ease(f, wf(scene, 0, 'any point'), 36);
  const th = Math.PI * (1 - 0.82 * run);
  const on = ease(f, wf(scene, 0, 'any point'), 6) * (1 - ease(f, wf(scene, 1, 'we want'), 10));
  return (
    <>
      <Fig t={0} labelOp={1} labelPulse={pulse(f, wf(scene, 0, 'five'), 30)} oPulse={pulse(f, wf(scene, 0, 'center'), 36)} green={pulse(f, wf(scene, 1, 'area'), 50)} qm={1}>
        <circle cx={560 + 450 * Math.cos(th)} cy={700 - 414 * Math.sin(th)} r={16} fill={C.violet} opacity={on} />
      </Fig>
      <Label2 y={rowY(0)} start={wf(scene, 0, 'only know')} color={C.violet}>radius: 5</Label2>
      <Eq y={rowY(1) + 20} start={wf(scene, 1, 'side times')} tex={T`\text{area} = \text{side} \times \text{side}`} />
      <Eq y={rowY(2) + 30} start={wf(scene, 1, 'how does')} color={C.violet} tex={T`\text{side} = \,?`} size={64} />
    </>
  );
};

const Label2: React.FC<{ y: number; start: number; color?: string; children: React.ReactNode; x?: number }> = ({ y, start, color = C.ink, children, x = PX }) => {
  const f = useCurrentFrame();
  return <Text x={x} y={y} w={780} size={48} weight={800} color={color} style={fadeUp(f, start)}>{children}</Text>;
};

const makePause = (label: string, caption: () => React.ReactNode, withChoices: boolean): SceneComponent => ({ scene }) => {
  const f = useCurrentFrame();
  return (
    <>
      <Fig ox={500} oy={520} k={0.75} t={0} labelOp={1} label={label} qm={1} />
      {withChoices ? <Chips x={1090} y={140} column /> : <div style={{ position: 'absolute', left: 1000, top: 330, ...fadeUp(f, 6) }}><Tex tex={T`\text{area} = \,?`} size={64} /></div>}
      <div style={{ position: 'absolute', left: 90, top: 612, width: 1740, ...fadeUp(f, 0) }}>{caption()}</div>
      <Countdown scene={scene} seconds={5} x={1640} y={370} tick={TICK} />
    </>
  );
};

// ----- Solution 1 -----

const Triangle: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const t = ease(f, wf(scene, 0, 'every point') - 24, 22);
  return (
    <>
      <Fig t={t} labelOp={1 - ease(f, wf(scene, 0, 'every point') - 24, 10)}>
        <TriLayer
          sweep={ease(f, wf(scene, 0, 'every point'), 34)}
          rayOn={ease(f, wf(scene, 1, 'radius'), 8)}
          rayLabel={f >= wf(scene, 0, 'five') ? '5' : ''}
          side={ease(f, wf(scene, 2, 'drops'), 14)}
          tri={ease(f, wf(scene, 2, 'right triangle', 0, -6), 14)}
          mark={ease(f, wf(scene, 2, 'right triangle'), 10)}
          mirror={ease(f, wf(scene, 3, 'mirror'), 14)}
          ticks={ease(f, wf(scene, 3, 'middle'), 10)}
          corners={pulse(f, wf(scene, 3, 'both'), 60)}
          hLab={ease(f, wf(scene, 4, 'h'), 10)}
          hLeft={ease(f, wf(scene, 4, 'h'), 10)}
          tallLab={ease(f, wf(scene, 4, 'two h'), 10)}
        />
      </Fig>
      <Label2 y={rowY(0)} start={wf(scene, 0, 'five')} color={C.violet}>each arc point: 5 from O</Label2>
      <Label2 y={rowY(1)} start={wf(scene, 1, 'length')} color={C.violet}>the radius is 5</Label2>
      <Label2 y={rowY(2)} start={wf(scene, 2, 'right triangle')}>a right triangle!</Label2>
      <Label2 y={rowY(3)} start={wf(scene, 3, 'mirror')}>the corners are mirror images</Label2>
      <Label2 y={rowY(4)} start={wf(scene, 4, 'triangle goes')}>
        <span style={{ color: BLUE }}>h</span> across, <span style={{ color: AMBER, opacity: ease(f, wf(scene, 4, 'two h'), 8) }}>2h up</span>
      </Label2>
    </>
  );
};

const triFull: TriProps = { sweep: 1, rayOn: 1, side: 1, tri: 1, mark: 1, hLab: 1, hLeft: 1, tallLab: 1 };

const Pyth: SceneComponent = ({ scene }) => {
  const y = rowY;
  return (
    <>
      <Fig>
        <TriLayer {...triFull} mirror={1} ticks={1} />
      </Fig>
      <EqSplit x={PX} y={y(0)} parts={[['h^2', wf(scene, 0, 'h squared')], ['+\\;(2h)^2', wf(scene, 0, 'plus')], ['= 5^2', wf(scene, 0, 'equals')]]} />
      <EqSplit x={PX} y={y(1)} parts={[['(2h)^2', wf(scene, 1, 'two h')], [T`= 2h \times 2h`, wf(scene, 1, 'means')], ['= 4h^2', wf(scene, 1, 'four')]]} />
      <EqSplit x={PX} y={y(2)} parts={[['h^2 + 4h^2', wf(scene, 2, 'h squared')], ['= 5h^2', wf(scene, 2, 'is five')]]} />
      <EqSplit x={1630} y={y(2)} parts={[['5^2', wf(scene, 2, 'and five')], ['= 25', wf(scene, 2, 'twenty five')]]} />
      <EqSplit x={PX} y={y(3)} parts={[['5h^2', wf(scene, 3, 'five h')], ['= 25', wf(scene, 3, 'twenty five')]]} />
      <Label2 x={1400} y={y(3) + 8} start={wf(scene, 3, 'divide')} color={C.violet}>÷ 5</Label2>
      <Eq y={y(4) + 20} start={wf(scene, 3, 'is five', 1)} color={C.green} tex="h^2 = 5" />
      <Boxed x={PX - 24} y={y(4) + 6} w={230} h={96} start={wf(scene, 3, 'is five', 1)} />
    </>
  );
};

const Area: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const got = wf(scene, 2, 'twenty');
  const done = lineEnd(scene, 2);
  return (
    <>
      <Fig green={ease(f, got, 14)}>
        <TriLayer {...triFull} mirror={1} ticks={1} />
        <Label p={[455, mS(0, S5)[1]]} text="20" color={C.green} size={96} opacity={ease(f, got, 10)} />
      </Fig>
      <EqSplit x={PX} y={rowY(0)} parts={[[T`\text{area} = 2h \times 2h`, wf(scene, 0, 'two h times')], ['= 4h^2', wf(scene, 0, 'four h')]]} />
      <EqSplit x={PX} y={rowY(1)} lastColor={C.green} parts={[[T`4h^2 = 4 \times 5`, wf(scene, 1, 'four times')], ['= 20', got]]} />
      {/* h^2 = 5 carried over from the last scene: the 5 in 4 x 5 is h^2, not the radius */}
      <div style={{ position: 'absolute', left: PX, top: rowY(4) + 20 }}><Tex tex="h^2 = 5" size={56} color={C.green} /></div>
      <Boxed x={PX - 24} y={rowY(4) + 6} w={230} h={96} start={-20} />
      <Label2 y={rowY(3)} start={wf(scene, 3, 'only needed')} color={C.violet}>
        only <Tex tex="h^2" size={60} color={C.violet} /> needed
      </Label2>
      <Confetti x={1760} y={600} start={done} seed={4} />
      <Answer x={1760} y={600} value="B" start={done} chime={CHIME} />
    </>
  );
};

// ----- Solution 2 -----

const mM = plane(560, 450, 58);
const HalfM: React.FC = () => {
  const O = mM(0, 0);
  const R = 290;
  const sq = [mM(-S5, 0), mM(S5, 0), mM(S5, 2 * S5), mM(-S5, 2 * S5)];
  const half = `M ${O[0] - R} ${O[1]} A ${R} ${R} 0 0 1 ${O[0] + R} ${O[1]} Z`;
  return (
    <>
      <path d={half} fill={C.card} />
      <path d={polyPath(sq)} fill={C.primary} opacity={0.12} />
      <path d={half} fill="none" stroke={C.ink} strokeWidth={5} strokeLinejoin="round" />
      <path d={polyPath(sq)} fill="none" stroke={C.ink} strokeWidth={5} strokeLinejoin="round" />
    </>
  );
};

type MirProps = { flip?: number; rect?: number; lab?: number; corners?: number; oPulse?: number; diag?: number; lab2?: number; fives?: number; ten?: number; tri?: number; sqTint?: number };
const MirrorFig: React.FC<MirProps> = ({ flip = 0, rect = 0, lab = 0, corners = 0, oPulse = 0, diag = 0, lab2 = 0, fives = 0, ten = 0, tri = 0, sqTint = 0 }) => {
  const O = mM(0, 0);
  const BL = mM(-S5, -2 * S5);
  const BR = mM(S5, -2 * S5);
  const TR = mM(S5, 2 * S5);
  const TL = mM(-S5, 2 * S5);
  const sy = 1 - 2 * flip;
  return (
    <Stage>
      <HalfM />
      <g transform={`translate(0 ${O[1]}) scale(1 ${sy}) translate(0 ${-O[1]})`}>
        <HalfM />
      </g>
      <path d={polyPath([mM(-S5, 0), mM(S5, 0), TR, TL])} fill={C.primary} opacity={0.3 * sqTint} />
      <path d={polyPath([BL, BR, TR])} fill={C.violet} opacity={0.16 * tri} />
      <path d={polyPath([BL, BR, TR, TL])} fill="none" stroke={AMBER} strokeWidth={10} strokeLinejoin="round" opacity={rect} />
      <Seg a={mM(-5, 0)} b={mM(5, 0)} color={C.ink} width={5} />
      <g opacity={corners}>
        {[BL, BR, TR, TL].map((p, i) => (
          <g key={i}>
            <circle cx={p[0]} cy={p[1]} r={22} fill={C.primary} opacity={0.5} />
            <circle cx={p[0]} cy={p[1]} r={10} fill={C.primary} />
          </g>
        ))}
      </g>
      <Seg a={BL} b={TR} color={C.violet} width={10} progress={diag} />
      <circle cx={O[0]} cy={O[1]} r={9 + 8 * oPulse} fill={C.ink} />
      <Label p={[O[0] + 4, O[1] + 58]} text="O" size={48} />
      <Label p={[560, mM(0, 2 * S5)[1] + 38]} text="x" color={AMBER} size={56} opacity={lab} />
      <Label p={[mM(S5, 0)[0] + 62, mM(S5, S5)[1]]} text="2x" color={AMBER} size={56} opacity={lab2} />
      <Label p={[(O[0] + TR[0]) / 2 - 44, (O[1] + TR[1]) / 2 - 22]} text="5" color={C.violet} size={54} opacity={fives * (1 - ten)} />
      <Label p={[(O[0] + BL[0]) / 2 + 44, (O[1] + BL[1]) / 2 + 22]} text="5" color={C.violet} size={54} opacity={fives * (1 - ten)} />
      <Label p={[TR[0] + 100, TR[1] - 6]} text="10" color={C.violet} size={64} opacity={ten} />
    </Stage>
  );
};

const Mirror: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  return (
    <>
      <MirrorFig
        flip={ease(f, wf(scene, 0, 'flip'), 34)}
        rect={ease(f, wf(scene, 1, 'tall rectangle'), 14)}
        lab={ease(f, wf(scene, 2, 'x wide'), 10)}
        lab2={ease(f, wf(scene, 2, 'two x'), 10)}
        corners={pulse(f, wf(scene, 3, 'corners'), 70)}
        oPulse={pulse(f, wf(scene, 3, 'center'), 40)}
        diag={ease(f, wf(scene, 4, 'diagonal'), 24)}
        fives={ease(f, wf(scene, 4, 'five plus'), 8)}
        ten={ease(f, wf(scene, 4, 'ten'), 8)}
      />
      <Label2 y={rowY(0)} start={wf(scene, 0, 'flip')} color={C.muted}>flip over the diameter</Label2>
      <Label2 y={rowY(1)} start={wf(scene, 1, 'full circle')}>full circle, tall rectangle</Label2>
      <Label2 y={rowY(2)} start={wf(scene, 2, 'x wide')} color={AMBER}>
        x wide, <span style={{ opacity: ease(f, wf(scene, 2, 'two x'), 8) }}>2x tall</span>
      </Label2>
      <Label2 y={rowY(3)} start={wf(scene, 3, 'circle')} color={C.primary}>all four corners on the circle</Label2>
      <EqSplit x={PX} y={rowY(4)} color={C.violet} parts={[['5 + 5', wf(scene, 4, 'five plus')], ['= 10', wf(scene, 4, 'ten')]]} />
    </>
  );
};

const MirrorSolve: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const y = (i: number) => 230 + 100 * i;
  return (
    <>
      <MirrorFig flip={1} rect={1} lab={1} lab2={1} diag={1} ten={1} tri={ease(f, wf(scene, 0, 'diagonal'), 14)} sqTint={ease(f, wf(scene, 2, 'square\'s'), 14)} />
      <EqSplit x={PX} y={y(0)} parts={[['x^2', wf(scene, 0, 'x squared')], ['+\\;(2x)^2', wf(scene, 0, 'plus')], ['= 10^2', wf(scene, 0, 'equals')]]} />
      <EqSplit x={PX} y={y(1)} parts={[['x^2 + 4x^2', wf(scene, 1, 'x squared')], ['= 5x^2', wf(scene, 1, 'five x')]]} />
      <EqSplit x={PX} y={y(2)} parts={[['5x^2', wf(scene, 1, 'five x')], ['= 100', wf(scene, 1, 'one hundred')]]} />
      <Label2 x={1450} y={y(2) + 8} start={wf(scene, 2, 'divide')} color={C.violet}>÷ 5</Label2>
      <Eq y={y(3)} start={wf(scene, 2, 'twenty')} tex="x^2 = 20" />
      <Eq y={y(4)} start={wf(scene, 2, 'square\'s')} color={C.green} tex={T`\text{area} = x^2 = 20`} />
      <Label2 x={1000} y={y(5) + 10} start={wf(scene, 3, 'mirror it')} color={C.violet}>awkward? mirror the half circle</Label2>
    </>
  );
};

// ----- Traps -----

const mT = plane(380, 590, 50);

const TrapCard: React.FC<{ letter: string; tex: string; start: number; end: number }> = ({ letter, tex, start, end }) => {
  const f = useCurrentFrame();
  const s = fadeUp(f, start);
  return (
    <div style={{ position: 'absolute', left: 820, top: 150, display: 'flex', alignItems: 'center', gap: 22, background: C.card, borderRadius: 26, padding: '8px 30px 8px 12px', boxShadow: '0 6px 20px rgba(30,40,80,0.08)', border: `4px solid ${C.red}`, whiteSpace: 'nowrap', ...s, opacity: (s.opacity as number) * (1 - ease(f, end, 8)) }}>
      <div style={{ background: C.red, color: '#fff', borderRadius: 18, width: 74, height: 74, fontSize: 52, fontWeight: 900, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>{letter}</div>
      <Tex tex={tex} size={58} />
    </div>
  );
};

const TrapEq: React.FC<{ y: number; tex: string; a: number; b: number; color?: string }> = ({ y, tex, a, b, color }) => {
  const f = useCurrentFrame();
  return <Eq x={820} y={y} start={a} opacity={1 - ease(f, b, 8)} tex={tex} color={color} />;
};

/** Small figure for choice D: the mirrored circle with the tall rectangle outlined red. */
const TrapD: React.FC<{ rect: number; two: number }> = ({ rect, two }) => {
  const m = plane(1180, 540, 44);
  const P = [m(-S5, -2 * S5), m(S5, -2 * S5), m(S5, 2 * S5), m(-S5, 2 * S5)];
  return (
    <Stage>
      <circle cx={1180} cy={540} r={220} fill={C.card} stroke={C.ink} strokeWidth={5} />
      <path d={polyPath(P)} fill={C.red} opacity={0.08} />
      <path d={polyPath(P)} fill="none" stroke={C.red} strokeWidth={10} strokeLinejoin="round" opacity={rect} />
      <Seg a={m(-5, 0)} b={m(5, 0)} color={C.ink} width={5} />
      <Label p={m(0, S5)} text="20" size={56} opacity={two} />
      <Label p={m(0, -S5)} text="20" size={56} opacity={two} />
    </Stage>
  );
};

/** Figure for choice E: a full circle with the square standing on its corner, diagonal 10. */
const TrapE: React.FC<{ sqOn: number; diag: number; ten: number; tall: number; grey: number }> = ({ sqOn, diag, ten, tall, grey }) => {
  const cx = 1130;
  const cy = 520;
  const r = 220;
  const P: Pt[] = [[cx, cy - r], [cx + r, cy], [cx, cy + r], [cx - r, cy]];
  return (
    <Stage>
      <circle cx={cx} cy={cy} r={r} fill={C.card} stroke={C.ink} strokeWidth={5} />
      <path d={polyPath(P)} fill={C.violet} opacity={0.14 * sqOn} />
      <path d={polyPath(P)} fill="none" stroke={C.ink} strokeWidth={6} strokeLinejoin="round" opacity={sqOn} />
      <path d={`M ${cx - r} ${cy} A ${r} ${r} 0 0 0 ${cx + r} ${cy} Z`} fill={C.muted} opacity={0.55 * grey} />
      <Seg a={[cx - r, cy]} b={[cx + r, cy]} color={C.violet} width={9} progress={diag} />
      <Seg a={[cx, cy]} b={[cx, cy - r]} color={AMBER} width={9} progress={tall} />
      <Label p={[cx - 90, cy + 40]} text="10" color={C.violet} size={56} opacity={ten} />
      <Label p={[cx + 34, cy - 90]} text="5" color={AMBER} size={56} opacity={tall} />
    </Stage>
  );
};

const Traps: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const O = mT(0, 0);
  const corner = mT(2.5, 5);
  const c34 = mT(3, 4);
  const Tc = mT(S5, 2 * S5);
  const a0 = wf(scene, 3, 'choice');
  const d0 = wf(scene, 6, 'choice');
  const e0 = wf(scene, 7, 'choice');
  const h0 = wf(scene, 9, 'a great', 0, -4);
  const cOut = 1 - ease(f, a0 - 8, 8);
  const aOut = 1 - ease(f, d0 - 8, 8);
  const ghostP = ease(f, wf(scene, 0, 'five by'), 20);
  const legs = ease(f, wf(scene, 1, 'five up'), 12) * cOut;
  const over = ease(f, wf(scene, 2, 'more'), 20) * cOut;
  const ray5 = ease(f, wf(scene, 4, 'radius'), 12) * (1 - ease(f, wf(scene, 5, 'box'), 8));
  const rectP = ease(f, wf(scene, 5, 'box'), 20);
  const radiusLast = ease(f, wf(scene, 9, 'draw'), 14);
  const dgA: Pt = [1000, 700];
  const dgB: Pt = [1150, 700];
  const dgC: Pt = [1150, 500];
  const show = (s: number, out = INF) => ease(f, s, 8) * (1 - ease(f, out - 8, 8));
  return (
    <>
      <Stage>
        <path d={`M ${O[0] - 250} ${O[1]} A 250 250 0 0 1 ${O[0] + 250} ${O[1]} Z`} fill={C.card} stroke={C.ink} strokeWidth={5} />
        <path d={polyPath([mT(-S5, 0), mT(S5, 0), Tc, mT(-S5, 2 * S5)])} fill={C.primary} fillOpacity={0.12} stroke={C.ink} strokeWidth={5} strokeLinejoin="round" />
        <circle cx={O[0]} cy={O[1]} r={7} fill={C.ink} />
        <Label p={[O[0], O[1] + 44]} text="O" size={48} />
        {/* choice C: the 5 x 5 ghost */}
        <GhostRect m={mT} w={2.5} hgt={5} p={ghostP} opacity={cOut} />
        <g opacity={legs}>
          <Seg a={mT(2.5, 0)} b={corner} color={AMBER} width={11} />
          <Seg a={O} b={mT(2.5, 0)} color={BLUE} width={11} />
          <Label p={[mT(2.5, 2.5)[0] + 168, mT(2.5, 2.5)[1]]} text="5 up" color={AMBER} size={48} />
          <Label p={[mT(1.25, 0)[0] + 30, O[1] + 100]} text="2½ across" color={BLUE} size={48} opacity={ease(f, wf(scene, 1, 'two and'), 8)} />
        </g>
        <g opacity={over}>
          <Seg a={O} b={corner} color={C.violet} width={9} dashed />
          <circle cx={corner[0]} cy={corner[1]} r={30} fill="none" stroke={C.red} strokeWidth={8} />
        </g>
        {/* choice A: corner (3, 4) */}
        <g opacity={ray5 * aOut}>
          <Seg a={O} b={c34} color={C.violet} width={10} />
          <circle cx={c34[0]} cy={c34[1]} r={11} fill={C.violet} />
          <Label p={[(O[0] + c34[0]) / 2 - 42, (O[1] + c34[1]) / 2 - 8]} text="5" color={C.violet} size={50} />
          <Seg a={mT(3, 0)} b={c34} color={AMBER} width={9} opacity={ease(f, wf(scene, 4, 'take'), 8)} />
          <Label p={[mT(3, 2)[0] + 40, mT(3, 2)[1]]} text="4" color={AMBER} size={50} opacity={ease(f, wf(scene, 4, 'four'), 8)} />
        </g>
        <g opacity={aOut}>
          <GhostRect m={mT} w={3} hgt={4} p={rectP} />
          <Label p={[O[0], mT(0, 2.9)[1]]} text="6 wide" color={C.red} size={48} opacity={ease(f, wf(scene, 5, 'six wide'), 8)} />
          <Label p={[O[0], mT(0, 1.6)[1]]} text="4 tall" color={C.red} size={48} opacity={ease(f, wf(scene, 5, 'four tall'), 8)} />
        </g>
        {/* habit: the radius */}
        <g opacity={radiusLast}>
          <Seg a={O} b={Tc} color={C.violet} width={11} />
          <circle cx={Tc[0]} cy={Tc[1]} r={12} fill={C.violet} />
          <Label p={[(O[0] + Tc[0]) / 2 - 40, (O[1] + Tc[1]) / 2 - 22]} text="5" color={C.violet} size={50} />
        </g>
      </Stage>

      {/* choice C */}
      <TrapCard letter="C" tex="25" start={wf(scene, 0, 'choice')} end={a0 - 8} />
      <TrapEq y={330} a={wf(scene, 0, 'radius times')} b={a0 - 8} tex={T`5 \times 5 = 25`} />
      <TrapEq y={440} a={wf(scene, 1, 'two and')} b={a0 - 8} tex={T`5 \div 2 = 2\dfrac{1}{2}`} />
      <Win from={wf(scene, 2, 'more')} to={a0}>
        <Pil x={820} y={625} color={C.red}>more than 5 from O</Pil>
      </Win>

      {/* choice A */}
      <TrapCard letter="A" tex="16" start={a0} end={d0 - 8} />
      <Win from={wf(scene, 3, 'three')} to={d0}>
        <Stage>
          <path d={polyPath([dgA, dgB, dgC])} fill={C.violet} fillOpacity={0.15} stroke={C.ink} strokeWidth={6} strokeLinejoin="round" />
          <RightMark p={dgB} a={dgA} b={dgC} size={26} />
          <Label p={[1075, 748]} text="3" size={52} />
          <Label p={[1194, 600]} text="4" size={52} color={AMBER} opacity={ease(f, wf(scene, 3, 'four'), 6)} />
          <Label p={[1030, 578]} text="5" size={52} color={C.violet} opacity={ease(f, wf(scene, 3, 'five'), 6)} />
        </Stage>
      </Win>
      <TrapEq y={330} a={wf(scene, 4, 'four times')} b={d0 - 8} tex={T`4 \times 4 = 16`} />
      <Win from={wf(scene, 5, 'six wide')} to={d0}>
        <Eq x={1300} y={330} start={wf(scene, 5, 'six wide')} tex={T`3 + 3 = 6`} />
      </Win>
      <Win from={wf(scene, 5, 'that\'s')} to={d0}>
        <Pil x={1300} y={440} color={C.red}>not a square</Pil>
      </Win>

      {/* choice D */}
      <TrapCard letter="D" tex="40" start={d0} end={e0 - 8} />
      <div style={{ opacity: show(wf(scene, 6, 'stopped'), e0) }}>
        <TrapD rect={ease(f, wf(scene, 6, 'rectangle'), 10)} two={ease(f, wf(scene, 6, 'rectangle'), 8)} />
      </div>
      <Label2 x={1450} y={440} start={wf(scene, 6, 'rectangle')} color={C.red}>
        <span style={{ opacity: show(0, e0) }}>2 squares:</span>
      </Label2>
      <Win from={wf(scene, 6, 'rectangle')} to={e0}>
        <Eq x={1450} y={530} start={wf(scene, 6, 'rectangle')} color={C.red} tex="20 + 20" />
      </Win>

      {/* choice E */}
      <TrapCard letter="E" tex="50" start={e0} end={h0} />
      <div style={{ opacity: show(wf(scene, 7, 'biggest'), h0) }}>
        <TrapE
          sqOn={ease(f, wf(scene, 7, 'biggest'), 12)}
          diag={ease(f, wf(scene, 7, 'diagonal'), 14)}
          ten={ease(f, wf(scene, 7, 'ten'), 8)}
          tall={ease(f, wf(scene, 8, 'five tall'), 10)}
          grey={ease(f, wf(scene, 8, 'half'), 16)}
        />
      </div>
      <Win to={h0}>
        <Eq x={1390} y={340} start={wf(scene, 8, 'twenty five')} tex={T`10 \times 5 \div 2 = 25`} />
        <Eq x={1390} y={580} start={wf(scene, 8, 'each')} tex={T`10 \times 5 \div 2 = 25`} />
        <Eq x={1420} y={710} start={wf(scene, 8, 'each', 0, 12)} color={C.red} tex="25 + 25 = 50" />
      </Win>

      {/* habit */}
      <Win from={h0}>
        <Pil x={820} y={330} color={C.violet}>corner on a circle → draw the radius</Pil>
      </Win>
    </>
  );
};

const Pil: React.FC<{ x: number; y: number; color: string; children: React.ReactNode }> = ({ x, y, color, children }) => (
  <div style={{ position: 'absolute', left: x, top: y, background: color, color: '#fff', borderRadius: 999, padding: '8px 30px', fontSize: 48, fontWeight: 900, whiteSpace: 'nowrap' }}>{children}</div>
);

const Win: React.FC<{ from?: number; to?: number; children: React.ReactNode }> = ({ from = 0, to = INF, children }) => {
  const f = useCurrentFrame();
  if (f < from - 1 || f >= to) return null;
  return <div style={{ position: 'absolute', inset: 0, opacity: ease(f, from, 10) * (1 - ease(f, to - 8, 8)) }}>{children}</div>;
};

// ----- Variant -----

const Variant: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const r = wf(scene, 0, 'fifteen');
  return (
    <>
      <Fig t={0} label="15" labelOp={ease(f, r, 8)} qm={1} />
      <Label2 y={300} start={r} color={C.violet}>radius 15</Label2>
      <Eq y={430} start={wf(scene, 0, 'area')} size={60} tex={T`\text{area of square} = \,?`} />
    </>
  );
};

const VariantAnswer: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const O = mS(0, 0);
  const got = wf(scene, 3, 'one hundred');
  const done = lineEnd(scene, 3);
  const showTri = ease(f, wf(scene, 0, 'h', 0, -10), 12);
  const y = (i: number) => 230 + 100 * i;
  return (
    <>
      <Fig green={ease(f, got, 12)} label="15" labelOp={1 - showTri}>
        <TriLayer sweep={showTri} rayOn={showTri} rayLabel="15" side={showTri} tri={showTri} mark={showTri} hLab={showTri} tallLab={ease(f, wf(scene, 0, 'two h'), 10)} />
        <Label p={[455, mS(0, S5)[1]]} text="180" color={C.green} size={88} opacity={ease(f, got, 10)} />
        <circle cx={O[0]} cy={O[1]} r={8} fill={C.ink} />
      </Fig>
      <Win to={wf(scene, 4, 'quick')}>
        <EqSplit x={PX} y={y(0)} parts={[['h^2', wf(scene, 0, 'h squared')], ['+\\;(2h)^2', wf(scene, 0, 'plus')], ['= 15^2', wf(scene, 0, 'equals')]]} />
        <EqSplit x={PX} y={y(1)} parts={[['5h^2', wf(scene, 1, 'five h')], ['= 225', wf(scene, 1, 'two hundred')]]} />
        <EqSplit x={PX} y={y(2)} parts={[['h^2', wf(scene, 1, 'h squared')], ['= 45', wf(scene, 1, 'forty five')]]} />
        <EqSplit x={PX} y={y(3)} lastColor={C.green} parts={[['4h^2', wf(scene, 2, 'four h')], [T`= 4 \times 45`, wf(scene, 2, 'four times')], ['= 180', got]]} />
      </Win>
      <Label2 y={260} start={wf(scene, 4, 'triple')} color={C.violet}>
        radius × 3 <span style={{ opacity: ease(f, wf(scene, 4, 'nine'), 8) }}>→ area × 9</span>
      </Label2>
      <EqSplit x={PX} y={380} lastColor={C.green} parts={[[T`20 \times 9`, wf(scene, 4, 'twenty times')], [T`= 180 \;\checkmark`, wf(scene, 4, 'is one')]]} />
      <Sequence from={done} durationInFrames={60} layout="none">
        <Audio src={CHIME} volume={0.3} />
      </Sequence>
      <Confetti x={1400} y={740} start={done} seed={6} />
    </>
  );
};

// ----- Recap -----

const Recap: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const out = wf(scene, 2, 'see', 0, -6);
  const cardOut = fadeTo(f, out);
  const Tc = mS(S5, 2 * S5);
  const O = mS(0, 0);
  const r = wf(scene, 0, 'radius');
  return (
    <>
      <div style={{ opacity: cardOut }}>
        <Fig>
          <Seg a={O} b={Tc} color={C.violet} width={12} progress={ease(f, wf(scene, 0, 'corner'), 20)} />
          <circle cx={Tc[0]} cy={Tc[1]} r={13} fill={C.violet} opacity={ease(f, wf(scene, 0, 'circle'), 8)} />
          <Label p={[(O[0] + Tc[0]) / 2 - 42, (O[1] + Tc[1]) / 2 - 28]} text="5" color={C.violet} size={54} opacity={ease(f, r, 8)} />
          <path d={polyPath([O, mS(S5, 0), Tc])} fill={C.violet} opacity={0.16 * ease(f, wf(scene, 1, 'right triangle'), 14)} />
          <RightMark p={mS(S5, 0)} a={O} b={Tc} size={30} opacity={ease(f, wf(scene, 1, 'right triangle'), 10)} />
        </Fig>
        <Text x={PX} y={260} w={760} size={56} weight={900} color={C.ink} style={fadeUp(f, wf(scene, 0, 'corner'))}>
          A corner on a circle is one <span style={{ color: C.violet }}>radius</span> from the center
        </Text>
        <Label2 y={540} start={wf(scene, 1, 'radius')} color={C.violet}>radius → right triangle</Label2>
        <Label2 y={620} start={wf(scene, 1, 'pythagoras')} color={C.violet}>→ Pythagoras</Label2>
      </div>
      <SignOff start={out + 6} text="See you at the next one!" />
      <Confetti x={960} y={380} start={out + 10} seed={3} />
    </>
  );
};

const SCENES: Record<string, SceneComponent> = {
  intro: Intro,
  question: Question,
  asked: Asked,
  try1: makePause('5', () => <QCard x={0} y={0} w={1740} />, true),
  triangle: Triangle,
  pyth: Pyth,
  area: Area,
  mirror: Mirror,
  'mirror-solve': MirrorSolve,
  traps: Traps,
  variant: Variant,
  try2: makePause(
    '15',
    () => (
      <div style={{ background: C.card, borderRadius: 32, padding: '30px 38px', fontSize: 52, fontWeight: 700, boxShadow: '0 8px 30px rgba(30,40,80,0.07)', textAlign: 'center' }}>
        Same picture, radius 15. What is the area of the square?
      </div>
    ),
    false,
  ),
  'variant-answer': VariantAnswer,
  recap: Recap,
};

export const Video: React.FC<{ timeline: Timeline | null }> = ({ timeline }) =>
  timeline ? <Explainer timeline={timeline} scenes={SCENES} badge="AMC 8-style · Level 5" /> : null;

// Poster: the off-scale half circle with the square and a "?". No answer, no radius to the corner.
export const Thumb: React.FC = () => (
  <ThumbFrame chip="AMC 8 Practice" lines={[<span key="a">Guess</span>, <span key="b" style={{ color: C.violet }}>the Area</span>]}>
    <div style={{ position: 'relative', width: 660, height: 560, overflow: 'hidden' }}>
      <svg viewBox="40 250 1040 560" style={{ width: '100%', height: '100%' }}>
        <ThumbFig />
      </svg>
    </div>
  </ThumbFrame>
);

const ThumbFig: React.FC = () => (
  <>
    <path d="M 110 700 A 450 414 0 0 1 1010 700 Z" fill={C.card} stroke={C.ink} strokeWidth={9} strokeLinejoin="round" />
    <path d="M 372 700 L 748 700 L 748 324 L 372 324 Z" fill={C.primarySoft} stroke={C.ink} strokeWidth={9} strokeLinejoin="round" />
    <Seg a={[560, 700]} b={[110, 700]} color={C.violet} width={18} />
    <circle cx={560} cy={700} r={14} fill={C.ink} />
    <Label p={[254, 764]} text="5" size={96} color={C.violet} />
    <Label p={[560, 512]} text="?" size={220} color={C.violet} />
  </>
);
