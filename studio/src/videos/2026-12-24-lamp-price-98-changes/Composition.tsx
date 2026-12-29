import { Audio, Sequence, staticFile, useCurrentFrame } from 'remotion';
import { ease, fadeUp, pop, range } from '../../lib/anim';
import { Explainer, at, type Scene, type SceneComponent, type Timeline } from '../../lib/Explainer';
import { Countdown } from '../../lib/PauseCard';
import { SignOff } from '../../lib/Brand';
import { Tex } from '../../lib/Tex';
import { Confetti } from '../../lib/ui';
import { C } from '../../lib/theme';
import { ThumbFrame } from '../../lib/Thumb';
import WORDS from './words.json';

export const SLUG = '2026-12-24-lamp-price-98-changes';
const CHIME = staticFile(`${SLUG}/sfx/fs-541985.mp3`); // Freesound CC0, see sfx/FREESOUND-CREDITS.md
const TICK = staticFile(`${SLUG}/sfx/fs-668355.mp3`);

const T = String.raw;
const INF = 1e9;
const UP = C.primary;
const DOWN = C.violet;
const OK = C.green;
const AMB = C.amber;
const RED = C.red;
const HALF99 = T`49\dfrac{1}{2}`;
const SIXTEEN = T`16\dfrac{1}{2}`;

type Words = Record<string, [string, number][]>;
/** Scene-relative frame of a spoken phrase in line i (words.json; hyphenated words are one token). Throws if absent. */
const wf = (s: Scene, i: number, phrase: string, nth = 0) => {
  const ws = (WORDS as unknown as Words)[`${s.id}:${i}`];
  const toks = phrase.split(' ');
  let seen = 0;
  for (let k = 0; k + toks.length <= ws.length; k++) {
    if (toks.every((t, j) => ws[k + j][0] === t) && seen++ === nth) return s.lines[i].from + ws[k][1];
  }
  throw new Error(`phrase "${phrase}" (${nth}) not in line ${i} of ${s.id}`);
};
/** Frame just after the last spoken word of line i (answer chimes go here). */
const lineEnd = (s: Scene, i: number) => {
  const ws = (WORDS as unknown as Words)[`${s.id}:${i}`];
  return Math.min(s.lines[i].from + s.lines[i].frames - 4, s.lines[i].from + ws[ws.length - 1][1] + 14);
};

// ---------- building blocks ----------
type Part = [string, number];
/** KaTeX parts on one baseline, each fading in at its own frame. */
const Eq: React.FC<{ x: number; y: number; parts: Part[]; size?: number; color?: string; end?: number }> = ({ x, y, parts, size = 58, color = C.ink, end = INF }) => {
  const f = useCurrentFrame();
  if (f < parts[0][1] || f >= end) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, whiteSpace: 'nowrap', display: 'flex', gap: 14, alignItems: 'center', opacity: 1 - ease(f, end - 7, 7) }}>
      {parts.map(([t, s], i) => (
        <span key={i} style={{ display: 'inline-block', opacity: ease(f, s, 8), transform: `translateY(${(1 - ease(f, s, 10)) * 14}px)` }}><Tex tex={t} size={size} color={color} /></span>
      ))}
    </div>
  );
};

const Chip: React.FC<{ x: number; y: number; start: number; end?: number; color: string; size?: number; center?: boolean; soft?: boolean; children: React.ReactNode }> = ({ x, y, start, end = INF, color, size = 52, center = false, soft = false, children }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, transform: `translateX(${center ? '-50%' : '0'}) scale(${pop(f, start)})`, transformOrigin: center ? '50% 50%' : '0 50%', opacity: ease(f, start, 6) * (1 - ease(f, end - 7, 7)), whiteSpace: 'nowrap',
      background: soft ? '#fff' : color, color: soft ? color : '#fff', border: `4px solid ${color}`, borderRadius: 999, padding: '6px 28px', fontSize: size, fontWeight: 900, lineHeight: 1.25, boxShadow: '0 4px 14px rgba(30,40,80,0.10)' }}>
      {children}
    </div>
  );
};

const Label: React.FC<{ x: number; y: number; start: number; end?: number; size?: number; color?: string; center?: boolean; children: React.ReactNode }> = ({ x, y, start, end = INF, size = 52, color = C.ink, center = false, children }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  return <div style={{ position: 'absolute', left: x, top: y, transform: `translateX(${center ? '-50%' : '0'})`, whiteSpace: 'nowrap', lineHeight: 1.2, fontSize: size, fontWeight: 800, color, opacity: ease(f, start, 10) * (1 - ease(f, end - 7, 7)) }}>{children}</div>;
};

const Win: React.FC<{ from?: number; to?: number; children: React.ReactNode }> = ({ from = 0, to = INF, children }) => {
  const f = useCurrentFrame();
  if (f < from - 8 || f >= to) return null; // starts 8 frames early: cross-fades with the Win before it
  return <div style={{ position: 'absolute', inset: 0, opacity: (from === 0 ? 1 : ease(f, from - 8, 8)) * (1 - ease(f, to - 8, 8)) }}>{children}</div>;
};

const Badge: React.FC<{ x: number; y: number; value: string; start: number }> = ({ x, y, value, start }) => {
  const f = useCurrentFrame();
  if (f < start) return null;
  return <div style={{ position: 'absolute', left: x - 120, top: y - 120, width: 240, height: 240, borderRadius: '50%', background: OK, color: '#fff', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 100, fontWeight: 900, transform: `scale(${pop(f, start)})`, boxShadow: '0 16px 40px rgba(33, 196, 93, 0.35)' }}>{value}</div>;
};
const Chime: React.FC<{ start: number }> = ({ start }) => (
  <Sequence from={start} durationInFrames={60} layout="none"><Audio src={CHIME} volume={0.3} /></Sequence>
);

// ---------- lamp, chair, price tag, change chip ----------
const Lamp: React.FC<{ x: number; y: number; h: number; on?: boolean }> = ({ x, y, h, on = true }) => (
  <svg style={{ position: 'absolute', left: x, top: y, overflow: 'visible' }} width={h * 0.7} height={h} viewBox="0 0 140 200">
    {on && <path d="M22 92 L118 92 L150 180 L-10 180 Z" fill="#ffd56a" opacity={0.35} />}
    <rect x={65} y={88} width={10} height={92} rx={4} fill="#8d9ab3" />
    <ellipse cx={70} cy={184} rx={40} ry={12} fill="#6c7890" />
    <path d="M42 14 L98 14 L124 92 L16 92 Z" fill={on ? '#f8b93c' : '#b9bfcc'} stroke={on ? '#d98f12' : '#8d94a3'} strokeWidth={5} strokeLinejoin="round" />
  </svg>
);
const Chair: React.FC<{ x: number; y: number; h: number }> = ({ x, y, h }) => (
  <svg style={{ position: 'absolute', left: x, top: y }} width={h * 0.7} height={h} viewBox="0 0 140 200">
    <g fill="#c98a4b" stroke="#9c6430" strokeWidth={4} strokeLinejoin="round">
      <rect x={18} y={8} width={14} height={186} rx={5} />
      <rect x={106} y={116} width={14} height={78} rx={5} />
      <rect x={30} y={18} width={76} height={20} rx={8} /><rect x={30} y={54} width={76} height={20} rx={8} />
      <rect x={92} y={8} width={14} height={104} rx={5} />
      <rect x={12} y={102} width={116} height={20} rx={8} />
    </g>
  </svg>
);

/** Mixed number (… and a half) with full-size digits, compact, for tags and trap cards. */
const Mixed: React.FC<{ n: string }> = ({ n }) => (
  <span style={{ display: 'inline-flex', alignItems: 'center', gap: 6, verticalAlign: 'middle' }}>{n}<span style={{ display: 'inline-flex', flexDirection: 'column', alignItems: 'center', fontSize: 48, lineHeight: '48px' }}><span>1</span><span style={{ width: 34, height: 5, background: 'currentColor' }} /><span>2</span></span></span>
);
/** Price tag. */
const Tag: React.FC<{ t: React.ReactNode; w: number; h?: number; size?: number; color?: string }> = ({ t, w, h = 88, size = 50, color = '#c98a4b' }) => (
  <div style={{ width: w, height: h, boxSizing: 'border-box', background: '#fff', border: `5px solid ${color}`, borderRadius: 18, display: 'flex', alignItems: 'center', justifyContent: 'center', whiteSpace: 'nowrap', flexShrink: 0, boxShadow: '0 4px 14px rgba(30,40,80,0.08)', fontSize: size, fontWeight: 900, color: C.ink }}>
    {t}
  </div>
);
const stepW = (n: number) => (n > 9 ? 172 : 144);
/** One price change: arrow + fraction. Violet = down, green = up. */
const Step: React.FC<{ up: boolean; n: number; glow?: number; bad?: boolean }> = ({ up, n, glow = 0, bad = false }) => (
  <div style={{ width: stepW(n), height: 84, borderRadius: 20, background: bad ? RED : up ? UP : DOWN, color: '#fff', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 8, fontSize: 50, fontWeight: 900, flexShrink: 0, transform: `scale(${1 + 0.1 * glow})`, boxShadow: glow > 0.01 ? `0 0 0 ${10 * glow}px ${AMB}` : 'none' }}>
    <svg width={34} height={50} viewBox="0 0 34 50"><path d={up ? 'M17 46 V8 M4 21 L17 6 L30 21' : 'M17 4 V42 M4 29 L17 44 L30 29'} stroke="#fff" strokeWidth={8} fill="none" strokeLinecap="round" strokeLinejoin="round" /></svg>
    1/{n}
  </div>
);
const Dots: React.FC = () => <div style={{ width: 60, textAlign: 'center', fontSize: 64, fontWeight: 900, color: C.muted, lineHeight: '60px', flexShrink: 0 }}>…</div>;
const bump = (f: number, s: number, d = 26) => Math.sin(Math.PI * Math.min(1, Math.max(0, (f - s) / d)));

/** The question as a strip: $first → change → ? → change → ? … → last change → ?  (no price levels: nothing to measure). */
type ChainProps = { x: number; y: number; first: string; ns: number[]; last: number; firstUp?: boolean; t?: number[]; pulse?: number[]; arcs?: number; bars?: number };
const Chain: React.FC<ChainProps> = ({ x, y, first, ns, last, firstUp = false, t = [], pulse = [], arcs = INF, bars = INF }) => {
  const f = useCurrentFrame();
  const show = (s = 0): React.CSSProperties => (s === 0 ? {} : { opacity: ease(f, s, 8) });
  const upAt = (i: number) => (i % 2 === 0) === firstUp;
  const GAP = 12;
  return (
    <div style={{ position: 'absolute', left: x, top: y, display: 'flex', gap: GAP, alignItems: 'center' }}>
      <div style={show(t[0])}><Tag t={first} w={136} /></div>
      {ns.map((n, i) => {
        const prevW = i === 0 ? 136 : 84;
        const d = stepW(n) / 2 + GAP + prevW / 2;
        const a = ease(f, arcs + i * 14, 12);
        return (
          <div key={n} style={{ display: 'flex', gap: GAP, alignItems: 'center', ...show(t[i + 1]) }}>
            <div style={{ position: 'relative' }}>
              <Step up={upAt(i)} n={n} glow={pulse[i] === undefined ? 0 : bump(f, pulse[i])} />
              {a > 0 && (
                <svg style={{ position: 'absolute', left: stepW(n) / 2 - d - 20, top: -72, opacity: a }} width={d + 40} height={70} viewBox={`0 0 ${d + 40} 70`}>
                  <path d={`M${d + 20} 62 C${d + 20} 2 20 2 20 50`} stroke={AMB} strokeWidth={7} fill="none" strokeLinecap="round" />
                  <path d="M6 42 L20 62 L34 42" stroke={AMB} strokeWidth={7} fill="none" strokeLinecap="round" strokeLinejoin="round" />
                </svg>
              )}
              {f >= bars && <div style={{ position: 'absolute', left: 0, top: 98, height: 18, width: (stepW(n) * 2 / n) * ease(f, bars + i * 8, 10), borderRadius: 9, background: upAt(i) ? UP : DOWN }} />}
            </div>
            <Tag t="?" w={84} />
          </div>
        );
      })}
      <div style={show(t[ns.length + 1])}><Dots /></div>
      <div style={{ display: 'flex', gap: GAP, alignItems: 'center', ...show(t[ns.length + 2]) }}>
        <Step up n={last} glow={pulse[ns.length] === undefined ? 0 : bump(f, pulse[ns.length])} />
        <Tag t="?" w={84} color={RED} />
      </div>
    </div>
  );
};
const LAMP = { first: '$99', ns: [2, 3, 4, 5], last: 99 };
const CHAIR = { first: '$40', ns: [2, 3, 4, 5], last: 40, firstUp: true };

/** A raise and the next cut in one box; from `undo` it fades and gets an "undone" stamp. */
const Pair: React.FC<{ a: number; at?: number; undo?: number; stamp?: boolean }> = ({ a, at: s = 0, undo = INF, stamp = true }) => {
  const f = useCurrentFrame();
  const u = ease(f, undo, 10);
  return (
    <div style={{ position: 'relative', flexShrink: 0, opacity: s === 0 ? 1 : ease(f, s, 8) }}>
      <div style={{ display: 'flex', gap: 8, padding: 10, borderRadius: 26, background: '#e8eaf1', opacity: 1 - 0.7 * u }}><Step up n={a} /><Step up={false} n={a + 1} /></div>
      {stamp && u > 0 && <div style={{ position: 'absolute', left: 0, right: 0, top: 112, textAlign: 'center', fontSize: 50, fontWeight: 900, color: C.muted, opacity: u }}>undone</div>}
    </div>
  );
};
const Strip: React.FC<{ x: number; y: number; gap?: number; children: React.ReactNode }> = ({ x, y, gap = 18, children }) => (
  <div style={{ position: 'absolute', left: x, top: y, display: 'flex', gap, alignItems: 'center' }}>{children}</div>
);

// ---------- question cards ----------
const CH = [33, 49, 50, 66, 99];
const cardStyle: React.CSSProperties = { position: 'absolute', boxSizing: 'border-box', background: C.card, borderRadius: 28, padding: '14px 36px', boxShadow: '0 6px 24px rgba(30,40,80,0.08)', fontWeight: 700, lineHeight: 1.34 };
/** Highlighter sweep; the weight never changes, so the lines don't re-wrap. */
const Hi: React.FC<{ on: number; children: React.ReactNode }> = ({ on, children }) => (
  <span style={{ backgroundImage: `linear-gradient(${C.primarySoft}, ${C.primarySoft})`, backgroundSize: `${100 * ease(useCurrentFrame(), on, 18)}% 100%`, backgroundRepeat: 'no-repeat', borderRadius: 8 }}>{children}</span>
);
const mk = (on: number, children: React.ReactNode) => <Hi on={on}>{children}</Hi>;
const QCard: React.FC<{ m: number[] }> = ({ m }) => (
  <div style={{ ...cardStyle, left: 60, top: 135, width: 1800, fontSize: 50 }}>
    A lamp costs {mk(m[0], '99 dollars')}. The store changes its price {mk(m[1], '98 times')}. First it {mk(m[2], 'lowers the price by 1/2 of the price')}. Then it {mk(m[3], 'raises the new price by 1/3 of it')}, {mk(m[4], 'lowers that price by 1/4 of it')}, {mk(m[5], 'raises that price by 1/5 of it')}, and so on, until {mk(m[6], 'the last change raises the price by 1/99 of it')}. What is the {mk(m[7], 'final price, in dollars')}?
  </div>
);
const ShortCard: React.FC<{ w: number }> = ({ w }) => (
  <div style={{ ...cardStyle, left: 60, top: 135, width: w, fontSize: 50 }}>
    A lamp costs $99. Its price changes 98 times: down by 1/2, up by 1/3, down by 1/4, up by 1/5, and so on. The last change is up by 1/99. Each fraction is taken from the newest price. What is the final price, in dollars?
  </div>
);
const ChoiceRow: React.FC<{ x: number; y: number; size?: number; pulses?: number[]; greenAt?: number }> = ({ x, y, size = 56, pulses = [], greenAt = INF }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x, top: y, display: 'flex', gap: 34 }}>
      {CH.map((c, i) => {
        const p = pulses[i] === undefined ? 0 : bump(f, pulses[i]);
        const green = i === 2 && f >= greenAt;
        return (
          <div key={c} style={{ position: 'relative', background: green ? OK : C.card, color: green ? '#fff' : C.ink, border: `4px solid ${green ? OK : p > 0.01 ? DOWN : 'transparent'}`, borderRadius: 18, padding: '2px 26px', fontSize: size, fontWeight: 800, boxShadow: '0 4px 14px rgba(30,40,80,0.08)', transform: `scale(${1 + 0.1 * p + (green ? 0.1 * Math.min(1, pop(f, greenAt)) : 0)})` }}>
            <span style={{ color: green ? '#fff' : DOWN, marginRight: 14 }}>{'ABCDE'[i]}</span>{c}
            {green && <span style={{ position: 'absolute', right: -26, top: -30, width: 60, height: 60, borderRadius: 30, background: '#fff', border: `5px solid ${OK}`, boxSizing: 'border-box', color: OK, fontSize: 48, lineHeight: '50px', textAlign: 'center' }}>✓</span>}
          </div>
        );
      })}
    </div>
  );
};
const SmallCountdown: React.FC<{ scene: Scene }> = ({ scene }) => (
  <div style={{ position: 'absolute', left: 1600, top: 370, transform: 'scale(0.84)' }}><Countdown scene={scene} seconds={5} x={0} y={0} tick={TICK} /></div>
);

// ---------- scenes ----------
const Intro: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const stop = wf(scene, 0, 'where');
  const k = Math.min(Math.floor(f / 18), Math.floor(stop / 18));
  const up = k % 2 === 1;
  return (
    <>
      <Lamp x={480} y={200} h={600} />
      <div style={{ position: 'absolute', left: 1000, top: 250, transform: `translateY(${(up ? -14 : 14) * (f < stop ? 1 : 0)}px)` }}><Tag t="?" w={300} h={200} size={130} /></div>
      {f < stop && <svg style={{ position: 'absolute', left: 1340, top: 260 }} width={120} height={180} viewBox="0 0 34 50"><path d={up ? 'M17 46 V8 M4 21 L17 6 L30 21' : 'M17 4 V42 M4 29 L17 44 L30 29'} stroke={up ? UP : DOWN} strokeWidth={8} fill="none" strokeLinecap="round" strokeLinejoin="round" /></svg>}
      <Chip x={1000} y={500} start={wf(scene, 0, 'ninety-eight')} color={DOWN} size={76}>98 changes!</Chip>
      <Chip x={1000} y={660} start={wf(scene, 0, 'end')} color={RED} soft size={68}>Final price?</Chip>
    </>
  );
};

const Question: SceneComponent = ({ scene }) => {
  const w = (i: number, p: string, n = 0) => wf(scene, i, p, n);
  return (
    <>
      <QCard m={[w(1, 'ninety-nine'), w(1, 'ninety-eight'), w(2, 'lowers'), w(2, 'raises'), w(3, 'lowers'), w(3, 'raises'), w(4, 'last'), w(4, 'final')]} />
      <ChoiceRow x={60} y={530} pulses={[w(5, 'thirty-three'), w(5, 'forty-nine'), w(5, 'fifty'), w(5, 'sixty-six'), w(5, 'ninety-nine')]} />
      <Chip x={1440} y={530} start={w(1, 'ninety-eight')} color={DOWN} soft>98 changes</Chip>
      <Lamp x={60} y={666} h={130} />
      <Chain x={180} y={690} {...LAMP} t={[w(1, 'ninety-nine'), w(2, 'half'), w(2, 'third'), w(3, 'fourth'), w(3, 'fifth'), w(3, 'so'), w(4, 'ninety-ninth')]} />
    </>
  );
};

const Asked: SceneComponent = ({ scene }) => {
  const w = (i: number, p: string, n = 0) => wf(scene, i, p, n);
  return (
    <>
      <ShortCard w={1800} />
      <ChoiceRow x={60} y={420} />
      <Lamp x={60} y={636} h={130} />
      <Chain x={180} y={660} {...LAMP} pulse={[w(0, 'down'), w(0, 'up'), w(0, 'down', 1), w(0, 'up', 1)]} bars={w(0, 'fractions')} arcs={w(1, 'taken')} />
    </>
  );
};

const Pause: SceneComponent = ({ scene }) => (
  <>
    <ShortCard w={1300} />
    <ChoiceRow x={60} y={530} />
    <Lamp x={60} y={666} h={130} />
    <Chain x={180} y={690} {...LAMP} />
    <SmallCountdown scene={scene} />
  </>
);

/** Prices to scale: y of a price on the stage. */
const py = (p: number) => 250 + (99 - p) * 6.4;
const Sol1Start: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const w = (i: number, p: string, n = 0) => wf(scene, i, p, n);
  const nodes = [
    { x: 170, p: 99, t: '$99', s: 0 },
    { x: 500, p: 49.5, t: <Mixed n="$49" />, s: w(1, 'half', 1) },
    { x: 830, p: 66, t: '$66', s: w(2, 'sixty-six') },
    { x: 1160, p: 49.5, t: <Mixed n="$49" />, s: w(4, 'half') },
  ];
  const steps = [
    { up: false, n: 2, s: w(1, 'half') },
    { up: true, n: 3, s: w(2, 'third') },
    { up: false, n: 4, s: w(3, 'fourth') },
  ];
  const undo = ease(f, w(4, 'undid'), 14);
  const back = w(4, 'back');
  return (
    <>
      <Lamp x={90} y={350} h={270} />
      {f >= back && <div style={{ position: 'absolute', left: 500, top: py(49.5) - 5, width: 660 * ease(f, back, 24), borderTop: `8px dashed ${AMB}` }} />}
      <svg style={{ position: 'absolute', left: 0, top: 0 }} width={1920} height={1080}>
        {steps.map((s, i) => {
          const a = nodes[i], b = nodes[i + 1];
          const g = ease(f, b.s - 14, 14);
          const x1 = a.x + 112, y1 = py(a.p), x2 = b.x - 122, y2 = py(b.p);
          const L = Math.hypot(x2 - x1, y2 - y1), ux = (x2 - x1) / L, uy = (y2 - y1) / L;
          return g > 0 && (
            <g key={i} stroke={s.up ? UP : DOWN} strokeWidth={10} fill="none" strokeLinecap="round" strokeLinejoin="round" opacity={g * (i ? 1 - 0.75 * undo : 1)}>
              <path d={`M${x1} ${y1} L${x1 + (x2 - x1) * g} ${y1 + (y2 - y1) * g}`} />
              {g > 0.95 && <path d={`M${x2 - 26 * ux - 18 * uy} ${y2 - 26 * uy + 18 * ux} L${x2} ${y2} L${x2 - 26 * ux + 18 * uy} ${y2 - 26 * uy - 18 * ux}`} />}
            </g>
          );
        })}
      </svg>
      {nodes.map((n, i) => (n.s === 0 || f >= n.s) && (
        <div key={i} style={{ position: 'absolute', left: n.x - 105, top: py(n.p) - 65, transform: n.s ? `scale(${pop(f, n.s)})` : undefined, opacity: i === 2 ? 1 - 0.75 * undo : 1 }}><Tag t={n.t} w={210} h={130} size={56} color={i % 2 && f >= back ? AMB : undefined} /></div>
      ))}
      {steps.map((s, i) => f >= s.s && (
        <div key={i} style={{ position: 'absolute', left: (nodes[i].x + nodes[i + 1].x) / 2 - 72, top: 680, opacity: ease(f, s.s, 8) * (i ? 1 - 0.7 * undo : 1) }}><Step up={s.up} n={s.n} /></div>
      ))}
      <Label x={830} y={776} center size={56} color={C.muted} start={w(4, 'undid')}>undone</Label>
      <Chip x={1330} y={200} start={w(0, 'ninety-eight')} end={at(scene, 1)} color={DOWN} size={60}>98 changes</Chip>
      <Chip x={1330} y={330} start={w(0, 'try')} end={at(scene, 1)} color={UP} size={60}>Try a few</Chip>
      <Win to={w(3, 'fourth', 1)}>
        <Eq x={1330} y={180} parts={[[T`99\div2=`, w(1, 'half')], [HALF99, w(1, 'half', 1)]]} />
        <Eq x={1330} y={370} parts={[[T`${HALF99}\div3=`, w(2, 'third')], [SIXTEEN, w(2, 'half')]]} />
        <Eq x={1330} y={560} parts={[[T`${HALF99}+${SIXTEEN}=`, w(2, 'add')], [T`66`, w(2, 'sixty-six')]]} />
      </Win>
      <Label x={1330} y={220} size={56} color={UP} start={w(3, 'fourth', 1)}>raise added</Label>
      <Eq x={1690} y={180} parts={[[SIXTEEN, w(3, 'fourth', 1)]]} color={UP} />
      <Eq x={1330} y={370} parts={[[T`66\div4=`, w(3, 'fourth', 1)], [SIXTEEN, w(3, 'half')]]} />
      <Eq x={1330} y={560} parts={[[T`66-${SIXTEEN}=`, w(4, 'back')], [HALF99, w(4, 'half')]]} />
    </>
  );
};

/** The price as k equal blocks (same total width for every k): one joins, then one leaves. */
const Blocks: React.FC<{ y: number; k: number; w: number; s: number; add: number; take: number }> = ({ y, k, w: bw, s, add, take }) => {
  const f = useCurrentFrame();
  if (f < s) return null;
  const a = ease(f, add, 16), t = ease(f, take, 18);
  return (
    <div style={{ position: 'absolute', left: 440, top: y, opacity: ease(f, s, 8) }}>
      {range(k).map((i) => <div key={i} style={{ position: 'absolute', left: i * bw, width: bw - 10, height: 140, borderRadius: 18, background: '#f8b93c', border: '5px solid #d98f12', boxSizing: 'border-box' }} />)}
      <div style={{ position: 'absolute', left: k * bw + 80 * (1 - a) + 90 * t, width: bw - 10, height: 140, borderRadius: 18, background: t > 0 ? DOWN : UP, opacity: a * (1 - t) }} />
      {t > 0 && <div style={{ position: 'absolute', left: k * bw, width: bw - 10, height: 140, borderRadius: 18, border: `5px dashed ${C.muted}`, boxSizing: 'border-box', opacity: 0.6 * t }} />}
    </div>
  );
};
/** Text that switches at given frames. */
const Switch: React.FC<{ x: number; y: number; items: [string, number][] }> = ({ x, y, items }) => {
  const f = useCurrentFrame();
  const cur = [...items].reverse().find(([, s]) => f >= s);
  return cur ? <Label x={x} y={y} size={72} start={cur[1] - 20}>{cur[0]}</Label> : null;
};
const StepAt: React.FC<{ x: number; y: number; up: boolean; n: number; start: number }> = ({ x, y, up, n, start }) => {
  const f = useCurrentFrame();
  return f < start ? null : <div style={{ position: 'absolute', left: x, top: y, transform: `scale(${pop(f, start)})` }}><Step up={up} n={n} /></div>;
};
const Sol1Why: SceneComponent = ({ scene }) => {
  const w = (i: number, p: string, n = 0) => wf(scene, i, p, n);
  const swap = w(2, 'five', 1) + 62, u = w(3, 'soon'); // the "5 parts" result stays 2 s
  return (
    <>
      <Win to={swap}>
        <Label x={440} y={150} size={56} color="#b87608" start={0}>the price, in equal parts</Label>
        <Blocks y={250} k={3} w={240} s={w(0, 'picture')} add={w(0, 'add')} take={w(1, 'take')} />
        <Switch x={110} y={275} items={[['3 parts', w(0, 'three')], ['3 + 1', w(0, 'add')], ['4 parts', w(1, 'four')], ['4 − 1', w(1, 'take')], ['3 parts', w(1, 'three')]]} />
        <StepAt x={1460} y={278} up n={3} start={w(0, 'third')} />
        <StepAt x={1630} y={278} up={false} n={4} start={w(1, 'fourth')} />
        <Chip x={440} y={425} start={w(1, 'three')} color={UP} soft>back to 3 parts: undone</Chip>
        <Blocks y={565} k={5} w={144} s={w(2, 'next')} add={w(2, 'up')} take={w(2, 'down')} />
        <Switch x={110} y={590} items={[['5 parts', w(2, 'five')], ['6 parts', w(2, 'six')], ['5 parts', w(2, 'five', 1)]]} />
        <StepAt x={1460} y={593} up n={5} start={w(2, 'up')} />
        <StepAt x={1630} y={593} up={false} n={6} start={w(2, 'down')} />
        <Chip x={440} y={730} start={w(2, 'five', 1)} color={UP} soft>back to 5 parts: undone</Chip>
      </Win>
      <Win from={swap}>
        <Label x={960} y={250} center size={64} start={0}>Each raise, then the next cut:</Label>
        <Strip x={150} y={400}><Pair a={3} undo={u} /><Pair a={5} undo={u + 6} /><Pair a={7} undo={u + 12} /><Dots /><Pair a={97} undo={u + 18} /></Strip>
      </Win>
    </>
  );
};

const Sol1End: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const w = (i: number, p: string, n = 0) => wf(scene, i, p, n);
  const L2 = at(scene, 2), ans = w(4, 'fifty'), copy = w(3, 'half');
  const pairs = w(1, 'pairs'), extra = w(1, 'one');
  const lit = ease(f, w(1, 'last'), 10);
  const first = ease(f, w(0, 'first'), 10) * (1 - ease(f, at(scene, 1), 10));
  const D = 34;
  return (
    <>
      <Confetti x={1640} y={560} start={ans} seed={5} />
      <Strip x={100} y={150} gap={26}><Step up={false} n={2} glow={first} /><Pair a={3} undo={pairs} stamp={false} /><Pair a={5} undo={pairs + 6} stamp={false} /><Dots /><Pair a={97} undo={pairs + 12} stamp={false} /><Step up n={99} glow={lit} /></Strip>
      <Label x={172} y={262} center start={w(0, 'first')} color={DOWN}>first cut</Label>
      <Label x={841} y={262} center start={w(1, 'forty-eight')} color={C.muted}>48 pairs, undone</Label>
      <Label x={1524} y={262} center start={extra} color={UP}>1 extra</Label>
      <Label x={160} y={436} end={w(0, 'ninety-seven')} size={56} start={0}>98 changes in all</Label>
      <Eq x={160} y={420} end={L2} size={72} parts={[[T`98-1=97`, w(0, 'ninety-seven')]]} />
      <Label x={640} y={436} end={L2} size={56} start={w(0, 'left')}>changes after the first cut</Label>
      <Eq x={160} y={580} end={L2} size={72} parts={[[T`97=48\times2`, pairs], [T`+\,1`, extra]]} />
      <Label x={860} y={596} end={L2} size={56} start={w(1, 'last')}>the last raise has no partner</Label>
      <Win from={L2}>
        <Label x={100} y={660} end={w(3, 'add')} size={56} color={C.muted} start={0}>price just before the last raise</Label>
        <Eq x={100} y={350} parts={[[HALF99, w(2, 'forty-nine')], [T`=\dfrac{99}{2}`, w(2, 'ninety-nine')]]} />
        <Label x={450} y={386} start={w(2, 'halves')}>99 half dollars</Label>
        {f >= w(2, 'ninety-nine') && (
          <svg style={{ position: 'absolute', left: 100, top: 505 }} width={1300} height={3 * D} opacity={ease(f, w(2, 'ninety-nine'), 10)}>
            {range(99).map((i) => <circle key={i} cx={17 + (i % 33) * D} cy={17 + Math.floor(i / 33) * D} r={13} fill="#f8b93c" stroke="#d98f12" strokeWidth={3} />)}
            {f >= copy && <circle cx={17 + 32 * D + 70 * ease(f, copy, 24)} cy={17 + 2 * D} r={13} fill={UP} stroke="#078a5b" strokeWidth={3} />}
          </svg>
        )}
        <Eq x={960} y={350} parts={[[T`\dfrac{99}{2}\div99=`, w(3, 'ninety-ninth')], [T`\dfrac{1}{2}`, copy]]} />
        <Eq x={100} y={625} size={64} parts={[[T`${HALF99}+\dfrac{1}{2}=`, w(3, 'add')]]} />
        <Eq x={500} y={662} size={64} end={ans} parts={[[T`?`, w(3, 'price')]]} />
        <Eq x={500} y={662} size={64} color={OK} parts={[[T`50`, ans]]} />
        <Badge x={1640} y={560} value="$50" start={ans} />
        {f >= at(scene, 4) && <div style={fadeUp(f, at(scene, 4), 8)}><ChoiceRow x={640} y={762} greenAt={w(4, 'choice')} /></div>}
      </Win>
      <Chime start={lineEnd(scene, 4)} />
    </>
  );
};

const Sol2: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const w = (i: number, p: string, n = 0) => wf(scene, i, p, n);
  const one1 = w(1, 'one', 1), one2 = w(2, 'one'), every = w(2, 'every');
  const cancel = w(4, 'cancel');
  const cells: { up: boolean; n: number; tex: string; s: number; t: number; gone: number }[] = [
    { up: false, n: 2, tex: T`\dfrac{1}{2}`, s: w(0, 'lowering'), t: w(0, 'half', 1), gone: INF },
    { up: true, n: 3, tex: T`\dfrac{4}{3}`, s: w(0, 'raising'), t: w(0, 'thirds'), gone: one1 },
    { up: false, n: 4, tex: T`\dfrac{3}{4}`, s: w(1, 'lowering'), t: w(1, 'fourths'), gone: one1 },
    { up: true, n: 5, tex: T`\dfrac{6}{5}`, s: w(2, 'six'), t: w(2, 'fifths'), gone: one2 },
    { up: false, n: 6, tex: T`\dfrac{5}{6}`, s: w(2, 'five'), t: w(2, 'sixths'), gone: one2 },
  ];
  const last = w(3, 'ninety-nine', 1);
  return (
    <>
      <div style={{ position: 'absolute', left: 80, top: 160 }}><Tag t={'$99'} w={150} /></div>
      <Eq x={122} y={300} size={62} parts={[[T`99`, w(0, 'multiply')]]} />
      {cells.map((c, i) => (
        <div key={i} style={{ position: 'absolute', left: 280 + i * 210, top: 160, width: 170, opacity: 1 - 0.75 * ease(f, c.gone, 12) }}>
          <div style={{ opacity: ease(f, c.s, 8) }}><Step up={c.up} n={c.n} /></div>
          <div style={{ position: 'absolute', left: -14, top: 105, opacity: ease(f, c.t, 8), whiteSpace: 'nowrap' }}><Tex tex={T`\times${c.tex}`} size={62} color={C.ink} /></div>
        </div>
      ))}
      <div style={{ position: 'absolute', left: 1345, top: 172, opacity: ease(f, every, 8) * 0.6 }}><Dots /></div>
      <div style={{ position: 'absolute', left: 1450, top: 160, opacity: ease(f, w(3, 'last'), 8) }}><Step up n={99} /></div>
      <Eq x={1436} y={265} size={62} parts={[[T`\times\dfrac{100}{99}`, last]]} />
      <Chip x={960} y={560} center start={w(0, 'multiply')} end={at(scene, 1)} color={DOWN} size={64}>Turn each change into “times”</Chip>
      <Win to={w(3, 'ninety-nine')}>
        <Eq x={260} y={480} size={66} parts={[[T`\dfrac{4}{3}\times\dfrac{3}{4}`, w(1, 'four')], [T`=1`, one1]]} />
        <Eq x={1060} y={480} size={66} parts={[[T`\dfrac{6}{5}\times\dfrac{5}{6}`, w(2, 'sixths')], [T`=1`, one2]]} />
        <Chip x={960} y={710} center start={every} color={DOWN} soft size={56}>every middle pair makes 1</Chip>
      </Win>
      <Eq x={260} y={480} size={72} end={cancel + 7} parts={[[T`99`, w(3, 'ninety-nine')], [T`\times\dfrac{1}{2}`, w(3, 'half')], [T`\times\dfrac{100}{99}`, last]]} />
      <Eq x={260} y={480} size={72} parts={[[T`\cancel{99}`, cancel], [T`\times\dfrac{1}{2}`, cancel], [T`\times\dfrac{100}{\cancel{99}}`, cancel], [T`=\dfrac{100}{2}`, w(4, 'hundred')], [T`=50`, w(4, 'fifty')]]} />
      <Chip x={1300} y={530} start={w(4, 'same')} color={OK} size={60}>Same answer!</Chip>
      <Chip x={960} y={715} center start={w(5, 'long')} color={DOWN} size={56}>Long chain of fractions? Cancel neighbors</Chip>
    </>
  );
};

const TrapCard: React.FC<{ x: number; y: number; start: number; end: number; letter: string; value: string; vAt: number; children: React.ReactNode }> = ({ x, y, start, end, letter, value, vAt, children }) => {
  const f = useCurrentFrame();
  if (f < start) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: 870, height: 335, boxSizing: 'border-box', background: '#fff', border: `6px solid ${RED}`, borderRadius: 30, opacity: ease(f, start, 8) * (1 - 0.55 * ease(f, end, 10)) }}>
      <div style={{ position: 'absolute', left: 28, top: 6, fontSize: 54, fontWeight: 900, color: RED, whiteSpace: 'nowrap' }}>Choice {letter}<span style={{ opacity: ease(f, vAt, 6) }}>: {value}</span></div>
      {children}
    </div>
  );
};
const Fade: React.FC<{ s: number; children: React.ReactNode }> = ({ s, children }) => {
  const f = useCurrentFrame();
  return <div style={{ opacity: ease(f, s, 8), flexShrink: 0 }}>{children}</div>;
};
const Traps: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const w = (i: number, p: string, n = 0) => wf(scene, i, p, n);
  const L = (i: number) => at(scene, i);
  const H = <Mixed n="$49" />;
  const cut = w(3, 'cut');
  return (
    <>
      <TrapCard x={60} y={140} start={0} end={L(1)} letter="E" value="$99" vAt={w(0, 'ninety-nine')}>
        <Strip x={34} y={104} gap={26}><Step up={false} n={2} glow={ease(f, w(0, 'first'), 10)} /><Pair a={3} undo={w(0, 'canceled')} stamp={false} /><Dots /><Fade s={0}><Step up n={99} /></Fade></Strip>
        <Chip x={28} y={230} start={w(0, 'no')} color={RED} size={48} soft>first cut: no partner</Chip>
      </TrapCard>
      <TrapCard x={990} y={140} start={L(1)} end={L(2)} letter="D" value="$66" vAt={w(1, 'sixty-six')}>
        <Strip x={24} y={90} gap={10}><Tag t={'$99'} w={126} h={124} size={48} /><Step up={false} n={2} /><Tag t={H} w={180} h={124} size={48} /><Step up n={3} /><Fade s={w(1, 'sixty-six')}><Tag t={'$66'} w={126} h={124} size={48} color={RED} /></Fade></Strip>
        <Chip x={28} y={230} start={w(1, 'ninety-six')} color={RED} size={48} soft>96 more changes to go</Chip>
      </TrapCard>
      <TrapCard x={60} y={495} start={L(2)} end={L(3)} letter="B" value="$49" vAt={w(2, 'forty-nine')}>
        <Strip x={28} y={90} gap={24}><Tag t={H} w={180} h={124} size={48} /><div style={{ opacity: 1 - 0.6 * ease(f, w(2, 'skipped'), 10) }}><Step up n={99} /></div><Fade s={w(2, 'skipped')}><span style={{ fontSize: 52, fontWeight: 800, color: RED }}>skipped</span></Fade></Strip>
        <Label x={28} y={222} size={56} start={w(2, 'dropped')}><span style={{ display: 'flex', alignItems: 'center', gap: 14 }}><Mixed n="49" /><span>→ 49</span></span></Label>
        <Label x={370} y={244} start={w(2, 'half')} color={RED}>half dollar gone</Label>
      </TrapCard>
      <TrapCard x={990} y={495} start={L(3)} end={INF} letter="A" value="$33" vAt={w(3, 'thirty-three')}>
        <Strip x={24} y={84} gap={10}><Tag t={'$99'} w={126} h={124} size={48} /><Step up={false} n={2} /><Tag t={H} w={180} h={124} size={48} /><Fade s={cut}><Step up={false} bad n={3} /></Fade><Fade s={cut}><Tag t={'$33'} w={126} h={124} size={48} color={RED} /></Fade></Strip>
        <Label x={28} y={222} size={56} start={cut}><span style={{ display: 'flex', alignItems: 'center', gap: 14 }}><Mixed n="49" /><span>−</span><Mixed n="16" /><span>= 33</span></span></Label>
        <Label x={482} y={244} start={w(3, 'stopped')} color={RED}>stopped</Label>
        <Label x={420} y={10} start={cut} color={UP}>should go up ↑</Label>
      </TrapCard>
    </>
  );
};

const VarRows: React.FC<{ s?: Scene }> = ({ s }) => {
  const f = useCurrentFrame();
  const t = (i: number, p: string, n = 0) => (s ? wf(s, i, p, n) : -20);
  const y = 250;
  return (
    <>
      <Chip x={60} y={140} start={-30} color={UP} size={56}>Your turn!</Chip>
      <Label x={440} y={150} size={50} color={C.muted} start={t(1, 'new')}>Each fraction is of the newest price</Label>
      <Chair x={80} y={270} h={330} />
      <Label x={380} y={y} size={56} start={t(0, 'forty')}>A chair costs $40.</Label>
      <Label x={380} y={y + 85} size={56} start={t(0, 'up')}>First: <span style={{ color: UP }}>up</span> by 1/2 of the price</Label>
      <Label x={380} y={y + 170} size={56} start={t(1, 'down')}>Then: <span style={{ color: DOWN }}>down</span> by 1/3 of the new price,</Label>
      <Label x={380} y={y + 255} size={56} start={t(1, 'up')}><span style={{ color: UP }}>up</span> 1/4, <span style={{ opacity: ease(f, t(1, 'down', 1), 8) }}><span style={{ color: DOWN }}>down</span> 1/5, and so on</span></Label>
      <Label x={380} y={y + 340} size={56} start={t(2, 'up')}>Last: <span style={{ color: UP }}>up</span> by 1/40. Final price?</Label>
      <Chain x={160} y={725} {...CHAIR} t={s ? [t(0, 'forty'), t(0, 'half'), t(1, 'third'), t(1, 'fourth'), t(1, 'fifth'), t(1, 'so'), t(2, 'fortieth')] : []} />
    </>
  );
};
const Variant: SceneComponent = ({ scene }) => <VarRows s={scene} />;
const Pause2: SceneComponent = ({ scene }) => (<><VarRows /><SmallCountdown scene={scene} /></>);

const VarAnswer: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const w = (i: number, p: string, n = 0) => wf(scene, i, p, n);
  const ans = w(4, 'forty-one');
  const u = w(1, 'undone'), p39 = w(1, 'thirty-ninth');
  return (
    <>
      <Confetti x={1640} y={660} start={ans} seed={9} />
      <Label x={440} y={330} end={at(scene, 1)} size={56} color="#b87608" start={-20}>the chair's price, in equal parts</Label>
      <Blocks y={160} k={2} w={250} s={0} add={w(0, 'up')} take={w(0, 'down')} />
      <Switch x={110} y={185} items={[['2 parts', w(0, 'two')], ['3 parts', w(0, 'three')], ['2 parts', w(0, 'two', 1)]]} />
      <StepAt x={1290} y={188} up n={2} start={w(0, 'half')} />
      <StepAt x={1450} y={188} up={false} n={3} start={w(0, 'third')} />
      <Label x={1620} y={200} size={56} color={C.muted} start={w(0, 'undone')}>undone</Label>
      <Strip x={110} y={350} gap={26}>
        <Pair a={2} at={at(scene, 1)} undo={u} /><Pair a={4} at={w(1, 'pair')} undo={u + 8} /><Fade s={w(1, 'pair')}><Dots /></Fade><Pair a={38} at={p39} undo={p39 + 24} />
        <Fade s={w(2, 'one')}><Step up n={40} glow={ease(f, w(2, 'one'), 12)} /></Fade>
      </Strip>
      <Label x={1360} y={462} center color={UP} start={w(2, 'left')}>1 raise left</Label>
      <Label x={110} y={575} size={60} start={w(2, 'back')}>back at <b style={{ color: '#b87608' }}>$40</b></Label>
      <Label x={560} y={575} size={60} start={w(2, 'split')}>1/40 of $40:</Label>
      <Eq x={930} y={570} size={64} parts={[[T`40\div40=`, w(2, 'forty', 2)], [T`1`, w(2, 'one', 1)]]} />
      <Eq x={110} y={700} size={76} parts={[[T`40+1=`, w(3, 'add')]]} />
      <Eq x={480} y={700} size={76} end={ans} parts={[[T`?`, w(3, 'costs')]]} />
      <Eq x={480} y={700} size={76} color={OK} parts={[[T`41`, ans]]} />
      <Badge x={1640} y={660} value="$41" start={ans} />
      <Chime start={lineEnd(scene, 4)} />
    </>
  );
};

const Recap: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const w = (i: number, p: string, n = 0) => wf(scene, i, p, n);
  const u = w(0, 'undo'), ends = ease(f, w(1, 'both'), 12), off = w(2, 'lights'), L2 = at(scene, 2);
  return (
    <>
      <Win to={L2}>
        <Strip x={110} y={270} gap={26}><Step up={false} n={2} glow={ends} /><Pair a={3} undo={u} stamp={false} /><Pair a={5} undo={u + 6} stamp={false} /><Dots /><Pair a={97} undo={u + 12} stamp={false} /><Step up n={99} glow={ends} /></Strip>
        <Chip x={960} y={470} center start={w(0, 'look')} color={UP} soft size={60}>1. Find neighbors that undo each other</Chip>
        <Chip x={960} y={620} center start={w(1, 'check')} color={DOWN} soft size={60}>2. Check both ends of the chain</Chip>
      </Win>
      <Win from={L2}>
        <Lamp x={420} y={200} h={560} on={f < off} />
        <Label x={960} y={330} size={72} start={w(2, 'too')}>Too many steps?</Label>
        <Chip x={960} y={470} start={w(2, 'try')} color={UP} size={72}>Try the first few</Chip>
      </Win>
      <SignOff start={off + 14} text="Lights out, and see you soon!" />
    </>
  );
};

const SCENES: Record<string, SceneComponent> = {
  intro: Intro, question: Question, asked: Asked, try1: Pause,
  'sol1-start': Sol1Start, 'sol1-why': Sol1Why, 'sol1-end': Sol1End, sol2: Sol2,
  traps: Traps, variant: Variant, try2: Pause2, 'variant-answer': VarAnswer, recap: Recap,
};

export const Video: React.FC<{ timeline: Timeline | null }> = ({ timeline }) =>
  timeline ? <Explainer timeline={timeline} scenes={SCENES} badge="AMC 8-style · Level 4" /> : null;

// Thumbnail: the lamp, its $99 tag, zigzag arrows to a "?" tag. No answer, no other price.
export const Thumb: React.FC = () => (
  <ThumbFrame chip="AMC 8 Practice" lines={['Down, Up,', <span key="d" style={{ color: RED }}>Down...</span>]}>
    <div style={{ position: 'relative', width: 640, height: 600 }}>
      <Lamp x={10} y={130} h={440} />
      <div style={{ position: 'absolute', left: 190, top: 0, transform: 'rotate(-5deg)' }}><Tag t={'$99'} w={230} h={130} size={84} /></div>
      <svg style={{ position: 'absolute', left: 0, top: 0 }} width={640} height={600} fill="none" strokeWidth={18} strokeLinecap="round" strokeLinejoin="round">
        <path d="M345 160 L390 330 M358 306 L391 334 L412 296" stroke={DOWN} />
        <path d="M420 330 L470 215 M436 232 L471 212 L484 250" stroke={UP} />
        <path d="M500 215 L540 390 M508 366 L541 394 L562 356" stroke={DOWN} />
      </svg>
      <div style={{ position: 'absolute', left: 440, top: 420, transform: 'rotate(5deg)' }}><Tag t="?" w={190} h={150} size={110} color={RED} /></div>
    </div>
  </ThumbFrame>
);
