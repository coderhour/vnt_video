import { AbsoluteFill, Audio, Sequence, staticFile, useCurrentFrame, useVideoConfig } from 'remotion';
import { ease, fadeUp, pop, range } from '../../lib/anim';
import { SignOff } from '../../lib/Brand';
import { type Scene, type SceneComponent, type Timeline, Explainer } from '../../lib/Explainer';
import { Countdown } from '../../lib/PauseCard';
import { Stage } from '../../lib/grid';
import { Tex } from '../../lib/Tex';
import { C } from '../../lib/theme';
import { ThumbFrame } from '../../lib/Thumb';
import { Mark } from '../../lib/ui';
import WORDS from './words.json';

export const SLUG = '2026-12-24-every-eighth-square';
const CHIME = staticFile(`${SLUG}/sfx/fs-541985.mp3`); // Freesound CC0, see sfx/FREESOUND-CREDITS.md
const TICK = staticFile(`${SLUG}/sfx/fs-668355.mp3`);

const T = String.raw;
const GRN = C.primary; // in the list
const VIO = C.violet; // the eights
const RED = C.red; // traps
const SUC = C.green; // the correct answer
const GREY = '#9aa3ad';
const GREYBG = '#eef0f4';
const GREYBD = '#c3c9d4';

const tv = (s: string | number) => T`\textcolor{#7b61ff}{${s}}`;
const tg = (s: string | number) => T`\textcolor{#0cc281}{${s}}`;
const MUL8 = tv(T`\text{multiple of } 8`);

const ws = (s: Scene, i: number) => (WORDS as unknown as Record<string, [string, number][]>)[`${s.id}:${i}`];
/** Scene frame where the nth `phrase` of line i is spoken (words.json; a hyphenated number is one word). Throws if it isn't there. */
const w = (s: Scene, i: number, phrase: string, nth = 0) => {
  const toks = phrase.split(' ');
  const hits = ws(s, i).filter((_, k, a) => toks.every((t, j) => a[k + j]?.[0] === t));
  if (!hits[nth]) throw new Error(`phrase "${phrase}" (${nth}) not in line ${i} of ${s.id}`);
  return s.lines[i].from + hits[nth][1];
};
const L = (s: Scene, i: number) => s.lines[i].from;
/** Just after the last spoken word of line i. */
const lineEnd = (s: Scene, i: number) => L(s, i) + Math.min(s.lines[i].frames - 4, ws(s, i)[ws(s, i).length - 1][1] + 14);
const clamp01 = (v: number) => Math.max(0, Math.min(1, v));
const pls = (f: number, s: number, d = 20) => Math.sin(Math.PI * clamp01((f - s) / d));
const lerp = (a: number, b: number, t: number) => a + (b - a) * t;

const Bg: React.FC<{ children: React.ReactNode }> = ({ children }) => <AbsoluteFill>{children}</AbsoluteFill>;

/** Everything inside fades in at `a` and out at `b`. */
const Vis: React.FC<{ a?: number; b?: number; children: React.ReactNode }> = ({ a = -1, b = 1e9, children }) => {
  const f = useCurrentFrame();
  const o = (a < 0 ? 1 : ease(f, a, 8)) * (1 - ease(f, b, 8));
  if (o < 0.002) return null;
  return <div style={{ position: 'absolute', inset: 0, opacity: o }}>{children}</div>;
};

const Card: React.FC<{ x: number; y: number; w: number; start: number; end?: number; color?: string; style?: React.CSSProperties; children: React.ReactNode }> = ({ x, y, w, start, end, color, style, children }) => {
  const f = useCurrentFrame();
  const o = ease(f, start, 14) * (end === undefined ? 1 : 1 - ease(f, end, 10));
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, boxSizing: 'border-box', background: C.card, borderRadius: 28, padding: '20px 30px', boxShadow: '0 6px 24px rgba(30,40,80,0.08)', border: color ? `6px solid ${color}` : undefined, ...fadeUp(f, start), opacity: o, ...style }}>
      {children}
    </div>
  );
};

const Tag: React.FC<{ x: number; y: number; start: number; end?: number; color?: string; size?: number; center?: boolean; children: React.ReactNode }> = ({ x, y, start, end, color = VIO, size = 48, center, children }) => {
  const f = useCurrentFrame();
  const o = ease(f, start, 12) * (end === undefined ? 1 : 1 - ease(f, end, 10));
  if (o < 0.003) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, background: color, color: '#fff', borderRadius: 999, padding: '8px 28px', fontSize: size, fontWeight: 800, whiteSpace: 'nowrap', opacity: o, transform: `translate(${center ? '-50%' : '0'}, ${(1 - o) * 14}px)` }}>
      {children}
    </div>
  );
};

const Say: React.FC<{ x: number; y: number; start: number; end?: number; size?: number; color?: string; weight?: number; center?: boolean; children: React.ReactNode }> = ({ x, y, start, end, size = 52, color = C.ink, weight = 800, center, children }) => {
  const f = useCurrentFrame();
  const o = ease(f, start, 12) * (end === undefined ? 1 : 1 - ease(f, end, 10));
  if (o < 0.003) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, whiteSpace: 'nowrap', fontSize: size, fontWeight: weight, color, opacity: o, transform: `translate(${center ? '-50%' : '0'}, ${(1 - o) * 16}px)` }}>{children}</div>
  );
};

const Chime: React.FC<{ at: number }> = ({ at: a }) => (
  <Sequence from={a} durationInFrames={60} layout="none">
    <Audio src={CHIME} volume={0.3} />
  </Sequence>
);

const Badge: React.FC<{ x: number; y: number; value: string; start: number; d?: number }> = ({ x, y, value, start, d = 240 }) => {
  const f = useCurrentFrame();
  const { fps } = useVideoConfig();
  const s = pop(f, start, fps);
  if (f < start) return null;
  return (
    <div style={{ position: 'absolute', left: x - d / 2, top: y - d / 2, width: d, height: d, borderRadius: '50%', background: SUC, color: '#fff', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: d * 0.54, fontWeight: 900, transform: `scale(${s})`, boxShadow: '0 16px 40px rgba(33, 196, 93, 0.35)' }}>
      {value}
    </div>
  );
};

const MarkIcon: React.FC<{ ok: boolean; size?: number; x?: number; y?: number; start?: number }> = ({ ok, size = 54, x, y, start = 0 }) => {
  const f = useCurrentFrame();
  const p = ease(f, start, 10);
  if (p < 0.003) return null;
  return (
    <svg width={size} height={size} viewBox="0 0 54 54" style={{ position: x !== undefined ? 'absolute' : undefined, left: x, top: y, opacity: p, flex: '0 0 auto' }}>
      <circle cx={27} cy={27} r={27} fill={ok ? GRN : RED} />
      {ok ? <path d="M15 28 L24 37 L40 19" stroke="#fff" strokeWidth={6} fill="none" strokeLinecap="round" strokeLinejoin="round" /> : <path d="M17 17 L37 37 M37 17 L17 37" stroke="#fff" strokeWidth={6} fill="none" strokeLinecap="round" />}
    </svg>
  );
};

/** `{}` gives a leading + − × ÷ its normal spacing. A row of maths whose parts each fade in at their own frame, so a result shows only when it is said. */
const Eq: React.FC<{ x: number; y: number; parts: [string, number][]; end?: number; size?: number; color?: string; center?: boolean }> = ({ x, y, parts, end = 1e9, size = 64, color = C.ink, center }) => {
  const f = useCurrentFrame();
  if (f < Math.min(...parts.map((p) => p[1])) || f >= end + 10) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, whiteSpace: 'nowrap', display: 'flex', gap: size * 0.24, alignItems: 'baseline', opacity: 1 - ease(f, end, 10), transform: `translateX(${center ? '-50%' : '0'})` }}>
      {parts.map(([tex, s], i) => {
        const op = /^([+-]|\\times|\\div)./.test(tex);
        return (
          <span key={i} style={{ opacity: ease(f, s, 8), marginLeft: op ? -size * 0.22 : 0 }}>
            <Tex tex={op ? `{}${tex}` : tex} size={size} color={color} />
          </span>
        );
      })}
    </div>
  );
};

type Tone = 'idle' | 'lit' | 'ok' | 'grey' | 'red' | 'violet';
const TONES: Record<Tone, { bg: string; bd: string; fg: string }> = {
  idle: { bg: C.card, bd: C.line, fg: C.ink },
  lit: { bg: 'rgba(12,194,129,0.16)', bd: GRN, fg: C.ink },
  ok: { bg: '#d9f5e3', bd: SUC, fg: '#157a3c' },
  grey: { bg: GREYBG, bd: GREYBD, fg: GREY },
  red: { bg: 'rgba(239,67,67,0.14)', bd: RED, fg: RED },
  violet: { bg: C.violetSoft, bd: VIO, fg: VIO },
};

/** A rounded number chip centred on x, top at y. */
const Chip: React.FC<{ x: number; y: number; w?: number; h?: number; label: React.ReactNode; tone?: Tone; start?: number; end?: number; size?: number; pulse?: number; dashed?: boolean }> = ({ x, y, w = 120, h = 84, label, tone = 'idle', start = 0, end, size = 52, pulse = 0, dashed }) => {
  const f = useCurrentFrame();
  const o = ease(f, start, 10) * (end === undefined ? 1 : 1 - ease(f, end, 10));
  if (o < 0.003) return null;
  const t = TONES[tone];
  return (
    <div style={{ position: 'absolute', left: x - w / 2, top: y, width: w, height: h, boxSizing: 'border-box', display: 'flex', alignItems: 'center', justifyContent: 'center', background: t.bg, border: `5px ${dashed ? 'dashed' : 'solid'} ${t.bd}`, color: t.fg, borderRadius: 22, fontSize: size, fontWeight: 900, opacity: o, transform: `translateY(${(1 - o) * 18}px) scale(${1 + 0.12 * pulse})`, whiteSpace: 'nowrap', boxShadow: '0 4px 14px rgba(30,40,80,0.07)' }}>
      {label}
    </div>
  );
};

/** A "+8" hop: an arc between two x positions over chips whose tops are at y. */
const Hop: React.FC<{ x1: number; x2: number; y: number; start: number; label: string; lift?: number; pulse?: number; size?: number }> = ({ x1, x2, y, start, label, lift = 56, pulse = 0, size = 48 }) => {
  const f = useCurrentFrame();
  const o = ease(f, start, 12);
  if (o < 0.003) return null;
  const mx = (x1 + x2) / 2;
  return (
    <g opacity={o}>
      <path d={`M ${x1} ${y - 6} Q ${mx} ${y - 6 - lift * 1.6} ${x2} ${y - 6}`} fill="none" stroke={VIO} strokeWidth={5 + 3 * pulse} strokeLinecap="round" />
      <text x={mx} y={y - lift - 14} textAnchor="middle" fontSize={size + 6 * pulse} fontWeight={900} fill={VIO} fontFamily="inherit">{label}</text>
    </g>
  );
};

/** The list as chips, with a hop over each step between written terms. */
const Strip: React.FC<{ xs: number[]; y: number; labels: string[]; hop: string; start?: number; chipAt?: number[]; hopAt?: number; lit?: number[]; w?: number }> = ({ xs, y, labels, hop, start = 0, chipAt, hopAt = 0, lit, w: cw = 130 }) => {
  const f = useCurrentFrame();
  const n = labels.indexOf('…');
  return (
    <>
      <Stage>
        {range(n - 1).map((i) => <Hop key={i} label={hop} x1={xs[i] + 18} x2={xs[i + 1] - 18} y={y} start={hopAt + i * 5} pulse={hopAt ? pls(f, hopAt + i * 6) : 0} />)}
      </Stage>
      {labels.map((l, i) => {
        const on = lit?.[i] !== undefined && f >= lit[i];
        return <Chip key={i} x={xs[i]} y={y} w={cw} label={l} size={54} tone={on ? 'lit' : 'idle'} start={chipAt ? chipAt[i] : start + i * 2} pulse={lit?.[i] !== undefined ? pls(f, lit[i], 16) : 0} />;
      })}
    </>
  );
};
const LIST = ['1', '9', '17', '25', '33', '…'];
const VLIST = ['1', '5', '9', '13', '…'];
const spread = (x0: number, step: number, n: number) => range(n).map((i) => x0 + i * step);

/** w × h unit cells with the top-left corner at (x, y). */
const Cells: React.FC<{ x: number; y: number; u: number; w: number; h: number; tone: { fill: string; stroke: string }; opacity?: number }> = ({ x, y, u, w: cw, h, tone, opacity = 1 }) => (
  <g opacity={opacity} transform={`translate(${x} ${y})`}>
    <rect width={cw * u} height={h * u} fill={tone.fill} stroke={tone.stroke} strokeWidth={5} />
    {range(cw - 1).map((i) => <line key={`v${i}`} x1={(i + 1) * u} y1={0} x2={(i + 1) * u} y2={h * u} stroke={tone.stroke} strokeWidth={2} opacity={0.45} />)}
    {range(h - 1).map((i) => <line key={`h${i}`} x1={0} y1={(i + 1) * u} x2={cw * u} y2={(i + 1) * u} stroke={tone.stroke} strokeWidth={2} opacity={0.45} />)}
  </g>
);
const GT = { fill: '#d6f4e8', stroke: GRN };
const VT = { fill: '#e6e1ff', stroke: VIO };
const RT = { fill: '#fde0e0', stroke: RED };

/** Text centred on a point. */
const Lab: React.FC<{ x: number; y: number; start: number; end?: number; size?: number; rot?: number; color?: string; children: React.ReactNode }> = ({ x, y, start, end = 1e9, size = 52, rot = 0, color = C.ink, children }) => {
  const f = useCurrentFrame();
  return <div style={{ position: 'absolute', left: x, top: y, transform: `translate(-50%, -50%) rotate(${rot}deg)`, whiteSpace: 'nowrap', fontSize: size, fontWeight: 900, lineHeight: 1, color, opacity: ease(f, start, 10) * (1 - ease(f, end, 10)) }}>{children}</div>;
};

// ---------- the question (card + choices) ----------
const CH = ['13', '14', '15', '27', '28'];
const ChRow: React.FC<{ x: number; y: number; size?: number; read?: number[] }> = ({ x, y, size = 54, read }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x, top: y, display: 'flex', gap: 22, alignItems: 'center' }}>
      {CH.map((v, i) => {
        const rd = read ? ease(f, read[i], 6) * (1 - ease(f, read[i] + 26, 10)) : 0;
        return (
          <div key={i} style={{ background: C.card, border: `5px solid ${rd > 0.2 ? GRN : 'transparent'}`, borderRadius: 20, padding: '4px 24px', fontSize: size, fontWeight: 800, whiteSpace: 'nowrap', boxShadow: '0 4px 14px rgba(30,40,80,0.07)', opacity: ease(f, 2, 10), transform: `scale(${1 + 0.08 * rd})` }}>
            <span style={{ color: C.muted, fontSize: 48, marginRight: 14 }}>{'ABCDE'[i]}</span>
            {v}
          </div>
        );
      })}
    </div>
  );
};

const QCard: React.FC<{ x: number; y: number; w: number; size?: number; marks?: [number, number]; variant?: boolean }> = ({ x, y, w: cw, size = 50, marks = [1e6, 1e6], variant }) => (
  <Card x={x} y={y} w={cw} start={-20} style={{ fontSize: size, fontWeight: 600, lineHeight: 1.3, padding: '16px 30px' }}>
    The sequence {variant ? '1, 5, 9, 13, …' : '1, 9, 17, 25, 33, …'} goes up by {variant ? 4 : 8} each time. How many of its <Mark on={marks[0]}>first {variant ? 120 : 100} terms</Mark> are{' '}
    <Mark on={marks[1]}>perfect squares</Mark>?
  </Card>
);

const Intro: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const q = w(scene, 0, 'how many');
  const s = w(scene, 0, 'perfect');
  return (
    <Bg>
      <Strip xs={spread(335, 250, 6)} y={330} labels={LIST} hop="+8" start={0} hopAt={6} lit={[w(scene, 0, 'one') + 1, w(scene, 0, 'nine'), w(scene, 0, 'seventeen')]} w={160} />
      <Lab x={960} y={600} start={q} size={230} color={VIO}><span style={{ display: 'inline-block', transform: `scale(${0.7 + 0.3 * pop(f, q)})` }}>?</span></Lab>
      <Lab x={960} y={770} start={s} size={84}>perfect squares</Lab>
    </Bg>
  );
};

const Question: SceneComponent = ({ scene }) => (
  <Bg>
    <QCard x={120} y={140} w={1680} size={52} marks={[w(scene, 2, 'first'), w(scene, 2, 'perfect')]} />
    <ChRow x={470} y={370} size={60} read={['thirteen', 'fourteen', 'fifteen', 'twenty-seven', 'twenty-eight'].map((t) => w(scene, 3, t))} />
    <Strip xs={spread(335, 250, 6)} y={640} labels={LIST} hop="+8" hopAt={w(scene, 1, 'goes up')} w={160} lit={['one', 'nine', 'seventeen', 'twenty-five', 'thirty-three', 'so on'].map((t) => w(scene, 1, t))} />
  </Bg>
);

const Asked: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const U = 66;
  const gx = 240;
  const gy = 510;
  const g0 = w(scene, 0, 'five');
  const g1 = w(scene, 0, 'five', 1);
  return (
    <Bg>
      <QCard x={120} y={130} w={1680} size={48} />
      <ChRow x={485} y={320} />
      <Stage>
        {range(25).map((i) => (
          <rect key={i} x={gx + (i % 5) * U + 3} y={gy + Math.floor(i / 5) * U + 3} width={U - 6} height={U - 6} rx={9} fill={TONES.lit.bg} stroke={GRN} strokeWidth={4} opacity={ease(f, g0 + i * 1.5, 8)} />
        ))}
      </Stage>
      <Lab x={gx + 2.5 * U} y={gy - 36} start={g0} size={60}>5</Lab>
      <Lab x={gx - 40} y={gy + 2.5 * U} start={g1} size={60}>5</Lab>
      <Tag x={gx + 2.5 * U + 40} y={gy - 82} start={w(scene, 0, 'root')} color={GRN}>root</Tag>
      <Eq x={800} y={455} size={100} parts={[['5', g0], [T`\times`, w(scene, 0, 'times', 1)], ['5', g1], ['= 25', w(scene, 0, 'twenty-five')]]} />
      <Strip xs={spread(850, 180, 6)} y={740} labels={LIST} hop="+8" start={-20} hopAt={0} />
    </Bg>
  );
};

const Try1: SceneComponent = ({ scene }) => (
  <Bg>
    <QCard x={100} y={140} w={1080} />
    <Strip xs={spread(180, 184, 6)} y={530} labels={LIST} hop="+8" start={-20} />
    <ChRow x={100} y={690} />
    <Countdown scene={scene} seconds={5} x={1520} y={560} tick={TICK} />
  </Bg>
);

// ---------- rule: the last term, then odd roots only ----------
const Rule: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const xs = spread(240, 240, 7);
  const last = w(scene, 1, 'seven hundred ninety-three');
  const steps = w(scene, 0, 'ninety-nine');
  const b = L(scene, 3) - 6;
  const out = w(scene, 3, 'out');
  const only = w(scene, 3, 'only odd');
  const line = ease(f, w(scene, 0, 'to term'), 24);
  return (
    <Bg>
      <Strip xs={xs} y={240} labels={[...LIST, f >= last ? '793' : '?']} hop="+8" start={0} hopAt={8} w={150} lit={[w(scene, 0, 'first'), 1e6, 1e6, 1e6, 1e6, 1e6, last]} />
      <Lab x={240} y={370} start={w(scene, 0, 'first')}>1st</Lab>
      <Lab x={1680} y={370} start={w(scene, 0, 'one hundred')}>100th</Lab>
      <Stage>
        {line > 0.01 && <line x1={310} y1={370} x2={lerp(310, 1580, line)} y2={370} stroke={VIO} strokeWidth={6} strokeLinecap="round" />}
        <path d="M 1562 354 L 1582 370 L 1562 386" fill="none" stroke={VIO} strokeWidth={6} strokeLinecap="round" strokeLinejoin="round" opacity={ease(f, w(scene, 0, 'one hundred'), 8)} />
      </Stage>
      <Tag x={960} y={330} start={steps} center>99 steps</Tag>
      <Vis b={b}>
        <Eq x={200} y={470} size={76} parts={[['99', L(scene, 1)], [T`\times`, w(scene, 1, 'times')], [tv(8), w(scene, 1, 'eight')], ['= 792', w(scene, 1, 'seven hundred ninety-two')]]} />
        <Eq x={1020} y={470} size={76} parts={[['1', w(scene, 1, 'one')], ['+ 792', w(scene, 1, 'one') + 12], [`= ${tg(793)}`, last]]} />
      </Vis>
      <Say x={200} y={600} start={L(scene, 2)} size={60}>every term =</Say>
      <Eq x={600} y={590} size={76} parts={[['1', w(scene, 2, 'one')], [T`+ (${MUL8})`, w(scene, 2, 'multiple')]]} />
      <Tag x={1430} y={592} start={w(scene, 2, 'odd')} color={GRN} size={60}>odd</Tag>
      <Vis a={b + 6}>
        <Eq x={200} y={470} size={72} parts={[[T`\text{even}`, w(scene, 3, 'even')], [T`\times \text{even}`, w(scene, 3, 'times')], [T`= \text{even}`, w(scene, 3, 'even', 1)]]} />
        <Say x={1130} y={462} start={w(scene, 3, 'even roots')} size={64}>even roots</Say>
        <MarkIcon ok={false} size={68} x={1480} y={470} start={out} />
        <Say x={110} y={736} start={w(scene, 3, 'even roots')} size={56} color={C.muted}>roots</Say>
        {range(11).map((k) => {
          const n = k + 1;
          return <Chip key={n} x={350 + k * 140} y={730} w={116} label={n < 11 ? n : '…'} size={54} start={w(scene, 3, 'even roots') + k} tone={n === 11 ? 'idle' : n % 2 ? (f >= only ? 'lit' : 'idle') : f >= out ? 'grey' : 'idle'} pulse={n < 11 && n % 2 ? pls(f, only, 24) : 0} />;
        })}
      </Vis>
    </Bg>
  );
};

// ---------- small: the first odd squares ----------
const Small: SceneComponent = ({ scene }) => {
  const xs = spread(330, 420, 4);
  const t = [w(scene, 0, 'one'), w(scene, 0, 'nine'), w(scene, 0, 'twenty-five'), w(scene, 1, 'forty-nine')];
  const hop = [w(scene, 0, 'eight'), w(scene, 0, 'sixteen'), w(scene, 1, 'twenty-four')];
  const all = w(scene, 1, 'all');
  const f = useCurrentFrame();
  const u = 28;
  return (
    <Bg>
      <Stage>
        {hop.map((h, i) => <Hop key={i} label={`+${8 * (i + 1)}`} x1={xs[i] + 40} x2={xs[i + 1] - 40} y={270} start={h} pulse={pls(f, h)} lift={64} size={56} />)}
        {xs.map((x, i) => <Cells key={x} x={x - ((2 * i + 1) * u) / 2} y={600 - (2 * i + 1) * u} u={u} w={2 * i + 1} h={2 * i + 1} tone={GT} opacity={ease(f, t[i], 10)} />)}
      </Stage>
      {xs.map((x, i) => (
        <div key={x}>
          <Chip x={x} y={270} w={150} h={92} size={64} label={(2 * i + 1) ** 2} tone="lit" start={t[i]} />
          <Eq x={x} y={612} center size={56} parts={[[T`${2 * i + 1} \times ${2 * i + 1}`, t[i]]]} />
        </div>
      ))}
      {hop.map((_, i) => <Eq key={i} x={(xs[i] + xs[i + 1]) / 2} y={730} center size={60} parts={[[T`${8 * (i + 1)} = ${i + 1} \times ${tv(8)}`, all + i * 8]]} />)}
      <Tag x={1720} y={725} start={w(scene, 1, 'always')} size={56} center>always?</Tag>
    </Bg>
  );
};

// ---------- grow: a one-cell ring is four strips ----------
const GU = 76;
const GX = 230;
const GY = 215;
/** The pinwheel (brief.md, checked in verify.py): col, row, w, h and the way each strip moves out. */
const PIN = [
  { c: 0, r: 0, w: 6, h: 1, dx: 0, dy: -1, tone: VT },
  { c: 6, r: 0, w: 1, h: 6, dx: 1, dy: 0, tone: { fill: '#dbe8fe', stroke: C.blue } },
  { c: 1, r: 6, w: 6, h: 1, dx: 0, dy: 1, tone: { fill: '#fdeacb', stroke: C.amber } },
  { c: 0, r: 1, w: 1, h: 6, dx: -1, dy: 0, tone: { fill: '#f9d9ec', stroke: '#d6409f' } },
];
const Grow: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const ring = w(scene, 0, 'wrap');
  const cutAt = w(scene, 1, 'cut');
  const cut = ease(f, cutAt, 18);
  const tint = ease(f, w(scene, 1, 'four'), 12);
  const lab = w(scene, 1, 'each one');
  const extra = w(scene, 2, 'one cell');
  const l4 = w(scene, 4, 'odd squares') - 4; // the rows stay 2 s after "multiple of eight"
  const climb = w(scene, 4, 'climb');
  const inList = w(scene, 4, 'all are');
  const cx = GX + 3.5 * GU;
  const cy = GY + 3.5 * GU;
  return (
    <Bg>
      <Vis b={l4 - 4}>
        <Stage>
          <Cells x={GX + GU} y={GY + GU} u={GU} w={5} h={5} tone={GT} opacity={ease(f, w(scene, 0, 'five'), 12)} />
          {PIN.map((p, i) => {
            const x = GX + p.c * GU + p.dx * 14 * cut;
            const y = GY + p.r * GU + p.dy * 14 * cut;
            const o = ease(f, ring + i * 9, 10);
            return (
              <g key={i} opacity={o}>
                <Cells x={x} y={y} u={GU} w={p.w} h={p.h} tone={VT} />
                <Cells x={x} y={y} u={GU} w={p.w} h={p.h} tone={p.tone} opacity={tint} />
              </g>
            );
          })}
          {/* the one extra cell of the top strip, past the old side */}
          <rect x={GX} y={GY - 14} width={GU} height={GU} fill={VIO} opacity={0.55 * ease(f, extra, 10)} />
          <g opacity={ease(f, w(scene, 2, 'old side'), 10)} stroke={GRN} strokeWidth={9} strokeLinecap="round">
            <line x1={GX + GU + 4} y1={GY + GU + 4} x2={GX + 6 * GU - 4} y2={GY + GU + 4} />
          </g>
        </Stage>
        <Lab x={cx} y={cy} start={w(scene, 0, 'five', 1)} size={84}>5 × 5</Lab>
        <Lab x={cx} y={GY - 52} start={w(scene, 0, 'seven')} end={lab - 6} size={64}>7</Lab>
        <Lab x={GX - 40} y={cy} start={w(scene, 0, 'seven', 1)} end={lab - 6} size={64}>7</Lab>
        {PIN.map((p, i) => <Lab key={i} x={GX + (p.c + p.w / 2) * GU + p.dx * 14} y={GY + (p.r + p.h / 2) * GU + p.dy * 14} rot={p.w === 1 ? 90 : 0} start={lab + i * 4} size={54}>1 × 6</Lab>)}
        <Eq x={960} y={200} size={84} parts={[['4', w(scene, 1, 'four', 1)], [T`\times 6`, w(scene, 1, 'six', 1)], ['= 24', w(scene, 1, 'twenty-four')]]} />
        <Eq x={960} y={335} size={72} parts={[['6 =', w(scene, 2, 'each strip')], [tg(5), w(scene, 2, 'each strip')], [`+ ${tv(1)}`, extra]]} />
        <Eq x={960} y={455} size={72} parts={[[T`\text{odd}`, w(scene, 2, 'odd')], ['+ 1', w(scene, 2, 'plus')], [T`= \text{even}`, w(scene, 2, 'even')]]} />
        <Eq x={960} y={595} size={72} parts={[['4', w(scene, 3, 'four')], [T`\times \text{even}`, w(scene, 3, 'times')], [T`= ${MUL8}`, w(scene, 3, 'multiple')]]} />
        <Eq x={960} y={710} size={60} color={C.muted} parts={[[T`4 \times 2 \times \square = 8 \times \square`, w(scene, 3, 'is')]]} />
      </Vis>
      <Vis a={l4}>
        <Stage>
          {[3, 2, 1, 0].map((k) => {
            const n = 2 * k + 1;
            return <Cells key={k} x={GX + (3 - k) * GU} y={GY + (3 - k) * GU} u={GU} w={n} h={n} tone={k === 0 ? GT : k % 2 ? VT : { fill: '#d2c9ff', stroke: VIO }} opacity={ease(f, k ? climb + k * 14 - 14 : l4, 10)} />;
          })}
        </Stage>
        <Lab x={cx} y={cy} start={l4 + 4} size={60}>1</Lab>
        {[1, 2, 3].map((k) => <Lab key={k} x={cx} y={GY + (3.5 - k) * GU} start={climb + k * 14 - 8} size={54} color={VIO}>+{8 * k}</Lab>)}
        {[1, 3, 5, 7].map((n, k) => (
          <div key={n}>
            <Chip x={1080 + k * 210} y={300} w={130} h={92} size={60} label={n * n} tone={f >= inList ? 'ok' : 'lit'} start={k ? climb + k * 14 - 8 : l4 + 4} pulse={pls(f, inList, 20)} />
            {k > 0 && <Say x={975 + k * 210} y={310} start={climb + k * 14 - 8} size={52} color={C.muted} center>→</Say>}
          </div>
        ))}
        <Tag x={1395} y={430} start={w(scene, 4, 'multiples')} size={52} center>each step: a multiple of 8</Tag>
        <Card x={960} y={570} w={870} start={w(scene, 4, 'up to')} color={GRN} style={{ fontSize: 58, fontWeight: 800, lineHeight: 1.35, padding: '22px 34px' }}>
          <div>every odd square up to 793</div>
          <div style={{ color: GRN, opacity: ease(f, inList, 10) }}>is in the list</div>
        </Card>
        <MarkIcon ok size={70} x={1370} y={677} start={inList + 4} />
      </Vis>
    </Bg>
  );
};

// ---------- count ----------
const Count: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const px = (n: number) => 210 + 250 * (Math.floor((n - 1) / 2) % 7) + (n % 2 ? -56 : 56);
  const py = (n: number) => (n <= 14 ? 405 : 525);
  const odd0 = w(scene, 2, 'one');
  const even0 = w(scene, 2, 'even');
  const pairAt = [w(scene, 3, 'one'), w(scene, 3, 'three'), ...range(11).map((i) => w(scene, 3, 'up to') + i), w(scene, 3, 'twenty-seven')];
  const ans = w(scene, 4, 'fourteen');
  return (
    <Bg>
      <Eq x={160} y={140} size={68} parts={[['27', L(scene, 0)], [T`\times 27`, w(scene, 0, 'times')], ['= 729', w(scene, 0, 'seven hundred twenty-nine')], ['< 793', w(scene, 0, 'under')]]} />
      <MarkIcon ok size={60} x={1010} y={152} start={w(scene, 0, 'under') + 10} />
      <Eq x={160} y={245} size={68} parts={[[T`29 \times 29`, w(scene, 1, 'twenty-nine')], ['= 841', w(scene, 1, 'eight hundred forty-one')], ['> 793', w(scene, 1, 'too')]]} />
      <Say x={1010} y={245} start={w(scene, 1, 'too')} size={60} color={RED}>too big</Say>
      <Tag x={1400} y={250} start={w(scene, 1, 'twenty-seven')} color={GRN} size={54}>last root: 27</Tag>
      <Say x={960} y={480} start={4} end={L(scene, 2)} size={64} color={VIO} center>What is the biggest odd root that fits?</Say>
      {range(14).map((k) => {
        const n = 2 * k + 1;
        const p = ease(f, pairAt[k], 10);
        return (
          <div key={k}>
            <div style={{ position: 'absolute', left: px(n) - 63, top: py(n) - 11, width: 238, height: 106, boxSizing: 'border-box', borderRadius: 28, border: `5px solid ${VIO}`, background: C.violetSoft, opacity: p }} />
            <Chip x={px(n)} y={py(n)} w={104} label={n} size={54} tone="lit" start={odd0 + k * 2} pulse={pls(f, pairAt[k])} />
            <Chip x={px(n + 1)} y={py(n)} w={104} label={n + 1} size={54} tone="grey" dashed start={even0 + k} />
          </div>
        );
      })}
      <Eq x={560} y={690} size={92} parts={[['28', w(scene, 3, 'half')], [T`\div 2`, w(scene, 3, 'twenty-eight', 1)], ['=', w(scene, 3, 'twenty-eight', 1)]]} />
      <Badge x={1120} y={738} value="14" start={ans} d={200} />
      <Chip x={1440} y={690} w={300} h={96} size={60} label="Choice B" tone="ok" start={w(scene, 4, 'choice')} />
      <Chime at={lineEnd(scene, 4)} />
    </Bg>
  );
};

// ---------- cut: 9 by 9 minus one cell, turned into 8 by 10 ----------
const CU = 46;
const CX = 130;
const CY = 225;
const Cut: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const g = L(scene, 2);
  const mv = ease(f, g, 24);
  const X = lerp(260, 1015, mv);
  const S = lerp(84, 64, mv);
  const cutAt = w(scene, 2, 'cut off');
  const gone = ease(f, cutAt, 26);
  const turn = L(scene, 3);
  const s1 = ease(f, turn, 20);
  const s2 = ease(f, turn + 16, 30);
  const s3 = ease(f, w(scene, 3, 'slide'), 24);
  const far = CX + 13.4 * CU;
  const sx = s3 > 0 ? lerp(far, CX + 9.5 * CU, s3) : lerp(CX + 4 * CU, far, s1);
  const sy = lerp(CY + 0.5 * CU, CY + 5 * CU, s2);
  const show = ease(f, g + 8, 14);
  const [eight, ten] = [w(scene, 3, 'eight', 1), w(scene, 3, 'ten')];
  return (
    <Bg>
      <Eq x={X} y={lerp(210, 170, mv)} size={S} parts={[['1,', 4], ['9,', 4], ['17,', 4], [T`\ldots`, 4]]} />
      <Tag x={X + lerp(560, 400, mv)} y={lerp(225, 170, mv)} start={w(scene, 0, 'take away')} color={C.muted} size={52}>take away 1</Tag>
      <Eq x={X} y={lerp(370, 275, mv)} size={S} parts={[[tv('0,'), w(scene, 0, 'zero')], [tv('8,'), w(scene, 0, 'eight')], [tv('16,'), w(scene, 0, 'sixteen')], [tv(T`\ldots`), w(scene, 0, 'sixteen') + 8]]} />
      <Tag x={X + lerp(560, 400, mv)} y={lerp(385, 275, mv)} start={w(scene, 0, 'multiples')} size={52}>multiples of 8</Tag>
      <Eq x={X} y={lerp(560, 385, mv)} size={lerp(80, 60, mv)} parts={[[T`\text{square}`, w(scene, 1, 'square')], ['- 1', w(scene, 1, 'minus')], [T`= ${MUL8}`, w(scene, 1, 'multiple')]]} />
      <Stage>
        <Cells x={CX} y={CY + CU} u={CU} w={9} h={8} tone={GT} opacity={show} />
        <Cells x={CX + 8 * CU + 50 * gone} y={CY - 40 * gone} u={CU} w={1} h={1} tone={RT} opacity={show * (1 - ease(f, cutAt + 40, 16))} />
        <g transform={`translate(${sx} ${sy}) rotate(${90 * s2})`}>
          <Cells x={-4 * CU} y={-0.5 * CU} u={CU} w={8} h={1} tone={VT} opacity={show} />
        </g>
      </Stage>
      <Lab x={CX + 4.5 * CU} y={CY - 42} start={w(scene, 2, 'nine')} end={turn - 6} size={60}>9 × 9</Lab>
      <Eq x={1015} y={510} size={76} parts={[['81', w(scene, 2, 'eighty-one')], ['- 1', w(scene, 2, 'minus')], ['= 80', w(scene, 2, 'eighty')]]} />
      <Eq x={1015} y={620} size={76} parts={[['80 =', w(scene, 3, 'rectangle')], [tv(8), eight], [T`\times 10`, ten]]} />
      <Eq x={CX + 10 * CU + 26} y={CY + 5 * CU - 40} size={60} parts={[[tv(8), eight], ['= 9', w(scene, 4, 'nine')], ['- 1', w(scene, 4, 'minus')]]} />
      <Eq x={CX + 3.6 * CU} y={CY + 9 * CU + 10} size={60} parts={[['10', ten], ['= 9', w(scene, 4, 'nine', 1)], ['+ 1', w(scene, 4, 'plus')]]} />
      <Eq x={700} y={740} size={60} parts={[[T`\text{square} - 1 = (\text{root} - 1) \times (\text{root} + 1)`, w(scene, 4, 'any side')]]} />
    </Bg>
  );
};

// ---------- even: two even sides in a row ----------
const Even: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const cu = 32;
  const turns = w(scene, 1, 'take turns');
  const area = w(scene, 1, 'the area');
  const l3 = w(scene, 3, 'odd roots'); // "never a multiple of 8" stays 2 s
  const never = w(scene, 2, 'never');
  const odds = ['1', '3', '5', '7', '9', '…', '25', '27'];
  return (
    <Bg>
      <Vis b={l3 - 4}>
        <Stage>
          <Cells x={160} y={165} u={cu} w={10} h={8} tone={VT} opacity={ease(f, 0, 12)} />
        </Stage>
        <Eq x={510} y={250} size={60} parts={[[T`\text{root} - 1`, w(scene, 0, 'two sides')], [`= ${tv(8)}`, w(scene, 0, 'eight')]]} />
        <Eq x={160} y={430} size={60} parts={[[T`\text{root} + 1`, w(scene, 0, 'two sides') + 6], ['= 10', w(scene, 0, 'ten')]]} />
        <Tag x={160} y={535} start={w(scene, 0, 'even numbers')} color={GRN} size={52}>even numbers in a row</Tag>
        {[2, 4, 6, 8, 10, 12].map((n, k) => <Chip key={n} x={1070 + k * 144} y={170} w={120} label={n} size={56} tone={n % 4 === 0 && f >= turns + 8 * k ? 'violet' : 'idle'} start={L(scene, 1) + k * 3} pulse={n % 4 === 0 ? pls(f, turns + 8 * k) : 0} />)}
        <Tag x={1430} y={275} start={w(scene, 1, 'multiples')} center size={50}>every second one: a multiple of 4</Tag>
        <Eq x={1010} y={375} size={64} parts={[[T`8 = ${tv(4)} \times 2`, area]]} />
        <Eq x={1450} y={375} size={64} parts={[[T`10 = ${tv(2)} \times 5`, area + 10]]} />
        <Eq x={1010} y={500} size={64} parts={[[T`\text{area: a multiple of}`, w(scene, 1, 'a multiple')]]} />
        <Eq x={1010} y={585} size={72} parts={[[tv(4), w(scene, 1, 'four', 1)], [T`\times ${tv(2)}`, w(scene, 1, 'two')], [`= ${tv(8)}`, w(scene, 1, 'eight')]]} />
        <Card x={140} y={705} w={1660} start={w(scene, 2, 'even root')} style={{ height: 120 }}>{null}</Card>
        <Say x={185} y={728} start={w(scene, 2, 'even root')} size={56}>even root:</Say>
        <Eq x={500} y={724} size={64} parts={[[T`\text{odd}`, w(scene, 2, 'odd', 1)], [T`\times \text{odd}`, w(scene, 2, 'times')], [T`= \text{odd}`, w(scene, 2, 'odd', 3)]]} />
        <Say x={1110} y={730} start={never} size={54} color={RED}>never a multiple of 8</Say>
        <MarkIcon ok={false} size={60} x={1700} y={736} start={never + 6} />
      </Vis>
      <Vis a={l3}>
        <Say x={960} y={150} start={w(scene, 3, 'odd roots')} size={60} center>odd roots</Say>
        {odds.map((o, k) => <Chip key={o} x={330 + k * 180} y={260} w={140} h={92} size={60} label={o} tone={o === '…' ? 'idle' : 'lit'} start={lerp(w(scene, 3, 'one'), w(scene, 3, 'twenty-seven'), k / 7)} />)}
        <Badge x={860} y={490} value="14" start={w(scene, 3, 'fourteen')} d={190} />
        <Say x={990} y={450} start={w(scene, 3, 'squares')} size={64}>squares</Say>
        <Card x={210} y={612} w={1500} start={w(scene, 4, 'pick')} color={GRN} style={{ fontSize: 58, fontWeight: 800, lineHeight: 1.35, padding: '20px 34px', textAlign: 'center' }}>
          <div style={{ color: GRN }}>pick this way when</div>
          <div style={{ opacity: ease(f, w(scene, 4, 'taking'), 10) }}>list − 1 = multiples of the step</div>
        </Card>
      </Vis>
    </Bg>
  );
};

// ---------- traps, over the root line 1 to 28 ----------
const TrapCard: React.FC<{ x?: number; start: number; end?: number; letter: string; value: string }> = ({ x = 620, start, end, letter, value }) => (
  <Card x={x} y={140} w={680} start={start} end={end} color={RED} style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 26, padding: '10px 20px', background: 'rgba(239,67,67,0.06)' }}>
    <span style={{ fontSize: 60, fontWeight: 800, color: C.muted }}>Choice {letter}</span>
    <span style={{ fontSize: 100, fontWeight: 900, color: RED, lineHeight: 1 }}>{value}</span>
  </Card>
);

const Traps: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const [, a1, a2, a3, a4, a5] = range(6).map((i) => L(scene, i));
  const one = w(scene, 0, 'one');
  const every = w(scene, 2, 'counted');
  const all = w(scene, 3, 'every');
  const evens = w(scene, 4, 'even');
  const tone = (n: number): Tone => {
    const odd: Tone = n % 2 ? 'ok' : 'grey';
    if (f < a1) return n === 1 ? (f >= one ? 'ok' : f >= w(scene, 0, 'leaves') ? 'red' : 'ok') : odd;
    if (f < a2) return odd;
    if (f < a3) return n <= 27 && f >= every + n / 2 ? 'red' : 'idle';
    if (f < a4) return n <= 27 || f >= all ? 'red' : 'idle';
    return f >= evens ? odd : 'red';
  };
  return (
    <Bg>
      <TrapCard start={0} end={a1 - 8} letter="A" value="13" />
      <TrapCard start={a1} end={a2 - 8} letter="C" value="15" />
      <TrapCard start={a2} end={a3 - 8} letter="D" value="27" />
      <TrapCard start={a3} end={a4 - 8} letter="E" value="28" />
      <TrapCard x={250} start={a4} end={a5 - 8} letter="D" value="27" />
      <TrapCard x={990} start={a4 + 4} end={a5 - 8} letter="E" value="28" />
      <Say x={74} y={266} start={4} end={a5 - 6} size={52} color={C.muted}>roots</Say>
      {range(28).map((k) => {
        const n = k + 1;
        return <Chip key={n} x={128 + 128 * (k % 14)} y={n <= 14 ? 345 : 455} w={108} label={n} size={54} tone={tone(n)} dashed={n === 1 && f >= w(scene, 0, 'leaves') && f < one} start={4 + k / 2} end={a5 - 6} pulse={n === 1 ? pls(f, one) : 0} />;
      })}
      <Vis b={a1 - 6}>
        <Eq x={960} y={640} center size={92} parts={[['1 =', one], [T`1 \times 1`, w(scene, 0, 'square')]]} />
      </Vis>
      <Vis a={a1} b={a2 - 6}>
        <Chip x={400} y={640} w={130} h={100} size={64} label="29" tone="red" start={w(scene, 1, 'one odd root')} />
        <Eq x={520} y={645} size={76} parts={[[T`29 \times 29`, w(scene, 1, 'too far')], ['= 841 > 793', w(scene, 1, 'too far') + 8]]} />
        <Say x={1420} y={650} start={w(scene, 1, 'too big')} size={64} color={RED}>too big</Say>
      </Vis>
      <Vis a={a2} b={a3 - 6}>
        <Say x={960} y={645} start={every} size={64} color={RED} center>counts every root, even ones too</Say>
      </Vis>
      <Vis a={a3} b={w(scene, 4, 'so')}>
        <Eq x={960} y={640} center size={84} parts={[['28', w(scene, 3, 'twenty-eight', 1)], [T`\times 28`, w(scene, 3, 'times')], ['= 784', w(scene, 3, 'seven hundred eighty-four')]]} />
      </Vis>
      <Say x={960} y={645} start={w(scene, 4, 'so') + 10} end={a5 - 8} size={64} color={RED} center>even squares aren't in the list</Say>
      <Card x={260} y={260} w={1400} start={w(scene, 5, 'find')} color={GRN} style={{ fontSize: 68, fontWeight: 800, padding: '30px 44px' }}>
        <span style={{ color: GRN }}>1.</span> Find the last term.
      </Card>
      <Card x={260} y={460} w={1400} start={w(scene, 5, 'ask')} color={GRN} style={{ fontSize: 68, whiteSpace: 'nowrap', fontWeight: 800, lineHeight: 1.3, padding: '30px 44px' }}>
        <span style={{ color: GRN }}>2.</span> Ask which roots can land in the list.
      </Card>
    </Bg>
  );
};

// ---------- variant ----------
const Variant: SceneComponent = ({ scene }) => (
  <Bg>
    <Strip xs={spread(400, 280, 5)} y={290} labels={VLIST} hop="+4" w={170} chipAt={['one', 'five', 'nine', 'thirteen', 'so on'].map((t) => w(scene, 0, t))} hopAt={w(scene, 0, 'goes up')} />
    <Card x={260} y={510} w={1400} start={L(scene, 1)} style={{ fontSize: 72, fontWeight: 700, lineHeight: 1.35, padding: '26px 40px', textAlign: 'center' }}>
      How many of its <Mark on={w(scene, 1, 'first')}>first 120 terms</Mark> are <Mark on={w(scene, 1, 'perfect')}>perfect squares</Mark>?
    </Card>
  </Bg>
);

const Try2: SceneComponent = ({ scene }) => (
  <Bg>
    <QCard x={100} y={170} w={1080} size={54} variant />
    <Strip xs={spread(200, 220, 5)} y={620} labels={VLIST} hop="+4" start={-20} w={150} />
    <Countdown scene={scene} seconds={5} x={1520} y={560} tick={TICK} />
  </Bg>
);

const VarAnswer: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const last = w(scene, 0, 'four hundred seventy-seven');
  const only = w(scene, 1, 'only');
  const odd0 = w(scene, 4, 'one');
  const l4 = odd0 - 10; // "too big" stays 2 s
  const half = w(scene, 4, 'half');
  return (
    <Bg>
      <Strip xs={spread(260, 280, 6)} y={236} labels={[...VLIST, f >= last ? '477' : '?']} hop="+4" start={-20} w={160} lit={[1e6, 1e6, 1e6, 1e6, 1e6, last]} />
      <Eq x={180} y={340} size={68} parts={[['119', L(scene, 0)], [T`\times ${tv(4)}`, w(scene, 0, 'four')], ['= 476', w(scene, 0, 'four hundred seventy-six')]]} />
      <Eq x={1000} y={340} size={68} parts={[['476', w(scene, 0, 'add')], ['+ 1', w(scene, 0, 'one', 1)], [`= ${tg(477)}`, last]]} />
      <Vis b={l4 - 4}>
        <Say x={110} y={454} start={w(scene, 1, 'odd')} size={56} color={C.muted}>roots</Say>
        {range(11).map((k) => <Chip key={k} x={350 + k * 140} y={448} w={116} label={k < 10 ? k + 1 : '…'} size={54} start={w(scene, 1, 'odd') + k} tone={k === 10 ? 'idle' : f < only ? 'idle' : k % 2 ? 'grey' : 'lit'} />)}
        <Eq x={180} y={550} size={62} parts={[[T`\text{odd square}`, w(scene, 2, 'odd square')], ['= 1', w(scene, 2, 'one')], [T`+ (${MUL8})`, w(scene, 2, 'multiple')]]} />
        <Eq x={180} y={635} size={62} parts={[[T`\phantom{\text{odd square}}`, w(scene, 2, 'also')], ['= 1', w(scene, 2, 'one', 1)], [T`+ (${tv(T`\text{multiple of } 4`)})`, w(scene, 2, 'multiple', 1)]]} />
        <MarkIcon ok size={60} x={1260} y={645} start={w(scene, 2, 'four')} />
        <Eq x={120} y={745} size={60} parts={[['21', L(scene, 3)], [T`\times 21`, w(scene, 3, 'times')], ['= 441 < 477', w(scene, 3, 'four hundred forty-one')]]} />
        <MarkIcon ok size={56} x={800} y={755} start={w(scene, 3, 'four hundred forty-one') + 10} />
        <Eq x={920} y={745} size={60} parts={[['23', w(scene, 3, 'twenty-three')], [T`\times 23`, w(scene, 3, 'times', 1)], ['= 529 > 477', w(scene, 3, 'five hundred twenty-nine')]]} />
        <Say x={1610} y={745} start={w(scene, 3, 'too big')} size={56} color={RED}>too big</Say>
      </Vis>
      <Vis a={l4}>
        {range(11).map((k) => (
          <div key={k}>
            <div style={{ position: 'absolute', left: 210 + k * 150 - 66, top: 452, width: 132, height: 200, boxSizing: 'border-box', borderRadius: 28, border: `5px solid ${VIO}`, background: C.violetSoft, opacity: ease(f, half + k, 10) }} />
            <Chip x={210 + k * 150} y={463} w={108} label={2 * k + 1} size={54} tone="lit" start={odd0 + k * 2} />
            <Chip x={210 + k * 150} y={557} w={108} label={2 * k + 2} size={54} tone="grey" dashed start={half + k} />
          </div>
        ))}
        <Eq x={620} y={700} size={88} parts={[['22', w(scene, 4, 'twenty-two')], [T`\div 2`, w(scene, 4, 'twenty-two')], ['=', w(scene, 4, 'twenty-two')]]} />
        <Badge x={1160} y={752} value="11" start={w(scene, 5, 'eleven')} d={190} />
      </Vis>
      <Chime at={lineEnd(scene, 5)} />
    </Bg>
  );
};

// ---------- recap ----------
const Recap: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const u = 72;
  const ring = w(scene, 0, 'one more');
  return (
    <Bg>
      <Stage>
        <Cells x={160} y={230} u={u} w={7} h={7} tone={VT} opacity={ease(f, ring, 14)} />
        <Cells x={160 + u} y={230 + u} u={u} w={5} h={5} tone={GT} opacity={ease(f, 2, 10)} />
      </Stage>
      <Card x={760} y={250} w={1060} start={w(scene, 0, 'every')} color={GRN} style={{ height: 230 }}>{null}</Card>
      <Say x={805} y={268} start={w(scene, 0, 'odd square')} size={68}>every odd square</Say>
      <Eq x={805} y={358} size={72} parts={[['= 1', ring], [T`+ (${MUL8})`, w(scene, 0, 'multiple')]]} />
      <Card x={760} y={530} w={1060} start={w(scene, 0, 'count')} color={VIO} style={{ fontSize: 66, fontWeight: 800, padding: '30px 40px' }}>count the odd roots that fit</Card>
      <SignOff start={L(scene, 1) + 6} text="Go ring a square!" />
    </Bg>
  );
};

const SCENES: Record<string, SceneComponent> = {
  intro: Intro,
  question: Question,
  asked: Asked,
  try1: Try1,
  rule: Rule,
  small: Small,
  grow: Grow,
  count: Count,
  cut: Cut,
  even: Even,
  traps: Traps,
  variant: Variant,
  try2: Try2,
  'variant-answer': VarAnswer,
  recap: Recap,
};

export const Video: React.FC<{ timeline: Timeline | null }> = ({ timeline }) => (timeline ? <Explainer timeline={timeline} scenes={SCENES} badge="AMC 8-style · Level 5" /> : null);

// ---------- thumbnail: the list strip with a faint ? ----------
export const Thumb: React.FC = () => (
  <ThumbFrame chip="AMC 8 Practice" lines={['Plus 8,', <span key="b" style={{ color: RED }}>Forever?</span>]}>
    <svg viewBox="0 0 680 600" style={{ width: '100%', height: '100%' }}>
      <text x={340} y={320} textAnchor="middle" dominantBaseline="central" fontSize={520} fontWeight={900} fill={GREY} opacity={0.22} fontFamily="inherit">?</text>
      {LIST.map((l, i) => {
        const x = 110 + (i % 3) * 230;
        const y = i < 3 ? 110 : 400;
        return (
          <g key={l}>
            <rect x={x - 78} y={y} width={156} height={130} rx={30} fill="#fff" stroke={GRN} strokeWidth={9} />
            <text x={x} y={y + 68} textAnchor="middle" dominantBaseline="central" fontSize={84} fontWeight={900} fill={C.ink} fontFamily="inherit">{l}</text>
          </g>
        );
      })}
      {[[225, 102], [455, 102], [225, 392]].map(([x, y]) => (
        <g key={`${x}-${y}`}>
          <path d={`M ${x - 70} ${y - 8} Q ${x} ${y - 78} ${x + 70} ${y - 8}`} fill="none" stroke={VIO} strokeWidth={9} strokeLinecap="round" />
          <text x={x} y={y - 54} textAnchor="middle" fontSize={56} fontWeight={900} fill={VIO} fontFamily="inherit">+8</text>
        </g>
      ))}
    </svg>
  </ThumbFrame>
);
