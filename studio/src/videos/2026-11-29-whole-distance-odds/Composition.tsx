import { Audio, Sequence, staticFile, useCurrentFrame } from 'remotion';
import { ease, fadeUp, pop, range } from '../../lib/anim';
import { Explainer, at, type Scene, type SceneComponent, type Timeline } from '../../lib/Explainer';
import { Countdown } from '../../lib/PauseCard';
import { SignOff } from '../../lib/Brand';
import { Tex } from '../../lib/Tex';
import { Confetti, Mark } from '../../lib/ui';
import { C } from '../../lib/theme';
import { ThumbFrame } from '../../lib/Thumb';
import WORDS from './words.json';

export const SLUG = '2026-11-29-whole-distance-odds';
const CHIME = staticFile(`${SLUG}/sfx/fs-541985.mp3`); // Freesound CC0, see sfx/FREESOUND-CREDITS.md
const TICK = staticFile(`${SLUG}/sfx/fs-668355.mp3`);

const T = String.raw;
const INF = 1e9;
const TEAL = C.primary;
const OK = C.green;
const PUR = C.violet;
const RED = C.red;
const INK = '#333333';
const MUT = C.muted;
const AMBER = C.amber;

type Pt = [number, number];
type G = { ox: number; oy: number; sp: number; n: number };
const gp = (g: G, c: number, r: number): Pt => [g.ox + c * g.sp, g.oy + r * g.sp];
const MAIN: G = { ox: 220, oy: 270, sp: 120, n: 5 };
const INTRO_G: G = { ox: 680, oy: 160, sp: 140, n: 5 };
const SMALL_G: G = { ox: 120, oy: 340, sp: 76, n: 5 };
const VAR_G: G = { ox: 390, oy: 250, sp: 140, n: 4 };
const VSMALL_G: G = { ox: 140, oy: 380, sp: 92, n: 4 };
const lerpG = (a: G, b: G, k: number): G => ({ ox: a.ox + (b.ox - a.ox) * k, oy: a.oy + (b.oy - a.oy) * k, sp: a.sp + (b.sp - a.sp) * k, n: a.n });

// ---------- timing: a spoken phrase's frame, proportional to its place in the line's text ----------
const norm = (s: string) => s.replace(/<[^>]*>/g, '').toLowerCase();
/** Scene-relative frame where `phrase` is spoken in line i (estimated from the text position). */
const WD = WORDS as unknown as Record<string, [string, number][]>;
const wordKey = (w: string) => w.toLowerCase().replace(/[^\w'-]/g, '');
/** Scene-relative frame of the spoken word(s) `phrase` in line i, from words.json (estimated from the WAV's pauses). */
const wd = (s: Scene, i: number, phrase: string, off = 0, nth = 0): number | null => {
  const rows = WD[`${s.id}:${i}`];
  const ph = phrase.split(/\s+/).map(wordKey).filter(Boolean);
  if (!rows || !ph.length) return null;
  let seen = 0;
  for (let k = 0; k + ph.length <= rows.length; k++) {
    if (ph.every((w, j) => rows[k + j][0] === w) && seen++ === nth) return s.lines[i].from + rows[k][1] + off;
  }
  return null;
};
const wf = (s: Scene, i: number, phrase: string, off = 0, nth = 0) => {
  const l = s.lines[i];
  const spoken = wd(s, i, phrase, off, nth);
  if (spoken !== null) return spoken;
  const t = norm(l.text);
  let from = 0;
  let idx = -1;
  for (let k = 0; k <= nth; k++) {
    idx = t.indexOf(phrase.toLowerCase(), from);
    if (idx < 0) throw new Error(`phrase "${phrase}" not in line ${i} of ${s.id}`);
    from = idx + 1;
  }
  return l.from + Math.round(l.frames * (0.02 + 0.86 * (idx / t.length))) + off;
};
/** Frame just after the last spoken word of line i (answer chimes go here). */
const lineEnd = (s: Scene, i: number) => s.lines[i].from + s.lines[i].frames - 8;

// ---------- html building blocks ----------
const W = (t: string) => <span>{t}</span>;

const Eq: React.FC<{ x: number; y: number; start: number; end?: number; tex: string; size?: number; color?: string; center?: boolean }> = ({
  x, y, start, end = INF, tex, size = 60, color = C.ink, center = false,
}) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, whiteSpace: 'nowrap', transform: `translate(${center ? '-50%' : '0'}, ${(1 - ease(f, start, 12)) * 16}px)`, opacity: ease(f, start, 10) * (1 - ease(f, end - 7, 7)) }}>
      <Tex tex={tex} size={size} color={color} />
    </div>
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
        <span key={i} style={{ display: 'inline-block', opacity: ease(f, s, 8), transform: `translateY(${(1 - ease(f, s, 10)) * 14}px)`, fontSize: size * 0.78, fontWeight: 800, color: i === parts.length - 1 && lastColor ? lastColor : C.ink }}>
          {typeof t === 'string' ? <Tex tex={t} size={size} color={i === parts.length - 1 && lastColor ? lastColor : color} /> : t}
        </span>
      ))}
    </div>
  );
};

const Chip: React.FC<{ x: number; y: number; start: number; end?: number; color: string; size?: number; center?: boolean; soft?: boolean; children: React.ReactNode }> = ({
  x, y, start, end = INF, color, size = 50, center = false, soft = false, children,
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
  x, y, start, end = INF, size = 52, color = C.ink, weight = 800, center = false, w, children,
}) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, transform: `translateX(${center ? '-50%' : '0'})`, whiteSpace: w ? 'normal' : 'nowrap', lineHeight: 1.2, fontSize: size, fontWeight: weight, color, opacity: ease(f, start, 10) * (1 - ease(f, end - 7, 7)) }}>{children}</div>
  );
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

const Badge: React.FC<{ x: number; y: number; value: string; start: number }> = ({ x, y, value, start }) => {
  const f = useCurrentFrame();
  if (f < start) return null;
  const s = pop(f, start);
  return (
    <div style={{ position: 'absolute', left: x - 120, top: y - 120, width: 240, height: 240, borderRadius: '50%', background: OK, color: '#fff', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 100, fontWeight: 900, transform: `scale(${s})`, boxShadow: '0 16px 40px rgba(33, 196, 93, 0.35)' }}>
      {value}
    </div>
  );
};
const Chime: React.FC<{ start: number }> = ({ start }) => (
  <Sequence from={start} durationInFrames={60} layout="none">
    <Audio src={CHIME} volume={0.3} />
  </Sequence>
);

const Cross: React.FC<{ x: number; y: number; start: number; size?: number }> = ({ x, y, start, size = 60 }) => {
  const f = useCurrentFrame();
  if (f < start) return null;
  return <div style={{ position: 'absolute', left: x, top: y, fontSize: size, fontWeight: 900, color: RED, transform: `scale(${pop(f, start)})`, lineHeight: 1 }}>✗</div>;
};
const Tick: React.FC<{ x: number; y: number; start: number; size?: number }> = ({ x, y, start, size = 64 }) => {
  const f = useCurrentFrame();
  if (f < start) return null;
  return <div style={{ position: 'absolute', left: x, top: y, fontSize: size, fontWeight: 900, color: OK, transform: `scale(${pop(f, start)})`, lineHeight: 1 }}>✓</div>;
};

// ---------- svg building blocks ----------
const Svg: React.FC<{ children: React.ReactNode }> = ({ children }) => (
  <svg width={1920} height={1080} viewBox="0 0 1920 1080" style={{ position: 'absolute', left: 0, top: 0 }}>{children}</svg>
);

const Dots: React.FC<{ g: G; r?: number; start?: number; style?: (c: number, r: number, f: number) => { fill?: string; r?: number } | undefined }> = ({ g, r = 14, start, style }) => {
  const f = useCurrentFrame();
  return (
    <g>
      {range(g.n).flatMap((y) =>
        range(g.n).map((x) => {
          const [cx, cy] = gp(g, x, y);
          const s = start === undefined ? 1 : pop(f, start + (y * g.n + x) * 2);
          const st = style?.(x, y, f);
          return <circle key={`${x}-${y}`} cx={cx} cy={cy} r={(st?.r ?? r) * Math.max(0, s)} fill={st?.fill ?? INK} />;
        }),
      )}
    </g>
  );
};

/** SVG group that fades in at `from` and out at `to`. */
const Gw: React.FC<{ from?: number; to?: number; children: React.ReactNode }> = ({ from = 0, to = INF, children }) => {
  const f = useCurrentFrame();
  if (f < from - 1 || f >= to) return null;
  return <g opacity={ease(f, from, 8) * (1 - ease(f, to - 8, 8))}>{children}</g>;
};

const Hot: React.FC<{ p: Pt; color: string; start: number; end?: number; r?: number }> = ({ p, color, start, end = INF, r = 22 }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  return <circle cx={p[0]} cy={p[1]} r={r * Math.min(1.1, pop(f, start))} fill={color} opacity={1 - ease(f, end - 6, 6)} />;
};

const Ring: React.FC<{ p: Pt; color: string; start: number; end?: number; r?: number; w?: number }> = ({ p, color, start, end = INF, r = 36, w = 7 }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  return <circle cx={p[0]} cy={p[1]} r={r} fill="none" stroke={color} strokeWidth={w} opacity={ease(f, start, 8) * (1 - ease(f, end - 6, 6))} />;
};

const Ln: React.FC<{ a: Pt; b: Pt; color: string; start: number; end?: number; dur?: number; w?: number; dash?: boolean; op?: number }> = ({ a, b, color, start, end = INF, dur = 14, w = 8, dash = false, op = 1 }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  const p = ease(f, start, dur);
  return (
    <line x1={a[0]} y1={a[1]} x2={a[0] + (b[0] - a[0]) * p} y2={a[1] + (b[1] - a[1]) * p} stroke={color} strokeWidth={w} strokeLinecap="round" strokeDasharray={dash ? `${w * 1.6} ${w * 1.6}` : undefined} opacity={op * (1 - ease(f, end - 6, 6))} />
  );
};

const Tx: React.FC<{ x: number; y: number; start: number; end?: number; size?: number; color?: string; anchor?: 'start' | 'middle' | 'end'; children: React.ReactNode }> = ({ x, y, start, end = INF, size = 52, color = INK, anchor = 'middle', children }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  return (
    <text x={x} y={y} fontSize={size} fontWeight={900} fill={color} textAnchor={anchor} stroke={C.bg} strokeWidth={9} paintOrder="stroke" strokeLinejoin="round" opacity={ease(f, start, 8) * (1 - ease(f, end - 6, 6))}>
      {children}
    </text>
  );
};

const Bar: React.FC<{ a: Pt; b: Pt; color: string; start: number; end?: number; thick?: number }> = ({ a, b, color, start, end = INF, thick = 60 }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  const o = ease(f, start, 10) * (1 - ease(f, end - 8, 8));
  const x = Math.min(a[0], b[0]) - thick / 2;
  const y = Math.min(a[1], b[1]) - thick / 2;
  return <rect x={x} y={y} width={Math.abs(a[0] - b[0]) + thick} height={Math.abs(a[1] - b[1]) + thick} rx={thick / 2} fill={color} fillOpacity={0.16 * o} stroke={color} strokeOpacity={0.7 * o} strokeWidth={4} />;
};

const Box: React.FC<{ a: Pt; b: Pt; color: string; start: number; end?: number; dash?: boolean; op?: number; w?: number }> = ({ a, b, color, start, end = INF, dash = true, op = 1, w = 6 }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  const o = ease(f, start, 8) * (1 - ease(f, end - 6, 6)) * op;
  return <rect x={Math.min(a[0], b[0])} y={Math.min(a[1], b[1])} width={Math.abs(a[0] - b[0])} height={Math.abs(a[1] - b[1])} fill={color} fillOpacity={0.07 * o} stroke={color} strokeWidth={w} strokeDasharray={dash ? '16 12' : undefined} opacity={o} />;
};

/** A dot swapped for a numbered circle badge. */
const NumDot: React.FC<{ p: Pt; color: string; start: number; end?: number; r?: number; size?: number; children: React.ReactNode }> = ({ p, color, start, end = INF, r = 34, size = 46, children }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  const s = Math.min(1.12, pop(f, start));
  return (
    <g opacity={1 - ease(f, end - 6, 6)}>
      <circle cx={p[0]} cy={p[1]} r={r * s} fill={color} />
      <text x={p[0]} y={p[1] + size * 0.36} fontSize={size * s} fontWeight={900} fill="#fff" textAnchor="middle">{children}</text>
    </g>
  );
};

/** Bracket "⊓" over two points on one row, with a label. */
const Bracket: React.FC<{ x0: number; x1: number; y: number; start: number; end?: number; label: string; color?: string }> = ({ x0, x1, y, start, end = INF, label, color = INK }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  const o = ease(f, start, 10) * (1 - ease(f, end - 6, 6));
  return (
    <g opacity={o}>
      <path d={`M ${x0} ${y + 16} V ${y} H ${x1} V ${y + 16}`} fill="none" stroke={color} strokeWidth={6} strokeLinecap="round" strokeLinejoin="round" />
      <text x={(x0 + x1) / 2} y={y - 16} fontSize={54} fontWeight={900} fill={color} textAnchor="middle">{label}</text>
    </g>
  );
};

// ---------- question card and the five choices ----------
const mk = (on: number, children: React.ReactNode) => (on >= INF ? <span>{children}</span> : <Mark on={on}>{children}</Mark>);
const QCard: React.FC<{ x: number; y: number; w: number; sz: number; m1?: number; m1b?: number; m2?: number; m3?: number; n?: number; variant?: boolean }> = ({ x, y, w, sz, m1 = INF, m1b = INF, m2 = INF, m3 = INF, variant = false }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, boxSizing: 'border-box', background: C.card, borderRadius: 28, padding: '18px 40px', boxShadow: '0 6px 24px rgba(30,40,80,0.08)', fontSize: sz, fontWeight: 700, lineHeight: 1.36, ...fadeUp(f, 0, 8) }}>
      {variant ? (
        <>The {mk(m1, '16 dots')} shown form a {mk(m1b, '4 by 4 array')}, with neighboring dots 1 unit apart. {mk(m2, 'Two different dots')} are picked at random. What is the probability that the distance between them is a {mk(m3, 'whole number')}?</>
      ) : (
        <>The {mk(m1, '25 dots')} shown form a {mk(m1b, 'square array')}, with neighboring dots 1 unit apart. {mk(m2, 'Two different dots')} are picked at random. What is the probability that the distance between them is a {mk(m3, 'whole number')}?</>
      )}
    </div>
  );
};

const CHOICES = [T`\dfrac{1}{3}`, T`\dfrac{26}{75}`, T`\dfrac{9}{25}`, T`\dfrac{2}{5}`, T`\dfrac{1}{2}`];
const ChoiceRow: React.FC<{ x: number; y: number; size: number; pulses?: number[]; greenAt?: number; start?: number; end?: number }> = ({ x, y, size, pulses = [], greenAt = INF, start = 0, end = INF }) => {
  const f = useCurrentFrame();
  if (f >= end) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, display: 'flex', gap: 16, alignItems: 'center', opacity: 1 - ease(f, end - 7, 7), ...fadeUp(f, start, 8) }}>
      {CHOICES.map((c, i) => {
        const p = pulses[i] === undefined ? 0 : Math.sin(Math.PI * Math.min(1, Math.max(0, (f - pulses[i]) / 26)));
        const green = i === 2 && f >= greenAt;
        const gp2 = green ? pop(f, greenAt) : 1;
        return (
          <div key={i} style={{ position: 'relative', display: 'flex', alignItems: 'center', gap: 10, background: green ? OK : C.card, color: green ? '#fff' : C.ink, border: `4px solid ${green ? OK : p > 0.05 ? PUR : 'transparent'}`, borderRadius: 18, padding: '6px 18px', fontWeight: 800, boxShadow: '0 4px 14px rgba(30,40,80,0.08)', transform: `scale(${(1 + 0.1 * p) * Math.min(1.12, gp2)})` }}>
            <span style={{ fontSize: size * 0.8, color: green ? '#fff' : MUT, fontWeight: 900 }}>{'ABCDE'[i]}</span>
            <Tex tex={c} size={size} />
            {green && <span style={{ fontSize: size * 0.9 }}>✓</span>}
          </div>
        );
      })}
    </div>
  );
};

const Pairs300: React.FC = () => (
  <div style={{ position: 'absolute', right: 60, top: 110, background: '#fff', border: `4px solid ${C.line}`, borderRadius: 999, padding: '4px 26px', fontSize: 48, fontWeight: 900, whiteSpace: 'nowrap' }}>
    300 pairs in all
  </div>
);

const PX = 900; // right panel x

// ---------- intro ----------
const Intro: SceneComponent = ({ scene }) => {
  const g = INTRO_G;
  const t1 = wf(scene, 0, 'two picked');
  const a = gp(g, 1, 2);
  const b = gp(g, 4, 0);
  return (
    <>
      <Svg>
        <Dots g={g} />
        <Hot p={a} color={TEAL} start={t1} />
        <Hot p={b} color={PUR} start={t1 + 8} />
        <Ln a={a} b={b} color={MUT} w={6} dash start={t1 + 14} dur={16} />
        <Tx x={(a[0] + b[0]) / 2} y={(a[1] + b[1]) / 2 + 22} start={t1 + 26} size={76} color={PUR}>?</Tx>
      </Svg>
      <Chip x={130} y={410} start={wf(scene, 0, 'twenty-five') + 4} color={TEAL} soft size={56}>25 dots</Chip>
      <Chip x={1330} y={410} start={t1 + 2} color={PUR} soft size={56}>2 picked</Chip>
    </>
  );
};

// ---------- question ----------
const Question: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const k = ease(f, 0, 26);
  const g = lerpG(INTRO_G, MAIN, k);
  const pulses = [wf(scene, 4, 'one over three'), wf(scene, 4, 'twenty-six over'), wf(scene, 4, 'nine over twenty-five'), wf(scene, 4, 'two over five'), wf(scene, 4, 'one over two')];
  const tRows = wf(scene, 1, 'five rows');
  const tb = wf(scene, 2, 'one unit');
  const a = gp(MAIN, 0, 0);
  const b = gp(MAIN, 1, 0);
  return (
    <>
      <Svg>
        <Dots
          g={g}
          style={(c, r, ff) => {
            const t = tRows + r * 12;
            return ff >= t && ff < t + 20 ? { fill: TEAL, r: 18 } : undefined;
          }}
        />
        <Bracket x0={a[0]} x1={b[0]} y={a[1] - 54} start={tb} label="1" />
      </Svg>
      <QCard x={880} y={150} w={980} sz={48} m1={wf(scene, 1, 'twenty-five dots')} m1b={wf(scene, 1, 'square array')} m2={wf(scene, 2, 'two different')} m3={wf(scene, 3, 'whole number')} />
      <ChoiceRow x={880} y={600} size={52} pulses={pulses} />
      <Chip x={880} y={757} start={tRows} color={TEAL} soft size={52}>25 dots = 5 rows of 5</Chip>
    </>
  );
};

// ---------- asked ----------
const Asked: SceneComponent = ({ scene }) => (
  <>
    <Svg><Dots g={MAIN} /></Svg>
    <QCard x={880} y={90} w={980} sz={48} m1={0} m1b={0} m2={0} m3={wf(scene, 0, 'whole number means')} />
    <ChoiceRow x={880} y={520} size={52} />
    <EqSplit x={880} y={670} parts={[[T`P = \text{good pairs} \div \text{all pairs}`, wf(scene, 0, 'good pairs over')]]} size={56} />
    <Chip x={880} y={745} start={wf(scene, 0, 'one, two, three')} color={TEAL} size={54}>whole: 1, 2, 3, …</Chip>
  </>
);

// ---------- try1 ----------
const Pause1: SceneComponent = ({ scene }) => (
  <>
    <Svg><Dots g={SMALL_G} r={10} /></Svg>
    <QCard x={470} y={100} w={880} sz={48} m1={0} m1b={0} m2={0} m3={0} />
    <ChoiceRow x={470} y={640} size={48} />
    <Countdown scene={scene} seconds={5} x={1600} y={590} tick={TICK} />
  </>
);

// ---------- sol1-all ----------
const Sol1All: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const a = gp(MAIN, 1, 1);
  const b = gp(MAIN, 3, 2);
  const t1 = wf(scene, 0, 'pick a dot');
  const t2 = wf(scene, 0, 'then another');
  const t3 = wf(scene, 1, 'once in each order');
  const sw = f >= t3;
  return (
    <>
      <Svg>
        <Dots g={MAIN} />
        <Ring p={a} color={sw ? PUR : TEAL} start={t1} />
        <Ring p={b} color={sw ? TEAL : PUR} start={t2} />
        <Ln a={a} b={b} color={MUT} w={5} dash start={t3 - 10} dur={10} op={0.7} />
      </Svg>
      <Label x={PX} y={230} start={wf(scene, 0, 'twenty-five choices') - 6} size={54} color={TEAL}>1st dot: 25 choices</Label>
      <Label x={PX} y={320} start={t2 + 4} size={54} color={PUR}>2nd dot: 24 choices</Label>
      <EqSplit x={PX} y={430} parts={[[T`25 \times 24 =`, wf(scene, 1, 'twenty-five times')], [T`600`, wf(scene, 1, 'six hundred')]]} />
      <Chip x={PX} y={560} start={t3} color={PUR} soft size={50}>same pair, counted twice</Chip>
      <EqSplit x={PX} y={670} parts={[[T`600 \div 2 =`, wf(scene, 2, 'six hundred over')], [T`300`, wf(scene, 2, 'three hundred')], [W('pairs'), wf(scene, 2, 'pairs in all')]]} lastColor={TEAL} />
    </>
  );
};

// ---------- sol1-rows ----------
const Sol1Rows: SceneComponent = ({ scene }) => {
  const L3 = at(scene, 2);
  const t1 = wf(scene, 0, 'gap');
  const tRows = wf(scene, 1, 'five rows');
  const tCols = wf(scene, 2, 'columns');
  const top0 = gp(MAIN, 0, 0);
  const arc = (k: number): string => {
    const p0 = gp(MAIN, 0, 0);
    const p1 = gp(MAIN, k, 0);
    const h = 14 + 16 * k;
    const y = p0[1] - 34;
    return `M ${p0[0]} ${y} Q ${(p0[0] + p1[0]) / 2} ${y - 2 * h} ${p1[0]} ${y}`;
  };
  const ks = sqTimes(scene, 0);
  const f = useCurrentFrame();
  return (
    <>
      <Svg>
        <Bar a={gp(MAIN, 0, 0)} b={gp(MAIN, 4, 0)} color={TEAL} start={2} end={L3} />
        {range(4).map((r) => <Bar key={r} a={gp(MAIN, 0, r + 1)} b={gp(MAIN, 4, r + 1)} color={TEAL} start={tRows + 6 + r * 10} end={L3} />)}
        {range(5).map((c) => <Bar key={`c${c}`} a={gp(MAIN, c, 0)} b={gp(MAIN, c, 4)} color={TEAL} start={tCols + 4 + c * 9} />)}
        <Dots g={MAIN} />
        {range(4).map((i) => {
          const k = i + 1;
          const s = ks[i];
          return f >= s ? <path key={k} d={arc(k)} fill="none" stroke={TEAL} strokeWidth={7} strokeLinecap="round" opacity={ease(f, s, 10)} /> : null;
        })}
        {range(4).map((i) => (
          <NumDot key={i} p={gp(MAIN, i + 1, 0)} color={TEAL} start={ks[i]} r={32} size={48}>{String(i + 1)}</NumDot>
        ))}
        <circle cx={top0[0]} cy={top0[1]} r={0} />
      </Svg>
      <Pairs300 />
      <Label x={PX} y={200} start={t1 - 10} size={52}>same row: distance = the gap</Label>
      <EqSplit x={PX} y={320} parts={[[T`5 \times 4 \div 2 =`, wf(scene, 1, 'five times four')], [T`10`, wf(scene, 1, 'ten pairs')]]} />
      <EqSplit x={PX} y={440} parts={[[T`5 \times 10 =`, tRows], [T`50`, wf(scene, 1, 'fifty pairs')]]} />
      <EqSplit x={PX} y={560} parts={[[T`+\ 50`, wf(scene, 2, 'fifty more')]]} />
      <EqSplit x={PX} y={680} parts={[[T`50 + 50 =`, wf(scene, 2, 'one hundred straight') - 4], [T`100`, wf(scene, 2, 'one hundred straight')], [W('straight pairs'), wf(scene, 2, 'straight pairs')]]} lastColor={TEAL} size={64} />
    </>
  );
};
/** Frames for the gap labels 1..4 in line i of sol1-rows ("from one to four"). */
function sqTimes(scene: Scene, i: number): number[] {
  const s = wf(scene, i, 'from one to four');
  return [s, s + 12, s + 24, s + 36];
}

// ---------- sol1-slants ----------
const BOXES_A: [Pt, Pt][] = [
  [gp(MAIN, 0, 0), gp(MAIN, 3, 4)],
  [gp(MAIN, 1, 0), gp(MAIN, 4, 4)],
];
const Sol1Slants: SceneComponent = ({ scene }) => {
  const L = (i: number) => at(scene, i);
  const [s0, s1, s2, s3] = [gp(MAIN, 0, 0), gp(MAIN, 2, 0), gp(MAIN, 2, 1), gp(MAIN, 3, 0)];
  void s3;
  const sq = wf(scene, 1, 'their squares');
  const sqT = [wf(scene, 1, 'one, four'), wf(scene, 1, 'four, nine'), wf(scene, 1, 'nine and'), wf(scene, 1, 'sixteen')];
  const p34 = gp(MAIN, 3, 4);
  const p00 = gp(MAIN, 0, 0);
  const p30 = gp(MAIN, 3, 0);
  const p04 = gp(MAIN, 0, 4);
  const p40 = gp(MAIN, 4, 0);
  const p43 = gp(MAIN, 4, 3);
  const p44 = gp(MAIN, 4, 4);
  const p10 = gp(MAIN, 1, 0);
  const p14 = gp(MAIN, 1, 4);
  const p03 = gp(MAIN, 0, 3);
  const p01 = gp(MAIN, 0, 1);
  const p41 = gp(MAIN, 4, 1);
  const p13 = gp(MAIN, 1, 3);
  void p13;
  // L7 diagonals one at a time
  const d7 = [wf(scene, 6, 'each box'), wf(scene, 6, 'two diagonals'), wf(scene, 6, 'each diagonal'), wf(scene, 6, 'is one pair')];
  // L8 sideways boxes
  const d8 = [wf(scene, 7, 'four across'), wf(scene, 7, 'and three down'), wf(scene, 7, 'four more'), wf(scene, 7, 'four more', 8)];
  const t6 = wf(scene, 5, 'two spots');
  return (
    <>
      <Svg>
        <Dots g={MAIN} />
        {/* L1 slanted pair, 2 across 1 down */}
        <Gw from={0} to={L(1)}>
            <Ln a={s0} b={s1} color={MUT} w={6} dash start={wf(scene, 0, 'some steps across')} dur={12} />
            <Ln a={s1} b={s2} color={MUT} w={6} dash start={wf(scene, 0, 'some steps across', 8)} dur={12} />
            <Ln a={s0} b={s2} color={PUR} w={9} start={wf(scene, 0, 'slanted pairs')} dur={14} />
            <Hot p={s0} color={PUR} start={wf(scene, 0, 'slanted pairs')} r={20} />
            <Hot p={s2} color={PUR} start={wf(scene, 0, 'slanted pairs')} r={20} />
          </Gw>
        {/* L5 triangles */}
        <Gw from={L(4)} to={L(5)}>
            <Ln a={p00} b={p30} color={PUR} w={8} dash start={L(4) + 4} dur={12} />
            <Ln a={p30} b={p34} color={PUR} w={8} dash start={L(4) + 14} dur={12} />
            <Ln a={p00} b={p34} color={PUR} w={10} start={L(4) + 24} dur={14} />
            <Tx x={(p00[0] + p30[0]) / 2} y={p00[1] - 24} start={wf(scene, 4, 'three across')} size={54} color={PUR}>3</Tx>
            <Tx x={p30[0] + 44} y={468} start={wf(scene, 4, 'four down')} size={54} color={PUR}>4</Tx>
            <Tx x={(p00[0] + p34[0]) / 2 - 8} y={(p00[1] + p34[1]) / 2 + 40} start={wf(scene, 4, 'distance five')} size={60} color={OK}>5</Tx>
            <Ln a={p00} b={p40} color={PUR} w={5} dash start={wf(scene, 4, 'or four across')} dur={12} op={0.45} />
            <Ln a={p40} b={p43} color={PUR} w={5} dash start={wf(scene, 4, 'or four across', 10)} dur={12} op={0.45} />
            <Ln a={p00} b={p43} color={PUR} w={6} start={wf(scene, 4, 'or four across', 18)} dur={12} op={0.45} />
          </Gw>
        {/* L6 box slides one step */}
        <Gw from={L(5)} to={L(6)}>
            <Box a={BOXES_A[0][0]} b={BOXES_A[0][1]} color={PUR} start={L(5) + 6} op={1} />
            <Box a={BOXES_A[1][0]} b={BOXES_A[1][1]} color={PUR} start={t6} />
            <Hot p={p00} color={PUR} start={L(5) + 6} r={16} />
            <Hot p={p34} color={PUR} start={L(5) + 6} r={16} />
            <Hot p={p10} color={PUR} start={t6} r={16} />
            <Hot p={p44} color={PUR} start={t6} r={16} />
          </Gw>
        {/* L7 two boxes, four diagonals */}
        <Gw from={L(6)} to={L(7)}>
            <Box a={BOXES_A[0][0]} b={BOXES_A[0][1]} color={PUR} start={L(6)} op={0.55} />
            <Box a={BOXES_A[1][0]} b={BOXES_A[1][1]} color={PUR} start={L(6)} op={0.55} />
            <Ln a={p00} b={p34} color={PUR} w={8} start={d7[0]} />
            <Ln a={p30} b={p04} color={PUR} w={8} start={d7[1]} />
            <Ln a={p10} b={p44} color={PUR} op={0.6} w={8} start={d7[2]} />
            <Ln a={p40} b={p14} color={PUR} op={0.6} w={8} start={d7[3]} />
          </Gw>
        {/* L8 sideways boxes, four more diagonals */}
        <Gw from={L(7)} to={INF}>
            <Box a={gp(MAIN, 0, 0)} b={p43} color={PUR} start={L(7) + 2} op={0.55} />
            <Box a={p01} b={p44} color={PUR} start={L(7) + 2} op={0.55} />
            <Ln a={p00} b={p43} color={PUR} w={8} start={d8[0]} />
            <Ln a={p40} b={p03} color={PUR} w={8} start={d8[1]} />
            <Ln a={p01} b={p44} color={PUR} op={0.6} w={8} start={d8[2]} />
            <Ln a={p41} b={p04} color={PUR} op={0.6} w={8} start={d8[3]} />
          </Gw>
      </Svg>
      <Pairs300 />
      {/* L1-L3 panel */}
      <Win from={0} to={L(3)}>
        <Label x={PX} y={200} start={wf(scene, 0, 'long side')} size={52} color={PUR}>the long side of a right triangle</Label>
        <Label x={PX} y={280} start={wf(scene, 1, 'across and down')} size={52}>across: 1 to 4</Label>
        <Label x={PX} y={360} start={wf(scene, 1, 'down can') - 2} size={52}>down: 1 to 4</Label>
        {[1, 4, 9, 16].map((v, i) => (
          <Chip key={v} x={PX + i * 150} y={450} start={Math.max(sq, sqT[i])} color={TEAL} soft size={56}>{String(v)}</Chip>
        ))}
        <Eq x={PX} y={570} start={wf(scene, 2, 'distance squared')} tex={T`\text{distance}^2 = \text{across}^2 + \text{down}^2`} size={56} />
        <Chip x={PX} y={700} start={wf(scene, 2, 'perfect square')} color={PUR} size={52}>must be a perfect square</Chip>
      </Win>
      {/* L4 */}
      <Win from={L(3)} to={L(4)}>
        <EqSplit x={PX} y={250} parts={[[T`1 + 1 =`, wf(scene, 3, 'one plus one')], [T`2`, wf(scene, 3, 'is two')]]} size={68} />
        <Cross x={PX + 400} y={250} start={wf(scene, 3, 'not a square')} size={70} />
        <Label x={PX + 490} y={262} start={wf(scene, 3, 'not a square')} size={50} color={RED}>not a square</Label>
        {['1+4', '1+9', '1+16', '4+4', '4+9', '4+16', '9+9', '16+16'].map((sm, i) => {
          const cxx = PX + (i % 3) * 320;
          const cyy = 360 + Math.floor(i / 3) * 90;
          const st = wf(scene, 3, 'keep trying') + i * 6;
          return (
            <div key={sm}>
              <EqSplit x={cxx} y={cyy} parts={[[sm.replace('+', ' + '), st]]} size={60} />
              <Cross x={cxx + (sm.length >= 5 ? 290 : sm.length === 4 ? 250 : 200)} y={cyy + 8} start={st + 6} size={54} />
            </div>
          );
        })}
        <EqSplit x={PX} y={650} parts={[[T`9 + 16 =`, wf(scene, 3, 'nine plus sixteen')], [T`25`, wf(scene, 3, 'twenty-five')]]} size={80} lastColor={OK} />
        <Tick x={PX + 560} y={650} start={wf(scene, 3, 'twenty-five')} size={90} />
      </Win>
      {/* L5-L6 panel */}
      <Win from={L(4)} to={L(5)}>
        <Chip x={PX} y={300} start={wf(scene, 4, 'distance five')} color={OK} size={60}>distance 5</Chip>
        <Label x={PX} y={200} start={L(4) + 6} size={52} color={PUR}>3 across, 4 down</Label>
      </Win>
      <Win from={L(5)} to={L(6)}>
        <Chip x={PX} y={250} start={t6} color={PUR} size={60}>× 2 across</Chip>
        <Chip x={PX} y={370} start={wf(scene, 5, 'one spot')} color={PUR} soft size={60}>× 1 down</Chip>
      </Win>
      {/* L7 counter */}
      <Win from={L(6)} to={INF}>
        <EqSplit x={PX} y={250} parts={[[W('2 boxes ×'), wf(scene, 6, 'two boxes')], [W('2 ='), wf(scene, 6, 'two boxes') + 8], [T`4`, wf(scene, 6, 'four pairs')], [W('pairs'), wf(scene, 6, 'four pairs')]]} size={60} lastColor={PUR} />
      </Win>
      <Win from={L(7)} to={INF}>
        <Chip x={PX} y={400} start={wf(scene, 7, 'four more')} color={TEAL} size={60}>+ 4</Chip>
        <EqSplit x={PX} y={540} parts={[[T`4 + 4 =`, wf(scene, 7, 'four more', 6)], [T`8`, wf(scene, 7, 'eight')], [W('slanted pairs'), wf(scene, 7, 'slanted pairs')]]} size={72} lastColor={PUR} />
      </Win>
    </>
  );
};

// ---------- sol1-answer ----------
const Sol1Answer: SceneComponent = ({ scene }) => {
  const L3 = at(scene, 2);
  const end = lineEnd(scene, 2);
  return (
    <>
      <Svg><Dots g={MAIN} /></Svg>
      <Pairs300 />
      <EqSplit x={PX} y={205} parts={[[T`100 + 8 =`, wf(scene, 0, 'one hundred plus')], [T`108`, wf(scene, 0, 'one hundred eight')], [W('good pairs'), wf(scene, 0, 'good pairs')]]} size={60} lastColor={TEAL} />
      <Eq x={PX} y={315} start={wf(scene, 0, 'out of three')} tex={T`\dfrac{108}{300}`} size={64} />
      <Eq x={PX} y={505} start={wf(scene, 1, 'twelve')} tex={T`\dfrac{108 \,\textcolor{#7b61ff}{\div 12}}{300 \,\textcolor{#7b61ff}{\div 12}}`} size={62} />
      <Eq x={PX + 480} y={520} start={L3 + 8} tex={T`= \dfrac{9}{25}`} size={70} color={OK} />
      <ChoiceRow x={PX} y={690} size={52} greenAt={end} />
      <Confetti x={1640} y={380} start={end} seed={29} />
      <Badge x={1640} y={380} value="9/25" start={end} />
      <Chime start={end} />
    </>
  );
};

// ---------- sol2 ----------
const CORNERS: [number, number][] = [[0, 0], [4, 0], [0, 4], [4, 4]];
const BESIDE: { p: [number, number]; q: [number, number] }[] = [
  { p: [1, 0], q: [4, 4] }, { p: [0, 1], q: [4, 4] }, { p: [3, 0], q: [0, 4] }, { p: [4, 1], q: [0, 4] },
  { p: [0, 3], q: [4, 0] }, { p: [1, 4], q: [4, 0] }, { p: [4, 3], q: [0, 0] }, { p: [3, 4], q: [0, 0] },
];
const Sol2: SceneComponent = ({ scene }) => {
  const L = (i: number) => at(scene, i);
  const mid = gp(MAIN, 2, 2);
  const t1 = wf(scene, 0, 'stand on each dot');
  const tRow = wf(scene, 0, 'four in its row');
  const tCol = wf(scene, 0, 'four in its column');
  const tw = wf(scene, 1, 'eight for every');
  const t3 = wf(scene, 2, 'each corner');
  const tb = wf(scene, 2, 'beside a corner');
  return (
    <>
      <Svg>
        <Dots g={MAIN} />
        {/* L1: row and column of the centre dot */}
        <Gw from={0} to={L(1) + 6}>
          <Ln a={gp(MAIN, 0, 2)} b={gp(MAIN, 4, 2)} color={TEAL} w={7} start={tRow} dur={14} />
          <Ln a={gp(MAIN, 2, 0)} b={gp(MAIN, 2, 4)} color={TEAL} w={7} start={tCol} dur={14} />
          {[0, 1, 3, 4].map((c) => <Hot key={`r${c}`} p={gp(MAIN, c, 2)} color={TEAL} start={tRow + c * 3} r={19} />)}
          {[0, 1, 3, 4].map((r) => <Hot key={`c${r}`} p={gp(MAIN, 2, r)} color={TEAL} start={tCol + r * 3} r={19} />)}
          <Hot p={mid} color={AMBER} start={t1} r={23} />
        </Gw>
        {/* L2: an 8 on every dot (a wave across the grid) */}
        {range(5).flatMap((r) => range(5).map((c) => (
          <NumDot key={`b${c}-${r}`} p={gp(MAIN, c, r)} color={TEAL} start={tw + (c + r) * 3} end={t3} r={34} size={48}>8</NumDot>
        )))}
        {/* corner 0 partners */}
        <Ln a={gp(MAIN, 0, 0)} b={gp(MAIN, 3, 4)} color={PUR} w={8} start={t3 + 4} end={t3 + 70} />
        <Ln a={gp(MAIN, 0, 0)} b={gp(MAIN, 4, 3)} color={PUR} w={8} start={t3 + 12} end={t3 + 70} />
        {CORNERS.map(([c, r], i) => (
          <NumDot key={`k${i}`} p={gp(MAIN, c, r)} color={PUR} start={t3 + 8 + i * 12} r={36} size={44}>+2</NumDot>
        ))}
        {BESIDE.map(({ p, q }, i) => (
          <g key={`bs${i}`}>
            <Ln a={gp(MAIN, p[0], p[1])} b={gp(MAIN, q[0], q[1])} color={PUR} w={7} start={tb + 4 + i * 7} end={tb + 4 + i * 7 + 16} dur={8} op={0.8} />
            <NumDot p={gp(MAIN, p[0], p[1])} color={PUR} start={tb + 4 + i * 7} r={33} size={42}>+1</NumDot>
          </g>
        ))}
      </Svg>
      <Win from={0} to={L(2)}>
        <Label x={PX} y={230} start={tRow} size={54} color={TEAL}>row: 4 partners</Label>
        <Label x={PX} y={320} start={tCol} size={54} color={TEAL}>column: 4 partners</Label>
        <EqSplit x={PX} y={460} parts={[[T`25 \times 8 =`, wf(scene, 1, 'twenty-five dots')], [T`200`, wf(scene, 1, 'two hundred')]]} />
      </Win>
      <Win from={L(2)} to={L(4)}>
        <Label x={PX} y={230} start={wf(scene, 2, 'each corner') } size={54} color={PUR}>corner: 2 slanted partners</Label>
        <Label x={PX} y={320} start={tb} size={54} color={PUR}>beside a corner: 1 each</Label>
      </Win>
      <Win from={L(3)} to={L(4)}>
        <EqSplit x={PX} y={470} parts={[[T`4 \times 2`, wf(scene, 3, 'four corners')], [T`+\ 8 \times 1`, wf(scene, 3, 'plus eight')], [T`= 16`, wf(scene, 3, 'is sixteen')]]} />
        <EqSplit x={PX} y={600} parts={[[T`200 + 16 =`, wf(scene, 3, 'two hundred plus')], [T`216`, wf(scene, 3, 'two hundred sixteen')]]} lastColor={PUR} />
      </Win>
      <Win from={L(4)} to={INF}>
        <Label x={PX} y={230} start={L(4) + 6} size={48} color={MUT}>every pair counted from both ends</Label>
        <EqSplit x={PX} y={340} parts={[[T`\dfrac{216}{600}`, wf(scene, 4, 'six hundred')], [T`= \dfrac{9}{25}`, wf(scene, 4, 'nine over')]]} size={72} />
        <Label x={PX} y={540} start={wf(scene, 4, 'six hundred')} size={50} color={C.ink}>ordered picks: 25 × 24 = 600</Label>
      </Win>
      <Label x={PX} y={650} start={wf(scene, 5, 'when would')} size={48} color="#fff" w={940} weight={900}>
        <div style={{ background: TEAL, borderRadius: 40, padding: '14px 36px' }}>When to use it: when pairs are easier to see from a single dot</div>
      </Label>
    </>
  );
};

// ---------- traps ----------
const TCARD = { x: 900, y: 170, w: 960, h: 640 };
const TrapHead: React.FC<{ from: number; to: number; letter: string; tex: string }> = ({ from, to, letter, tex }) => (
  <>
    <Card x={TCARD.x} y={TCARD.y} w={TCARD.w} h={TCARD.h} start={from} end={to} />
    <Win from={from} to={to}>
      <div style={{ position: 'absolute', left: TCARD.x + 40, top: TCARD.y + 24, display: 'flex', alignItems: 'center', gap: 24 }}>
        <div style={{ background: RED, color: '#fff', borderRadius: 999, padding: '4px 30px', fontSize: 60, fontWeight: 900 }}>{letter}</div>
        <Tex tex={tex} size={56} color={RED} />
      </div>
    </Win>
  </>
);
const SLANTS: [[number, number], [number, number]][] = [
  [[0, 0], [3, 4]], [[3, 0], [0, 4]], [[1, 0], [4, 4]], [[4, 0], [1, 4]],
  [[0, 0], [4, 3]], [[4, 0], [0, 3]], [[0, 1], [4, 4]], [[4, 1], [0, 4]],
];
const Traps: SceneComponent = ({ scene }) => {
  const L = (i: number) => at(scene, i);
  const f = useCurrentFrame();
  const cx = TCARD.x + 50;
  // E bars
  const BW = 840;
  const eBar = (() => {
    const t = ease(f, wf(scene, 7, 'one hundred eight') - 4, 24);
    const whole = BW * (0.5 + (108 / 300 - 0.5) * t);
    return whole;
  })();
  return (
    <>
      <Svg>
        <Dots g={MAIN} />
        {/* A / D: straight pairs (rows and columns) */}
        {range(5).map((r) => <Ln key={`ar${r}`} a={gp(MAIN, 0, r)} b={gp(MAIN, 4, r)} color={TEAL} w={6} start={L(0) + 4 + r * 5} end={L(2)} op={0.55} />)}
        {range(5).map((c) => <Ln key={`ac${c}`} a={gp(MAIN, c, 0)} b={gp(MAIN, c, 4)} color={TEAL} w={6} start={L(0) + 6 + c * 5} end={L(2)} op={0.55} />)}
        {SLANTS.map(([p, q], i) => (
          <Ln key={`as${i}`} a={gp(MAIN, p[0], p[1])} b={gp(MAIN, q[0], q[1])} color={PUR} w={7} start={wf(scene, 1, 'slanted') + i * 6} end={L(2)} dur={10} />
        ))}
        {/* B: one diagonal per box, then the forgotten one */}
        {[SLANTS[0], SLANTS[2], SLANTS[4], SLANTS[6]].map(([p, q], i) => (
          <Ln key={`bs${i}`} a={gp(MAIN, p[0], p[1])} b={gp(MAIN, q[0], q[1])} color={PUR} w={7} start={L(2) + 10 + i * 8} end={L(3)} dur={10} />
        ))}
        <Box a={gp(MAIN, 0, 0)} b={gp(MAIN, 3, 4)} color={PUR} start={L(3)} end={L(4)} />
        <Ln a={gp(MAIN, 0, 0)} b={gp(MAIN, 3, 4)} color={PUR} w={8} start={L(3)} end={L(4)} dur={6} />
        <Ln a={gp(MAIN, 3, 0)} b={gp(MAIN, 0, 4)} color={OK} w={9} start={wf(scene, 3, 'forget a diagonal')} end={L(4)} />
        <Tx x={gp(MAIN, 1, 4)[0] + 180} y={gp(MAIN, 1, 4)[1] + 76} start={wf(scene, 3, 'forget a diagonal')} end={L(4)} size={52} color={OK}>forgot me!</Tx>
        {/* D: long diagonals, diagonal neighbours */}
        {range(5).map((r) => <Ln key={`dr${r}`} a={gp(MAIN, 0, r)} b={gp(MAIN, 4, r)} color={TEAL} w={6} start={L(4) + 4 + r * 5} end={L(5)} op={0.55} />)}
        {range(5).map((c) => <Ln key={`dc${c}`} a={gp(MAIN, c, 0)} b={gp(MAIN, c, 4)} color={TEAL} w={6} start={L(4) + 6 + c * 5} end={L(5)} op={0.55} />)}
        <Ln a={gp(MAIN, 0, 0)} b={gp(MAIN, 4, 4)} color={RED} w={9} start={L(5) + 6} end={L(6)} />
        <Ln a={gp(MAIN, 4, 0)} b={gp(MAIN, 0, 4)} color={RED} w={9} start={L(5) + 16} end={L(6)} />
        <Ln a={gp(MAIN, 3, 3)} b={gp(MAIN, 4, 4)} color={AMBER} w={14} start={wf(scene, 5, 'diagonal neighbors')} end={L(6)} />
        <Ln a={[gp(MAIN, 3, 3)[0] + 30, gp(MAIN, 3, 3)[1] + 30]} b={[gp(MAIN, 4, 4)[0] + 55, gp(MAIN, 4, 4)[1] - 5]} color={AMBER} w={4} start={wf(scene, 5, 'diagonal neighbors')} end={L(6)} dur={8} op={0.6} />
        <Tx x={gp(MAIN, 4, 4)[0] + 110} y={gp(MAIN, 4, 4)[1] - 5} start={wf(scene, 5, 'root two')} end={L(6)} size={60} color={RED}>√2</Tx>
      </Svg>
      {/* A */}
      <TrapHead from={0} to={L(2)} letter="A" tex={T`\dfrac{1}{3}`} />
      <Win from={0} to={L(2)}>
        <EqSplit x={cx} y={372} parts={[[T`\dfrac{100}{300} =`, wf(scene, 0, 'one hundred out')], [T`\dfrac{1}{3}`, wf(scene, 0, 'one over three')]]} size={70} />
        <Label x={cx} y={552} start={wf(scene, 0, 'rows and columns')} size={52} color={TEAL}>rows and columns only</Label>
        <Chip x={cx} y={660} start={wf(scene, 1, 'whole too')} color={PUR} size={52}>3-4-5 slants: whole too!</Chip>
      </Win>
      {/* B */}
      <TrapHead from={L(2)} to={L(4)} letter="B" tex={T`\dfrac{26}{75}`} />
      <Win from={L(2)} to={L(4)}>
        <EqSplit x={cx} y={372} parts={[[T`\dfrac{104}{300} =`, wf(scene, 2, 'one hundred four')], [T`\dfrac{26}{75}`, wf(scene, 2, 'twenty-six over')]]} size={70} />
        <Label x={cx} y={552} start={wf(scene, 2, 'only one diagonal')} size={52} color={PUR}>only 1 diagonal per box</Label>
      </Win>
      <Win from={L(3)} to={L(4)}>
        <EqSplit x={cx} y={660} parts={[[T`4 \text{ instead of}`, wf(scene, 3, 'four slanted')], [T`8`, wf(scene, 3, 'eight')]]} size={64} color={RED} />
      </Win>
      {/* D */}
      <TrapHead from={L(4)} to={L(6)} letter="D" tex={T`\dfrac{2}{5}`} />
      <Win from={L(4)} to={L(6)}>
        <EqSplit x={cx} y={372} parts={[[T`\dfrac{120}{300} =`, wf(scene, 4, 'one hundred twenty')], [T`\dfrac{2}{5}`, wf(scene, 4, 'two over five')]]} size={70} />
        <Label x={cx} y={552} start={wf(scene, 4, 'two long diagonals')} size={52} color={RED}>2 long diagonals like rows</Label>
      </Win>
      <Win from={L(5)} to={L(6)}>
        <EqSplit x={cx} y={620} parts={[[T`2 \times 10 =`, wf(scene, 5, 'ten pairs each')], [T`20`, wf(scene, 5, 'makes twenty')]]} size={64} />
        <Chip x={cx} y={705} start={wf(scene, 5, 'not whole')} color={RED} soft size={50}>√2 apart: not whole</Chip>
      </Win>
      {/* E */}
      <TrapHead from={L(6)} to={INF} letter="E" tex={T`\dfrac{1}{2}`} />
      <Win from={L(6)} to={INF}>
        <div style={{ position: 'absolute', left: cx, top: 380, width: eBar, height: 110, boxSizing: 'border-box', background: TEAL, borderRadius: '24px 0 0 24px', display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#fff', fontSize: 50, fontWeight: 900, opacity: ease(f, wf(scene, 6, 'whole or'), 8) }}>whole</div>
        <div style={{ position: 'absolute', left: cx + eBar, top: 380, width: BW - eBar, height: 110, boxSizing: 'border-box', background: '#cfd4e2', borderRadius: '0 24px 24px 0', display: 'flex', alignItems: 'center', justifyContent: 'center', color: C.ink, fontSize: 50, fontWeight: 900, opacity: ease(f, wf(scene, 6, 'whole or'), 8) }}>{f < wf(scene, 7, 'one hundred eight') ? 'not whole' : ''}</div>
        <Chip x={cx + BW / 2} y={540} center start={wf(scene, 6, 'even split')} end={wf(scene, 7, 'half of')} color={RED} soft size={56}>even split?</Chip>
        <Label x={cx + BW / 2} y={296} center start={wf(scene, 7, 'half of three')} size={52} color={C.ink}>300 pairs</Label>
        <div style={{ position: 'absolute', left: cx + BW / 2 - 3, top: 362, width: 6, height: 146, background: C.ink, opacity: ease(f, wf(scene, 7, 'half of three'), 8) }} />
        <Label x={cx + BW / 2} y={540} center start={wf(scene, 7, 'one hundred fifty')} size={54} color={C.ink}>half = 150</Label>
        <Label x={cx + 20} y={650} start={wf(scene, 7, 'one hundred eight') + 6} size={60} color={TEAL}>108</Label>
        <div style={{ position: 'absolute', left: cx + 700, top: 600, opacity: ease(f, wf(scene, 7, 'equally likely'), 8) }}>
          <Tex tex={T`\dfrac{1}{2}`} size={60} color={MUT} />
          <div style={{ position: 'absolute', left: -12, top: 95, width: 110 * ease(f, wf(scene, 7, 'equally likely') + 4, 10), height: 9, background: RED, borderRadius: 5, transform: 'rotate(-55deg)', transformOrigin: '0 50%' }} />
        </div>
      </Win>
    </>
  );
};

// ---------- variant ----------
const VarQ: React.FC<{ x: number; y: number; w: number; sz: number; m3?: number; m2?: number }> = ({ x, y, w, sz, m3, m2 }) => (
  <QCard x={x} y={y} w={w} sz={sz} variant m1={0} m1b={0} m2={m2 ?? 0} m3={m3 ?? 0} />
);
const Variant: SceneComponent = ({ scene }) => {
  const g = VAR_G;
  const a = gp(g, 0, 0);
  const b = gp(g, 1, 0);
  const t1 = wf(scene, 0, 'sixteen dots');
  return (
    <>
      <Svg>
        <Dots g={g} start={t1} />
        <Bracket x0={a[0]} x1={b[0]} y={a[1] - 54} start={wf(scene, 0, 'one unit')} label="1" />
      </Svg>
      <VarQ x={1000} y={150} w={860} sz={48} m3={wf(scene, 1, 'whole number')} m2={wf(scene, 1, 'two different')} />
      <Chip x={440} y={740} start={t1 + 10} color={TEAL} soft size={52}>4 × 4 = 16 dots</Chip>
      <Chip x={1000} y={680} start={wf(scene, 1, 'two different')} color={PUR} soft size={52}>pick 2 dots</Chip>
    </>
  );
};

const Pause2: SceneComponent = ({ scene }) => (
  <>
    <Svg><Dots g={VSMALL_G} r={10} /></Svg>
    <Chip x={140} y={130} start={0} color={TEAL} size={50}>Your turn!</Chip>
    <VarQ x={470} y={110} w={880} sz={48} m3={0} m2={0} />
    <Countdown scene={scene} seconds={5} x={1600} y={590} tick={TICK} />
  </>
);

// ---------- variant-answer ----------
const SUMS = [T`1 + 1`, T`1 + 4`, T`1 + 9`, T`4 + 4`, T`4 + 9`, T`9 + 9`];
const VarAnswer: SceneComponent = ({ scene }) => {
  const L = (i: number) => at(scene, i);
  const g = VAR_G;
  const PXV = 920;
  const end = lineEnd(scene, 4);
  const tRows = wf(scene, 1, 'each row');
  const tCols = wf(scene, 1, 'columns');
  const tSum = wf(scene, 2, 'adds to a square');
  return (
    <>
      <Svg>
        {range(4).map((r) => <Bar key={`r${r}`} a={gp(g, 0, r)} b={gp(g, 3, r)} color={TEAL} start={tRows + 4 + r * 10} end={tCols} thick={56} />)}
        {range(4).map((c) => <Bar key={`c${c}`} a={gp(g, c, 0)} b={gp(g, c, 3)} color={TEAL} start={tCols + 4 + c * 9} end={L(2)} thick={56} />)}
        <Dots g={g} />
      </Svg>
      <Win from={0} to={L(2)}>
        <EqSplit x={PXV} y={200} parts={[[T`16 \times 15 \div 2 =`, wf(scene, 0, 'sixteen times')], [T`120`, wf(scene, 0, 'one hundred twenty')], [W('pairs'), wf(scene, 0, 'pairs')]]} size={60} lastColor={TEAL} />
        <EqSplit x={PXV} y={340} parts={[[T`4 \times 3 \div 2 =`, wf(scene, 1, 'four times three')], [T`6`, wf(scene, 1, 'six pairs')]]} size={60} />
        <EqSplit x={PXV} y={460} parts={[[T`4 \times 6 =`, wf(scene, 1, 'four rows')], [T`24`, wf(scene, 1, 'twenty-four.')]]} size={60} />
        <EqSplit x={PXV} y={580} parts={[[T`+\ 24`, wf(scene, 1, 'twenty-four more')]]} size={60} />
      </Win>
      <Win from={L(2)} to={L(3)}>
        <Label x={PXV} y={190} start={wf(scene, 2, 'every gap')} size={54}>gaps are at most 3</Label>
        {[1, 4, 9].map((v, i) => (
          <Chip key={v} x={PXV + i * 150} y={285} start={wf(scene, 2, 'one, four, nine') + i * 10} color={TEAL} soft size={56}>{String(v)}</Chip>
        ))}
        {SUMS.map((s, i) => {
          const cxx = PXV + (i % 3) * 320;
          const cyy = 410 + Math.floor(i / 3) * 120;
          const st = tSum + i * 7;
          return (
            <div key={i}>
              <EqSplit x={cxx} y={cyy} parts={[[s, st]]} size={60} />
              <Cross x={cxx + 190} y={cyy + 12} start={st + 6} size={64} />
            </div>
          );
        })}
        <Chip x={PXV} y={680} start={wf(scene, 2, 'no slants')} color={OK} size={58}>no slants</Chip>
      </Win>
      <Win from={L(3)} to={INF}>
        <EqSplit x={PXV} y={210} parts={[[T`24 + 24 =`, wf(scene, 3, 'forty-eight') - 8], [T`48`, wf(scene, 3, 'forty-eight')], [W('good pairs'), wf(scene, 3, 'good pairs')]]} size={64} lastColor={TEAL} />
        <Eq x={PXV} y={350} start={wf(scene, 3, 'one hundred twenty')} tex={T`\dfrac{48}{120}`} size={76} />
      </Win>
      <Win from={L(4)} to={INF}>
        <Eq x={PXV + 230} y={370} start={L(4) + 6} tex={T`= \dfrac{2}{5}`} size={84} color={OK} />
        <Confetti x={1620} y={620} start={end} seed={47} />
        <Badge x={1620} y={620} value="2/5" start={end} />
      </Win>
      <Chime start={end} />
    </>
  );
};

// ---------- recap ----------
const Recap: SceneComponent = ({ scene }) => {
  const L2 = at(scene, 1);
  const L3 = at(scene, 2);
  const f = useCurrentFrame();
  const t1 = wf(scene, 0, 'slants need');
  return (
    <>
      <Win from={0} to={L2}>
        <Card x={140} y={200} w={1640} h={470} start={0} color={TEAL} />
        <Label x={200} y={250} start={wf(scene, 0, 'straight pairs')} size={64} color={TEAL} weight={900}>Straight pairs: always whole</Label>
        <Label x={200} y={370} start={t1} size={60} color={PUR} weight={900} w={980}>Slants: need a whole-number right triangle, like 3-4-5</Label>
        <Svg>
          <g opacity={ease(f, wf(scene, 0, 'like three'), 10)}>
            <path d="M 1380 600 L 1620 600 L 1620 420 Z" fill={PUR} fillOpacity={0.12} stroke={PUR} strokeWidth={8} strokeLinejoin="round" />
            <Tx x={1500} y={650} start={0} size={56} color={PUR}>4</Tx>
            <Tx x={1672} y={525} start={0} size={56} color={PUR}>3</Tx>
            <Tx x={1470} y={490} start={0} size={60} color={OK}>5</Tx>
          </g>
        </Svg>
      </Win>
      <Win from={L2} to={L3 + 400}>
        <Card x={240} y={240} w={1440} h={300} start={L2} color={PUR} />
        <Label x={960} y={320} center start={wf(scene, 1, 'count both')} size={74} weight={900}>Count both kinds</Label>
        <Label x={960} y={430} center start={wf(scene, 1, 'divide by all')} size={64} weight={800} color={TEAL}>÷ all the pairs</Label>
      </Win>
      <SignOff start={at(scene, 2, 0.1)} text="Go hunting for 3-4-5 triangles!" />
    </>
  );
};

const SCENES: Record<string, SceneComponent> = {
  intro: Intro,
  question: Question,
  asked: Asked,
  try1: Pause1,
  'sol1-all': Sol1All,
  'sol1-rows': Sol1Rows,
  'sol1-slants': Sol1Slants,
  'sol1-answer': Sol1Answer,
  sol2: Sol2,
  traps: Traps,
  variant: Variant,
  try2: Pause2,
  'variant-answer': VarAnswer,
  recap: Recap,
};

export const Video: React.FC<{ timeline: Timeline | null }> = ({ timeline }) =>
  timeline ? <Explainer timeline={timeline} scenes={SCENES} badge="AMC 8-style · Level 5" /> : null;

// YouTube thumbnail (`<slug>-thumb`, poster.jpg): the 5x5 grid, two dots ringed with a dashed connector and a "?". No answer, no choices.
export const Thumb: React.FC = () => {
  const g: G = { ox: 110, oy: 60, sp: 110, n: 5 };
  const a = gp(g, 0, 3);
  const b = gp(g, 4, 1);
  return (
    <ThumbFrame chip="AMC 8 Practice" lines={['What Are', <span key="u">the <span style={{ color: RED }}>Odds?</span></span>]}>
      <svg width={660} height={560} viewBox="0 0 660 560">
        {range(5).flatMap((r) => range(5).map((c) => {
          const [x, y] = gp(g, c, r);
          return <circle key={`${c}-${r}`} cx={x} cy={y} r={15} fill={INK} />;
        }))}
        <line x1={a[0]} y1={a[1]} x2={b[0]} y2={b[1]} stroke={MUT} strokeWidth={7} strokeDasharray="14 12" strokeLinecap="round" />
        <circle cx={a[0]} cy={a[1]} r={28} fill={TEAL} />
        <circle cx={b[0]} cy={b[1]} r={28} fill={PUR} />
        <text x={385} y={235} fontSize={110} fontWeight={900} fill={PUR} textAnchor="middle" stroke={C.bg} strokeWidth={14} paintOrder="stroke">?</text>
      </svg>
    </ThumbFrame>
  );
};

export type { Scene };
