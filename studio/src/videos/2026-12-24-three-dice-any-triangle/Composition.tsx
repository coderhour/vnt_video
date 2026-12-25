import { Audio, Sequence, staticFile, useCurrentFrame } from 'remotion';
import { ease, fadeUp, pop } from '../../lib/anim';
import { Explainer, at, type Scene, type SceneComponent, type Timeline } from '../../lib/Explainer';
import { Countdown } from '../../lib/PauseCard';
import { SignOff } from '../../lib/Brand';
import { NUNITO } from '../../lib/fonts';
import { Tex } from '../../lib/Tex';
import { Confetti, Mark } from '../../lib/ui';
import { C } from '../../lib/theme';
import { ThumbFrame } from '../../lib/Thumb';
import WORDS from './words.json';

export const SLUG = '2026-12-24-three-dice-any-triangle';
const CHIME = staticFile(`${SLUG}/sfx/fs-541985.mp3`); // Freesound CC0, see sfx/FREESOUND-CREDITS.md
const TICK = staticFile(`${SLUG}/sfx/fs-668355.mp3`);

const T = String.raw;
const INF = 1e9;
const GRN = C.primary;
const OK = C.green;
const VIO = C.violet;
const AMB = C.amber;
const RED = C.red;
const MET = '#8d9ab3';
const DARK = '#4a4f5c';

type Words = Record<string, [string, number][]>;
/** Scene-relative frame of the nth spoken `w` in line i (word timing from the WAV, words.json). */
const wd = (s: Scene, i: number, w: string, nth = 0, off = 0) => {
  const ws = (WORDS as unknown as Words)[`${s.id}:${i}`];
  let seen = 0;
  for (const [t, f] of ws) if (t === w && seen++ === nth) return s.lines[i].from + f + off;
  throw new Error(`word "${w}" #${nth} not in ${s.id}:${i}`);
};
/** A frame just before the end of line i (answer chimes go here). */
const lineEnd = (s: Scene, i: number) => s.lines[i].from + s.lines[i].frames - 12;

const W = (t: string) => <span>{t}</span>;
/** KaTeX drops the space around a leading or trailing + / × / = (it reads as unary): an empty {} keeps it binary. */
const fx = (t: string) => {
  const lead = /^\s*(\+|\\times|=|>|\\geq|\\le)/.test(t) ? '{}' : '';
  const tail = /(\+|-|=|>|\\geq|\\rightarrow)\s*$/.test(t) ? '{}' : '';
  return `${lead}${t}${tail}`;
};

// ---------- building blocks ----------
const Eq: React.FC<{ x: number; y: number; start: number; end?: number; tex: string; size?: number; color?: string; center?: boolean }> = ({
  x, y, start, end = INF, tex, size = 64, color = C.ink, center = false,
}) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, whiteSpace: 'nowrap', transform: `translate(${center ? '-50%' : '0'}, ${(1 - ease(f, start, 12)) * 16}px)`, opacity: ease(f, start, 10) * (1 - ease(f, end - 7, 7)) }}>
      <Tex tex={fx(tex)} size={size} color={color} />
    </div>
  );
};

type Part = [string | React.ReactNode, number];
/** Several parts on one baseline, each fading in at its own frame. Strings are KaTeX. */
const EqSplit: React.FC<{ x: number; y: number; parts: Part[]; size?: number; center?: boolean; color?: string; lastColor?: string; end?: number }> = ({
  x, y, parts, size = 64, center = false, color = C.ink, lastColor, end = INF,
}) => {
  const f = useCurrentFrame();
  if (f < parts[0][1] || f >= end) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, whiteSpace: 'nowrap', display: 'flex', gap: 12, alignItems: 'center', transform: `translateX(${center ? '-50%' : '0'})`, opacity: 1 - ease(f, end - 7, 7) }}>
      {parts.map(([t, s], i) => (
        <span key={i} style={{ display: 'inline-block', opacity: ease(f, s, 8), transform: `translateY(${(1 - ease(f, s, 10)) * 14}px)`, fontSize: size * 0.8, fontWeight: 800, color: i === parts.length - 1 && lastColor ? lastColor : C.ink }}>
          {typeof t === 'string' ? <Tex tex={fx(t)} size={size} color={i === parts.length - 1 && lastColor ? lastColor : color} /> : t}
        </span>
      ))}
    </div>
  );
};

const Chip: React.FC<{ x: number; y: number; start: number; end?: number; color: string; size?: number; center?: boolean; soft?: boolean; children: React.ReactNode }> = ({
  x, y, start, end = INF, color, size = 52, center = false, soft = false, children,
}) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  const p = pop(f, start);
  return (
    <div style={{ position: 'absolute', left: x, top: y, transform: `translateX(${center ? '-50%' : '0'}) scale(${p})`, transformOrigin: center ? '50% 50%' : '0 50%', opacity: ease(f, start, 6) * (1 - ease(f, end - 7, 7)), whiteSpace: 'nowrap', display: 'flex', alignItems: 'center', gap: 14,
      background: soft ? '#fff' : color, color: soft ? color : '#fff', border: soft ? `4px solid ${color}` : 'none', borderRadius: 999, padding: '8px 28px', fontSize: size, fontWeight: 900, boxShadow: '0 4px 14px rgba(30,40,80,0.10)' }}>
      {children}
    </div>
  );
};

const Label: React.FC<{ x: number; y: number; start: number; end?: number; size?: number; color?: string; weight?: number; center?: boolean; w?: number; children: React.ReactNode }> = ({
  x, y, start, end = INF, size = 52, color = C.ink, weight = 800, center = true, w, children,
}) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, transform: `translateX(${center ? '-50%' : '0'})`, whiteSpace: w ? 'normal' : 'nowrap', lineHeight: 1.2, fontSize: size, fontWeight: weight, color, opacity: ease(f, start, 10) * (1 - ease(f, end - 7, 7)) }}>{children}</div>
  );
};

const Strike: React.FC<{ x: number; y: number; w: number; start: number; end?: number; color?: string }> = ({ x, y, w, start, end = INF, color = RED }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  return <div style={{ position: 'absolute', left: x, top: y, width: w * ease(f, start, 12), height: 10, borderRadius: 5, background: color, transform: 'rotate(-3deg)', transformOrigin: '0 50%' }} />;
};

const Card: React.FC<{ x: number; y: number; w: number; h: number; start: number; end?: number; color?: string }> = ({ x, y, w, h, start, end = INF, color = RED }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  return <div style={{ position: 'absolute', left: x, top: y, width: w, height: h, boxSizing: 'border-box', background: '#fff', border: `6px solid ${color}`, borderRadius: 30, boxShadow: '0 6px 24px rgba(30,40,80,0.08)', opacity: ease(f, start, 8) * (1 - ease(f, end - 7, 7)) }} />;
};

/** A group that fades in at `from` and out at `to`. */
const Win: React.FC<{ from?: number; to?: number; children: React.ReactNode }> = ({ from = 0, to = INF, children }) => {
  const f = useCurrentFrame();
  if (f < from - 1 || f >= to) return null;
  const o = ease(f, from, 10) * (1 - ease(f, to - 8, 8));
  return <div style={{ position: 'absolute', inset: 0, opacity: o }}>{children}</div>;
};

const Chime: React.FC<{ start: number }> = ({ start }) => (
  <Sequence from={start} durationInFrames={60} layout="none">
    <Audio src={CHIME} volume={0.3} />
  </Sequence>
);

const Svg: React.FC<{ children: React.ReactNode }> = ({ children }) => (
  <svg style={{ position: 'absolute', left: 0, top: 0 }} width={1920} height={1080}>{children}</svg>
);

// ---------- dice ----------
const PIPS: Record<number, [number, number][]> = {
  1: [[0, 0]],
  2: [[-1, -1], [1, 1]],
  3: [[-1, -1], [0, 0], [1, 1]],
  4: [[-1, -1], [1, -1], [-1, 1], [1, 1]],
  5: [[-1, -1], [1, -1], [0, 0], [-1, 1], [1, 1]],
  6: [[-1, -1], [1, -1], [-1, 0], [1, 0], [-1, 1], [1, 1]],
};
/** White die centred at (x, y); v = 0 draws a "?" face. */
const Die: React.FC<{ x: number; y: number; v: number; size?: number; opacity?: number; scale?: number }> = ({ x, y, v, size = 120, opacity = 1, scale = 1 }) => {
  if (opacity <= 0 || scale <= 0) return null;
  const s = size;
  return (
    <g opacity={opacity} transform={`translate(${x} ${y}) scale(${scale})`}>
      <rect x={-s / 2} y={-s / 2} width={s} height={s} rx={s * 0.18} fill="#fff" stroke={C.ink} strokeWidth={5} />
      {v === 0 ? (
        <text y={s * 0.04} fontSize={s * 0.62} fontWeight={900} fill={C.ink} textAnchor="middle" dominantBaseline="middle" fontFamily={NUNITO}>?</text>
      ) : (
        PIPS[v].map(([px, py], i) => <circle key={i} cx={px * s * 0.26} cy={py * s * 0.26} r={s * 0.09} fill={C.ink} />)
      )}
    </g>
  );
};
/** Four-sided die: a triangle with the number on it. */
const D4: React.FC<{ x: number; y: number; v: number; size?: number; opacity?: number; scale?: number }> = ({ x, y, v, size = 170, opacity = 1, scale = 1 }) => {
  if (opacity <= 0 || scale <= 0) return null;
  const s = size;
  return (
    <g opacity={opacity} transform={`translate(${x} ${y}) scale(${scale})`}>
      <polygon points={`0,${-0.62 * s} ${0.56 * s},${0.34 * s} ${-0.56 * s},${0.34 * s}`} fill="#fff" stroke={C.ink} strokeWidth={5} strokeLinejoin="round" />
      <text y={s * 0.1} fontSize={Math.max(52, s * 0.42)} fontWeight={900} fill={C.ink} textAnchor="middle" dominantBaseline="middle" fontFamily={NUNITO}>{v === 0 ? '?' : v}</text>
    </g>
  );
};
/** A row of dice (SVG), each popping in at its own frame. */
const DiceRow: React.FC<{ xs: number[]; y: number; vals: number[]; starts: number[]; size?: number; d4?: boolean; end?: number }> = ({ xs, y, vals, starts, size = 120, d4 = false, end = INF }) => {
  const f = useCurrentFrame();
  const D = d4 ? D4 : Die;
  const o = 1 - ease(f, end - 6, 6);
  return (
    <>
      {xs.map((x, i) => <D key={i} x={x} y={y} v={vals[i]} size={size} opacity={ease(f, starts[i], 6) * o} scale={Math.min(1, pop(f, starts[i]))} />)}
    </>
  );
};

// ---------- sticks: a triangle that hinges up from the longest stick ----------
const Stick: React.FC<{ x: number; y: number; ang: number; len: number; color: string }> = ({ x, y, ang, len, color }) => (
  <line x1={x} y1={y} x2={x + len * Math.cos(ang)} y2={y - len * Math.sin(ang)} stroke={color} strokeWidth={26} strokeLinecap="round" />
);
type PostLabel = [number, string, number];
type PreLabel = [number, string, number, number?];
/**
 * Base = longest stick `a` (dark). The two shorter sticks b (green) and c (violet) start as rows above it, left-aligned,
 * and at `hingeAt` swing up from the two ends of the base until they meet (or, `flat`, lie along it: the sticks tie).
 */
const StickTri: React.FC<{
  x0: number; by: number; U: number; a: number; b: number; c: number; rowYb: number; rowYc: number;
  start?: number; end?: number; hingeAt?: number; dur?: number; flat?: boolean; pre?: PreLabel[]; post?: PostLabel[];
}> = ({ x0, by, U, a, b, c, rowYb, rowYc, start = 0, end = INF, hingeAt = INF, dur = 26, flat = false, pre = [], post = [] }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  const px = (a * a + b * b - c * c) / (2 * a);
  const h = flat ? 0 : Math.sqrt(Math.max(0, b * b - px * px));
  const th = Math.atan2(h, px);
  const ph = Math.atan2(h, a - px);
  const fo = flat ? 30 : 0;
  const yF = by - fo;
  const t = ease(f, hingeAt, dur);
  const bx = x0, byy = rowYb + (yF - rowYb) * t, bAng = th * t;
  const cx = x0 + c * U + (a - c) * U * t, cyy = rowYc + (yF - rowYc) * t, cAng = Math.PI - ph * t;
  const op = ease(f, start, 8) * (1 - ease(f, end - 7, 7));
  const cols = [GRN, VIO, DARK];
  const preY = [rowYb, rowYc, by];
  const mid = (i: number): [number, number] => {
    if (i === 2) return [x0 + (a * U) / 2, by + 62];
    if (i === 0) {
      const m = [x0 + ((b * U) / 2) * Math.cos(th), yF - ((b * U) / 2) * Math.sin(th)];
      return flat ? [m[0], m[1] - 52] : [m[0] - 55 * Math.sin(th), m[1] - 55 * Math.cos(th)];
    }
    const m = [x0 + a * U - ((c * U) / 2) * Math.cos(ph), yF - ((c * U) / 2) * Math.sin(ph)];
    return flat ? [m[0], m[1] - 52] : [m[0] + 55 * Math.sin(ph), m[1] - 55 * Math.cos(ph)];
  };
  return (
    <g opacity={op}>
      <Stick x={x0} y={by} ang={0} len={a * U} color={DARK} />
      <Stick x={bx} y={byy} ang={bAng} len={b * U} color={GRN} />
      <Stick x={cx} y={cyy} ang={cAng} len={c * U} color={VIO} />
      {pre.map(([i, txt, s, e], k) => (
        <text key={`p${k}`} x={x0 - 22} y={preY[i]} fontSize={52} fontWeight={900} fill={cols[i]} textAnchor="end" dominantBaseline="middle" fontFamily={NUNITO}
          opacity={ease(f, s, 8) * (1 - t) * (e === undefined ? 1 : 1 - ease(f, e, 8))}>{txt}</text>
      ))}
      {post.map(([i, txt, s], k) => {
        const [lx, ly] = mid(i);
        return (
          <text key={`q${k}`} x={lx} y={ly} fontSize={52} fontWeight={900} fill={cols[i]} textAnchor="middle" dominantBaseline="middle" fontFamily={NUNITO} opacity={ease(f, s, 8) * t}>{txt}</text>
        );
      })}
    </g>
  );
};

// ---------- question card + the five choices ----------
const CHOICES = [T`\dfrac{1}{3}`, T`\dfrac{1}{2}`, T`\dfrac{37}{72}`, T`\dfrac{17}{28}`, T`\dfrac{13}{18}`];
const ChoiceChip: React.FC<{ i: number; size?: number; greenAt?: number; struckAt?: number; x?: number; y?: number }> = ({ i, size = 64, greenAt = INF, struckAt = INF, x, y }) => {
  const f = useCurrentFrame();
  const green = f >= greenAt;
  const gp = green ? Math.min(1.12, pop(f, greenAt)) : 1;
  const s = struckAt < INF ? ease(f, struckAt, 12) : 0;
  const abs: React.CSSProperties = x === undefined ? { position: 'relative' } : { position: 'absolute', left: x, top: y };
  return (
    <div style={{ ...abs, display: 'flex', alignItems: 'center', gap: 12, background: green ? OK : C.card, color: green ? '#fff' : C.ink, borderRadius: 18, padding: '18px 26px', fontWeight: 800, fontSize: 48, boxShadow: '0 4px 14px rgba(30,40,80,0.08)', transform: `scale(${gp})`, opacity: 1 - 0.35 * s }}>
      <span style={{ color: green ? '#fff' : C.muted, fontSize: 48 }}>{'ABCDE'[i]}</span>
      <Tex tex={CHOICES[i]} size={size} color={green ? '#fff' : C.ink} />
      {green && <span style={{ fontSize: size }}>✓</span>}
      {s > 0 && <div style={{ position: 'absolute', left: -8, top: '50%', width: `calc(${s * 100}% + 16px)`, height: 10, marginTop: -5, borderRadius: 5, background: RED, transform: 'rotate(-6deg)' }} />}
    </div>
  );
};
const ChoiceRow: React.FC<{ x?: number; y: number; size?: number; start?: number; greenAt?: number }> = ({ x = 60, y, size = 64, start = 0, greenAt = INF }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x, top: y, display: 'flex', gap: 22, ...fadeUp(f, start, 8) }}>
      {CHOICES.map((_, i) => <ChoiceChip key={i} i={i} size={size} greenAt={i === 2 ? greenAt : INF} />)}
    </div>
  );
};
const QCard: React.FC<{ x?: number; y: number; w: number; sz: number; mark?: number; flatAt?: number; start?: number }> = ({ x = 60, y, w, sz, mark = INF, flatAt = INF, start = 0 }) => {
  const f = useCurrentFrame();
  const [head, tail] = ['Three fair six-sided dice are rolled. What is the probability that the three numbers can be the ', 'side lengths of a triangle'];
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, boxSizing: 'border-box', background: C.card, borderRadius: 28, padding: '16px 44px', boxShadow: '0 6px 24px rgba(30,40,80,0.08)', fontSize: sz, fontWeight: 700, lineHeight: 1.4, ...fadeUp(f, start, 8) }}>
      {head}{mark >= INF ? tail : <Mark on={mark}>{tail}</Mark>}? {flatAt >= INF ? '(A triangle cannot be flat.)' : <Mark on={flatAt}>(A triangle cannot be flat.)</Mark>}
    </div>
  );
};

// ---------- the intro figure: three dice and the 3-4-6 sticks, shrinking to the top-left on the question ----------
const IntroFig: React.FC<{ k: number; diceAt: number; sticksAt: number; hingeAt: number; qAt: number }> = ({ k, diceAt, sticksAt, hingeAt, qAt }) => {
  const f = useCurrentFrame();
  return (
    <Svg>
      <g transform={`translate(${18 * k} ${40 * k}) scale(${1 - 0.6 * k})`}>
        <DiceRow xs={[230, 400, 570]} y={430} vals={[3, 4, 6]} starts={[diceAt, diceAt + 5, diceAt + 10]} size={150} />
        <StickTri x0={900} by={520} U={70} a={6} b={3} c={4} rowYb={340} rowYc={430} start={sticksAt} hingeAt={hingeAt} />
        <text x={1070} y={290} fontSize={120} fontWeight={900} fill={VIO} textAnchor="middle" fontFamily={NUNITO} opacity={ease(f, qAt, 10) * (1 - k)}>?</text>
      </g>
    </Svg>
  );
};
const Intro: SceneComponent = ({ scene }) => (
  <IntroFig k={0} diceAt={wd(scene, 0, 'dice')} sticksAt={wd(scene, 0, 'numbers')} hingeAt={wd(scene, 0, 'triangle')} qAt={wd(scene, 0, 'take')} />
);

// ---------- question ----------
const Question: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  return (
    <>
      <IntroFig k={ease(f, 0, 20)} diceAt={-100} sticksAt={-100} hingeAt={-1000} qAt={INF} />
      <QCard y={290} w={1800} sz={48} mark={wd(scene, 2, 'side')} flatAt={wd(scene, 3, 'triangle')} start={18} />
      <ChoiceRow y={570} start={24} />
    </>
  );
};

// ---------- asked ----------
const Asked: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const a = wd(scene, 0, 'one'), z = wd(scene, 0, 'six');
  const U = 90, X0 = 560;
  return (
    <>
      <Svg>
        <Die x={300} y={450} v={0} size={190} opacity={1 - ease(f, a, 14)} scale={1 - 0.5 * ease(f, a, 14)} />
        {[1, 2, 3, 4, 5, 6].map((n) => {
          const s = a + ((n - 1) * (z - a)) / 5;
          const p = ease(f, s, 12);
          const y = 260 + (n - 1) * 80;
          return (
            <g key={n} opacity={p}>
              <line x1={X0} y1={y} x2={X0 + n * U * p} y2={y} stroke={GRN} strokeWidth={34} strokeLinecap="round" />
              <text x={X0 - 28} y={y} fontSize={56} fontWeight={900} fill={C.ink} textAnchor="end" dominantBaseline="middle" fontFamily={NUNITO}>{n}</text>
            </g>
          );
        })}
      </Svg>
      <Card x={1140} y={270} w={700} h={400} start={wd(scene, 0, 'how')} color={VIO} />
      <Label x={1490} y={300} start={wd(scene, 0, 'how')} size={64} weight={900} color={VIO}>how often?</Label>
      <Label x={1490} y={410} start={wd(scene, 0, 'close')} size={60} weight={900} color={GRN}>good rolls</Label>
      <Win from={wd(scene, 0, 'up')}>
        <div style={{ position: 'absolute', left: 1230, top: 500, width: 520, height: 8, borderRadius: 4, background: C.ink }} />
      </Win>
      <Label x={1490} y={530} start={wd(scene, 0, 'up')} size={60} weight={900}>all rolls</Label>
    </>
  );
};

// ---------- pause cards ----------
const Pause: SceneComponent = ({ scene }) => (
  <>
    <QCard y={170} w={1240} sz={48} />
    <ChoiceRow y={500} size={60} start={6} />
    <Svg>
      <DiceRow xs={[200, 360, 520]} y={765} vals={[0, 0, 0]} starts={[10, 14, 18]} size={110} />
    </Svg>
    <Countdown scene={scene} seconds={5} x={1600} y={590} tick={TICK} />
  </>
);

// ---------- solution 1: the rule ----------
const SolRule: SceneComponent = ({ scene }) => {
  const L1 = at(scene, 1), L2 = at(scene, 2);
  const X0 = 220, BY = 640, U = 100;
  return (
    <>
      <EqSplit x={900} y={190} parts={[[T`\text{short} + \text{short}`, wd(scene, 0, 'shorter')], [T`> \text{long}`, wd(scene, 0, 'past')]]} />
      {/* L1: 2, 3, 4 works */}
      <Win from={0} to={L2}>
        <Svg>
          <StickTri x0={X0} by={BY} U={U} a={4} b={2} c={3} rowYb={440} rowYc={540} start={wd(scene, 0, 'two')} hingeAt={wd(scene, 1, 'works')}
            pre={[[0, 'short', wd(scene, 0, 'shorter'), wd(scene, 1, 'two')], [1, 'short', wd(scene, 0, 'shorter', 0, 6), wd(scene, 1, 'three')], [2, 'long', wd(scene, 0, 'longest'), wd(scene, 1, 'four')],
              [0, '2', wd(scene, 1, 'two')], [1, '3', wd(scene, 1, 'three')], [2, '4', wd(scene, 1, 'four')]]}
            post={[[0, '2', wd(scene, 1, 'two')], [1, '3', wd(scene, 1, 'three')], [2, '4', wd(scene, 1, 'four')]]} />
        </Svg>
      </Win>
      <Win from={L1} to={L2}>
        <EqSplit x={900} y={330} parts={[[T`2 + 3 =`, wd(scene, 1, 'plus', 0)], [T`5`, wd(scene, 1, 'five')], [T`> 4`, wd(scene, 1, 'more')]]} />
        <Label x={1560} y={316} center={false} start={wd(scene, 1, 'more')} size={96} weight={900} color={OK}>✓</Label>
      </Win>
      {/* L2: 2, 3, 5 fails */}
      <Win from={L2}>
        <Svg>
          <StickTri x0={X0} by={BY} U={U} a={5} b={2} c={3} rowYb={440} rowYc={540} flat hingeAt={wd(scene, 2, 'fails')}
            pre={[[0, '2', wd(scene, 2, 'two')], [1, '3', wd(scene, 2, 'three')], [2, '5', wd(scene, 2, 'five')]]}
            post={[[0, '2', wd(scene, 2, 'two')], [1, '3', wd(scene, 2, 'three')], [2, '5', wd(scene, 2, 'five')]]} />
        </Svg>
        <EqSplit x={900} y={330} parts={[[T`2 + 3 =`, wd(scene, 2, 'plus')], [T`5`, wd(scene, 2, 'five', 1)]]} />
        <Chip x={900} y={450} start={wd(scene, 2, 'five', 1, 6)} color={RED} soft size={52}>✗ not more than 5</Chip>
        <Chip x={900} y={560} start={wd(scene, 2, 'flat')} color={RED} size={52}>✗ lie flat: no triangle</Chip>
      </Win>
    </>
  );
};

// ---------- solution 1: list the shapes ----------
type ChipState = { green?: number; red?: number; grey?: number; tint?: number };
const SC: React.FC<{ x: number; y: number; t: string; start: number; end?: number; st?: ChipState; w?: number; size?: number; mark?: boolean }> = ({ x, y, t, start, end = INF, st = {}, w = 130, size = 48, mark = false }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  const g = st.green !== undefined && f >= st.green, r = st.red !== undefined && f >= st.red, gr = st.grey !== undefined && f >= st.grey, ti = st.tint !== undefined && f >= st.tint;
  const col = r ? RED : g ? OK : gr ? '#b9bfcc' : ti ? OK : C.ink;
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, height: 60, boxSizing: 'border-box', borderRadius: 16, background: '#fff', border: `5px solid ${r || g || gr || ti ? col : '#cfd4e2'}`, color: col, fontSize: size, fontWeight: 900, display: 'flex', alignItems: 'center', justifyContent: 'center', letterSpacing: mark ? 0 : 2, whiteSpace: 'nowrap',
      transform: `scale(${Math.min(1, pop(f, start))})`, opacity: ease(f, start, 6) * (1 - ease(f, end - 7, 7)) * (gr ? 0.6 : 1) }}>
      {t}{mark && g ? ' ✓' : ''}
    </div>
  );
};
const Tally: React.FC<{ start: number; a: number; b: number; c: number }> = ({ start, a, b, c }) => {
  const f = useCurrentFrame();
  const items: [string, number, number, string][] = [['same', a, 6, GRN], ['pair', b, 21, VIO], ['different', c, 7, AMB]];
  return (
    <div style={{ position: 'absolute', left: 100, top: 150, display: 'flex', gap: 28, ...fadeUp(f, start, 10) }}>
      {items.map(([n, s, v, col]) => (
        <div key={n} style={{ background: '#fff', border: `4px solid ${col}`, color: col, borderRadius: 999, padding: '4px 26px', fontSize: 50, fontWeight: 900, whiteSpace: 'nowrap' }}>
          {n} {f >= s ? `${v} ✓` : '?'}
        </div>
      ))}
    </div>
  );
};
const PAIRS: string[][] = [1, 2, 3, 4, 5, 6].map((p) => [1, 2, 3, 4, 5, 6].filter((q) => q !== p).map((q) => [p, p, q].sort().join('')));
const GX = 100, GY = 250, GCOLW = 150, GROW = 70;
const GROUPS: { big: number; x: number; cols: number; items: string[]; good: string[] }[] = [
  { big: 3, x: 100, cols: 1, items: ['123'], good: [] },
  { big: 4, x: 280, cols: 1, items: ['124', '134', '234'], good: ['234'] },
  { big: 5, x: 460, cols: 2, items: ['125', '135', '145', '235', '245', '345'], good: ['245', '345'] },
  { big: 6, x: 780, cols: 2, items: ['126', '136', '146', '156', '236', '246', '256', '346', '356', '456'], good: ['256', '346', '356', '456'] },
];
const SolShapes: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L1 = at(scene, 1), L2 = at(scene, 2), L3 = at(scene, 3), L5 = at(scene, 5), L6 = at(scene, 6);
  const six21 = ['223', '334', '335', '445', '446', '556'];
  const sortAt = wd(scene, 0, 'sort');
  const m = ease(f, sortAt, 30);
  // L0: dice 5, 2, 2 slide into the order 2, 2, 5
  const slotX = [400, 560, 720];
  const dieX = (from: number, to: number) => slotX[from] + (slotX[to] - slotX[from]) * m;
  const lift = (m > 0 && m < 1 ? 1 : 0) * Math.sin(Math.PI * m) * 40;
  // L5/L6 fail marks on the pair grid
  const redAt = (p: number, q: number): number | undefined => {
    if (p === 1) return wd(scene, 4, 'ones', 0, (q - 2) * 8);
    if (p === 2 && q >= 4) return wd(scene, 4, 'twos', 0, (q - 4) * 8);
    if (p === 3 && q === 6) return wd(scene, 4, 'threes');
    return undefined;
  };
  return (
    <>
      <Tally start={L1} a={wd(scene, 1, 'six')} b={wd(scene, 5, 'twenty-one')} c={wd(scene, 7, 'seven')} />
      {/* three dice sorted into a shape */}
      <Win from={0} to={L1}>
        <Svg>
          <g transform={`translate(0 ${-lift})`}>
            <Die x={dieX(0, 2)} y={450} v={5} size={130} />
          </g>
          <Die x={dieX(1, 0)} y={450} v={2} size={130} />
          <Die x={dieX(2, 1)} y={450} v={2} size={130} />
        </Svg>
        <Chip x={1010} y={398} start={wd(scene, 0, 'shape')} color={VIO} soft size={76}>shape: 2 2 5</Chip>
      </Win>
      {/* the six all-same shapes */}
      <Win from={L1} to={L2}>
        <Label x={960} y={290} start={L1 + 4} size={56} weight={900} color={GRN}>all the same</Label>
        {[1, 2, 3, 4, 5, 6].map((n, i) => (
          <SC key={n} x={419 + i * 182} y={410} t={`${n}${n}${n}`} w={172} mark start={wd(scene, 1, 'numbers', 0, i * 5)} st={{ green: wd(scene, 1, 'work', 0, i * 4) }} />
        ))}
      </Win>
      {/* pairs grid */}
      <Win from={L2} to={L6}>
        {PAIRS.map((row, p) =>
          row.map((t, k) => {
            const q = [1, 2, 3, 4, 5, 6].filter((v) => v !== p + 1)[k];
            const r = redAt(p + 1, q);
            return (
              <SC key={t} x={GX + k * GCOLW} y={GY + p * GROW} t={t} start={wd(scene, 2, 'six', 0, 8 + p * 9)}
                st={{ tint: q < p + 1 ? wd(scene, 3, 'works') : six21.includes(t) ? wd(scene, 5, 'twenty-one', 0, six21.indexOf(t) * 4) : undefined, red: r }} />
            );
          }),
        )}
      </Win>
      <Win from={L2} to={L3}>
        <Label x={930} y={250} center={false} start={wd(scene, 2, 'six')} size={52} weight={800} color={VIO}>6 choices for the pair</Label>
        <Label x={930} y={330} center={false} start={wd(scene, 2, 'five')} size={52} weight={800} color={GRN}>5 choices for the third</Label>
        <EqSplit x={930} y={430} parts={[[T`6 \times 5 =`, wd(scene, 2, 'third')], [T`30`, wd(scene, 2, 'thirty')], [W('shapes'), wd(scene, 2, 'shapes')]]} lastColor={C.ink} />
      </Win>
      <Win from={L3} to={L6}>
        <Label x={930} y={250} center={false} start={wd(scene, 3, 'smaller')} size={54} weight={800} color={OK}>third smaller → works ✓</Label>
        <Label x={930} y={340} center={false} start={wd(scene, 3, 'bigger')} size={54} weight={800} color={RED}>third ≥ 2 × pair → fails ✗</Label>
      </Win>
      <Win from={at(scene, 4)} to={L6}>
        <Label x={930} y={440} center={false} start={wd(scene, 4, 'five')} size={54} weight={800} color={RED}>fails: 5</Label>
        <Label x={1130} y={440} center={false} start={wd(scene, 4, 'three')} size={54} weight={800} color={RED}>+ 3</Label>
        <Label x={1235} y={440} center={false} start={wd(scene, 4, 'one')} size={54} weight={800} color={RED}>+ 1</Label>
        <Label x={1340} y={440} center={false} start={wd(scene, 5, 'nine')} size={54} weight={800} color={RED}>= 9</Label>
      </Win>
      <Win from={L5} to={L6}>
        <EqSplit x={930} y={600} parts={[[T`30 - 9 =`, wd(scene, 5, 'nine')], [T`21`, wd(scene, 5, 'twenty-one')]]} lastColor={OK} />
      </Win>
      {/* the 20 different-number shapes */}
      <Win from={L6}>
        <Chip x={1150} y={250} start={wd(scene, 6, 'twenty')} color={VIO} soft size={56}>20 shapes</Chip>
        {GROUPS.map((g) => {
          const cx = g.x + (g.cols * 140 - 10) / 2;
          return (
            <div key={g.big}>
              <Chip x={cx} y={250} center start={wd(scene, 6, 'biggest')} color={VIO} size={52}>{g.big}</Chip>
              {g.items.map((t, k) => (
                <SC key={t} x={g.x + (k % g.cols) * 140} y={350 + Math.floor(k / g.cols) * 66} t={t} start={wd(scene, 6, 'twenty', 0, 4 + k * 2)}
                  st={g.good.includes(t) ? { green: wd(scene, 7, 'seven', 0, 4 + g.good.indexOf(t) * 5) } : t === '134' ? { red: wd(scene, 7, 'plus') } : { grey: wd(scene, 7, 'just') }} />
              ))}
            </div>
          );
        })}
        <Label x={100} y={740} center={false} start={wd(scene, 6, 'twenty')} size={52} weight={800} color={VIO}>1 + 3 + 6 + 10 = 20</Label>
        <Label x={1150} y={360} center={false} w={700} start={wd(scene, 6, 'sorted')} size={52} weight={800} color={C.ink}>small + middle &gt; biggest</Label>
        <Label x={1150} y={450} center={false} start={wd(scene, 7, 'plus')} size={56} weight={800} color={RED}>1 + 3 = 4 ✗</Label>
        <Chip x={1150} y={560} start={wd(scene, 7, 'seven', 0, 24)} color={OK} size={56}>7 work</Chip>
      </Win>
    </>
  );
};

// ---------- solution 1: weights ----------
const DiceBlock: React.FC<{ cx: number; y: number; vals: number[]; start: number; size?: number }> = ({ cx, y, vals, start, size = 100 }) => (
  <Svg>
    <DiceRow xs={vals.map((_, i) => cx + (i - 1) * (size + 24))} y={y} vals={vals} starts={[start, start + 3, start + 6]} size={size} />
  </Svg>
);
const SolWeights: SceneComponent = ({ scene }) => {
  const L1 = at(scene, 1), L2 = at(scene, 2), L3 = at(scene, 3), L5 = at(scene, 5), L7 = at(scene, 7);
  const end = lineEnd(scene, 7);
  const PERMS = ['234', '243', '324', '342', '423', '432'];
  return (
    <>
      {/* L1 */}
      <Win from={0} to={L1}>
        <EqSplit x={100} y={160} size={76} parts={[[T`6 + 21 + 7 =`, 0], [T`34`, wd(scene, 0, 'thirty-four')], [W('good shapes'), wd(scene, 0, 'good')]]} lastColor={C.ink} />
        <Label x={960} y={330} start={wd(scene, 0, 'not')} size={80} weight={900} color={RED}>not equally likely!</Label>
      </Win>
      {/* L2 */}
      <Win from={L1} to={L2}>
        <DiceBlock cx={450} y={520} vals={[5, 5, 5]} start={wd(scene, 1, 'fives')} />
        <Label x={450} y={610} start={wd(scene, 1, 'way')} size={60} weight={900} color={GRN}>1 way</Label>
        {[[2, 2, 3], [2, 3, 2], [3, 2, 2]].map((v, i) => (
          <DiceBlock key={i} cx={1300} y={400 + i * 120} vals={v} start={[wd(scene, 1, 'three', 1), wd(scene, 1, 'rolled', 1), wd(scene, 1, 'three', 2)][i]} />
        ))}
        <Label x={1690} y={500} start={wd(scene, 1, 'ways')} size={60} weight={900} color={GRN}>3 ways</Label>
      </Win>
      {/* L3 */}
      <Win from={L2} to={L3}>
        <Label x={1610} y={370} start={wd(scene, 2, 'six')} size={72} weight={900} color={GRN}>6 ways</Label>
        {PERMS.map((p, i) => (
          <DiceBlock key={p} cx={i < 3 ? 520 : 1160} y={280 + (i % 3) * 120} vals={p.split('').map(Number)} start={wd(scene, 2, 'rolled', 0, i * 9)} size={90} />
        ))}
        <EqSplit x={960} y={640} center size={80} parts={[[T`3`, wd(scene, 2, 'three', 1)], [T`\times 2`, wd(scene, 2, 'two', 1)], [T`\times 1`, wd(scene, 2, 'two', 1, 6)], [T`= 6`, wd(scene, 2, 'next')]]} lastColor={C.ink} />
      </Win>
      {/* L4-L5 */}
      <Win from={L3} to={L5}>
        <EqSplit x={960} y={300} center size={80} parts={[[T`6 \times 1`, wd(scene, 3, 'six')], [T`+ 21 \times 3`, wd(scene, 3, 'twenty-one')], [T`+ 7 \times 6`, wd(scene, 3, 'seven')]]} />
        <EqSplit x={960} y={440} center size={80} parts={[[T`= 6`, wd(scene, 4, 'six')], [T`+ 63`, wd(scene, 4, 'sixty-three')], [T`+ 42`, wd(scene, 4, 'forty-two')], [T`= 111`, wd(scene, 4, 'eleven')]]} lastColor={OK} />
        <Label x={960} y={580} start={wd(scene, 4, 'good')} size={60} weight={900} color={GRN}>good rolls</Label>
      </Win>
      {/* L6-L8 */}
      <Win from={L5}>
        <EqSplit x={960} y={170} center size={68} parts={[[T`6 \times 6`, wd(scene, 5, 'six')], [T`\times 6`, wd(scene, 5, 'six', 1)], [T`= 216`, wd(scene, 5, 'sixteen')]]} />
        <Eq x={200} y={290} start={wd(scene, 5, 'eleven', 0, 6)} tex={T`\dfrac{111}{\phantom{216}}`} size={110} />
        <Eq x={200} y={290} start={wd(scene, 5, 'sixteen', 1)} tex={T`\dfrac{\phantom{111}}{216}`} size={110} />
        <Label x={500} y={310} center={false} start={wd(scene, 6, 'divide')} size={72} weight={900} color={VIO}>÷ 3</Label>
        <Label x={500} y={430} center={false} start={wd(scene, 6, 'three')} size={72} weight={900} color={VIO}>÷ 3</Label>
        <Eq x={695} y={290} start={wd(scene, 7, 'thirty-seven')} tex={T`=\vphantom{\dfrac{37}{72}}`} size={110} color={OK} />
        <Eq x={865} y={290} start={wd(scene, 7, 'thirty-seven')} tex={T`\dfrac{37}{\phantom{72}}`} size={110} color={OK} />
        <Eq x={865} y={290} start={wd(scene, 7, 'seventy-two')} tex={T`\dfrac{\phantom{37}}{72}`} size={110} color={OK} />
      </Win>
      <ChoiceRow y={640} start={L7} greenAt={end} />
      <Chime start={end} />
    </>
  );
};

// ---------- solution 2: count the fails ----------
const SLOT = [1350, 1520, 1690];
const SolFails: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L2 = at(scene, 2), L3 = at(scene, 3), L4 = at(scene, 4), L5 = at(scene, 5), L6 = at(scene, 6), L7 = at(scene, 7), L8 = at(scene, 8), L9 = at(scene, 9);
  const trayAt = wd(scene, 1, 'bigger');
  const card = wd(scene, 9, 'when', 1);
  const slot = f >= wd(scene, 7, 'three', 1) ? 2 : f >= wd(scene, 7, 'any') ? 1 : 0;
  const v0 =
    f < wd(scene, 2, 'six') ? 0 : f < wd(scene, 5, 'five') ? 6 : f < wd(scene, 6, 'four') ? 5 : f < wd(scene, 6, 'three', 0) ? 4 : f < wd(scene, 6, 'two') ? 3 : f < L7 ? 2 : 0;
  const ringAt = trayAt;
  const rx = SLOT[slot];
  const tray = ease(f, trayAt, 10) * (1 - ease(f, card - 8, 8));
  const rows: [number, string, number, number][] = [
    [4, '6', wd(scene, 6, 'four'), wd(scene, 6, 'six')],
    [3, '3', wd(scene, 6, 'three', 0), wd(scene, 6, 'three', 1)], [2, '1', wd(scene, 6, 'two'), wd(scene, 6, 'one')],
    [1, '0', L7, L7], // never spoken: the other two always add to at least 2
  ];
  const sums = [2, 3, 4, 5, 6], pairs = ['1', '2', '3', '4', '5'];
  return (
    <>
      {/* L1-L2 */}
      <Win from={0} to={L2}>
        <Chip x={100} y={200} start={wd(scene, 0, 'fails')} color={RED} size={60}>fail</Chip>
        <EqSplit x={330} y={192} parts={[[T`\text{long}`, wd(scene, 0, 'one', 0, 4)], [T`\geq`, wd(scene, 0, 'least')], [T`\text{short} + \text{short}`, wd(scene, 0, 'other')]]} />
        <EqSplit x={330} y={330} parts={[[T`\text{so long} >`, wd(scene, 1, 'bigger')], [T`\text{each short}`, wd(scene, 1, 'both')]]} />
        <Chip x={100} y={470} start={wd(scene, 1, 'only')} color={VIO} soft size={54}>only ONE die can be that big</Chip>
      </Win>
      {/* L3-L4: rule row for the big six, then order matters */}
      <Win from={L2} to={L4}>
        <EqSplit x={100} y={190} parts={[[T`\text{other two add to}`, wd(scene, 2, 'other')], [T`\le 6`, wd(scene, 2, 'six', 1)]]} />
      </Win>
      <Win from={L3} to={L4}>
        <Label x={100} y={300} center={false} start={wd(scene, 3, 'three')} size={60} weight={900} color={VIO}>sum 3:</Label>
        <EqSplit x={100} y={390} size={80} parts={[[T`1`, wd(scene, 3, 'one')], [T`+`, wd(scene, 3, 'plus')], [T`2`, wd(scene, 3, 'two')]]} />
        <EqSplit x={100} y={510} size={80} parts={[[T`2`, wd(scene, 3, 'two', 1)], [T`+`, wd(scene, 3, 'plus', 1)], [T`1`, wd(scene, 3, 'one', 1)]]} />
      </Win>
      <Win from={L4} to={L5}>
        <Label x={100} y={316} center={false} start={wd(scene, 4, 'sums')} size={56} weight={900} color={VIO}>sum</Label>
        <Label x={100} y={426} center={false} start={wd(scene, 4, 'give')} size={56} weight={900} color={GRN}>pairs</Label>
        {sums.map((s, i) => (
          <Label key={s} x={400 + i * 130} y={316} start={[wd(scene, 4, 'two'), wd(scene, 4, 'up', 0, 4), wd(scene, 4, 'up', 0, 8), wd(scene, 4, 'up', 0, 12), wd(scene, 4, 'six')][i]} size={64} weight={900} color={VIO}>{s}</Label>
        ))}
        {pairs.map((p, i) => (
          <Label key={p} x={400 + i * 130} y={426} start={[wd(scene, 4, 'one'), wd(scene, 4, 'two', 1), wd(scene, 4, 'three'), wd(scene, 4, 'four'), wd(scene, 4, 'five')][i]} size={64} weight={900} color={GRN}>{p}</Label>
        ))}
        <EqSplit x={1060} y={400} parts={[[T`15`, wd(scene, 4, 'fifteen')]]} lastColor={OK} size={90} />
      </Win>
      {/* L5-L6: big die -> pairs */}
      <Win from={L5} to={card}>
        <EqSplit x={100} y={260} size={64} parts={[[T`\text{big } 6 \rightarrow 15`, L5]]} lastColor={GRN} />
        {rows.map(([b, n, s1, s2], k) => (
          <EqSplit key={b} x={100} y={432 + k * 86} size={64} parts={[[T`\text{big } ${b} \rightarrow`, s1], [n, s2]]} lastColor={GRN} />
        ))}
      </Win>
      <Win from={L5} to={L6}>
        <EqSplit x={100} y={346} size={60} lastColor={GRN}
          parts={[[T`\text{big } 5 \rightarrow`, wd(scene, 5, 'five')], [T`1 +`, wd(scene, 5, 'one')], [T`2 +`, wd(scene, 5, 'two')], [T`3 +`, wd(scene, 5, 'three')], [T`4 =`, wd(scene, 5, 'four')], [T`10`, wd(scene, 5, 'ten')]]} />
      </Win>
      <Win from={L6} to={card}>
        <EqSplit x={100} y={346} size={64} parts={[[T`\text{big } 5 \rightarrow 10`, L6]]} lastColor={GRN} />
      </Win>
      <Win from={L7} to={card}>
        <EqSplit x={700} y={200} size={68} parts={[[T`15`, wd(scene, 7, 'fifteen')], [T`+ 10`, wd(scene, 7, 'ten')], [T`+ 6`, wd(scene, 7, 'six')], [T`+ 3`, wd(scene, 7, 'three')], [T`+ 1`, wd(scene, 7, 'one')], [T`= 35`, wd(scene, 7, 'thirty-five')]]} />
      </Win>
      <Win from={L8} to={card}>
        <EqSplit x={700} y={330} size={68} parts={[[T`3 \times 35 =`, wd(scene, 8, 'three')], [T`105`, wd(scene, 8, 'one')]]} lastColor={RED} />
        <Chip x={1230} y={332} start={wd(scene, 8, 'fails')} color={RED} size={56}>fails</Chip>
      </Win>
      <Win from={wd(scene, 8, 'that')} to={card}>
        <EqSplit x={700} y={460} size={68} parts={[[T`216 -`, wd(scene, 8, 'that')], [T`105`, wd(scene, 8, 'leaves')], [T`= 111`, wd(scene, 8, 'eleven')]]} lastColor={OK} />
        <Label x={700} y={590} center={false} start={wd(scene, 8, 'same')} size={64} weight={900} color={OK}>same answer! ✓</Label>
      </Win>
      {/* the three dice: the big one */}
      <Svg>
        <g opacity={tray}>
          {SLOT.map((x, i) => <Die key={i} x={x} y={640} v={i === 0 ? v0 : 0} size={120} />)}
          <rect x={rx - 60 - 12} y={640 - 60 - 12} width={144} height={144} rx={30} fill="none" stroke={AMB} strokeWidth={8} opacity={ease(f, ringAt, 10)} />
          <text x={rx} y={522} fontSize={56} fontWeight={900} fill={AMB} textAnchor="middle" dominantBaseline="middle" fontFamily={NUNITO} opacity={ease(f, ringAt, 10)}>big</text>
        </g>
      </Svg>
      {/* when to pick it */}
      <Card x={300} y={230} w={1320} h={470} start={card} color={VIO} />
      <Label x={960} y={290} start={card} size={62} weight={900}>Pick this one when</Label>
      <Label x={960} y={410} start={wd(scene, 9, 'fails')} size={62} weight={900} color={VIO}>the fails are easier to list</Label>
      <Label x={960} y={530} start={wd(scene, 9, 'than')} size={62} weight={900} color={GRN}>than the wins</Label>
    </>
  );
};

// ---------- traps ----------
const Traps: SceneComponent = ({ scene }) => {
  const L2 = at(scene, 2), L3 = at(scene, 3), L4 = at(scene, 4);
  const f = useCurrentFrame();
  return (
    <>
      <Card x={100} y={160} w={1720} h={665} start={0} />
      {/* D: count shapes */}
      <Win from={0} to={L2}>
        <Chip x={150} y={200} start={wd(scene, 0, 'counting')} color={RED} size={60}>count shapes</Chip>
        <Strike x={140} y={246} w={450} color={C.ink} start={wd(scene, 1, "aren't")} />
        <EqSplit x={150} y={330} size={72} parts={[[T`6 +`, wd(scene, 0, 'six')], [T`30 +`, wd(scene, 0, 'thirty')], [T`20 =`, wd(scene, 0, 'twenty')], [T`56`, wd(scene, 0, 'fifty-six')], [W('shapes'), wd(scene, 0, 'shapes', 1)]]} lastColor={C.ink} />
        <EqSplit x={150} y={480} size={72} parts={[[T`\dfrac{34}{56}`, wd(scene, 1, 'thirty-four')], [T`= \dfrac{17}{28}`, wd(scene, 1, 'seventeen')]]} />
        <Win from={wd(scene, 1, 'choice')}><ChoiceChip i={3} x={900} y={465} size={72} struckAt={wd(scene, 1, "aren't")} /></Win>
        <Chip x={150} y={700} start={wd(scene, 1, "aren't")} color={GRN} soft size={52}>555 → 1 way</Chip>
        <Chip x={720} y={700} start={wd(scene, 1, "aren't", 0, 8)} color={VIO} soft size={52}>234 → 6 ways</Chip>
      </Win>
      {/* E: flat triangles counted */}
      <Win from={L2} to={L3}>
        <ChoiceChip i={4} x={150} y={200} size={72} struckAt={wd(scene, 2, 'extra', 0, 12)} />
        <Svg>
          <StickTri x0={900} by={560} U={150} a={5} b={2} c={3} rowYb={340} rowYc={450} flat start={wd(scene, 2, 'what')} hingeAt={wd(scene, 2, 'flat')}
            pre={[[0, '2', 0], [1, '3', 0], [2, '5', 0]]} post={[[0, '2', 0], [1, '3', 0], [2, '5', 0]]} />
        </Svg>
        <Label x={150} y={430} center={false} start={wd(scene, 2, 'flat')} size={60} weight={900} color={C.ink}>counts flat ones</Label>
        <Label x={150} y={690} center={false} start={wd(scene, 2, 'forty-five')} size={64} weight={900} color={RED}>45 extra rolls ✗</Label>
      </Win>
      {/* B: coin flip */}
      <Win from={L3} to={L4}>
        <ChoiceChip i={1} x={150} y={200} size={72} struckAt={wd(scene, 3, 'short')} />
        <svg width={100} height={100} style={{ position: 'absolute', left: 520, top: 235, opacity: ease(f, wd(scene, 3, 'coin'), 8) }}>
          <circle cx={50} cy={50} r={44} fill="#f6c453" stroke="#d99a1a" strokeWidth={6} />
          <circle cx={50} cy={50} r={28} fill="none" stroke="#d99a1a" strokeWidth={5} />
        </svg>
        <EqSplit x={150} y={440} size={72} parts={[[T`\dfrac{1}{2} \times 216 =`, wd(scene, 3, "it's")], [T`108`, wd(scene, 3, 'eight', 0, 8)]]} />
        <Label x={150} y={690} center={false} start={wd(scene, 3, 'three')} size={64} weight={900} color={RED}>3 short ✗</Label>
      </Win>
      {/* A: too few */}
      <Win from={L4}>
        <ChoiceChip i={0} x={150} y={200} size={72} struckAt={wd(scene, 4, 'few')} />
        <EqSplit x={150} y={440} size={72} parts={[[T`\dfrac{1}{3} \times 216 =`, wd(scene, 4, 'only')], [T`72`, wd(scene, 4, 'seventy-two')]]} />
        <Label x={150} y={690} center={false} start={wd(scene, 4, 'way')} size={64} weight={900} color={RED}>way too few ✗</Label>
      </Win>
    </>
  );
};

// ---------- the four-sided variant ----------
const D4_VALS = [1, 3, 4];
const VQ = 'Roll three four-sided dice (1 to 4). What is the probability the three numbers make a triangle?';
const VCard: React.FC<{ y: number; w: number; sz: number; start: number }> = ({ y, w, sz, start }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: 60, top: y, width: w, boxSizing: 'border-box', background: C.card, borderRadius: 28, padding: '16px 44px', boxShadow: '0 6px 24px rgba(30,40,80,0.08)', fontSize: sz, fontWeight: 700, lineHeight: 1.4, ...fadeUp(f, start, 8) }}>{VQ}</div>
  );
};
const Variant: SceneComponent = ({ scene }) => (
  <>
    <Chip x={60} y={160} start={0} color={GRN} size={56}>Your turn!</Chip>
    <Svg>
      <DiceRow xs={[640, 960, 1280]} y={400} vals={D4_VALS} starts={[wd(scene, 0, 'three', 0, 4), wd(scene, 0, 'three', 0, 10), wd(scene, 0, 'three', 0, 16)]} size={200} d4 />
    </Svg>
    <VCard y={620} w={1800} sz={52} start={wd(scene, 0, 'roll')} />
  </>
);
const Pause2: SceneComponent = ({ scene }) => (
  <>
    <Chip x={60} y={160} start={0} color={GRN} size={52}>Your turn!</Chip>
    <VCard y={260} w={1240} sz={50} start={4} />
    <Svg>
      <DiceRow xs={[230, 450, 670]} y={650} vals={D4_VALS} starts={[6, 10, 14]} size={170} d4 />
    </Svg>
    <Countdown scene={scene} seconds={5} x={1600} y={590} tick={TICK} />
  </>
);

const VarAnswer: SceneComponent = ({ scene }) => {
  const L1 = at(scene, 1), L2 = at(scene, 2), L3 = at(scene, 3);
  const end = lineEnd(scene, 4);
  const rows: [number, string, number, number][] = [
    [4, '6', wd(scene, 1, 'four'), wd(scene, 1, 'six')], [3, '3', wd(scene, 1, 'three'), wd(scene, 1, 'three', 1)], [2, '1', wd(scene, 1, 'two'), wd(scene, 1, 'one')],
  ];
  return (
    <>
      <EqSplit x={100} y={180} size={80} parts={[[T`4`, wd(scene, 0, 'four')], [T`\times 4`, wd(scene, 0, 'four', 1)], [T`\times 4`, wd(scene, 0, 'four', 2)], [T`= 64`, wd(scene, 0, 'sixty-four')]]} />
      <Win from={L1}>
        {rows.map(([b, n, s1, s2], k) => (
          <EqSplit key={b} x={100} y={320 + k * 100} size={64} parts={[[T`\text{big } ${b} \rightarrow`, s1], [n, s2]]} lastColor={GRN} />
        ))}
        <EqSplit x={100} y={630} size={72} parts={[[T`6 + 3 + 1 =`, wd(scene, 1, 'that\'s')], [T`10`, wd(scene, 1, 'ten')]]} lastColor={GRN} />
      </Win>
      <Win from={L2}>
        <EqSplit x={1000} y={230} size={68} parts={[[T`3 \times 10 =`, wd(scene, 2, 'three')], [T`30`, wd(scene, 2, 'thirty')], [W('fails'), wd(scene, 2, 'fails')]]} lastColor={RED} />
        <EqSplit x={1000} y={340} size={68} parts={[[T`64 - 30 =`, wd(scene, 2, 'sixty-four')], [T`34`, wd(scene, 2, 'thirty-four')]]} lastColor={OK} />
      </Win>
      <Win from={L3}>
        <Eq x={1000} y={470} start={wd(scene, 3, 'thirty-four')} tex={T`\dfrac{34}{\phantom{64}}`} size={96} />
        <Eq x={1000} y={470} start={wd(scene, 3, 'sixty-four')} tex={T`\dfrac{\phantom{34}}{64}`} size={96} />
        <Eq x={1155} y={470} start={wd(scene, 3, 'which')} tex={T`=\vphantom{\dfrac{34}{64}}`} size={96} />
        <Eq x={1310} y={470} start={at(scene, 4)} tex={T`\dfrac{17}{\phantom{32}}`} size={96} color={OK} />
        <Eq x={1310} y={470} start={wd(scene, 4, 'thirty-two')} tex={T`\dfrac{\phantom{17}}{32}`} size={96} color={OK} />
        <Confetti x={1650} y={560} start={end} seed={9} />
      </Win>
      <Chime start={end} />
    </>
  );
};

// ---------- recap ----------
const Recap: SceneComponent = ({ scene }) => {
  const cnt = wd(scene, 0, 'count');
  return (
    <>
      <EqSplit x={960} y={200} center size={84} parts={[[T`\text{short} + \text{short}`, wd(scene, 0, 'shorter')], [T`> \text{long}`, wd(scene, 0, 'more')]]} />
      <Chip x={960} y={340} center start={wd(scene, 0, 'more')} end={cnt} color={GRN} size={84}>MORE</Chip>
      <Label x={700} y={400} start={cnt} size={76} weight={900} color={GRN}>count rolls,</Label>
      <Label x={1190} y={400} start={wd(scene, 0, 'not')} size={76} weight={900} color={RED}>not shapes</Label>
      <Chip x={600} y={570} center start={wd(scene, 0, 'not', 0, 4)} color={GRN} soft size={56}>555 → 1 way</Chip>
      <Chip x={1320} y={570} center start={wd(scene, 0, 'shapes')} color={VIO} soft size={56}>234 → 6 ways</Chip>
      <SignOff start={at(scene, 1, 0.1)} text="Happy rolling!" />
    </>
  );
};

const SCENES: Record<string, SceneComponent> = {
  intro: Intro,
  question: Question,
  asked: Asked,
  try1: Pause,
  'sol1-rule': SolRule,
  'sol1-shapes': SolShapes,
  'sol1-weights': SolWeights,
  sol2: SolFails,
  traps: Traps,
  variant: Variant,
  try2: Pause2,
  'variant-answer': VarAnswer,
  recap: Recap,
};

export const Video: React.FC<{ timeline: Timeline | null }> = ({ timeline }) =>
  timeline ? <Explainer timeline={timeline} scenes={SCENES} badge="AMC 8-style · Level 5" /> : null;

// YouTube thumbnail (`<slug>-thumb`): three dice (3, 4, 6) and the sticks forming a triangle. No answer, no choices.
export const Thumb: React.FC = () => (
  <ThumbFrame chip="AMC 8 Practice" lines={['Close or', <span key="u" style={{ color: RED }}>Flat?</span>]}>
    <svg width={660} height={560} viewBox="0 0 660 560">
      {[[120, 3], [330, 4], [540, 6]].map(([x, v]) => <Die key={x} x={x} y={120} v={v} size={170} />)}
      <text x={330} y={290} fontSize={120} fontWeight={900} fill={VIO} textAnchor="middle" dominantBaseline="middle" fontFamily={NUNITO}>?</text>
      <StaticTri />
    </svg>
  </ThumbFrame>
);
const StaticTri: React.FC = () => {
  const U = 70, x0 = 120, by = 480;
  const px = (36 + 9 - 16) / 12, h = Math.sqrt(9 - px * px);
  const ax = x0 + px * U, ay = by - h * U;
  return (
    <g>
      <line x1={x0} y1={by} x2={x0 + 6 * U} y2={by} stroke={DARK} strokeWidth={26} strokeLinecap="round" />
      <line x1={x0} y1={by} x2={ax} y2={ay} stroke={GRN} strokeWidth={26} strokeLinecap="round" />
      <line x1={x0 + 6 * U} y1={by} x2={ax} y2={ay} stroke={VIO} strokeWidth={26} strokeLinecap="round" />
    </g>
  );
};

export type { Scene };
