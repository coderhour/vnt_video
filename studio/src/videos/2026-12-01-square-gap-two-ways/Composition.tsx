import { Audio, Sequence, staticFile, useCurrentFrame } from 'remotion';
import { ease, fadeTo, fadeUp, pop, range } from '../../lib/anim';
import { Explainer, at, type SceneComponent } from '../../lib/Explainer';
import { Countdown } from '../../lib/PauseCard';
import { SignOff } from '../../lib/Brand';
import { Confetti } from '../../lib/ui';
import { Tex } from '../../lib/Tex';
import { C } from '../../lib/theme';
import { ThumbFrame } from '../../lib/Thumb';

export const SLUG = '2026-12-01-square-gap-two-ways';
const CHIME = staticFile(`${SLUG}/sfx/fs-541985.mp3`); // Freesound CC0, see sfx/FREESOUND-CREDITS.md
const TICK = staticFile(`${SLUG}/sfx/fs-668355.mp3`);

const T = String.raw;
const col = (hex: string, s: string) => `{\\color{${hex}}${s}}`;
const soft = (hex: string, a = '26') => `${hex}${a}`;
const GAP = C.primary; // gap = green
const SUM = C.violet; // sum = purple
const ORANGE = '#f59e0b';
const TEAL = '#0ea5e9';
const GREY = '#9aa1b0';
const gapColor = (g: number) => (g === 1 ? GAP : g === 2 ? SUM : g === 3 ? ORANGE : TEAL);

// ---------- the maths (same as verify.py) ----------
const WAYS: Record<number, number[]> = {}; // n -> gaps
for (let g = 1; g <= 9; g++) {
  for (let s = g + 2; g * s <= 100; s += 2) {
    (WAYS[g * s] ??= []).push(g);
  }
}
for (const k of Object.keys(WAYS)) WAYS[+k].sort((a, b) => a - b);
const ways = (n: number) => (WAYS[n] ?? []).length;
const rowNums = (g: number) => range(100).map((i) => i + 1).filter((n) => (WAYS[n] ?? []).includes(g));
const TWO = range(100).map((i) => i + 1).filter((n) => ways(n) === 2);
const ROWCOUNT = range(10).map((r) => TWO.filter((n) => Math.floor((n - 1) / 10) === r).length);
if (TWO.length !== 26 || ROWCOUNT.join() !== '0,1,3,5,0,5,3,1,5,3') throw new Error('data mismatch');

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

const TexA: React.FC<{ x: number; y: number; tex: string; size?: number; color?: string; start?: number; o?: number; w?: number; align?: 'left' | 'center' }> = ({
  x, y, tex, size = 56, color, start = 0, o = 1, w, align = 'left',
}) => (
  <Abs x={x} y={y} w={w} align={align} start={start} o={o}>
    <Tex tex={tex} size={size} color={color} />
  </Abs>
);

const Txt: React.FC<{ x: number; y: number; size?: number; color?: string; weight?: number; start?: number; o?: number; w?: number; align?: 'left' | 'center'; style?: React.CSSProperties; children: React.ReactNode }> = ({
  x, y, size = 48, color = C.ink, weight = 800, start = 0, o = 1, w, align = 'left', style, children,
}) => (
  <Abs x={x} y={y} w={w} align={align} start={start} o={o} style={{ fontSize: size, fontWeight: weight, color, ...style }}>
    {children}
  </Abs>
);

const Chime: React.FC<{ start: number }> = ({ start }) => (
  <Sequence from={start} durationInFrames={60} layout="none">
    <Audio src={CHIME} volume={0.3} />
  </Sequence>
);

const Chip: React.FC<{ x: number; y: number; label: React.ReactNode; size?: number; ring?: string; bg?: string; color?: string; o?: number; start?: number; s?: number }> = ({
  x, y, label, size = 52, ring = C.line, bg = C.card, color = C.ink, o = 1, start = 0, s = 1,
}) => {
  const f = useCurrentFrame();
  const p = ease(f, start, 12);
  if (p <= 0 || o <= 0) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, transform: `translate(-50%, -50%) scale(${s * (0.8 + 0.2 * p)})`, opacity: o * p, background: bg, border: `5px solid ${ring}`, borderRadius: 999, padding: '6px 28px', whiteSpace: 'nowrap', fontSize: size, fontWeight: 900, color, boxShadow: '0 4px 14px rgba(30,40,80,0.07)' }}>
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
      <div style={{ position: 'absolute', left: -8, top: '52%', height: 8, width: `${p * 100}%`, background: C.red, borderRadius: 4 }} />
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
const QCard: React.FC<{ x: number; y: number; w: number; size?: number; start?: number; second?: number; hl?: number; three?: boolean; o?: number }> = ({ x, y, w, size = 52, start = 0, second, hl, three, o = 1 }) => {
  const f = useCurrentFrame();
  const s2 = second === undefined ? 1 : ease(f, second, 14);
  const h = hl === undefined ? 0 : ease(f, hl, 18);
  const word = three ? 'exactly three' : 'exactly two';
  return (
    <Card x={x} y={y} w={w} start={start} o={o} style={{ padding: '26px 44px' }}>
      <div style={{ fontSize: size, fontWeight: 700, lineHeight: 1.4 }}>
        {three ? (
          <>From <Tex tex="1" size={size} /> to <Tex tex="100" size={size} />, how many whole numbers <Tex tex="n" size={size} /> can be written as <Tex tex={T`x^2 - y^2`} size={size} />{' '}</>
        ) : (
          <>How many whole numbers <Tex tex="n" size={size} /> from <Tex tex="1" size={size} /> to <Tex tex="100" size={size} /> can be written as <Tex tex={T`x^2 - y^2`} size={size} />,{' '}</>
        )}
        <span style={{ opacity: s2 }}>
          with <Tex tex="x" size={size} /> and <Tex tex="y" size={size} /> positive whole numbers, in{' '}
          <span style={{ backgroundImage: `linear-gradient(${soft(C.primary, '40')}, ${soft(C.primary, '40')})`, backgroundSize: `${h * 100}% 100%`, backgroundRepeat: 'no-repeat', borderRadius: 8, padding: '0 6px', fontWeight: h > 0 ? 900 : 700 }}>{word}</span>{' '}
          different ways?
        </span>
      </div>
    </Card>
  );
};

const ChoiceRow: React.FC<{ x: number; y: number; items: string[]; lit: (i: number) => number; size?: number; gap?: number }> = ({ x, y, items, lit, size = 64, gap = 26 }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x, top: y, display: 'flex', gap }}>
      {items.map((tx, i) => {
        const p = ease(f, lit(i), 10);
        return (
          <div key={i} style={{ background: C.card, border: `5px solid ${p > 0.5 ? C.violet : C.line}`, borderRadius: 22, padding: '10px 28px', display: 'flex', alignItems: 'center', gap: 14, opacity: 0.4 + 0.6 * p, transform: `scale(${1 + 0.06 * Math.sin(p * Math.PI)})`, boxShadow: '0 4px 14px rgba(30,40,80,0.07)' }}>
            <span style={{ color: p > 0.5 ? C.violet : C.muted, fontSize: 48, fontWeight: 900 }}>{'ABCDE'[i]}</span>
            <span style={{ fontSize: size, fontWeight: 900 }}>{tx}</span>
          </div>
        );
      })}
    </div>
  );
};
const CH2 = ['22', '24', '26', '28', '30'];
const CH3 = ['5', '6', '7', '8', '9'];
const chW = (n: number) => n * 175 + (n - 1) * 26; // approx row width

// =====================================================================
// the hundred chart
// =====================================================================
const CX = 130;
const CY = 140;
const CS = 66;
const cellL = (n: number) => CX + ((n - 1) % 10) * CS;
const cellT = (n: number) => CY + Math.floor((n - 1) / 10) * CS;

type DotFn = (n: number, g: number) => number | undefined;
const Chart: React.FC<{ dot?: DotFn; fill?: (n: number) => number; rings?: { n: number; color: string; start: number }[]; ringO?: number; start?: number; o?: number }> = ({ dot, fill, rings = [], ringO = 1, start = 0, o = 1 }) => {
  const f = useCurrentFrame();
  const p = ease(f, start, 14) * o;
  if (p <= 0) return null;
  return (
    <div style={{ position: 'absolute', left: 0, top: 0, opacity: p }}>
      {range(100).map((i) => {
        const n = i + 1;
        const fl = fill ? fill(n) : 0;
        return (
          <div key={n} style={{ position: 'absolute', left: cellL(n), top: cellT(n), width: CS, height: CS, boxSizing: 'border-box', border: `2px solid ${C.line}`, background: fl > 0 ? `rgba(12,194,129,${0.28 * fl})` : C.card, fontSize: 30, fontWeight: 800, color: fl > 0 ? C.ink : '#6b7280', textAlign: 'center', paddingTop: 5 }}>
            {n}
          </div>
        );
      })}
      {range(100).flatMap((i) => {
        const n = i + 1;
        return (WAYS[n] ?? []).map((g, slot) => {
          const st = dot ? dot(n, g) : undefined;
          if (st === undefined) return null;
          const d = pop(f, st);
          if (d <= 0) return null;
          return <div key={`${n}-${g}`} style={{ position: 'absolute', left: cellL(n) + 6 + slot * 15, top: cellT(n) + CS - 20, width: 14, height: 14, borderRadius: 7, background: gapColor(g), transform: `scale(${d})` }} />;
        });
      })}
      {rings.map((r) => {
        const rp = ease(f, r.start, 12);
        if (rp <= 0) return null;
        return <div key={r.n} style={{ position: 'absolute', left: cellL(r.n) - 5, top: cellT(r.n) - 5, width: CS + 10, height: CS + 10, boxSizing: 'border-box', border: `7px solid ${r.color}`, borderRadius: 14, opacity: rp * ringO, transform: `scale(${1.5 - 0.5 * rp})`, background: 'transparent' }} />;
      })}
    </div>
  );
};

// =====================================================================
// intro
// =====================================================================
const Intro: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const l1 = at(scene, 0, 0);
  const tile = (x: number, n: string) => (
    <>
      <div style={{ position: 'absolute', left: x - 230, top: 330, width: 460, height: 280, borderRadius: 48, background: C.card, border: `8px solid ${C.violet}`, boxShadow: '0 16px 50px rgba(30,40,80,0.12)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 190, fontWeight: 900, color: C.violet }}>{n}</div>
      <div style={{ position: 'absolute', left: x - 230, width: 460, top: 215, textAlign: 'center' }}><Tex tex={T`x^2 - y^2`} size={84} /></div>
    </>
  );
  return (
    <>
      {tile(640, '15')}
      {tile(1280, '16')}
      <div style={{ position: 'absolute', left: 910, top: 380, width: 100, textAlign: 'center', fontSize: 130, fontWeight: 900, color: C.muted }}>?</div>
      <div style={{ position: 'absolute', left: 960 - 200, top: 680, width: 400, textAlign: 'center', background: C.violet, color: '#fff', borderRadius: 999, padding: '10px 0', fontSize: 62, fontWeight: 900, ...fadeUp(f, l1 + 4, 14) }}>Guess first!</div>
    </>
  );
};

// =====================================================================
// question
// =====================================================================
const Question: SceneComponent = ({ scene }) => (
  <>
    <QCard x={210} y={150} w={1500} size={54} start={at(scene, 0, 0.05)} />
    <ChoiceRow x={(1920 - chW(5)) / 2 + 40} y={600} items={CH2} lit={(i) => at(scene, 1, 0.45 + i * 0.1)} />
  </>
);

// =====================================================================
// asked
// =====================================================================
const Asked: SceneComponent = ({ scene }) => {
  const l = (i: number, t = 0) => at(scene, i, t);
  return (
    <>
      <QCard x={210} y={110} w={1500} size={48} start={0} hl={l(2, 0.55)} />
      <Chip x={620} y={480} label={<Tex tex={T`x > y \ge 1`} size={64} />} ring={C.violet} bg={soft(C.violet, '14')} start={l(1, 0.3)} />
      <Chip x={1240} y={480} label={<span><Tex tex={T`(x,\, y)`} size={60} /> <span style={{ color: C.muted }}>=</span> <Tex tex={T`(8,\, 7)`} size={60} /></span>} ring={C.line} start={l(1, 0.6)} />
      {[['1 way', C.red, 0, false], ['2 ways', C.green, 1, true], ['3 ways', C.red, 2, false]].map(([t, c, i, ok]) => (
        <Card key={String(t)} x={260 + (i as number) * 470} y={620} w={420} start={l(2, 0.62 + (i as number) * 0.1)} ring={c as string} style={{ padding: '14px 24px' }}>
          <Pad style={{ justifyContent: 'center' }}>
            {ok ? <Check size={58} /> : <Cross size={58} />}
            <span style={{ fontSize: 58, fontWeight: 900, color: c as string }}>{t as string}</span>
          </Pad>
        </Card>
      ))}
    </>
  );
};

// =====================================================================
// pause
// =====================================================================
// (choice letters in the 2nd row would restart at A, so draw them with an offset)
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
const TryOne: SceneComponent = ({ scene }) => (
  <>
    <QCard x={90} y={110} w={1180} size={46} start={0} />
    <PauseChoices items={CH2} x={90} y={560} />
    <Countdown scene={scene} seconds={5} x={1560} y={540} tick={TICK} />
  </>
);

// =====================================================================
// sol1-key
// =====================================================================
const Sol1Key: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const l = (i: number, t = 0) => at(scene, i, t);
  const top = fadeTo(f, l(6, 0), 0, 12);
  const mid = (op: number) => Math.min(fadeTo(f, l(5, 0), 0.35, 10), fadeTo(f, l(6, 0), 0, 10)) * op;
  return (
    <>
      <TexA x={150} y={120} tex={T`15 = 8^2 - 7^2 = 64 - 49`} size={66} start={l(0, 0.35)} o={top} />
      <TexA x={150} y={220} tex={T`15 = 4^2 - 1^2 = 16 - 1`} size={66} start={l(1, 0.15)} o={top} />
      <Chip x={1180} y={260} label="2 ways" size={52} ring={C.green} bg={soft(C.green, '18')} color={C.green} start={l(1, 0.7)} o={top} />
      <TexA x={150} y={320} tex={T`16 = 5^2 - 3^2 = 25 - 9`} size={66} start={l(2, 0.45)} o={top} />
      <Chip x={1180} y={355} label="?" size={56} ring={C.amber} color={C.amber} start={l(2, 0.8)} o={top} />
      {/* L4: gap and sum of (8, 7) */}
      <Card x={150} y={470} w={880} start={l(3, 0.45)} ring={GAP} o={mid(1)} style={{ padding: '10px 36px' }}>
        <Tex tex={col(GAP, T`\text{gap}\;\; x - y = 8 - 7 = 1`)} size={58} />
      </Card>
      <Card x={150} y={595} w={880} start={l(3, 0.72)} ring={SUM} o={mid(1)} style={{ padding: '10px 36px' }}>
        <Tex tex={col(SUM, T`\text{sum}\;\; x + y = 8 + 7 = 15`)} size={58} />
      </Card>
      {/* L5 */}
      <Card x={1080} y={470} w={790} start={l(4, 0.18)} o={mid(1)} style={{ padding: '10px 36px' }}>
        <Tex tex={`${col(GAP, '1')} \\times ${col(SUM, '15')} = 15`} size={58} />
      </Card>
      <Card x={1060} y={595} w={830} start={l(4, 0.62)} o={mid(1)} style={{ padding: '10px 24px', whiteSpace: 'nowrap' }}>
        <Tex tex={`${col(GAP, T`\text{gap }3`)},\\;${col(SUM, T`\text{sum }5`)} \\to ${col(GAP, '3')} \\times ${col(SUM, '5')} = 15`} size={52} />
      </Card>
      {/* L6 identity */}
      <Card x={150} y={715} w={1620} start={l(5, 0.3)} ring={C.ink} style={{ padding: '10px 36px', borderRadius: 28, border: `7px solid ${C.ink}` }} o={fadeTo(f, l(6, 0.1), 1, 1)}>
        <Tex tex={T`x^2 - y^2 = (x - y)(x + y) = ${col(GAP, T`\text{gap}`)} \times ${col(SUM, T`\text{sum}`)}`} size={60} />
      </Card>
      {/* L7 */}
      <TexA x={150} y={150} tex={`${col(SUM, T`\text{sum}`)} - ${col(GAP, T`\text{gap}`)} = 2y`} size={72} start={l(6, 0.05)} />
      <TexA x={150} y={265} tex={`${col(SUM, T`\text{sum}`)} > ${col(GAP, T`\text{gap}`)}`} size={72} start={l(6, 0.45)} />
      <TexA x={150} y={380} tex={`${col(GAP, T`\text{gap odd}`)} \\Rightarrow ${col(SUM, T`\text{sum odd}`)}`} size={72} start={l(6, 0.75)} />
    </>
  );
};

// =====================================================================
// sol1-rows
// =====================================================================
const Sol1Rows: SceneComponent = ({ scene }) => {
  const l = (i: number, t = 0) => at(scene, i, t);
  const PX = 900;
  const sweep = (g: number, line: number, t0: number, total: number): DotFn => {
    const nums = rowNums(g);
    const step = total / nums.length;
    return (n) => {
      const i = nums.indexOf(n);
      return i < 0 ? undefined : l(line, t0) + Math.round(i * step);
    };
  };
  const s1 = sweep(1, 1, 0.12, 100);
  const s2 = sweep(2, 2, 0.35, 80);
  const s3 = sweep(3, 3, 0.35, 60);
  const small = [4, 5, 6, 7, 8, 9];
  const dot: DotFn = (n, g) => {
    if (g === 1) return s1(n, g);
    if (g === 2) return s2(n, g);
    if (g === 3) return s3(n, g);
    return l(4, 0.4 + (g - 4) * 0.09) + (rowNums(g).indexOf(n)) * 2;
  };
  const small_txt: Record<number, string> = { 4: '24 … 96', 5: '35 … 95', 6: '48 … 96', 7: '63, 77, 91', 8: '80, 96', 9: '99 = 9 × 11' };
  return (
    <>
      <Chart dot={dot} start={0} />
      <TexA x={PX} y={140} tex={`${col(GAP, T`\text{gap }1:`)}\\; 1\\times3,\\; 1\\times5,\\; 1\\times7,\\;\\dots`} size={52} start={l(0, 0.55)} />
      <TexA x={PX} y={220} tex={`${col(SUM, T`\text{gap }2:`)}\\; 2\\times4,\\; 2\\times6,\\;\\dots,\\; 2\\times50`} size={52} start={l(2, 0.05)} />
      <TexA x={PX} y={300} tex={`${col(ORANGE, T`\text{gap }3:`)}\\; 3\\times5,\\; 3\\times7,\\;\\dots,\\; 3\\times33`} size={52} start={l(3, 0.05)} />
      {small.map((g, i) => (
        <Txt key={g} x={PX} y={385 + i * 52} size={46} color={TEAL} start={l(4, 0.38 + i * 0.09)}>
          gap {g}: {small_txt[g]}
        </Txt>
      ))}
      <Abs x={PX} y={715} start={l(5, 0.1)}>
        <Struck on={l(5, 0.45)}>
          <Tex tex={T`\text{gap }10:\; 10 \times 12 = 120 > 100`} size={48} />
        </Struck>
      </Abs>
      <Txt x={1760} y={725} size={48} color={C.red} start={l(5, 0.6)}>stop</Txt>
    </>
  );
};

// =====================================================================
// sol1-count
// =====================================================================
const Sol1Count: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const l = (i: number, t = 0) => at(scene, i, t);
  const PX = 900;
  const dot: DotFn = () => 0;
  const fillStart = (n: number) => l(2, 0.1 + (Math.floor((n - 1) / 10) / 10) * 0.8);
  const ringO = fadeTo(f, l(2, 0), 0, 10);
  const fill = (n: number) => (ways(n) === 2 ? ease(f, fillStart(n), 10) : 0);
  const l1o = fadeTo(f, l(1, 0), 0, 10);
  const l2o = fadeTo(f, l(2, 0), 0, 10);
  const total = l(3, 0);
  return (
    <>
      <Chart dot={dot} fill={fill} start={-14} ringO={ringO} rings={[
        { n: 16, color: C.amber, start: l(0, 0.14) },
        { n: 15, color: C.green, start: l(0, 0.4) },
        { n: 45, color: ORANGE, start: l(1, 0.1) },
        { n: 96, color: TEAL, start: l(1, 0.45) },
      ]} />
      {/* row counts (L3) */}
      {ROWCOUNT.map((c, r) => (
        <Txt key={r} x={805} y={CY + r * CS + 10} size={40} color={C.green} weight={900} start={l(2, 0.1 + (r / 10) * 0.8 + 0.04)} o={fadeTo(f, total, 1, 1)} style={{ width: 60, textAlign: 'center' }}>
          {c}
        </Txt>
      ))}
      {/* callouts */}
      <Card x={PX + 80} y={170} w={700} start={l(0, 0.14)} o={l1o} ring={C.amber}>
        <Pad><Tex tex="16" size={72} /><span style={{ fontSize: 58, fontWeight: 900 }}>→ 1 dot</span></Pad>
      </Card>
      <Card x={PX + 80} y={335} w={700} start={l(0, 0.42)} o={l1o} ring={C.green}>
        <Pad><Tex tex="15" size={72} /><span style={{ fontSize: 58, fontWeight: 900 }}>→ 2 dots</span></Pad>
      </Card>
      <Chip x={PX + 430} y={590} label="15 wins!" size={64} ring={C.green} bg={soft(C.green, '18')} color={C.green} start={l(0, 0.7)} o={l1o} />
      <Card x={PX + 80} y={170} w={700} start={l(1, 0.1)} o={l2o} ring={ORANGE}>
        <Pad><Tex tex="45" size={72} /><span style={{ fontSize: 58, fontWeight: 900 }}>→ 3 dots</span></Pad>
      </Card>
      <Card x={PX + 80} y={335} w={700} start={l(1, 0.45)} o={l2o} ring={TEAL}>
        <Pad><Tex tex="96" size={72} /><span style={{ fontSize: 58, fontWeight: 900 }}>→ 4 dots</span></Pad>
      </Card>
      {/* L3 */}
      <Txt x={PX + 80} y={200} size={56} color={C.green} start={l(2, 0.05)} o={fadeTo(f, total, 0, 10)}>exactly two dots</Txt>
      <Abs x={PX + 80} y={300} start={l(2, 0.12)} o={fadeTo(f, total, 0, 10)}>
        <Pad gap={18}>
          <div style={{ width: 66, height: 66, border: `2px solid ${C.line}`, background: 'rgba(12,194,129,0.28)', borderRadius: 6 }} />
          <span style={{ fontSize: 48, fontWeight: 800, color: C.muted }}>lit up, row by row</span>
        </Pad>
      </Abs>
      <Txt x={PX + 80} y={400} size={46} color={C.muted} start={l(2, 0.3)} o={fadeTo(f, total, 0, 10)}>← lit cells in each row</Txt>
      {/* L4 */}
      <Txt x={PX + 80} y={90} size={56} color={C.green} weight={800} start={l(3, 0.1)}>0+1+3+5+0+5+3+1+5+3</Txt>
      <Txt x={PX + 80} y={220} size={150} color={C.green} weight={900} start={l(3, 0.8)}>= 26</Txt>
      <AnsChip x={PX + 430} y={560} value="C  26" start={l(3, 0.9)} />
      <Confetti x={PX + 430} y={560} start={l(3, 0.9)} seed={26} />
    </>
  );
};

// =====================================================================
// sol2-families
// =====================================================================
const Sol2Families: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const l = (i: number, t = 0) => at(scene, i, t);
  const red = ease(f, l(3, 0.05), 14);
  const fam = [
    { x: 150, t: 'n odd', sub: '3, 5, 7, 9, …', ring: C.green },
    { x: 690, t: 'n = 4m', sub: '4, 8, 12, 16, …', ring: C.violet },
    { x: 1230, t: 'n = 4m + 2', sub: '6, 10, 14, …', ring: C.amber },
  ];
  return (
    <>
      <TexA x={150} y={135} tex={`n = ${col(GAP, T`\text{gap}`)} \\times ${col(SUM, T`\text{sum}`)} = d \\times e,\\quad d < e`} size={64} start={l(0, 0.3)} />
      {[['odd × odd', true], ['even × even', true], ['odd × even', false]].map(([t, ok], i) => (
        <Card key={String(t)} x={150 + i * 540} y={235} w={510} start={l(1, 0.1 + i * 0.18)} ring={ok ? C.green : C.red} style={{ padding: '10px 20px' }}>
          <Pad style={{ justifyContent: 'center' }}>
            {ok ? <Check size={52} /> : <Cross size={52} />}
            <span style={{ fontSize: 50, fontWeight: 900, color: ok ? C.green : C.red }}>{t as string}</span>
          </Pad>
        </Card>
      ))}
      {fam.map((c, i) => {
        const third = i === 2;
        const ring = third ? (red > 0.5 ? C.red : c.ring) : c.ring;
        return (
          <Card key={i} x={c.x} y={365} w={510} h={465} start={l(1, 0.55 + i * 0.12)} ring={ring} style={{ padding: '18px 24px', background: third && red > 0.5 ? soft(C.red, '0d') : C.card }}>
            <div style={{ fontSize: 58, fontWeight: 900, color: ring }}>{c.t}</div>
            <div style={{ fontSize: 32, fontWeight: 700, color: C.muted, marginTop: 4, whiteSpace: 'nowrap' }}>{i === 0 ? 'any odd number' : i === 1 ? 'a multiple of four' : '2 more than a multiple of 4'}</div>
            <div style={{ fontSize: 50, fontWeight: 900, marginTop: 8 }}>{c.sub}</div>
            {third && (
              <div style={{ opacity: red, marginTop: 6 }}>
                <div style={{ fontSize: 56, fontWeight: 900, color: C.red }}>0 ways</div>
                <div style={{ fontSize: 38, fontWeight: 800, color: C.red, whiteSpace: 'nowrap' }}>odd × odd = odd</div>
                <div style={{ fontSize: 38, fontWeight: 800, color: C.red, whiteSpace: 'nowrap' }}>even × even = 4 × (…)</div>
              </div>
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
  const l = (i: number, t = 0) => at(scene, i, t);
  const RX = 1170;
  return (
    <>
      <Chip x={330} y={185} label="n odd" size={60} ring={C.green} bg={soft(C.green, '18')} color={C.green} start={l(0, 0.3)} />
      <Txt x={540} y={150} size={44} color={C.muted} start={l(0, 0.6)}>every pair is odd × odd</Txt>
      <TexA x={150} y={250} tex={T`15 = 1 \times 15 = 3 \times 5`} size={62} start={l(1, 0.35)} />
      <Txt x={150} y={355} size={50} color={C.violet} start={l(2, 0.4)}>two different odd primes</Txt>
      <TexA x={150} y={445} tex={T`3 \times 5,\; 3 \times 7,\; 3 \times 11,\;\dots,\; 3 \times 31 \;\to\; 9`} size={50} start={l(3, 0.05)} />
      <TexA x={150} y={525} tex={T`5 \times 7,\; 5 \times 11,\;\dots,\; 5 \times 19 \;\to\; 5`} size={50} start={l(3, 0.5)} />
      <TexA x={150} y={605} tex={T`7 \times 11,\; 7 \times 13 \;\to\; 2`} size={50} start={l(4, 0.05)} />
      <TexA x={150} y={705} tex={T`9 + 5 + 2 = 16`} size={66} color={C.green} start={l(4, 0.55)} />
      <TexA x={RX} y={150} tex={T`27 = 1 \times 27 = 3 \times 9`} size={54} start={l(5, 0.3)} />
      <TexA x={RX} y={235} tex={T`81 = 1 \times 81 = 3 \times 27`} size={54} start={l(6, 0.3)} />
      <Abs x={RX} y={330} start={l(7, 0.2)}>
        <Struck on={l(7, 0.45)}>
          <Tex tex={T`9 \times 9`} size={56} />
        </Struck>
      </Abs>
      <Txt x={RX + 240} y={337} size={46} color={C.red} start={l(7, 0.5)}>tie → y = 0</Txt>
      <TexA x={RX} y={640} tex={T`16 + 2 = 18`} size={78} color={C.green} start={l(8, 0.15)} />
    </>
  );
};

// =====================================================================
// sol2-four
// =====================================================================
const MS = [6, 8, 10, 14, 15, 16, 21, 22];
const Sol2Four: SceneComponent = ({ scene }) => {
  const l = (i: number, t = 0) => at(scene, i, t);
  const X = (i: number) => 255 + i * 205;
  return (
    <>
      <TexA x={150} y={130} tex={T`n = 4m = (2a)(2b)`} size={66} start={l(0, 0.4)} />
      <TexA x={150} y={225} tex={T`a \times b = m,\quad a < b`} size={66} start={l(1, 0.35)} />
      <TexA x={150} y={320} tex={T`16:\; m = 4 = 1 \times 4,\; 2 \times 2\text{ (tie)} \to 1\text{ way}`} size={54} start={l(2, 0.5)} />
      <TexA x={150} y={420} tex={T`m \le 25`} size={60} start={l(3, 0.1)} />
      <TexA x={520} y={410} tex={T`6, 10, 14, 15, 21, 22:\text{ two different primes}`} size={50} start={l(3, 0.3)} />
      <TexA x={150} y={505} tex={T`8 = 1 \times 8 = 2 \times 4`} size={50} start={l(3, 0.45)} />
      <TexA x={850} y={505} tex={T`16 = 1 \times 16 = 2 \times 8\;(4 \times 4\text{ tie})`} size={50} start={l(3, 0.55)} />
      {MS.map((m, i) => (
        <Chip key={m} x={X(i)} y={630} label={m} size={60} ring={C.violet} bg={soft(C.violet, '14')} start={l(3, 0.4 + i * 0.07)} />
      ))}
      {MS.map((m, i) => (
        <Txt key={`a${m}`} x={X(i) - 70} y={690} w={140} align="center" size={44} color={C.muted} start={l(4, 0.15 + i * 0.07)}>×4 ↓</Txt>
      ))}
      {MS.map((m, i) => (
        <Chip key={`n${m}`} x={X(i)} y={790} label={m * 4} size={60} ring={C.green} bg={soft(C.green, '14')} start={l(4, 0.25 + i * 0.07)} />
      ))}
      <TexA x={1360} y={300} tex={T`18 + 8 = 26`} size={74} color={C.green} start={l(5, 0.2)} />
      <Abs x={1840} y={315} start={l(5, 0.55)}><Check size={78} /></Abs>
      <Txt x={1000} y={225} size={46} color={C.muted} start={l(6, 0.55)}>big range? count factor pairs</Txt>
    </>
  );
};

// =====================================================================
// traps
// =====================================================================
const TrapCard: React.FC<{ x: number; y: number; w?: number; h?: number; start: number; o?: number; title: string; children: React.ReactNode }> = ({ x, y, w = 870, h = 340, start, o = 1, title, children }) => (
  <Card x={x} y={y} w={w} h={h} start={start} o={o} ring={C.red} style={{ background: soft(C.red, '0a'), padding: '14px 30px' }}>
    <div style={{ fontSize: 50, fontWeight: 900, color: C.red, whiteSpace: 'nowrap' }}>{title}</div>
    {children}
  </Card>
);
const Traps: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const l = (i: number, t = 0) => at(scene, i, t);
  const dim = (i: number) => fadeTo(f, l(i, 0), 0.55, 12);
  return (
    <>
      <TrapCard x={50} y={110} start={l(0, 0.1)} title="E 30: ties counted" o={dim(3)}>
        <TexA x={30} y={78} tex={T`+9,\,16,\,25,\,36,\,49,\,100`} size={50} start={l(1, 0.3)} />
        <TexA x={30} y={160} tex={T`64,\, 81 \to 3\text{ ways}`} size={50} start={l(2, 0.1)} />
        <TexA x={30} y={245} tex={T`26 + 6 - 2 = 30`} size={56} color={C.red} start={l(2, 0.55)} />
      </TrapCard>
      <TrapCard x={980} y={110} start={l(3, 0.1)} title="D 28: ties in the odd family" o={dim(4)}>
        <TexA x={30} y={90} tex={T`+9,\, 25,\, 49,\;\; -81`} size={50} start={l(3, 0.45)} />
        <TexA x={30} y={190} tex={T`26 + 3 - 1 = 28`} size={56} color={C.red} start={l(3, 0.75)} />
      </TrapCard>
      <TrapCard x={50} y={490} start={l(4, 0.1)} title="B 24: dropped 64 and 81" o={dim(6)}>
        <TexA x={30} y={85} tex={T`26 - 2 = 24`} size={56} color={C.red} start={l(4, 0.5)} />
        <Abs x={30} y={190} start={l(5, 0.45)}>
          <Pad><Check size={50} /><Tex tex={T`81 = 1 \times 81 = 3 \times 27`} size={50} color={C.green} /></Pad>
        </Abs>
      </TrapCard>
      <TrapCard x={980} y={490} start={l(6, 0.1)} title="A 22: only prime × prime">
        <TexA x={30} y={85} tex={T`\text{misses } 27,\, 81,\, 32,\, 64`} size={50} start={l(7, 0.2)} />
        <TexA x={30} y={185} tex={T`26 - 4 = 22`} size={56} color={C.red} start={l(7, 0.55)} />
      </TrapCard>
    </>
  );
};

// =====================================================================
// variant
// =====================================================================
const VariantScene: SceneComponent = ({ scene }) => (
  <>
    <QCard x={210} y={140} w={1500} size={54} start={at(scene, 0, 0.1)} three />
    <ChoiceRow x={(1920 - chW(5)) / 2 + 40} y={560} items={CH3} lit={(i) => at(scene, 0, 0.6 + i * 0.07)} />
  </>
);

const Pause2: SceneComponent = ({ scene }) => (
  <>
    <QCard x={90} y={110} w={1180} size={46} start={0} three />
    <PauseChoices items={CH3} x={90} y={560} />
    <Countdown scene={scene} seconds={5} x={1560} y={540} tick={TICK} />
  </>
);

const VSolve: SceneComponent = ({ scene }) => {
  const l = (i: number, t = 0) => at(scene, i, t);
  return (
    <>
      <TexA x={150} y={120} tex={T`45 = 1 \times 45 = 3 \times 15 = 5 \times 9`} size={62} start={l(0, 0.25)} />
      {[45, 63, 75, 99].map((n, i) => (
        <Chip key={n} x={260 + i * 230} y={270} label={n} size={60} ring={C.green} bg={soft(C.green, '14')} start={l(0, 0.55 + i * 0.1)} />
      ))}
      <TexA x={150} y={360} tex={T`12 = 1 \times 12 = 2 \times 6 = 3 \times 4`} size={62} start={l(1, 0.25)} />
      {[12, 18, 20].map((n, i) => (
        <Chip key={n} x={260 + i * 230} y={510} label={n} size={60} ring={C.violet} bg={soft(C.violet, '14')} start={l(1, 0.55 + i * 0.12)} />
      ))}
      <Txt x={880} y={485} size={44} color={C.muted} start={l(1, 0.6)}>m, and n = 4m</Txt>
      {[48, 72, 80].map((n, i) => (
        <Chip key={n} x={260 + i * 230} y={650} label={n} size={60} ring={C.green} bg={soft(C.green, '14')} start={l(2, 0.1 + i * 0.1)} />
      ))}
      <TexA x={150} y={725} tex={T`4 + 3 = 7`} size={72} color={C.green} start={l(2, 0.45)} />
      <AnsChip x={1560} y={640} value="C  7" start={l(2, 0.81)} />
    </>
  );
};

// =====================================================================
// recap
// =====================================================================
const Recap: SceneComponent = ({ scene }) => {
  const l = (i: number, t = 0) => at(scene, i, t);
  return (
    <>
      <Txt x={960} y={120} w={1200} align="center" size={64} weight={900} start={l(0, 0.1)}>The big idea</Txt>
      <Card x={260} y={240} w={1400} start={l(0, 0.2)} ring={C.violet} style={{ textAlign: 'center' }}>
        <Tex tex={`x^2 - y^2 = (x - y)(x + y) = ${col(GAP, T`\text{gap}`)} \\times ${col(SUM, T`\text{sum}`)}`} size={64} />
        <div style={{ fontSize: 50, fontWeight: 800, color: C.muted, marginTop: 6 }}>same parity: both odd, or both even</div>
      </Card>
      <Chip x={440} y={600} label="odd: pairs of n" size={52} ring={C.green} bg={soft(C.green, '14')} start={l(1, 0.2)} />
      <Chip x={960} y={600} label="4m: pairs of m" size={52} ring={C.violet} bg={soft(C.violet, '14')} start={l(1, 0.45)} />
      <Chip x={1480} y={600} label="6, 10, 14, …: none" size={52} ring={C.red} bg={soft(C.red, '10')} color={C.red} start={l(1, 0.7)} />
      <SignOff start={at(scene, 2, 0.1)} text="Keep exploring!" />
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

export const Video: React.FC<{ timeline: import('../../lib/Explainer').Timeline | null }> = ({ timeline }) =>
  timeline ? <Explainer timeline={timeline} scenes={SCENES} badge="AMC 10-style · Level 5" /> : null;

// YouTube thumbnail (`<slug>-thumb`): hook "15 Does It Twice", the 15 = 8² − 7² = 4² − 1² stack and a small hundred chart with only 15 ringed. No answer.
export const Thumb: React.FC = () => (
  <ThumbFrame chip="AMC 10 Practice" lines={['15 Does', <span style={{ color: C.violet }}>It Twice</span>]}>
    <div style={{ position: 'relative', width: 640, height: 640 }}>
      <div style={{ position: 'absolute', left: 0, top: 10, width: 640, textAlign: 'center' }}>
        <Tex tex={T`15 = ${col(GAP, '8')}^2 - ${col(SUM, '7')}^2`} size={92} />
      </div>
      <div style={{ position: 'absolute', left: 0, top: 130, width: 640, textAlign: 'center' }}>
        <Tex tex={T`= ${col(GAP, '4')}^2 - ${col(SUM, '1')}^2`} size={92} />
      </div>
      <div style={{ position: 'absolute', left: 170, top: 300, width: 300, height: 300 }}>
        {range(100).map((i) => {
          const n = i + 1;
          const hit = n === 15;
          return (
            <div key={n} style={{ position: 'absolute', left: (i % 10) * 30, top: Math.floor(i / 10) * 30, width: 30, height: 30, boxSizing: 'border-box', border: `1.5px solid ${C.line}`, background: hit ? soft(C.red, '30') : C.card, fontSize: 15, fontWeight: 800, color: hit ? C.red : '#9ca3af', textAlign: 'center', paddingTop: 4 }}>{n}</div>
          );
        })}
        <div style={{ position: 'absolute', left: 4 * 30 - 6, top: 30 - 6, width: 42, height: 42, boxSizing: 'border-box', border: `6px solid ${C.red}`, borderRadius: 10 }} />
      </div>
    </div>
  </ThumbFrame>
);
