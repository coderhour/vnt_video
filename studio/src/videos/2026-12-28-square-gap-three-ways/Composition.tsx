import { Audio, Sequence, staticFile, useCurrentFrame } from 'remotion';
import { ease, fadeTo, pop, range } from '../../lib/anim';
import { Explainer, at, type Scene, type SceneComponent, type Timeline } from '../../lib/Explainer';
import { Countdown } from '../../lib/PauseCard';
import { SignOff } from '../../lib/Brand';
import { Confetti } from '../../lib/ui';
import { Tex } from '../../lib/Tex';
import { C } from '../../lib/theme';
import { ThumbFrame } from '../../lib/Thumb';
import WORDS from './words.json';

export const SLUG = '2026-12-28-square-gap-three-ways';
const CHIME = staticFile(`${SLUG}/sfx/fs-541985.mp3`); // Freesound CC0, see sfx/FREESOUND-CREDITS.md
const TICK = staticFile(`${SLUG}/sfx/fs-668355.mp3`);

const T = String.raw;
const col = (hex: string, s: string) => `{\\color{${hex}}${s}}`;
const soft = (hex: string, a = '26') => `${hex}${a}`;
const GAP = C.primary; // gap = green
const SUM = C.violet; // sum = purple
const ORANGE = '#f59e0b';
const TEAL = '#0ea5e9';
const gapColor = (g: number) => (g === 1 ? GAP : g === 2 ? SUM : g === 3 ? ORANGE : TEAL);

// ---------- word timing (words.json) ----------
type Words = Record<string, [string, number][]>;
const WS = (s: Scene, i: number): [string, number][] =>
  (WORDS as unknown as Words)[`${s.id}:${i}`].flatMap(([w, f]) => w.split('-').map((p): [string, number] => [p, f]));
/** Scene-relative frame of a spoken phrase in line i (throws when it is not there). */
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

// ---------- the maths (same as verify.py) ----------
const N = 200;
const WAYS: Record<number, number[]> = {}; // n -> gaps (ascending)
for (let g = 1; g <= 13; g++) for (let s = g + 2; g * s <= N; s += 2) (WAYS[g * s] ??= []).push(g);
const ways = (n: number) => (WAYS[n] ?? []).length;
const ALL = range(N).map((i) => i + 1);
const rowNums = (g: number) => ALL.filter((n) => (WAYS[n] ?? []).includes(g));
const THREE = ALL.filter((n) => ways(n) === 3);
const ROWCOUNT = range(10).map((r) => THREE.filter((n) => Math.floor((n - 1) / 20) === r).length);
if (THREE.length !== 17 || ROWCOUNT.join() !== '0,0,2,4,1,2,1,2,4,1' || ways(45) !== 3 || ways(192) !== 5) throw new Error('data mismatch');

// ---------- small helpers ----------
const Abs: React.FC<{ x: number; y: number; w?: number; start?: number; o?: number; align?: 'left' | 'center'; style?: React.CSSProperties; children: React.ReactNode }> = ({
  x, y, w, start = 0, o = 1, align = 'left', style, children,
}) => {
  const f = useCurrentFrame();
  const p = ease(f, start, 14);
  if (p <= 0 || o <= 0) return null;
  return (
    <div style={{ position: 'absolute', left: align === 'center' && w ? x - w / 2 : x, top: y, width: w, textAlign: align, whiteSpace: 'nowrap', opacity: p * o, transform: `translateY(${(1 - p) * 24}px)`, ...style }}>
      {children}
    </div>
  );
};

const Txt: React.FC<{ x: number; y: number; size?: number; color?: string; weight?: number; start?: number; o?: number; w?: number; align?: 'left' | 'center'; style?: React.CSSProperties; children: React.ReactNode }> = ({
  x, y, size = 48, color = C.ink, weight = 800, start = 0, o = 1, w, align = 'left', style, children,
}) => (
  <Abs x={x} y={y} w={w} align={align} start={start} o={o} style={{ fontSize: Math.max(48, size), fontWeight: weight, color, ...style }}>
    {children}
  </Abs>
);

type Part = [string | React.ReactNode, number];
/** Several parts on one baseline, each fading in at its own frame (a result shows only when said). Strings are KaTeX. */
const Seq: React.FC<{ parts: Part[]; size?: number; gap?: number; color?: string }> = ({ parts, size = 60, gap = 14, color = C.ink }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ display: 'flex', alignItems: 'center', gap, whiteSpace: 'nowrap' }}>
      {parts.map(([t, s], i) => {
        const p = ease(f, s, 10);
        return (
          <span key={i} style={{ display: 'inline-block', opacity: p, transform: `translateY(${(1 - p) * 14}px)`, fontSize: Math.max(48, size * 0.78), fontWeight: 800, color }}>
            {typeof t === 'string' ? <Tex tex={t} size={size} color={color} /> : t}
          </span>
        );
      })}
    </div>
  );
};
const EqA: React.FC<{ x: number; y: number; parts: Part[]; size?: number; o?: number; color?: string; gap?: number }> = ({ x, y, parts, size = 60, o = 1, color, gap }) => {
  const f = useCurrentFrame();
  if (o <= 0 || f < parts[0][1]) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, opacity: o }}>
      <Seq parts={parts} size={size} color={color} gap={gap} />
    </div>
  );
};

const Chime: React.FC<{ start: number }> = ({ start }) => (
  <Sequence from={start} durationInFrames={60} layout="none">
    <Audio src={CHIME} volume={0.3} />
  </Sequence>
);

const Chip: React.FC<{ x: number; y: number; label: React.ReactNode; size?: number; ring?: string; bg?: string; color?: string; o?: number; start?: number }> = ({
  x, y, label, size = 52, ring = C.line, bg = C.card, color = C.ink, o = 1, start = 0,
}) => {
  const f = useCurrentFrame();
  const p = ease(f, start, 12);
  if (p <= 0 || o <= 0) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, transform: `translate(-50%, -50%) scale(${0.8 + 0.2 * p})`, opacity: o * p, background: bg, border: `5px solid ${ring}`, borderRadius: 999, padding: '6px 28px', whiteSpace: 'nowrap', fontSize: Math.max(48, size), fontWeight: 900, color, boxShadow: '0 4px 14px rgba(30,40,80,0.07)' }}>
      {label}
    </div>
  );
};

const Check: React.FC<{ size?: number; color?: string }> = ({ size = 54, color = C.green }) => (
  <svg width={size} height={size} viewBox="0 0 54 54" style={{ flex: 'none' }}>
    <circle cx={27} cy={27} r={27} fill={color} />
    <path d="M15 28 L24 37 L40 19" stroke="#fff" strokeWidth={6} fill="none" strokeLinecap="round" strokeLinejoin="round" />
  </svg>
);
const Cross: React.FC<{ size?: number }> = ({ size = 54 }) => (
  <svg width={size} height={size} viewBox="0 0 54 54" style={{ flex: 'none' }}>
    <circle cx={27} cy={27} r={27} fill={C.red} />
    <path d="M17 17 L37 37 M37 17 L17 37" stroke="#fff" strokeWidth={6} fill="none" strokeLinecap="round" />
  </svg>
);

const Card: React.FC<{ x: number; y: number; w: number; h?: number; start?: number; o?: number; ring?: string; children: React.ReactNode; style?: React.CSSProperties }> = ({
  x, y, w, h, start = 0, o = 1, ring, children, style,
}) => {
  const f = useCurrentFrame();
  const p = ease(f, start, 14);
  if (p <= 0 || o <= 0) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, height: h, boxSizing: 'border-box', background: C.card, borderRadius: 32, padding: '22px 36px', boxShadow: '0 10px 36px rgba(30,40,80,0.08)', border: ring ? `6px solid ${ring}` : undefined, opacity: p * o, transform: `translateY(${(1 - p) * 24}px)`, ...style }}>
      {children}
    </div>
  );
};

const Pad: React.FC<{ children: React.ReactNode; gap?: number; style?: React.CSSProperties }> = ({ children, gap = 22, style }) => (
  <div style={{ display: 'flex', alignItems: 'center', gap, whiteSpace: 'nowrap', ...style }}>{children}</div>
);

/** A red strike bar drawn across its child once `on` is reached. */
const Struck: React.FC<{ on: number; children: React.ReactNode }> = ({ on, children }) => {
  const f = useCurrentFrame();
  const p = ease(f, on, 14);
  return (
    <div style={{ position: 'relative', display: 'inline-block' }}>
      {children}
      <div style={{ position: 'absolute', left: -8, top: '52%', height: 8, width: `calc(${p * 100}% + 16px)`, background: C.red, borderRadius: 4, opacity: p > 0 ? 1 : 0 }} />
    </div>
  );
};

const AnsChip: React.FC<{ x: number; y: number; value: string; start: number }> = ({ x, y, value, start }) => {
  const f = useCurrentFrame();
  const s = pop(f, start);
  return (
    <>
      <Chime start={start} />
      {s > 0 && (
        <div style={{ position: 'absolute', left: x, top: y, transform: `translate(-50%, -50%) scale(${s})`, background: C.green, color: '#fff', borderRadius: 120, padding: '10px 70px', fontSize: 130, fontWeight: 900, whiteSpace: 'nowrap', boxShadow: '0 16px 40px rgba(33,196,93,0.35)' }}>
          {value}
        </div>
      )}
    </>
  );
};

// ---------- question card + choices ----------
const HL: React.FC<{ on?: number; children: React.ReactNode }> = ({ on, children }) => {
  const f = useCurrentFrame();
  const h = on === undefined ? 0 : ease(f, on, 18);
  return (
    <span style={{ backgroundImage: `linear-gradient(${soft(C.primary, '40')}, ${soft(C.primary, '40')})`, backgroundSize: `${h * 100}% 100%`, backgroundRepeat: 'no-repeat', borderRadius: 8, padding: '0 6px' }}>{children}</span>
  );
};
type Marks = { n?: number; xy?: number; order?: number; exact?: number };
const QCard: React.FC<{ x: number; y: number; w: number; size?: number; start?: number; marks?: Marks; variant?: boolean }> = ({ x, y, w, size = 52, start = 0, marks = {}, variant }) => (
  <Card x={x} y={y} w={w} start={start} style={{ padding: '26px 44px' }}>
    <div style={{ fontSize: size, fontWeight: 700, lineHeight: 1.4 }}>
      {variant ? (
        <>For how many positive integers <Tex tex="n" size={size} /> from <Tex tex="1" size={size} /> to <Tex tex="150" size={size} /> can <Tex tex="n" size={size} /> be written as{' '}</>
      ) : (
        <>For how many positive integers <HL on={marks.n}><Tex tex={T`n \le 200`} size={size} /></HL> can <Tex tex="n" size={size} /> be written as{' '}</>
      )}
      <HL on={marks.xy}><Tex tex={T`x^2 - y^2`} size={size} /></HL>, with <HL on={marks.order}><Tex tex={T`x > y > 0`} size={size} /></HL> integers, in{' '}
      <HL on={marks.exact}><b style={{ fontWeight: 900 }}>exactly <Tex tex={variant ? '4' : '3'} size={size} /> ways</b></HL>?
    </div>
  </Card>
);

const ChoiceRow: React.FC<{ x: number; y: number; items: string[]; lit: (i: number) => number; size?: number; gap?: number }> = ({ x, y, items, lit, size = 64, gap = 26 }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x, top: y, display: 'flex', gap }}>
      {items.map((tx, i) => {
        const p = ease(f, lit(i), 10);
        return (
          <div key={i} style={{ background: C.card, border: `5px solid ${C.violet}`, borderRadius: 22, padding: '10px 28px', display: 'flex', alignItems: 'center', gap: 14, opacity: p, transform: `translateY(${(1 - p) * 20}px)`, boxShadow: '0 4px 14px rgba(30,40,80,0.07)' }}>
            <span style={{ color: C.violet, fontSize: 48, fontWeight: 900 }}>{'ABCDE'[i]}</span>
            <span style={{ fontSize: size, fontWeight: 900 }}>{tx}</span>
          </div>
        );
      })}
    </div>
  );
};
const CH1 = ['17', '19', '28', '34', '40'];
const CH2 = ['3', '4', '5', '6', '7'];

const ChoiceRow2: React.FC<{ x: number; y: number; items: string[]; first: number; size?: number; gap?: number }> = ({ x, y, items, first, size = 58, gap = 20 }) => (
  <div style={{ position: 'absolute', left: x, top: y, display: 'flex', gap }}>
    {items.map((tx, i) => (
      <div key={i} style={{ background: C.card, border: `5px solid ${C.violet}`, borderRadius: 22, padding: '10px 28px', display: 'flex', alignItems: 'center', gap: 14 }}>
        <span style={{ color: C.violet, fontSize: 48, fontWeight: 900 }}>{'ABCDE'[first + i]}</span>
        <span style={{ fontSize: size, fontWeight: 900 }}>{tx}</span>
      </div>
    ))}
  </div>
);
const PauseChoices: React.FC<{ items: string[]; x: number; y: number }> = ({ items, x, y }) => (
  <>
    <ChoiceRow2 x={x} y={y} items={items.slice(0, 3)} first={0} />
    <ChoiceRow2 x={x} y={y + 125} items={items.slice(3)} first={3} />
  </>
);

// =====================================================================
// the two-hundred chart: 20 columns x 10 rows, a dot per way
// =====================================================================
const CX = 80;
const CY = 140;
const CW = 56;
const CH = 64;
const cellL = (n: number) => CX + ((n - 1) % 20) * CW;
const cellT = (n: number) => CY + Math.floor((n - 1) / 20) * CH;

type DotFn = (n: number, g: number) => number | undefined;
const Chart: React.FC<{ dot?: DotFn; fill?: (n: number) => number; rings?: { n: number; color: string; start: number }[]; ringO?: number; start?: number }> = ({ dot, fill, rings = [], ringO = 1, start = 0 }) => {
  const f = useCurrentFrame();
  const p = ease(f, start, 14);
  if (p <= 0) return null;
  return (
    <div style={{ position: 'absolute', left: 0, top: 0, opacity: p }}>
      {ALL.map((n) => {
        const fl = fill ? fill(n) : 0;
        return (
          <div key={n} style={{ position: 'absolute', left: cellL(n), top: cellT(n), width: CW, height: CH, boxSizing: 'border-box', border: `2px solid ${C.line}`, background: fl > 0 ? `rgba(12,194,129,${0.28 * fl})` : C.card, fontSize: n > 99 ? 24 : 28, lineHeight: '38px', fontWeight: 800, color: fl > 0 ? C.ink : '#6b7280', textAlign: 'center', paddingTop: 3 }}>
            {n}
          </div>
        );
      })}
      {ALL.flatMap((n) =>
        (WAYS[n] ?? []).map((g, slot) => {
          const st = dot ? dot(n, g) : undefined;
          if (st === undefined) return null;
          const d = pop(f, st);
          if (d <= 0) return null;
          return <div key={`${n}-${g}`} style={{ position: 'absolute', left: cellL(n) + 4 + slot * 10, top: cellT(n) + CH - 14, width: 8, height: 8, borderRadius: 4, background: gapColor(g), transform: `scale(${d})` }} />;
        }),
      )}
      {rings.map((r) => {
        const rp = ease(f, r.start, 12);
        if (rp <= 0) return null;
        return <div key={r.n} style={{ position: 'absolute', left: cellL(r.n) - 5, top: cellT(r.n) - 5, width: CW + 10, height: CH + 10, boxSizing: 'border-box', border: `6px solid ${r.color}`, borderRadius: 14, opacity: rp * ringO, transform: `scale(${1.5 - 0.5 * rp})`, background: 'transparent' }} />;
      })}
    </div>
  );
};

// =====================================================================
// intro
// =====================================================================
const Intro: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const sq = (y: number, i: number) => (
    <Card key={i} x={800} y={y} w={860} start={-14 + i * 4} ring={C.line} style={{ padding: '14px 30px' }}>
      <Pad style={{ justifyContent: 'center' }}>
        <Tex tex={T`45 = \square^2 - \square^2`} size={76} />
      </Pad>
    </Card>
  );
  return (
    <>
      <div style={{ position: 'absolute', left: 130, top: 250, width: 460, height: 300, borderRadius: 48, background: C.card, border: `8px solid ${C.violet}`, boxShadow: '0 16px 50px rgba(30,40,80,0.12)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 200, fontWeight: 900, color: C.violet }}>45</div>
      <div style={{ position: 'absolute', left: 190, top: 600, width: 340, textAlign: 'center', background: C.violet, color: '#fff', borderRadius: 999, padding: '10px 0', fontSize: 62, fontWeight: 900, opacity: ease(f, -14, 14) }}>3 ways</div>
      {[210, 400, 590].map((y, i) => sq(y, i))}
    </>
  );
};

// =====================================================================
// question
// =====================================================================
const Question: SceneComponent = ({ scene }) => (
  <>
    <QCard
      x={210} y={130} w={1500} size={54} start={at(scene, 0, 0.02)}
      marks={{ n: wf(scene, 0, 'up to'), xy: wf(scene, 0, 'written as x', 2), order: wf(scene, 1, 'x bigger', 0, 0, 0), exact: wf(scene, 1, 'exactly three') }}
    />
    <ChoiceRow x={431} y={600} items={CH1} lit={(i) => at(scene, 0, 0.05 + i * 0.03)} />
  </>
);

// =====================================================================
// asked
// =====================================================================
const Asked: SceneComponent = ({ scene }) => {
  const w = (i: number, p: string, skip = 0, off = 0, nth = 0) => wf(scene, i, p, skip, off, nth);
  const chips: [string, string, boolean, number][] = [
    ['2 ways', C.red, false, w(2, 'not two')],
    ['3 ways', C.green, true, w(2, 'exactly three')],
    ['4 ways', C.red, false, w(2, 'not four')],
  ];
  return (
    <>
      <QCard x={210} y={130} w={1500} size={48} start={0} marks={{ exact: w(2, 'exactly three') }} />
      <Chip x={1140} y={405} label={<Tex tex={T`x > y \ge 1`} size={64} />} ring={C.violet} bg={soft(C.violet, '14')} start={w(1, 'at least')} />
      <Chip x={740} y={405} label={<Tex tex={T`(x,\, y)`} size={64} />} ring={C.line} start={w(1, 'x and y')} />
      {chips.map(([t, c, ok, st], i) => (
        <Card key={t} x={280 + i * 470} y={490} w={420} start={st} ring={c} style={{ padding: '14px 24px' }}>
          <Pad style={{ justifyContent: 'center' }}>
            {ok ? <Check size={58} /> : <Cross size={58} />}
            <span style={{ fontSize: 58, fontWeight: 900, color: c }}>{t}</span>
          </Pad>
        </Card>
      ))}
      <ChoiceRow x={431} y={690} items={CH1} lit={() => 0} />
    </>
  );
};

const TryOne: SceneComponent = ({ scene }) => (
  <>
    <QCard x={90} y={135} w={1180} size={48} start={0} />
    <PauseChoices items={CH1} x={90} y={600} />
    <Countdown scene={scene} seconds={5} x={1560} y={540} tick={TICK} />
  </>
);

// =====================================================================
// sol1-key
// =====================================================================
const Sol1Key: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const w = (i: number, p: string, skip = 0, off = 0, nth = 0) => wf(scene, i, p, skip, off, nth);
  const t6 = w(6, 'gap'); // later than 'the sum', so the third way stays up
  const top = fadeTo(f, t6, 0, 12);
  const mid = fadeTo(f, w(5, 'one times'), 0, 10);
  const t23 = w(5, 'twenty three');
  const t22 = w(5, 'twenty two');
  return (
    <>
      <EqA x={150} y={130} size={64} o={top} parts={[
        [T`45 =`, w(0, 'forty five')], [T`7^2`, w(0, 'seven')], [T`{}- 2^2`, w(0, 'two')], [T`= 49 - 4`, w(0, 'forty nine')],
      ]} />
      <EqA x={150} y={212} size={64} o={top} parts={[
        [T`45 =`, w(1, 'nine')], [T`9^2`, w(1, 'nine')], [T`{}- 6^2`, w(1, 'six')], [T`= 81 - 36`, w(1, 'eighty one')],
      ]} />
      <EqA x={150} y={294} size={64} o={top * fadeTo(f, t23, 0, 10)} color={ORANGE} parts={[[T`45 = \text{?}^2 - \text{?}^2`, w(1, 'third')]]} />
      <EqA x={150} y={294} size={64} o={top} parts={[[T`45 = 23^2 - 22^2`, t23], [T`= 529 - 484`, t22 + 6]]} />
      <Chip x={1530} y={320} label="3 ways" size={56} ring={C.green} bg={soft(C.green, '18')} color={C.green} start={t22 + 16} o={top} />
      {/* L2: gap and sum of (7, 2) */}
      <Card x={150} y={392} w={820} start={w(2, 'gap')} ring={GAP} o={mid} style={{ padding: '4px 36px' }}>
        <Seq size={58} parts={[[col(GAP, T`\text{gap}\;\, x - y`), w(2, 'gap')], [col(GAP, T`= 7 - 2`), w(2, 'is five')], [col(GAP, T`= 5`), w(2, 'five')]]} />
      </Card>
      <Card x={150} y={510} w={820} start={w(2, 'sum')} ring={SUM} o={mid} style={{ padding: '4px 36px' }}>
        <Seq size={58} parts={[[col(SUM, T`\text{sum}\;\, x + y`), w(2, 'sum')], [col(SUM, T`= 7 + 2`), w(2, 'plus')], [col(SUM, T`= 9`), w(2, 'nine')]]} />
      </Card>
      {/* L3 */}
      <Card x={1000} y={392} w={800} start={w(3, 'five times')} o={mid} style={{ padding: '4px 36px' }}>
        <Seq size={58} parts={[[col(GAP, '5'), w(3, 'five')], [T`{}\times`+ col(SUM, ' 9'), w(3, 'nine')], [T`= 45`, w(3, 'forty five')]]} />
      </Card>
      <Card x={1000} y={510} w={800} start={w(3, 'gap three')} o={mid} style={{ padding: '4px 36px' }}>
        <Seq size={58} parts={[[col(GAP, T`\text{gap }3,`), w(3, 'gap three')], [col(SUM, T`\text{sum }15`), w(3, 'sum fifteen')]]} />
        <div style={{ marginTop: 6 }}>
          <Seq size={58} parts={[[col(GAP, '3') + T`\times` + col(SUM, '15'), w(3, 'sum fifteen', 0, 22)], [T`= 45`, w(3, 'forty five', 0, 0, 1)]]} />
        </div>
      </Card>
      {/* L4 identity */}
      <Card x={150} y={720} w={1620} start={w(4, 'x')} ring={C.ink} style={{ padding: '4px 36px', borderRadius: 28, border: `7px solid ${C.ink}` }} o={top}>
        <Seq size={60} parts={[[T`x^2 - y^2`, w(4, 'x')], [T`= (x - y)(x + y)`, w(4, 'is always')], [`= ${col(GAP, T`\text{gap}`)} \\times ${col(SUM, T`\text{sum}`)}`, w(4, 'gap')]]} />
      </Card>
      {/* L5 */}
      <Card x={150} y={392} w={820} start={w(5, 'one times')} ring={GAP} style={{ padding: '4px 36px' }} o={top}>
        <Seq size={58} parts={[[col(GAP, '1') + T`\times` + col(SUM, '45'), w(5, 'one times')]]} />
      </Card>
      <Card x={150} y={510} w={820} start={w(5, 'gap one')} ring={SUM} style={{ padding: '4px 36px' }} o={top}>
        <Seq size={58} parts={[[col(GAP, T`\text{gap }1,`), w(5, 'gap one')], [col(SUM, T`\text{sum }45`), w(5, 'sum forty five')]]} />
      </Card>
      <Card x={1000} y={392} w={800} start={t23} style={{ padding: '4px 36px' }} o={top}>
        <Seq size={58} parts={[[T`x = 23,\; y = 22`, t23]]} />
      </Card>
      {/* L6 */}
      <EqA x={150} y={120} size={72} parts={[[col(SUM, T`\text{sum}`) + '-' + col(GAP, T`\text{gap}`), t6], [T`= 2y`, w(6, 'two y')]]} />
      <EqA x={150} y={250} size={72} parts={[[col(SUM, T`\text{sum}`) + '>' + col(GAP, T`\text{gap}`), w(6, 'so the sum')]]} />
      <EqA x={150} y={380} size={72} parts={[[col(GAP, T`\text{gap odd}`) + T`\Rightarrow` + col(SUM, T`\text{sum odd}`), w(6, 'odd')]]} />
      <EqA x={150} y={510} size={72} parts={[[col(GAP, T`\text{gap even}`) + T`\Rightarrow` + col(SUM, T`\text{sum even}`), w(6, 'when')]]} />
    </>
  );
};

// =====================================================================
// sol1-rows
// =====================================================================
const Sol1Rows: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const w = (i: number, p: string, skip = 0, off = 0, nth = 0) => wf(scene, i, p, skip, off, nth);
  const PX = 1270;
  const sweep = (g: number, t0: number, total: number): DotFn => {
    const nums = rowNums(g);
    const step = total / nums.length;
    return (n) => {
      const i = nums.indexOf(n);
      return i < 0 ? undefined : t0 + Math.round(i * step);
    };
  };
  const s1 = sweep(1, w(1, 'from three'), w(1, 'ninety nine', 0, 20) - w(1, 'from three'));
  const s2 = sweep(2, w(2, 'every multiple'), w(2, 'two hundred') - w(2, 'every multiple'));
  const s3 = sweep(3, w(3, 'times five', 1), w(3, 'sixty five') - w(3, 'times five', 1));
  const g4 = w(4, 'gaps four');
  const g4end = w(4, 'add shorter', 0, 40);
  const gStart = (g: number) => (g === 13 ? w(4, 'gap thirteen') : g4 + Math.round(((g - 4) * (g4end - g4)) / 9));
  const dot: DotFn = (n, g) => {
    if (g === 1) return s1(n, g);
    if (g === 2) return s2(n, g);
    if (g === 3) return s3(n, g);
    if (g === 13) return w(4, 'thirteen times');
    return gStart(g) + 6 + rowNums(g).indexOf(n) * 2;
  };
  const rows = fadeTo(f, g4, 0, 10);
  const tealRow = (g: number) => {
    const r = rowNums(g);
    return g === 13 ? `gap 13: ${r[0]} = 13 × 15` : `gap ${g}: ${r[0]} … ${r[r.length - 1]}`;
  };
  return (
    <>
      <Chart dot={dot} start={0} />
      <Txt x={PX} y={140} size={50} color={GAP} start={w(0, 'gap one')} o={rows}>gap 1</Txt>
      <EqA x={PX} y={200} size={56} o={rows} parts={[[T`1 \times 3,`, w(0, 'one times three')], [T`1 \times 5,`, w(0, 'one times five')], [T`\dots`, w(0, 'and so on')]]} />
      <Txt x={PX} y={290} size={50} color={SUM} start={w(2, 'gap two')} o={rows}>gap 2</Txt>
      <EqA x={PX} y={350} size={56} o={rows} parts={[[T`2 \times 4,`, w(2, 'two times four')], [T`2 \times 6,`, w(2, 'two times six')], [T`\dots`, w(2, 'and up')]]} />
      <EqA x={PX} y={415} size={56} o={rows} parts={[[T`\text{up to } 2 \times 100`, w(2, 'to two hundred')]]} />
      <Txt x={PX} y={510} size={50} color={ORANGE} start={w(3, 'gap three')} o={rows}>gap 3</Txt>
      <EqA x={PX} y={570} size={56} o={rows} parts={[[T`3 \times 5,`, w(3, 'three times five')], [T`3 \times 7,`, w(3, 'three times seven')], [T`\dots`, w(3, 'up to')]]} />
      <EqA x={PX} y={635} size={56} o={rows} parts={[[T`\text{up to } 3 \times 65`, w(3, 'times sixty five')]]} />
      {range(10).map((i) => (
        <Txt key={i} x={PX} y={140 + i * 54} size={48} color={TEAL} start={gStart(i + 4)} o={1 - rows}>
          {tealRow(i + 4)}
        </Txt>
      ))}
      <EqA x={PX} y={690} size={56} parts={[[T`14 \times 16`, w(5, 'fourteen times')], [T`= 224`, w(5, 'two hundred')]]} />
      <EqA x={PX} y={760} size={56} parts={[[col(C.red, T`224 > 200`), w(5, 'too big')], [<span key="t" style={{ color: C.red }}>stop</span>, w(5, 'we stop')]]} />
    </>
  );
};

// =====================================================================
// sol1-count
// =====================================================================
const Sol1Count: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const w = (i: number, p: string, skip = 0, off = 0, nth = 0) => wf(scene, i, p, skip, off, nth);
  const PX = 1270;
  const rowT = (r: number) => w(2, 'count them') + r * 5;
  const fill = (n: number) => (ways(n) === 3 ? ease(f, rowT(Math.floor((n - 1) / 20)), 10) : 0);
  const l1o = fadeTo(f, w(1, 'fifteen'), 0, 10);
  const l2o = fadeTo(f, w(2, 'let\'s light'), 0, 10);
  const ans = w(3, 'answer');
  const dotsTxt = (n: number, k: number, st: number, k0: number, ring: string, y: number, o: number) => (
    <Card x={PX} y={y} w={590} start={st} o={o} ring={ring} style={{ padding: '10px 26px' }}>
      <Seq size={64} parts={[[`${n}`, st], [<span key="d" style={{ fontSize: 56, fontWeight: 900, color: C.ink }}>→ {k} dots</span>, k0]]} gap={20} />
    </Card>
  );
  return (
    <>
      <Chart dot={() => 0} fill={fill} start={-14} ringO={l2o} rings={[
        { n: 45, color: ORANGE, start: w(0, 'forty five') },
        { n: 15, color: C.green, start: w(1, 'fifteen') },
        { n: 96, color: TEAL, start: w(1, 'ninety six') },
        { n: 192, color: C.red, start: w(1, 'one hundred ninety two') },
      ]} />
      {ROWCOUNT.map((c, r) => (
        <Txt key={r} x={1233} y={CY + r * CH + 8} size={48} color={C.green} weight={900} start={rowT(r) + 4} o={fadeTo(f, ans, 1, 1)} w={60} align="center" style={{ textAlign: 'center' }}>
          {c}
        </Txt>
      ))}
      {dotsTxt(45, 3, w(0, 'forty five'), w(0, 'three dots'), ORANGE, 160, fadeTo(f, w(1, 'fifteen'), 0, 10))}
      {dotsTxt(15, 2, w(1, 'fifteen'), w(1, 'two'), C.green, 160, l2o)}
      {dotsTxt(96, 4, w(1, 'ninety six'), w(1, 'four'), TEAL, 290, l2o)}
      {dotsTxt(192, 5, w(1, 'one hundred ninety two'), w(1, 'five'), C.red, 420, l2o)}
      <Txt x={PX} y={200} size={52} color={C.green} start={w(2, 'exactly three')} o={fadeTo(f, ans, 0, 10)}>exactly three dots</Txt>
      <Abs x={PX} y={300} start={w(2, 'light up')} o={fadeTo(f, ans, 0, 10)}>
        <Pad gap={18}>
          <div style={{ width: 56, height: 64, border: `2px solid ${C.line}`, background: 'rgba(12,194,129,0.28)', borderRadius: 6 }} />
          <span style={{ fontSize: 48, fontWeight: 800, color: C.muted }}>lit up, row by row</span>
        </Pad>
      </Abs>
      <Txt x={PX} y={400} size={48} color={C.muted} start={w(2, 'row by row')} o={fadeTo(f, ans, 0, 10)}>← cells lit in each row</Txt>
      <Txt x={PX} y={130} size={48} color={C.green} start={ans}>0+0+2+4+1+2+1+2+4+1</Txt>
      <Txt x={PX} y={230} size={150} color={C.green} weight={900} start={w(3, 'seventeen')}>= 17</Txt>
      <AnsChip x={PX + 295} y={560} value="A  17" start={lineEnd(scene, 3)} />
      <Confetti x={PX + 295} y={560} start={lineEnd(scene, 3)} seed={17} />
    </>
  );
};

// =====================================================================
// sol2-families
// =====================================================================
const Sol2Families: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const w = (i: number, p: string, skip = 0, off = 0, nth = 0) => wf(scene, i, p, skip, off, nth);
  const tSix = w(2, 'six');
  const red = ease(f, tSix, 14);
  const fam = [
    { x: 150, t: 'n odd', sub: '3, 5, 7, 9, …', ring: C.green },
    { x: 690, t: 'n = 4m', sub: '4, 8, 12, 16, …', ring: C.violet },
    { x: 1230, t: 'n = 4m + 2', sub: '6, 10, 14, …', ring: C.amber },
  ];
  const tab: [string, boolean, number][] = [['odd × odd', true, w(1, 'both odd')], ['even × even', true, w(1, 'even')], ['odd × even', false, w(1, 'so')]];
  return (
    <>
      <EqA x={150} y={125} size={64} parts={[[`n = ${col(GAP, T`\text{gap}`)} \\times ${col(SUM, T`\text{sum}`)}`, w(0, 'every way')], [T`= d \times e,`, w(0, 'factor pair')], [T`d < e`, w(0, 'smaller gap')]]} />
      {tab.map(([t, ok, st], i) => (
        <Card key={t} x={150 + i * 540} y={235} w={510} start={st} ring={ok ? C.green : C.red} style={{ padding: '10px 20px' }}>
          <Pad style={{ justifyContent: 'center' }}>
            {ok ? <Check size={52} /> : <Cross size={52} />}
            <span style={{ fontSize: 50, fontWeight: 900, color: ok ? C.green : C.red }}>{t}</span>
          </Pad>
        </Card>
      ))}
      {fam.map((c, i) => {
        const third = i === 2;
        const ring = third ? (red > 0.5 ? C.red : c.ring) : c.ring;
        return (
          <Card key={i} x={c.x} y={365} w={510} h={465} start={w(1, 'three families') + i * 8} ring={ring} style={{ padding: '18px 24px', background: third && red > 0.5 ? soft(C.red, '0d') : C.card }}>
            <div style={{ fontSize: 58, fontWeight: 900, color: ring, whiteSpace: 'nowrap' }}>{c.t}</div>
            <div style={{ fontSize: 50, fontWeight: 900, marginTop: 14, whiteSpace: 'nowrap', opacity: third ? red : 1, color: third ? C.red : C.ink }}>{c.sub}</div>
            {third && (
              <>
                <div style={{ fontSize: 48, fontWeight: 800, color: C.red, whiteSpace: 'nowrap', marginTop: 16, opacity: ease(f, w(3, 'odd times odd'), 10) }}>odd × odd = odd</div>
                <div style={{ fontSize: 48, fontWeight: 800, color: C.red, whiteSpace: 'nowrap', marginTop: 8, opacity: ease(f, w(3, 'even times even'), 10) }}>even × even = 4k</div>
                <div style={{ fontSize: 60, fontWeight: 900, color: C.red, whiteSpace: 'nowrap', marginTop: 12, opacity: ease(f, w(3, 'no ways'), 10) }}>0 ways</div>
              </>
            )}
          </Card>
        );
      })}
    </>
  );
};

// =====================================================================
// sol2-odd
// =====================================================================
const Sol2Odd: SceneComponent = ({ scene }) => {
  const w = (i: number, p: string, skip = 0, off = 0, nth = 0) => wf(scene, i, p, skip, off, nth);
  const RX = 1170;
  const ps = ['5', '7', '11', '13', '17', '19'];
  const prod = [45, 63, 99, 117, 153, 171];
  const psT = [w(3, 'five'), w(3, 'seven'), w(3, 'eleven'), w(3, 'thirteen'), w(3, 'seventeen'), w(3, 'nineteen')];
  return (
    <>
      <Chip x={245} y={180} label="n odd" size={60} ring={C.green} bg={soft(C.green, '18')} color={C.green} start={w(0, 'odd numbers')} />
      <Txt x={400} y={148} size={48} color={C.muted} start={w(0, 'odd times odd')}>every pair is odd × odd</Txt>
      <EqA x={150} y={236} size={62} parts={[[T`45 =`, w(1, 'forty five')], [T`3 \times 3`, w(1, 'three times three')], [T`{}\times 5`, w(1, 'times five')]]} />
      <Txt x={150} y={314} size={50} color={C.violet} start={w(2, 'prime squared')}>prime² × another prime</Txt>
      <EqA x={150} y={380} size={56} parts={[[T`1 \times 45,`, w(2, 'forty five')], [T`3 \times 15,`, w(2, 'fifteen')], [T`5 \times 9`, w(2, 'five and nine')]]} />
      <EqA x={150} y={450} size={56} parts={[[T`9 \times {}`, w(3, 'nine times')], ...ps.map((p, i): Part => [p + (i < 5 ? ',' : ''), psT[i]])]} gap={12} />
      {prod.map((n, i) => (
        <Chip key={n} x={225 + i * 175} y={578} label={n} size={52} ring={C.green} bg={soft(C.green, '14')} start={psT[i] + 6} />
      ))}
      <Chip x={1270} y={578} label="6" size={56} ring={C.green} bg={soft(C.green, '14')} color={C.green} start={w(3, 'six numbers')} />
      <EqA x={150} y={648} size={56} parts={[[T`25 \times 3,`, w(4, 'twenty five')], [T`7`, w(4, 'seven')]]} />
      <Chip x={620} y={684} label="75" size={52} ring={C.green} bg={soft(C.green, '14')} start={w(4, 'three') + 6} />
      <Chip x={800} y={684} label="175" size={52} ring={C.green} bg={soft(C.green, '14')} start={w(4, 'seven') + 6} />
      <Chip x={1010} y={684} label="2" size={56} ring={C.green} bg={soft(C.green, '14')} color={C.green} start={w(4, 'two')} />
      <EqA x={150} y={754} size={56} parts={[[T`49 \times 3`, w(4, 'forty nine')]]} />
      <Chip x={560} y={790} label="147" size={52} ring={C.green} bg={soft(C.green, '14')} start={w(4, 'three', 0, 6, 1)} />
      <Chip x={800} y={790} label="1" size={56} ring={C.green} bg={soft(C.green, '14')} color={C.green} start={w(4, 'one')} />
      <EqA x={RX} y={240} size={56} parts={[[T`1 \times p^5,`, w(5, 'has three')], [T`p \times p^4,`, w(5, 'has three', 0, 8)], [T`p^2 \times p^3`, w(5, 'has three', 0, 16)]]} />
      <EqA x={RX} y={335} size={60} parts={[[T`3^5 = 243 > 200`, w(5, 'two hundred forty three')]]} />
      <Txt x={RX} y={425} size={48} color={C.muted} start={w(5, 'too big')}>too big!</Txt>
      <EqA x={RX} y={640} size={78} parts={[[col(C.green, T`6 + 2 + 1`), w(6, 'odd')], [col(C.green, '= 9'), w(6, 'nine')]]} />
    </>
  );
};

// =====================================================================
// sol2-four
// =====================================================================
const MS = [12, 18, 20, 28, 32, 44, 45, 50];
const Sol2Four: SceneComponent = ({ scene }) => {
  const w = (i: number, p: string, skip = 0, off = 0, nth = 0) => wf(scene, i, p, skip, off, nth);
  const X = (i: number) => 255 + i * 205;
  const mT = [w(3, 'twelve'), w(4, 'eighteen'), w(3, 'twenty'), w(3, 'twenty eight'), w(5, 'thirty two'), w(3, 'forty four'), w(4, 'forty five'), w(4, 'fifty')];
  return (
    <>
      <EqA x={150} y={122} size={60} parts={[[T`n = 4m`, w(0, 'four times m')], [T`= (2a)(2b)`, w(0, 'two a')]]} />
      <EqA x={150} y={197} size={60} parts={[[T`a \times b = m,\quad a < b`, w(1, 'a times b')]]} />
      <EqA x={900} y={197} size={60} parts={[[T`n:\ 3\text{ ways} \Leftrightarrow m:\ 3\text{ pairs}`, w(1, 'n has three')]]} />
      <EqA x={150} y={272} size={60} parts={[[T`n \le 200 \to m \le 50`, w(2, 'm is at most')]]} />
      <Chip x={1130} y={328} label="2 can join" size={52} ring={C.violet} bg={soft(C.violet, '14')} start={w(2, 'two can join')} />
      <EqA x={150} y={347} size={58} parts={[[T`4 \times 3, 5, 7, 11`, w(3, 'four times')]]} />
      <EqA x={150} y={422} size={58} parts={[[T`9 \times 2,`, w(4, 'nine times')], [T`9 \times 5,`, w(4, 'five')], [T`25 \times 2`, w(4, 'twenty five')]]} />
      <EqA x={150} y={497} size={58} parts={[[T`2^5 = 32:`, w(5, 'two to the fifth')], [T`1 \times 32,`, w(5, 'one times')], [T`2 \times 16,`, w(5, 'two times sixteen')], [T`4 \times 8`, w(5, 'four times eight')]]} />
      {MS.map((m, i) => (
        <Chip key={m} x={X(i)} y={628} label={m} size={56} ring={C.violet} bg={soft(C.violet, '14')} start={mT[i] + 6} />
      ))}
      {MS.map((m, i) => (
        <Txt key={`a${m}`} x={X(i)} y={678} w={140} align="center" size={48} color={C.muted} start={w(6, 'so eight') + i * 6}>×4 ↓</Txt>
      ))}
      {MS.map((m, i) => (
        <Chip key={`n${m}`} x={X(i)} y={797} label={m * 4} size={56} ring={C.green} bg={soft(C.green, '14')} start={w(6, 'so eight') + 4 + i * 6} />
      ))}
      <EqA x={1250} y={480} size={74} parts={[[col(C.green, T`9 + 8`), w(6, 'nine')], [col(C.green, '= 17'), w(6, 'seventeen')]]} />
      <Txt x={1760} y={486} start={w(6, 'same answer')}><Check size={78} /></Txt>
      <Txt x={1000} y={400} size={48} color={C.muted} start={w(7, 'big')}>big range? count factor pairs</Txt>
    </>
  );
};

// =====================================================================
// traps
// =====================================================================
const TrapCard: React.FC<{ x: number; y: number; w?: number; h?: number; start: number; o?: number; title: string; children: React.ReactNode }> = ({ x, y, w = 880, h = 335, start, o = 1, title, children }) => (
  <Card x={x} y={y} w={w} h={h} start={start} o={o} ring={C.red} style={{ background: soft(C.red, '0a'), padding: '14px 30px' }}>
    <div style={{ fontSize: 50, fontWeight: 900, color: C.red, whiteSpace: 'nowrap' }}>{title}</div>
    {children}
  </Card>
);
const Traps: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const w = (i: number, p: string, skip = 0, off = 0, nth = 0) => wf(scene, i, p, skip, off, nth);
  const dim = (i: number) => fadeTo(f, w(i, 'choice'), 0.55, 12);
  const g1 = fadeTo(f, w(5, 'thirty four'), 0, 10);
  const tTie = w(2, 'ties');
  const tBar = w(6, 'twenty eight');
  const bar = ease(f, tBar, 24);
  return (
    <>
      {/* B */}
      <TrapCard x={60} y={130} start={w(0, 'choice b')} title="B 19: ties count" o={dim(3) * g1}>
        <EqA x={30} y={75} size={56} parts={[[T`81 = 1 \times 81 = 3 \times 27,`, w(1, 'eighty one')], [<Struck key="a" on={tTie}><Tex tex={col(C.red, T`9 \times 9`)} size={56} /></Struck>, w(1, 'nine times nine')]]} />
        <EqA x={30} y={155} size={56} parts={[[T`64 = 2 \times 32 = 4 \times 16,`, w(1, 'sixty four')], [<Struck key="b" on={tTie}><Tex tex={col(C.red, T`8 \times 8`)} size={56} /></Struck>, w(1, 'eight times eight')]]} />
        <EqA x={30} y={232} size={62} parts={[[col(C.red, T`17 + 2 = 19`), w(2, 'seventeen')]]} />
      </TrapCard>
      {/* C */}
      <TrapCard x={970} y={130} start={w(3, 'choice c')} title="C 28: three or more" o={g1}>
        <Txt x={30} y={80} size={48} color={C.muted} start={w(3, 'three ways')}>3, 4 or 5 ways</Txt>
        <EqA x={30} y={170} size={66} parts={[[col(C.red, T`17 + 10 + 1 = 28`), w(3, 'or more')]]} />
      </TrapCard>
      <TrapCard x={60} y={490} start={w(4, 'forgot')} title="C 28: odd × even counted" o={g1}>
        <EqA x={30} y={78} size={56} parts={[[T`12 =`, w(4, 'two factors')], [<Struck key="a" on={w(4, 'odd times even')}><Tex tex={T`1 \times 12,`} size={56} /></Struck>, w(4, 'two factors')], [T`2 \times 6,`, w(4, 'two factors')], [<Struck key="b" on={w(4, 'odd times even', 0, 10)}><Tex tex={T`3 \times 4`} size={56} /></Struck>, w(4, 'two factors')]]} gap={26} />
        <Txt x={30} y={175} size={48} color={C.ink} start={w(4, 'even')}>12 really has one way: 2 × 6</Txt>
      </TrapCard>
      {/* D */}
      <TrapCard x={60} y={290} start={w(5, 'thirty four')} title="D 34: counted twice">
        <EqA x={30} y={110} size={84} parts={[[col(C.red, '17'), w(5, 'seventeen')], [col(C.red, T`{}+ 17`), w(5, 'twice')], [col(C.red, '= 34'), w(5, 'twice', 0, 10)]]} />
      </TrapCard>
      {/* E */}
      <TrapCard x={970} y={290} start={w(6, 'choice e')} title="E 40: too many">
        <Abs x={30} y={95} start={tBar}>
          <div style={{ position: 'relative', width: 800, height: 64, background: '#eef0f6', borderRadius: 12 }}>
            <div style={{ width: 560 * bar, height: 64, background: C.green, borderRadius: 12, color: '#fff', fontSize: 48, fontWeight: 900, textAlign: 'center', lineHeight: '64px', overflow: 'hidden' }}>{bar > 0.9 ? '28' : ''}</div>
            <div style={{ position: 'absolute', left: 680, top: -8, width: 6, height: 80, background: C.red }} />
            <div style={{ position: 'absolute', left: 794, top: -8, width: 6, height: 80, background: C.red }} />
            <div style={{ position: 'absolute', left: 640, top: 74, width: 86, textAlign: 'center', fontSize: 48, fontWeight: 900, color: C.red }}>34</div>
            <div style={{ position: 'absolute', left: 726, top: 74, width: 86, textAlign: 'center', fontSize: 48, fontWeight: 900, color: C.red }}>40</div>
          </div>
        </Abs>
        <Txt x={30} y={250} size={48} color={C.ink} start={tBar}>3 ways or more: 28 numbers</Txt>
      </TrapCard>
    </>
  );
};

// =====================================================================
// variant
// =====================================================================
const VariantScene: SceneComponent = ({ scene }) => (
  <>
    <QCard x={210} y={140} w={1500} size={54} start={at(scene, 0, 0.1)} variant marks={{ exact: wf(scene, 0, 'exactly four') }} />
    <ChoiceRow x={527} y={560} items={CH2} lit={(i) => at(scene, 0, 0.6 + i * 0.07)} />
  </>
);

const Pause2: SceneComponent = ({ scene }) => (
  <>
    <QCard x={90} y={135} w={1180} size={48} start={0} variant />
    <PauseChoices items={CH2} x={90} y={600} />
    <Countdown scene={scene} seconds={5} x={1560} y={540} tick={TICK} />
  </>
);

const VSolve: SceneComponent = ({ scene }) => {
  const w = (i: number, p: string, skip = 0, off = 0, nth = 0) => wf(scene, i, p, skip, off, nth);
  const t24 = w(1, 'twenty four');
  const t30 = w(1, 'thirty', 0, 0, 0);
  const t36 = w(1, 'thirty six');
  const tTie = t36 + 40;
  return (
    <>
      <EqA x={150} y={125} size={56} parts={[[T`105 = 1 \times 105 = 3 \times 35 = 5 \times 21 = 7 \times 15`, w(0, 'one hundred five')]]} />
      <EqA x={150} y={200} size={56} parts={[[T`135 = 1 \times 135 = 3 \times 45 = 5 \times 27 = 9 \times 15`, w(0, 'thirty five')]]} />
      <EqA x={150} y={300} size={56} parts={[[T`24 = 1 \times 24 = 2 \times 12 = 3 \times 8 = 4 \times 6`, t24]]} />
      <EqA x={150} y={375} size={56} parts={[[T`30 = 1 \times 30 = 2 \times 15 = 3 \times 10 = 5 \times 6`, t30]]} />
      <EqA x={150} y={450} size={56} parts={[[T`36 = 1 \times 36 = 2 \times 18 = 3 \times 12 = 4 \times 9`, t36], [<Struck key="t" on={tTie}><Tex tex={T`6 \times 6`} size={56} /></Struck>, tTie - 10], [<span key="l" style={{ color: C.red }}>tie</span>, tTie]]} gap={40} />
      {[[24, 96, 0], [30, 120, 1], [36, 144, 2]].map(([m, n, i]) => (
        <EqA key={n} x={150 + i * 500} y={545} size={56} parts={[[T`4 \times ${m} = ${n}`, w(2, i === 0 ? 'ninety six' : i === 1 ? 'one hundred twenty' : 'one hundred forty four')]]} />
      ))}
      <EqA x={150} y={700} size={72} parts={[[col(C.green, T`2 + 3`), w(2, 'two plus three')], [col(C.green, '= 5'), w(2, 'is five', 1)]]} />
      <AnsChip x={1500} y={738} value="C  5" start={w(2, 'is five', 1)} />
    </>
  );
};

// =====================================================================
// recap
// =====================================================================
const Recap: SceneComponent = ({ scene }) => {
  const w = (i: number, p: string, skip = 0, off = 0, nth = 0) => wf(scene, i, p, skip, off, nth);
  return (
    <>
      <Txt x={960} y={120} w={1200} align="center" size={64} weight={900} start={w(0, 'x squared')}>The big idea</Txt>
      <Card x={260} y={240} w={1400} start={w(0, 'x squared')} ring={C.violet} style={{ textAlign: 'center' }}>
        <Tex tex={`x^2 - y^2 = (x - y)(x + y) = ${col(GAP, T`\text{gap}`)} \\times ${col(SUM, T`\text{sum}`)}`} size={64} />
        <div style={{ fontSize: 50, fontWeight: 800, color: C.muted, marginTop: 6, opacity: ease(useCurrentFrame(), w(0, 'both factors'), 10) }}>both odd, or both even</div>
      </Card>
      <Chip x={380} y={600} label="odd n: pairs of n" size={52} ring={C.green} bg={soft(C.green, '14')} start={w(1, 'odd n')} />
      <Chip x={940} y={600} label="n = 4m: pairs of m" size={52} ring={C.violet} bg={soft(C.violet, '14')} start={w(1, 'multiples of four')} />
      <Chip x={1500} y={600} label="6, 10, 14, …: none" size={52} ring={C.red} bg={soft(C.red, '10')} color={C.red} start={w(1, 'the rest')} />
      <SignOff start={at(scene, 2, 0.1)} text="See you at the next one!" />
    </>
  );
};

// =====================================================================
const SCENES: Record<string, SceneComponent> = {
  intro: Intro,
  question: Question,
  asked: Asked,
  try1: TryOne,
  'sol1-key': Sol1Key,
  'sol1-rows': Sol1Rows,
  'sol1-count': Sol1Count,
  'sol2-families': Sol2Families,
  'sol2-odd': Sol2Odd,
  'sol2-four': Sol2Four,
  traps: Traps,
  variant: VariantScene,
  try2: Pause2,
  'variant-solve': VSolve,
  recap: Recap,
};

export const Video: React.FC<{ timeline: Timeline | null }> = ({ timeline }) =>
  timeline ? <Explainer timeline={timeline} scenes={SCENES} badge="AMC 10-style · Level 5" /> : null;

// YouTube thumbnail (`<slug>-thumb`): hook "What Makes 45 Special?", 45 = 7² − 2² and two empty rows. No chart, no answer.
export const Thumb: React.FC = () => (
  <ThumbFrame chip="AMC 10 Practice" lines={['What Makes', '45', <span key="s" style={{ color: C.red }}>Special?</span>]}>
    <div style={{ width: 640, display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 40 }}>
      <Tex tex={T`45 = ${col(GAP, '7')}^2 - ${col(SUM, '2')}^2`} size={96} />
      <Tex tex={T`= \square^2 - \square^2`} size={96} />
      <Tex tex={T`= \square^2 - \square^2`} size={96} />
    </div>
  </ThumbFrame>
);
