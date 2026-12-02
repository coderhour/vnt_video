import { Audio, Sequence, staticFile, useCurrentFrame } from 'remotion';
import { ease, fadeUp, pop } from '../../lib/anim';
import { Explainer, at, type Scene, type SceneComponent, type Timeline } from '../../lib/Explainer';
import { Countdown } from '../../lib/PauseCard';
import { SignOff } from '../../lib/Brand';
import { Tex } from '../../lib/Tex';
import { Confetti, Mark } from '../../lib/ui';
import { C } from '../../lib/theme';
import { ThumbFrame } from '../../lib/Thumb';
import WORDS from './words.json';

export const SLUG = '2026-12-01-all-ones-sevens';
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
const NEU = '#e8eaf1';
const GSOFT = 'rgba(12, 194, 129, 0.14)';
const VSOFT = 'rgba(123, 97, 255, 0.16)';

type Words = Record<string, [string, number][]>;
/** Scene-relative frame of the nth spoken occurrence of `word` in line i (exact token from words.json). */
const wd = (s: Scene, i: number, word: string, nth = 0, off = 0) => {
  const ws = (WORDS as unknown as Words)[`${s.id}:${i}`];
  let seen = 0;
  for (const [w, fr] of ws) {
    if (w === word) {
      if (seen++ < nth) continue;
      return s.lines[i].from + fr + off;
    }
  }
  throw new Error(`word "${word}" (${nth}) not in line ${i} of ${s.id}`);
};
/** Frame just after the last spoken word of line i (answer chimes go here). */
const lineEnd = (s: Scene, i: number) => {
  const ws = (WORDS as unknown as Words)[`${s.id}:${i}`];
  return Math.min(s.lines[i].from + s.lines[i].frames - 4, s.lines[i].from + ws[ws.length - 1][1] + 14);
};

const rc = (s: string | number) => T`\textcolor{#ef4343}{${s}}`;
const W = (t: string) => <span>{t}</span>;
const ones = (k: number) => '1'.repeat(k);

// ---------- building blocks ----------
type Part = [string | React.ReactNode, number];
/** Several parts on one baseline, each fading in at its own frame. Strings are KaTeX. */
const EqSplit: React.FC<{ x: number; y: number; parts: Part[]; size?: number; center?: boolean; color?: string; lastColor?: string; end?: number }> = ({
  x, y, parts, size = 56, center = false, color = C.ink, lastColor, end = INF,
}) => {
  const f = useCurrentFrame();
  if (f < parts[0][1] || f >= end) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, whiteSpace: 'nowrap', display: 'flex', gap: 12, alignItems: 'center', transform: `translateX(${center ? '-50%' : '0'})`, opacity: 1 - ease(f, end - 7, 7) }}>
      {parts.map(([t, s], i) => (
        <span key={i} style={{ display: 'inline-block', opacity: ease(f, s, 8), transform: `translateY(${(1 - ease(f, s, 10)) * 14}px)`, fontSize: size * 0.78, fontWeight: 800, color: C.ink }}>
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
      background: soft ? '#fff' : color, color: soft ? color : '#fff', border: soft ? `4px solid ${color}` : 'none', borderRadius: 999, padding: '8px 28px', fontSize: Math.max(48, size), fontWeight: 900, boxShadow: '0 4px 14px rgba(30,40,80,0.10)' }}>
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
    <div style={{ position: 'absolute', left: x, top: y, width: w, transform: `translateX(${center ? '-50%' : '0'})`, whiteSpace: w ? 'normal' : 'nowrap', textAlign: w ? 'center' : undefined, lineHeight: 1.2, fontSize: Math.max(48, size), fontWeight: weight, color, opacity: ease(f, start, 10) * (1 - ease(f, end - 7, 7)) }}>{children}</div>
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
    <div style={{ position: 'absolute', left: x - 120, top: y - 120, width: 240, height: 240, borderRadius: '50%', background: OK, color: '#fff', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 120, fontWeight: 900, transform: `scale(${s})`, boxShadow: '0 16px 40px rgba(33, 196, 93, 0.35)' }}>
      {value}
    </div>
  );
};
const Chime: React.FC<{ start: number }> = ({ start }) => (
  <Sequence from={start} durationInFrames={60} layout="none">
    <Audio src={CHIME} volume={0.3} />
  </Sequence>
);

// ---------- the ones staircase ----------
const Stair: React.FC<{ x: number; y: number; rowH: number; size: number; ks: number[]; starts: number[]; end?: number; color?: string; dim?: number }> = ({
  x, y, rowH, size, ks, starts, end = INF, color = C.ink, dim = 1,
}) => {
  const f = useCurrentFrame();
  if (f >= end) return null;
  return (
    <>
      {ks.map((k, i) => {
        if (f < starts[i]) return null;
        const p = ease(f, starts[i], 10);
        return (
          <div key={i} style={{ position: 'absolute', left: x, top: y + i * rowH, whiteSpace: 'nowrap', fontSize: size, fontWeight: 900, letterSpacing: 4, lineHeight: 1.2, color, opacity: p * dim * (1 - ease(f, end - 7, 7)), transform: `translateX(${(1 - p) * -30}px)` }}>
            {ones(k)}
          </div>
        );
      })}
    </>
  );
};

/** Remainder chip (round, number inside). */
const RChip: React.FC<{ x: number; y: number; start: number; end?: number; color: string; children: React.ReactNode; glow?: boolean }> = ({ x, y, start, end = INF, color, children, glow = false }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  const p = pop(f, start);
  const g = glow ? 0.5 + 0.5 * Math.sin((f - start) / 5) : 0;
  return (
    <div style={{ position: 'absolute', left: x, top: y, minWidth: 76, height: 76, padding: '0 14px', boxSizing: 'border-box', borderRadius: 999, background: color, color: '#fff', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 52, fontWeight: 900, transform: `scale(${Math.min(1.15, p)})`, opacity: ease(f, start, 6) * (1 - ease(f, end - 7, 7)), boxShadow: glow ? `0 0 ${14 + 18 * g}px ${color}` : '0 3px 10px rgba(30,40,80,0.18)' }}>
      {children}
    </div>
  );
};

/** A block of six ones drawn as dots (no text). */
const Block: React.FC<{ x: number; y: number; w: number; h: number; start: number; end?: number; color: string; dots?: number; glow?: number; dim?: number }> = ({
  x, y, w, h, start, end = INF, color, dots = 6, glow = 0, dim = 1,
}) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  const p = pop(f, start);
  const cols = dots === 6 ? 3 : dots;
  const rows = dots === 6 ? 2 : 1;
  const r = Math.min(10, w / 9);
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, height: h, boxSizing: 'border-box', borderRadius: 16, border: `5px solid ${color}`, background: color === GRN ? GSOFT : VSOFT, transform: `scale(${Math.min(1, p)})`, opacity: ease(f, start, 6) * dim * (1 - ease(f, end - 7, 7)), display: 'flex', alignItems: 'center', justifyContent: 'center', boxShadow: glow ? `0 0 ${14 + 14 * glow}px ${OK}` : 'none' }}>
      <div style={{ display: 'grid', gridTemplateColumns: `repeat(${cols}, ${r * 2}px)`, gap: r * 0.8 }}>
        {Array.from({ length: cols * rows }, (_, i) => (
          <div key={i} style={{ width: r * 2, height: r * 2, borderRadius: '50%', background: color }} />
        ))}
      </div>
    </div>
  );
};

/** 1..n number strip: ticks draw in, multiples of `every` light up. */
const strip = (x0: number, x1: number, n: number) => (v: number) => x0 + ((v - 1) / (n - 1)) * (x1 - x0);
const NumStrip: React.FC<{ x0: number; x1: number; y: number; n: number; every: number; draw: [number, number]; lit: (m: number) => number; color: string; greyLast?: boolean; end?: number }> = ({
  x0, x1, y, n, every, draw, lit, color, greyLast = false, end = INF,
}) => {
  const f = useCurrentFrame();
  if (f >= end) return null;
  const px = strip(x0, x1, n);
  const p = ease(f, draw[0], draw[1]);
  return (
    <div style={{ position: 'absolute', inset: 0, opacity: 1 - ease(f, end - 7, 7) }}>
      <div style={{ position: 'absolute', left: x0 - 6, top: y - 3, width: (x1 - x0 + 12) * p, height: 6, borderRadius: 3, background: NEU }} />
      {Array.from({ length: n }, (_, k) => {
        const v = k + 1;
        if (px(v) - x0 > (x1 - x0) * p + 1) return null;
        const isM = v % every === 0;
        const lf = isM ? lit(v) : INF;
        const on = isM && f >= lf;
        const last = greyLast && v === n;
        const h = on ? 58 : last ? 46 : 26;
        const col = last ? MET : on ? color : MET;
        return <div key={v} style={{ position: 'absolute', left: px(v) - (on ? 4 : 2), top: y - h / 2, width: on ? 8 : 4, height: h, borderRadius: 3, background: col, opacity: on || last ? 1 : 0.55, transform: on ? `scaleY(${0.7 + 0.3 * pop(f, lf)})` : 'none' }} />;
      })}
    </div>
  );
};

// ---------- the question card and the choice row ----------
const CHOICES: [string, string][] = [['A', '14'], ['B', '15'], ['C', '16'], ['D', '17'], ['E', '33']];
const mk = (on: number, children: React.ReactNode) => (on >= INF ? <span>{children}</span> : <Mark on={on}>{children}</Mark>);
const QCard: React.FC<{ x?: number; y?: number; w: number; sz: number; m1?: number; m2?: number; m3?: number }> = ({ x = 60, y = 150, w, sz, m1 = INF, m2 = INF, m3 = INF }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, boxSizing: 'border-box', background: C.card, borderRadius: 28, padding: '16px 44px', boxShadow: '0 6px 24px rgba(30,40,80,0.08)', fontSize: sz, fontWeight: 700, lineHeight: 1.4, ...fadeUp(f, 0, 8) }}>
      The numbers {mk(m1, <Tex tex={T`1, 11, 111, 1111, \ldots`} size={sz} />)} are written down, up to the number made of {mk(m2, <><Tex tex={T`100`} size={sz} /> ones</>)}. How many of these <Tex tex={T`100`} size={sz} /> numbers are {mk(m3, <>multiples of <Tex tex={T`7`} size={sz} /></>)}?
    </div>
  );
};
const ChoiceRow: React.FC<{ x: number; y: number; size: number; pulses?: number[]; greenAt?: number; start?: number; end?: number }> = ({ x, y, size, pulses = [], greenAt = INF, start = 0, end = INF }) => {
  const f = useCurrentFrame();
  if (f >= end) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, display: 'flex', gap: 22, opacity: 1 - ease(f, end - 7, 7), ...fadeUp(f, start, 8) }}>
      {CHOICES.map(([l, v], i) => {
        const p = pulses[i] === undefined ? 0 : Math.sin(Math.PI * Math.min(1, Math.max(0, (f - pulses[i]) / 26)));
        const green = i === 2 && f >= greenAt;
        const gp = green ? pop(f, greenAt) : 1;
        return (
          <div key={i} style={{ position: 'relative', background: green ? OK : C.card, color: green ? '#fff' : C.ink, border: `4px solid ${green ? OK : p > 0.05 ? VIO : 'transparent'}`, borderRadius: 18, padding: '8px 28px', fontSize: size, fontWeight: 800, boxShadow: '0 4px 14px rgba(30,40,80,0.08)', whiteSpace: 'nowrap', transform: `scale(${(1 + 0.1 * p) * Math.min(1.12, gp)})` }}>
            <span style={{ color: green ? '#fff' : VIO }}>{l}</span> {v}{green ? ' ✓' : ''}
          </div>
        );
      })}
    </div>
  );
};

const Pill: React.FC<{ x: number; y: number; start: number; end?: number; color: string; scale?: number; size?: number; children: React.ReactNode }> = ({ x, y, start, end = INF, color, scale = 1, size = 100, children }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, whiteSpace: 'nowrap', opacity: ease(f, start, 10), transform: `scale(${(0.9 + 0.1 * ease(f, start, 12)) * scale})`, transformOrigin: '50% 50%', background: C.card, border: `6px solid ${color}`, color, borderRadius: 999, padding: '4px 40px', fontSize: size, fontWeight: 900, boxShadow: '0 6px 24px rgba(30,40,80,0.08)' }}>
      {children}
    </div>
  );
};

// ---------- the remainder cycle ring ----------
const RING = [1, 4, 6, 5, 2, 0];
const ringPos = (cx: number, cy: number, r: number, i: number) => {
  const a = (-90 + i * 60) * (Math.PI / 180);
  return [cx + r * Math.cos(a) - 38, cy + r * Math.sin(a) - 38] as const;
};

// ---------- intro ----------
const Intro: SceneComponent = ({ scene }) => {
  const w = (word: string, nth = 0) => wd(scene, 0, word, nth);
  return (
    <>
      <Stair x={200} y={190} rowH={110} size={84} ks={[1, 2, 3, 4]} starts={[0, 0, 0, 0]} />
      <Label x={200} y={640} center={false} start={0} color={MET} size={60}>… 100 ones</Label>
      <Pill x={1000} y={300} start={w('three')} color={VIO}>÷ 3 ?</Pill>
      <Pill x={1420} y={300} start={w('seven')} color={GRN}>÷ 7 ?</Pill>
      <Chip x={1390} y={520} center start={w('guess')} color={VIO} size={56}>Guess first!</Chip>
    </>
  );
};

// ---------- question ----------
const Question: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const pulses = [wd(scene, 3, 'fourteen'), wd(scene, 3, 'fifteen'), wd(scene, 3, 'sixteen'), wd(scene, 3, 'seventeen'), wd(scene, 3, 'thirty-three')];
  return (
    <>
      <div style={{ position: 'absolute', left: 0, width: 1920, top: 140, textAlign: 'center', fontSize: 56, fontWeight: 900, letterSpacing: 2, color: MET, opacity: ease(f, 0, 14) }}>1 &nbsp; 11 &nbsp; 111 &nbsp; 1111 &nbsp; …</div>
      <QCard y={235} w={1800} sz={52} m1={wd(scene, 1, 'writes')} m2={wd(scene, 1, 'hundred', 1)} m3={wd(scene, 2, 'multiples')} />
      <ChoiceRow x={120} y={560} size={54} pulses={pulses} start={4} />
    </>
  );
};

// ---------- asked ----------
const Asked: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L2 = at(scene, 1);
  const drop = wd(scene, 0, 'stuck');
  const tileW = 100;
  const x0 = 742;
  const slide = Math.max(0, f - L2) * 2.2;
  return (
    <>
      <QCard w={1800} sz={48} y={150} />
      <ChoiceRow x={60} y={410} size={48} />
      <Win from={0} to={L2}>
        {[0, 1, 2].map((i) => (
          <div key={i} style={{ position: 'absolute', left: x0 + i * (tileW + 12), top: 560, width: tileW, height: 116, borderRadius: 18, background: NEU, border: '5px solid #cfd4e2', boxSizing: 'border-box', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 80, fontWeight: 900 }}>1</div>
        ))}
        {f >= drop && (
          <div style={{ position: 'absolute', left: x0 + 3 * (tileW + 12), top: 560 - 90 * (1 - ease(f, drop, 14)), width: tileW, height: 116, borderRadius: 18, background: VSOFT, border: `5px solid ${VIO}`, boxSizing: 'border-box', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 80, fontWeight: 900, color: VIO, opacity: ease(f, drop, 6) }}>1</div>
        )}
        <Label x={960} y={710} start={drop + 6} color={VIO}>add a 1 on the end</Label>
      </Win>
      <Win from={L2} to={INF}>
        <div style={{ position: 'absolute', left: 140, top: 500, width: 1720, height: 100, overflow: 'hidden', WebkitMaskImage: 'linear-gradient(90deg, #000 85%, transparent)', maskImage: 'linear-gradient(90deg, #000 85%, transparent)' }}>
          <div style={{ display: 'flex', gap: 8, transform: `translateX(${-(slide % 88)}px)` }}>
            {Array.from({ length: 24 }, (_, i) => (
              <div key={i} style={{ flex: '0 0 80px', height: 96, borderRadius: 14, background: i < 1 ? NEU : NEU, border: '4px solid #cfd4e2', boxSizing: 'border-box', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 60, fontWeight: 900 }}>1</div>
            ))}
          </div>
        </div>
        <div style={{ position: 'absolute', left: 140, top: 625, width: 1640 * ease(f, wd(scene, 1, 'hundred'), 20), height: 14, borderLeft: `6px solid ${MET}`, borderRight: `6px solid ${MET}`, borderBottom: `6px solid ${MET}`, boxSizing: 'border-box' }} />
        <Label x={960} y={650} start={wd(scene, 1, 'digits')}>100 digits</Label>
        <Chip x={960} y={735} center start={wd(scene, 1, 'divide')} color={RED} size={52}>÷ 7 by hand?</Chip>
      </Win>
    </>
  );
};

const Pause: SceneComponent = ({ scene }) => (
  <>
    <QCard w={1240} sz={48} y={170} />
    <ChoiceRow x={60} y={560} size={48} />
    <Countdown scene={scene} seconds={5} x={1600} y={590} tick={TICK} />
  </>
);

// ---------- solution 1: follow the remainders ----------
const SY = (k: number) => 170 + k * 105;
const Chain: SceneComponent = ({ scene }) => {
  const w = (i: number, word: string, nth = 0, off = 0) => wd(scene, i, word, nth, off);
  const L = (i: number) => at(scene, i);
  const RX = 620;
  const ry = [290, 390, 490];
  return (
    <>
      <Stair x={100} y={SY(0)} rowH={105} size={56} ks={[1, 2, 3, 4, 5, 6]} starts={[0, 0, 0, 0, 0, 0]} />
      {/* chips, one per row, as said */}
      <RChip x={420} y={SY(0) + 2} start={w(2, 'one', 1)} color={GRN}>1</RChip>
      <RChip x={420} y={SY(1) + 2} start={w(2, 'four')} color={GRN}>4</RChip>
      <RChip x={420} y={SY(2) + 2} start={w(3, 'six')} color={GRN}>6</RChip>
      <RChip x={420} y={SY(3) + 2} start={w(4, 'five')} color={GRN}>5</RChip>
      <RChip x={420} y={SY(4) + 2} start={w(5, 'two')} color={GRN}>2</RChip>
      <RChip x={420} y={SY(5) + 2} start={w(6, 'zero')} color={OK} glow>0</RChip>
      {/* L1 */}
      <Chip x={RX} y={170} start={w(0, 'remainder')} color={GRN} size={52}>remainder ÷ 7</Chip>
      {/* L2: the rule */}
      <Label x={RX} y={300} center={false} start={w(1, 'sticking')} end={L(2)} size={56} weight={900}>Add a 1 on the end</Label>
      <EqSplit x={RX} y={390} end={L(2)} parts={[[T`= \times 10 + 1`, w(1, 'times')]]} />
      <Label x={RX} y={500} center={false} start={w(1, 'same')} end={L(2)} size={52} color={VIO}>do the same to the remainder</Label>
      <Chip x={1330} y={170} start={w(1, 'times')} color={VIO} soft size={50}>× 10, + 1</Chip>
      {/* L3 */}
      <EqSplit x={RX} y={ry[0]} end={L(3)} parts={[[T`1 \times 10 + 1 =`, w(2, 'times')], [T`11`, w(2, 'eleven')]]} />
      <EqSplit x={RX} y={ry[1]} end={L(3)} parts={[[T`11 = 7`, w(2, 'which')], [T`+\;4`, w(2, 'four')]]} />
      {/* L4 */}
      <EqSplit x={RX} y={ry[0]} end={L(4)} parts={[[T`4 \times 10 + 1 =`, w(3, 'four')], [T`41`, w(3, 'forty-one')]]} />
      <EqSplit x={RX} y={ry[1]} end={L(4)} parts={[[T`7 \times 5 =`, w(3, 'seven')], [T`35`, w(3, 'thirty-five')]]} />
      <EqSplit x={RX} y={ry[2]} end={L(4)} parts={[[T`41 - 35 =`, w(3, 'forty-one', 1)], [T`6`, w(3, 'six')]]} />
      {/* L5 */}
      <EqSplit x={RX} y={ry[0]} end={L(5)} parts={[[T`6 \times 10 + 1 =`, w(4, 'six')], [T`61`, w(4, 'sixty-one')]]} />
      <EqSplit x={RX} y={ry[1]} end={L(5)} parts={[[T`7 \times 8 =`, w(4, 'seven')], [T`56`, w(4, 'fifty-six')]]} />
      <EqSplit x={RX} y={ry[2]} end={L(5)} parts={[[T`61 - 56 =`, w(4, 'sixty-one', 1)], [T`5`, w(4, 'five')]]} />
      {/* L6 */}
      <EqSplit x={RX} y={ry[0]} end={L(6)} parts={[[T`5 \times 10 + 1 =`, w(5, 'five')], [T`51`, w(5, 'fifty-one')]]} />
      <EqSplit x={RX} y={ry[1]} end={L(6)} parts={[[T`7 \times 7 =`, w(5, 'seven')], [T`49`, w(5, 'forty-nine')]]} />
      <EqSplit x={RX} y={ry[2]} end={L(6)} parts={[[T`51 - 49 =`, w(5, 'fifty-one', 1)], [T`2`, w(5, 'two')]]} />
      {/* L7 */}
      <EqSplit x={RX} y={ry[0]} parts={[[T`2 \times 10 + 1 =`, w(6, 'two')], [T`21`, w(6, 'twenty-one')]]} />
      <EqSplit x={RX} y={ry[1]} parts={[[T`21 =`, w(6, 'twenty-one', 1)], [T`3 \times 7`, w(6, 'three')]]} lastColor={GRN} />
      <Chip x={RX} y={620} start={w(6, 'six')} color={OK} size={52}>6 ones → multiple of 7</Chip>
    </>
  );
};

// ---------- solution 1: the cycle and the count ----------
const Cycle: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const w = (i: number, word: string, nth = 0, off = 0) => wd(scene, i, word, nth, off);
  const L2 = at(scene, 1), L3 = at(scene, 2), L4 = at(scene, 3), L5 = at(scene, 4);
  const cx = 960, cy = 470;
  const t0 = w(1, 'remainders');
  const tp = ease(f, t0, 30);
  const said = [w(1, 'one'), w(1, 'four'), w(1, 'six'), w(1, 'five'), w(1, 'two'), w(1, 'zero')];
  const SX = 100, SXE = 1820, SYY = 600;
  const px = strip(SX, SXE, 100);
  const litF = (m: number) => {
    if (m === 6) return w(2, 'six');
    if (m === 12) return w(2, 'twelve');
    if (m === 18) return w(2, 'eighteen');
    if (m === 96) return w(2, 'ninety-six');
    const j = m / 6 - 4; // 24 .. 90
    return w(2, 'ones') + 4 + j * 3.5;
  };
  const endF = lineEnd(scene, 4);
  const y5 = SY(5) + 38, y0 = SY(0) + 38;
  const arc = ease(f, w(0, 'back'), 24);
  return (
    <>
      {/* L1: staircase with all chips, arrow loops back */}
      <Win from={0} to={L2}>
        <Stair x={100} y={SY(0)} rowH={105} size={56} ks={[1, 2, 3, 4, 5, 6]} starts={[0, 0, 0, 0, 0, 0]} />
        {RING.map((d, i) => (
          <RChip key={i} x={420} y={SY(i) + 2} start={0} color={d === 0 ? OK : GRN}>{d}</RChip>
        ))}
        <svg style={{ position: 'absolute', left: 0, top: 0 }} width={1920} height={1080}>
          <path d={`M 520 ${y5} C 700 ${y5}, 700 ${y0}, 520 ${y0}`} fill="none" stroke={VIO} strokeWidth={8} strokeLinecap="round" pathLength={1} strokeDasharray={1} strokeDashoffset={1 - arc} />
          {arc > 0.92 && <polygon points={`512,${y0} 540,${y0 - 16} 540,${y0 + 16}`} fill={VIO} />}
        </svg>
      </Win>
      <EqSplit x={800} y={300} end={L2} parts={[[T`0 \times 10 + 1 =`, w(0, 'times')], [T`1`, w(0, 'one', 1)]]} />
      <Label x={800} y={420} center={false} start={w(0, 'back')} end={L2} color={VIO} size={52}>back to the start</Label>
      {/* L2: the six chips become a ring, then a second lap */}
      <Win from={L2} to={L3}>
        {RING.map((d, i) => {
          const [rx, ry] = ringPos(cx, cy, 200, i);
          const lx = 420, ly = SY(i) + 2;
          const x = lx + (rx - lx) * tp, y = ly + (ry - ly) * tp;
          const pulse = Math.sin(Math.PI * Math.min(1, Math.max(0, (f - said[i]) / 22)));
          return (
            <div key={i} style={{ position: 'absolute', left: x, top: y, width: 76, height: 76, borderRadius: '50%', background: d === 0 ? OK : GRN, color: '#fff', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 52, fontWeight: 900, transform: `scale(${1 + 0.25 * pulse})`, boxShadow: '0 3px 10px rgba(30,40,80,0.18)' }}>{d}</div>
          );
        })}
        {RING.map((d, i) => {
          const [rx, ry] = ringPos(cx, cy, 300, i);
          const s = w(1, 'repeat') + i * 5;
          return f >= s ? (
            <div key={i} style={{ position: 'absolute', left: rx, top: ry, width: 76, height: 76, borderRadius: '50%', border: `5px dashed ${d === 0 ? OK : GRN}`, color: d === 0 ? OK : GRN, boxSizing: 'border-box', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 52, fontWeight: 900, opacity: 0.55 * ease(f, s, 8), background: '#fff' }}>{d}</div>
          ) : null;
        })}
        <Label x={cx} y={cy - 36} start={w(1, 'repeat')} size={56} color={VIO}>repeat</Label>
      </Win>
      {/* L3-L5: the strip 1..100 */}
      <Win from={L3} to={INF}>
        <NumStrip x0={SX} x1={SXE} y={SYY} n={100} every={6} draw={[L3 + 2, 40]} lit={litF} color={GRN} greyLast />
        {[6, 12, 18].map((m) => (
          <Label key={m} x={px(m)} y={SYY + 40} start={litF(m)} size={52} color={GRN}>{m}</Label>
        ))}
        <Label x={px(96)} y={SYY + 40} start={litF(96)} size={52} color={GRN}>96</Label>
        <Chip x={1700} y={SYY + 120} center start={w(2, 'last')} color={MET} soft size={52}>last: 96</Chip>
        <Label x={px(100)} y={SYY - 110} start={w(2, 'hundred')} size={52} color={MET}>100</Label>
      </Win>
      <Label x={960} y={340} start={w(2, 'every')} end={L4} size={60} weight={900}>remainder 0 on every 6th number</Label>
      {/* L4/L5 the division */}
      <EqSplit x={960} y={240} center size={84} parts={[[T`96 \div 6`, w(3, 'ninety-six')], [T`= 16`, L5 + 2]]} lastColor={OK} />
      <Chip x={960} y={400} center start={w(3, 'multiples')} end={L5} color={VIO} soft size={52}>multiples of 7: ?</Chip>
      <ChoiceRow x={120} y={400} size={54} start={L5} greenAt={L5 + 8} />
      <Confetti x={1600} y={330} start={endF} seed={7} />
      <Badge x={1600} y={330} value="16" start={endF} />
      <Chime start={endF} />
    </>
  );
};

// ---------- solution 2: blocks of six ones ----------
const BW = 96, BG = 6, BH = 110, BX = 60, BY = 260;
const Sol2: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const w = (i: number, word: string, nth = 0, off = 0) => wd(scene, i, word, nth, off);
  const L = (i: number) => at(scene, i);
  const tile = (extra?: React.CSSProperties): React.CSSProperties => ({ position: 'absolute', left: 160, top: 290, border: `6px solid ${GRN}`, borderRadius: 24, padding: '4px 30px', fontSize: 96, fontWeight: 900, letterSpacing: 4, background: GSOFT, whiteSpace: 'nowrap', ...extra });
  const blockX = (i: number) => BX + i * (BW + BG);
  const bStart = (i: number) => {
    if (i === 0) return w(3, 'glue');
    if (i === 1) return w(3, 'glue', 0, 10);
    if (i === 2) return w(3, 'eighteen');
    if (i === 3) return w(3, 'twenty-four');
    return w(3, 'ninety-six', 0, -4) + (i - 4) * 3;
  };
  const rowStyle = (y: number, start: number): React.CSSProperties => ({ position: 'absolute', left: 100, top: y, width: 1050, textAlign: 'right', fontSize: 84, fontWeight: 900, letterSpacing: 4, fontVariantNumeric: 'tabular-nums', whiteSpace: 'nowrap', opacity: ease(f, start, 10) });
  const spot = ease(f, w(4, 'eleven'), 14);
  return (
    <>
      {/* L1-L2 */}
      <Win from={0} to={L(2)}>
        <div style={{ ...tile(), opacity: ease(f, w(0, 'six'), 10) }}>{ones(6)}</div>
        <Label x={340} y={445} start={w(0, 'six')} size={56} color={GRN}>6 ones</Label>
        <EqSplit x={780} y={308} size={84} parts={[[T`= 7 \times`, w(1, 'seven')], [T`15873`, w(1, 'fifteen')]]} lastColor={GRN} />
        <Chip x={780} y={450} start={w(1, 'multiple')} color={GRN} soft size={52}>÷ 7 ✓ a multiple of 7</Chip>
      </Win>
      {/* L3: column addition */}
      <Win from={L(2)} to={L(3)}>
        <div style={rowStyle(260, w(2, 'followed'))}><span style={{ color: GRN }}>{ones(6)}</span><span style={{ color: MET, opacity: ease(f, w(2, 'zeros'), 8) }}>000000</span></div>
        <div style={rowStyle(375, w(2, 'plus'))}><span style={{ color: C.ink }}>+ </span><span style={{ color: GRN }}>{ones(6)}</span></div>
        <div style={{ position: 'absolute', left: 340, top: 495, width: 810, height: 6, borderRadius: 3, background: C.ink, opacity: ease(f, w(2, 'plus'), 10) }} />
        <div style={rowStyle(515, w(2, 'more'))}>{ones(12)}</div>
        <Chip x={1230} y={275} start={w(2, 'both')} color={GRN} soft size={50}>÷ 7 ✓</Chip>
        <Chip x={1230} y={390} start={w(2, 'multiples')} color={GRN} soft size={50}>÷ 7 ✓</Chip>
        <Chip x={1230} y={530} start={w(2, 'twelve')} color={VIO} soft size={50}>12 ones</Chip>
      </Win>
      {/* L4-L6: blocks of six */}
      <Win from={L(3)} to={L(6)}>
        {Array.from({ length: 16 }, (_, i) => (
          <Block key={i} x={blockX(i)} y={BY} w={BW} h={BH} start={bStart(i)} color={GRN} dim={f >= w(4, 'eleven') && f < L(6) ? 1 - 0.65 * spot : 1} />
        ))}
        <Label x={960} y={165} start={5} end={w(3, 'eighteen')} size={64} weight={900}>12 ones</Label>
        <Label x={960} y={165} start={w(3, 'eighteen')} end={w(3, 'twenty-four')} size={64} weight={900}>18 ones</Label>
        <Label x={960} y={165} start={w(3, 'twenty-four')} end={w(3, 'ninety-six')} size={64} weight={900}>24 ones</Label>
        <Label x={960} y={165} start={w(3, 'ninety-six')} end={L(4)} size={64} weight={900} color={GRN}>96 ones</Label>
        <Chip x={960} y={440} center start={w(3, 'stays')} end={L(4)} color={GRN} soft size={52}>still a multiple of 7</Chip>
        {/* L5 */}
        <Label x={960} y={165} start={w(4, 'ninety-eight')} size={64} weight={900}>98 ones</Label>
        <Block x={blockX(16)} y={BY} w={BW} h={BH} start={w(4, 'two')} color={VIO} dots={2} glow={spot} />
        <EqSplit x={100} y={440} end={L(5)} parts={[[T`98 =`, w(4, 'ninety-eight')], [T`16 \times 6`, w(4, 'sixteen')], [T`+\;2`, w(4, 'two')]]} />
        <Chip x={100} y={560} start={w(4, 'divide')} end={L(5)} color={GRN} soft size={50}>blocks: ÷ 7 ✓</Chip>
        <Label x={blockX(16) + BW / 2} y={395} start={w(4, 'eleven')} size={72} weight={900} color={VIO}>11</Label>
        {/* L6 */}
        <EqSplit x={100} y={440} parts={[[T`11 =`, w(5, 'eleven')], [T`7`, w(5, 'leaves')], [T`+\;4`, w(5, 'four')]]} />
        <RChip x={blockX(16) + BW / 2 - 38} y={500} start={w(5, 'four')} color={RED}>4</RChip>
        <Chip x={100} y={600} start={w(5, 'not')} color={RED} size={52}>98 ones: not a multiple</Chip>
        <Chip x={100} y={710} start={w(5, 'only')} color={GRN} soft size={52}>only whole blocks of 6 ones</Chip>
      </Win>
      {/* L7 */}
      <Win from={L(6)} to={INF}>
        <Chip x={960} y={250} center start={w(6, 'when')} color={VIO} size={64}>When to use it</Chip>
        <Label x={960} y={400} start={w(6, 'when', 1)} w={1400} size={60} weight={900} color={VIO}>you know a number made of ones that your divisor goes into</Label>
      </Win>
    </>
  );
};

// ---------- traps ----------
const TBW = 80, TBG = 24, TBX = 100;
const Traps: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const w = (i: number, word: string, nth = 0, off = 0) => wd(scene, i, word, nth, off);
  const L = (i: number) => at(scene, i);
  const hdr = (val: string, s: number, e: number) => (
    <Chip x={150} y={185} start={s} end={e} color={RED} size={60}>{val}</Chip>
  );
  const sx = strip(150, 1650, 17); // strip 0..16 -> value+1
  const tx = (v: number) => sx(v + 1);
  const ringS = w(5, 'six', 0, -4);
  const spx = strip(150, 1740, 100);
  return (
    <>
      <Card x={100} y={165} w={1700} h={650} start={0} end={L(8)} />
      {hdr('D · 17', w(0, 'seventeen'), L(2))}
      {hdr('B · 15', w(2, 'fifteen'), L(4))}
      {hdr('A · 14', w(4, 'fourteen'), L(6))}
      {hdr('E · 33', w(6, 'thirty-three'), L(8))}
      {/* D: zero ones */}
      <Win from={L(0)} to={L(1)}>
        {Array.from({ length: 17 }, (_, v) => (
          <div key={v} style={{ position: 'absolute', left: tx(v) - 3, top: 540 - (v <= 1 ? 30 : 15), width: 6, height: v <= 1 ? 60 : 30, borderRadius: 3, background: v === 0 && f >= w(0, 'zero') ? RED : v === 1 && f >= w(0, 'one', 1) ? OK : MET, opacity: f >= w(0, 'count') - 12 + v * 2 ? 1 : 0 }} />
        ))}
        <Label x={tx(0)} y={420} center={false} start={w(0, 'zero')} color={RED} size={56}>0 ones?</Label>
        <Chip x={150} y={310} start={w(0, 'list')} color={RED} soft size={52}>not in the list</Chip>
        <Label x={tx(1)} y={590} start={w(0, 'one', 1)} color={OK} size={56}>1</Label>
      </Win>
      <Win from={L(1)} to={L(2)}>
        <EqSplit x={150} y={310} parts={[[T`100 \div 6`, w(1, 'hundred')], [T`\text{round up} \to 17`, w(1, 'up')]]} />
        <EqSplit x={150} y={430} parts={[[T`17 \times 6 =`, w(1, 'seventeenth')], [T`102`, w(1, 'two')]]} />
        <Chip x={150} y={560} start={w(1, 'two', 0, 10)} color={RED} size={52}>102 &gt; 100</Chip>
      </Win>
      {/* B: gaps */}
      <Win from={L(2)} to={L(3)}>
        <EqSplit x={150} y={310} parts={[[T`96 - 6 =`, w(2, 'ninety-six')], [T`90`, w(2, 'ninety')]]} />
        <EqSplit x={150} y={430} parts={[[T`90 \div 6 =`, w(2, 'divided')], [T`15`, w(2, 'six', 1, 8)]]} lastColor={RED} />
      </Win>
      <Win from={L(3)} to={L(4)}>
        {Array.from({ length: 16 }, (_, i) => (
          <Block key={i} x={TBX + i * (TBW + TBG)} y={430} w={TBW} h={96} start={0} color={GRN} dim={i === 0 && f >= w(3, 'add') ? 1 : 0.75} glow={i === 0 && f >= w(3, 'add') ? 1 : 0} />
        ))}
        {Array.from({ length: 15 }, (_, i) => {
          const s = w(3, 'gaps') + i * 3;
          return f >= s ? <div key={i} style={{ position: 'absolute', left: TBX + i * (TBW + TBG) + TBW + 2, top: 430, width: TBG - 4, height: 96, background: AMB, borderRadius: 6, opacity: ease(f, s, 6) }} /> : null;
        })}
        <Label x={960} y={320} start={w(3, 'gaps')} size={56} color={AMB}>the gaps between the blocks</Label>
        <Chip x={TBX + 10} y={570} start={w(3, 'add')} color={OK} size={52}>+1</Chip>
        <Label x={TBX + 150} y={575} center={false} start={w(3, 'six', 0)} size={52} color={GRN}>6 ones</Label>
      </Win>
      {/* A: repeats every 7? */}
      <Win from={L(4)} to={INF}>
        <Stair x={200} y={310} rowH={90} size={64} ks={[1, 2, 3, 4, 5]} starts={[w(4, 'pattern'), w(4, 'pattern', 0, 6), w(4, 'pattern', 0, 12), w(4, 'pattern', 0, 18), w(4, 'pattern', 0, 24)]} end={L(6)} />
        <Chip x={720} y={420} start={w(4, 'every')} end={L(5)} color={RED} soft size={56}>repeats every 7?</Chip>
      </Win>
      <Win from={L(5)} to={L(6)}>
        <Stair x={200} y={310} rowH={90} size={64} ks={[1, 2, 3, 4, 5]} starts={[0, 0, 0, 0, 0]} />
        <EqSplit x={700} y={300} parts={[[T`100 =`, w(5, 'hundred')], [T`14 \times 7`, w(5, 'fourteen')], [T`+\;2`, w(5, 'two')]]} />
        {RING.map((d, i) => {
          const [rx, ry] = ringPos(1500, 500, 150, i);
          const s = ringS + i * 4;
          return f >= s ? <div key={i} style={{ position: 'absolute', left: rx, top: ry, width: 76, height: 76, borderRadius: '50%', background: d === 0 ? OK : GRN, color: '#fff', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 52, fontWeight: 900, transform: `scale(${pop(f, s)})` }}>{d}</div> : null;
        })}
        <Label x={1500} y={705} start={w(5, 'every')} size={56} color={GRN}>every 6</Label>
      </Win>
      {/* E: digit sum */}
      <Win from={L(6)} to={L(7)}>
        <Label x={150} y={310} center={false} start={w(6, 'test')} size={56} weight={900} color={VIO}>test for 3: add the digits</Label>
        <EqSplit x={150} y={420} parts={[[T`111 \to`, w(6, 'digit')], [T`1 + 1 + 1 = 3`, w(6, 'sum')]]} />
      </Win>
      <Win from={L(7)} to={L(8)}>
        <NumStrip x0={150} x1={1740} y={540} n={100} every={3} draw={[L(7) + 2, 30]} lit={(m) => (m <= 6 ? (m === 3 ? w(7, 'three') : w(7, 'six')) : w(7, 'up') + ((m - 9) / 90) * 40)} color={VIO} />
        <Label x={spx(3)} y={585} start={w(7, 'three')} size={52} color={VIO}>3</Label>
        <Label x={spx(6)} y={641} start={w(7, 'six')} size={52} color={VIO}>6</Label>
        <Label x={spx(99)} y={585} start={w(7, 'ninety-nine')} size={52} color={VIO}>99</Label>
        <EqSplit x={960} y={300} center size={96} parts={[[T`33`, w(7, 'thirty-three')]]} lastColor={VIO} />
        <Chip x={960} y={680} center start={w(7, 'seven')} color={RED} soft size={52}>÷ 7: no digit sum test</Chip>
      </Win>
      {/* the opening guess */}
      <Pill x={500} y={380} start={w(8, 'guess')} color={VIO} scale={f >= w(8, 'win') ? 1 + 0.12 * ease(f, w(8, 'win'), 14) : 1} size={90}>
        ÷ 3{f >= w(8, 'thirty-three') ? <span style={{ marginLeft: 16 }}>: 33</span> : null}
      </Pill>
      <Pill x={1130} y={380} start={w(8, 'guess')} color={GRN} size={90}>
        ÷ 7{f >= w(8, 'sixteen') ? <span style={{ marginLeft: 16 }}>: 16</span> : null}
      </Pill>
      <Chip x={750} y={560} center start={w(8, 'win')} color={OK} size={56}>wins</Chip>
    </>
  );
};

// ---------- variant ----------
const Variant: SceneComponent = ({ scene }) => {
  const w = (i: number, word: string, nth = 0) => wd(scene, i, word, nth);
  return (
    <>
      <Chip x={60} y={175} start={0} color={GRN} size={56}>Your turn!</Chip>
      <Stair x={200} y={290} rowH={100} size={76} ks={[1, 2, 3]} starts={[w(0, 'one'), w(0, 'eleven'), w(0, 'hundred')]} />
      <Label x={200} y={590} center={false} start={w(0, 'fifty')} color={MET} size={60}>… 50 ones</Label>
      <Pill x={1000} y={330} start={w(1, 'thirteen')} color={GRN}>÷ 13 ?</Pill>
      <Chip x={1380} y={560} center start={w(1, 'how')} color={VIO} size={56}>How many?</Chip>
    </>
  );
};
const Pause2: SceneComponent = ({ scene }) => (
  <>
    <Chip x={60} y={175} start={0} color={GRN} size={50}>Your turn!</Chip>
    <Stair x={160} y={290} rowH={90} size={64} ks={[1, 2, 3]} starts={[0, 0, 0]} />
    <Label x={160} y={560} center={false} start={0} color={MET} size={56}>… 50 ones</Label>
    <Pill x={640} y={360} start={0} color={GRN} size={80}>÷ 13 ?</Pill>
    <Countdown scene={scene} seconds={5} x={1600} y={590} tick={TICK} />
  </>
);

// ---------- variant answer ----------
const VarAnswer: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const w = (i: number, word: string, nth = 0, off = 0) => wd(scene, i, word, nth, off);
  const L = (i: number) => at(scene, i);
  const RX = 620;
  const SXv = 100, SXE = 1820, SYY = 560;
  const px = strip(SXv, SXE, 50);
  const litF = (m: number) => {
    if (m === 6) return w(3, 'six', 1);
    if (m === 12) return w(3, 'twelve');
    if (m === 48) return w(3, 'forty-eight');
    return w(3, 'up') + ((m - 18) / 24) * 8;
  };
  const endF = lineEnd(scene, 5);
  const vy = [300, 400, 500];
  return (
    <>
      {/* L1-L3: staircase + remainder column */}
      <Win from={0} to={L(3)}>
        <Stair x={100} y={SY(0)} rowH={105} size={56} ks={[1, 2, 3, 4, 5, 6]} starts={[0, 0, 0, 0, 0, 0]} />
        <Chip x={RX} y={170} start={w(0, 'thirteen')} color={VIO} size={52}>remainder ÷ 13</Chip>
        <RChip x={420} y={SY(0) + 2} start={w(0, 'one', 1)} color={VIO}>1</RChip>
        <RChip x={420} y={SY(1) + 2} start={w(0, 'eleven', 0, 34)} color={VIO}>11</RChip>
        <RChip x={420} y={SY(2) + 2} start={w(1, 'seven')} color={VIO}>7</RChip>
        <RChip x={420} y={SY(3) + 2} start={w(1, 'six')} color={VIO}>6</RChip>
        <RChip x={420} y={SY(4) + 2} start={w(2, 'nine')} color={VIO}>9</RChip>
        <RChip x={420} y={SY(5) + 2} start={w(2, 'zero')} color={OK} glow>0</RChip>
        {/* L2 */}
        <EqSplit x={RX} y={vy[0]} end={L(2)} parts={[[T`13 \times 8 =`, w(1, 'thirteen')], [T`104`, w(1, 'four')]]} />
        <EqSplit x={RX} y={vy[1]} end={L(2)} parts={[[T`111 - 104 =`, w(1, 'leaving')], [T`7`, w(1, 'seven')]]} />
        <EqSplit x={RX} y={vy[2]} end={L(2)} parts={[[T`71 =`, w(1, 'seventy-one')], [T`65`, w(1, 'leaves')], [T`+\;6`, w(1, 'six')]]} />
        <EqSplit x={RX} y={590} end={L(2)} color="#8a93a6" parts={[[T`7 \times 10 + 1 = 71`, w(1, 'seventy-one')]]} />
        {/* L3 */}
        <EqSplit x={RX} y={620} color="#8a93a6" parts={[[T`6 \times 10 + 1 = 61`, w(2, 'sixty-one')]]} />
        <EqSplit x={RX} y={700} color="#8a93a6" parts={[[T`9 \times 10 + 1 = 91`, w(2, 'ninety-one')]]} />
        <EqSplit x={RX} y={vy[0]} parts={[[T`61 =`, w(2, 'sixty-one')], [T`52`, w(2, 'leaves')], [T`+\;9`, w(2, 'nine')]]} />
        <EqSplit x={RX} y={vy[1]} parts={[[T`91 =`, w(2, 'ninety-one')], [T`7 \times 13`, w(2, 'seven')]]} lastColor={GRN} />
        <Chip x={RX} y={520} start={w(2, 'six')} color={OK} size={52}>6 ones again: remainder 0</Chip>
      </Win>
      {/* L4-L6: the strip 1..50 */}
      <Win from={L(3)} to={INF}>
        <NumStrip x0={SXv} x1={SXE} y={SYY} n={50} every={6} draw={[L(3) + 2, 40]} lit={litF} color={VIO} greyLast />
        <Label x={px(6)} y={SYY + 40} start={litF(6)} size={52} color={VIO}>6</Label>
        <Label x={px(12)} y={SYY + 40} start={litF(12)} size={52} color={VIO}>12</Label>
        <Label x={px(48)} y={SYY + 40} start={litF(48)} size={52} color={VIO}>48</Label>
        <Label x={px(50)} y={SYY - 120} start={w(3, 'fifty')} size={52} color={MET}>50</Label>
        <Chip x={1650} y={SYY + 120} center start={w(3, 'last')} color={MET} soft size={52}>last: 48</Chip>
      </Win>
      <EqSplit x={960} y={250} center size={84} parts={[[T`48 \div 6`, w(4, 'forty-eight')], [T`= 8`, L(5) + 2]]} lastColor={OK} />
      <Confetti x={1500} y={300} start={endF} seed={11} />
      <Badge x={1500} y={300} value="8" start={endF} />
      <Label x={1500} y={455} start={endF} size={56} color={OK}>numbers</Label>
      <Chime start={endF} />
    </>
  );
};

// ---------- recap ----------
const Recap: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const w = (i: number, word: string, nth = 0) => wd(scene, i, word, nth);
  const L2 = at(scene, 1), L3 = at(scene, 2);
  const spin = ease(f, w(1, 'repeats'), 60) * 360;
  return (
    <>
      <Label x={960} y={260} start={w(0, 'giant')} end={L2} size={68} weight={900}>A giant number grows step by step</Label>
      <Chip x={960} y={420} center start={w(0, 'follow')} end={L2} color={VIO} soft size={64}>follow only its remainder</Chip>
      <Label x={960} y={190} start={w(1, 'comes')} end={L3 + 400} size={60} weight={900}>Remainder back to the start → it repeats</Label>
      <Label x={960} y={270} start={w(1, 'count')} end={L3 + 400} size={60} weight={800} color={GRN}>Count the full cycles</Label>
      {RING.map((d, i) => {
        if (f < L2) return null;
        const a = (-90 + i * 60 + spin) * (Math.PI / 180);
        return (
          <div key={i} style={{ position: 'absolute', left: 960 + 190 * Math.cos(a) - 38, top: 600 + 190 * Math.sin(a) - 38, width: 76, height: 76, borderRadius: '50%', background: d === 0 ? OK : GRN, color: '#fff', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 52, fontWeight: 900, opacity: ease(f, L2, 10), boxShadow: '0 3px 10px rgba(30,40,80,0.18)' }}>{d}</div>
        );
      })}
      <SignOff start={at(scene, 2, 0.1)} text="Test numbers made of ones with 11!" />
    </>
  );
};

const SCENES: Record<string, SceneComponent> = {
  intro: Intro,
  question: Question,
  asked: Asked,
  try1: Pause,
  'sol1-chain': Chain,
  'sol1-cycle': Cycle,
  sol2: Sol2,
  traps: Traps,
  variant: Variant,
  try2: Pause2,
  'variant-answer': VarAnswer,
  recap: Recap,
};

export const Video: React.FC<{ timeline: Timeline | null }> = ({ timeline }) =>
  timeline ? <Explainer timeline={timeline} scenes={SCENES} badge="AMC 8-style · Level 5" /> : null;

// YouTube thumbnail (`<slug>-thumb`, render.sh -> poster.jpg): the ones staircase. No answer, no choices.
export const Thumb: React.FC = () => (
  <ThumbFrame chip="AMC 8 Practice" lines={['Sevens', <span key="u" style={{ color: RED }}>or Threes?</span>]}>
    <div style={{ position: 'relative', width: 660, height: 600, display: 'flex', flexDirection: 'column', alignItems: 'flex-start', justifyContent: 'center', paddingLeft: 30 }}>
      {[1, 2, 3, 4, 5].map((k) => (
        <div key={k} style={{ fontSize: 86, fontWeight: 900, letterSpacing: 5, lineHeight: 1.12, color: GRN }}>{ones(k)}</div>
      ))}
      <div style={{ fontSize: 64, fontWeight: 900, color: MET, marginTop: 8 }}>… 100 ones</div>
      <div style={{ position: 'absolute', right: 10, top: 90, background: VIO, color: '#fff', borderRadius: 999, padding: '4px 40px', fontSize: 110, fontWeight: 900, boxShadow: '0 6px 16px rgba(30,40,80,0.2)', transform: 'rotate(-5deg)' }}>÷ 7</div>
    </div>
  </ThumbFrame>
);

export type { Scene };
