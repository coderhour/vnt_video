import { Audio, Sequence, staticFile, useCurrentFrame } from 'remotion';
import { ease, fadeTo, fadeUp, pop, range } from '../../lib/anim';
import { Explainer, at, type Scene, type SceneComponent, type Timeline } from '../../lib/Explainer';
import { Countdown } from '../../lib/PauseCard';
import { Stage } from '../../lib/grid';
import { SignOff } from '../../lib/Brand';
import { Tex } from '../../lib/Tex';
import { C } from '../../lib/theme';
import { ThumbFrame } from '../../lib/Thumb';
import WORDS from './words.json';

export const SLUG = '2026-12-28-divisor-pairs-of-2025';
const CHIME = staticFile(`${SLUG}/sfx/fs-541985.mp3`); // Freesound CC0, see sfx/FREESOUND-CREDITS.md
const TICK = staticFile(`${SLUG}/sfx/fs-668355.mp3`);

const T = String.raw;
const INF = 1e9;
const col = (hex: string, s: string) => `{\\color{${hex}}${s}}`;
const P3 = C.violet; // threes
const P5 = C.amber; // fives
const P2 = C.primary; // twos (variant)
const GREY = '#9aa1b0';
const soft = (hex: string, a = '26') => `${hex}${a}`;

// ---------- word timing (words.json) ----------
type Words = Record<string, [string, number][]>;
const WS = (s: Scene, i: number): [string, number][] =>
  (WORDS as unknown as Words)[`${s.id}:${i}`].flatMap(([w, f]) => w.split('-').map((p): [string, number] => [p, f]));
const toks = (p: string) => p.toLowerCase().split(/[^a-z0-9']+/).filter(Boolean);
/** Scene-relative frame of a spoken phrase in line i (skip = which word of the phrase, nth = which occurrence). */
const wf = (s: Scene, i: number, phrase: string, skip = 0, off = 0, nth = 0) => {
  const ws = WS(s, i);
  const tk = toks(phrase);
  let seen = 0;
  for (let k = 0; k + tk.length <= ws.length; k++) {
    if (tk.every((t, j) => ws[k + j][0] === t)) {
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
    const tk = toks(after);
    for (let k = 0; k + tk.length <= ws.length; k++) {
      if (tk.every((t, j) => ws[k + j][0] === t)) { cur = k + tk.length; break; }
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

// ---------- the divisor table (Figure A): 5 columns x 3 rows, row x1 at the BOTTOM ----------
const ODD = [1, 3, 9, 27, 81];
const MULT = [1, 5, 25];
const GX = 300;
const GY = 240;
const CW = 140;
const CH = 130;
const cellX = (c: number) => GX + c * CW;
const cellY = (r: number) => GY + (2 - r) * CH; // r = 0 is the BOTTOM row (×1)
const num = (r: number, c: number) => MULT[r] * ODD[c];
const cnt = (r: number, c: number) => (r + 1) * (c + 1);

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
const Pad: React.FC<{ children: React.ReactNode; gap?: number; style?: React.CSSProperties }> = ({ children, gap = 26, style }) => (
  <div style={{ display: 'flex', alignItems: 'center', gap, whiteSpace: 'nowrap', ...style }}>{children}</div>
);


type Part = [string | React.ReactNode, number];
/** KaTeX drops the space around an operator at the edge of a part; an empty group keeps it. */
const edge = (t: string) => t.replace(/^(=|\\times)/, '{}$1').replace(/(\+|=|\\times)$/, '$1{}');
/** Several parts on one baseline, each fading in at its own frame (a total shows only when said). Strings are KaTeX. */
const EqSplit: React.FC<{ x: number; y: number; parts: Part[]; size?: number; center?: boolean; color?: string; lastColor?: string; end?: number }> = ({
  x, y, parts, size = 60, center = false, color = C.ink, lastColor, end = INF,
}) => {
  const f = useCurrentFrame();
  if (f < parts[0][1] || f >= end) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, whiteSpace: 'nowrap', display: 'flex', gap: 14, alignItems: 'center', transform: `translateX(${center ? '-50%' : '0'})`, opacity: 1 - ease(f, end - 7, 7) }}>
      {parts.map(([t, s], i) => {
        const c = i === parts.length - 1 && lastColor ? lastColor : color;
        return (
          <span key={i} style={{ display: 'inline-block', opacity: ease(f, s, 8), transform: `translateY(${(1 - ease(f, s, 10)) * 14}px)`, fontSize: Math.max(48, size * 0.78), fontWeight: 800, color: c }}>
            {typeof t === 'string' ? <Tex tex={edge(t)} size={size} color={c} /> : t}
          </span>
        );
      })}
    </div>
  );
};

// ---------- grid cells ----------
type CellSt = { label: React.ReactNode; color?: string; bg?: string; o?: number; ring?: string; ringW?: number; s?: number; empty?: boolean };

const Grid: React.FC<{ cell: (r: number, c: number) => CellSt }> = ({ cell }) => (
  <>
    {range(3).flatMap((r) =>
      range(5).map((c) => {
        const st = cell(r, c);
        return (
          <div
            key={`${r}-${c}`}
            style={{
              position: 'absolute',
              left: cellX(c) + 4,
              top: cellY(r) + 4,
              width: CW - 8,
              height: CH - 8,
              boxSizing: 'border-box',
              borderRadius: 18,
              background: st.empty ? 'rgba(255,255,255,0.45)' : st.bg ?? C.card,
              border: `${st.ringW ?? 3}px ${st.empty ? 'dashed' : 'solid'} ${st.ring ?? C.line}`,
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              fontSize: 48,
              letterSpacing: num(r, c) > 999 ? -1.5 : 0,
              fontWeight: 900,
              color: st.color ?? C.ink,
              opacity: st.o ?? 1,
              transform: `scale(${st.s ?? 1})`,
            }}
          >
            {st.empty ? '' : st.label}
          </div>
        );
      }),
    )}
  </>
);

const RowLabels: React.FC<{ start: (r: number) => number; o?: number }> = ({ start, o = 1 }) => (
  <>
    {range(3).map((r) => (
      <Txt key={r} x={150} y={cellY(r) + 35} w={130} align="center" size={56} weight={900} color={C.muted} start={start(r)} o={o}>
        ×{MULT[r]}
      </Txt>
    ))}
  </>
);

// ---------- the question card ----------
const Hl: React.FC<{ at: number; children: React.ReactNode }> = ({ at: s, children }) => {
  const f = useCurrentFrame();
  const h = ease(f, s, 14);
  return (
    <span style={{ background: `linear-gradient(${soft(C.violet, '40')}, ${soft(C.violet, '40')})`, backgroundSize: `${h * 100}% 100%`, backgroundRepeat: 'no-repeat', borderRadius: 10, padding: s === INF ? 0 : '0 8px', color: h > 0.5 ? C.violet : C.ink }}>{children}</span>
  );
};

const QCard: React.FC<{ x: number; y: number; w: number; size?: number; start?: number; second?: number; variant?: boolean; hl1?: number; hl2?: number }> = ({
  x, y, w, size = 52, start = 0, second, variant = false, hl1 = INF, hl2 = INF,
}) => {
  const f = useCurrentFrame();
  const s2 = second === undefined ? 1 : ease(f, second, 14);
  return (
    <Card x={x} y={y} w={w} start={start} style={{ padding: '26px 44px' }}>
      <div style={{ fontSize: size, fontWeight: 700, lineHeight: 1.32 }}>
        Two <Hl at={hl1}>different</Hl> positive divisors of{' '}
        {variant ? <Tex tex="1000" size={size} /> : <span style={{ whiteSpace: 'nowrap' }}><Tex tex={T`2025 = 3^4 \cdot 5^2`} size={size} /></span>} are chosen at random, with every pair equally likely.{' '}
        <span style={{ opacity: s2 }}>
          What is the probability that{' '}
          {variant ? 'one divides the other' : <Hl at={hl2}>one of the two chosen divisors divides the other</Hl>}?
        </span>
      </div>
    </Card>
  );
};

const CHOICES = [T`\dfrac{3}{5}`, T`\dfrac{2}{3}`, T`\dfrac{5}{7}`, T`\dfrac{3}{4}`, T`\dfrac{6}{7}`];

const ChoiceRow: React.FC<{ x: number; y: number; lit: (i: number) => number; size?: number; gap?: number }> = ({ x, y, lit, size = 56, gap = 22 }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x, top: y, display: 'flex', gap }}>
      {CHOICES.map((tx, i) => {
        const p = ease(f, lit(i), 10);
        return (
          <div
            key={i}
            style={{
              background: C.card,
              border: `5px solid ${p > 0.5 ? C.violet : C.line}`,
              borderRadius: 22,
              padding: '10px 24px',
              display: 'flex',
              alignItems: 'center',
              gap: 14,
              opacity: 0.4 + 0.6 * p,
              transform: `scale(${1 + 0.06 * Math.sin(p * Math.PI)})`,
              boxShadow: '0 4px 14px rgba(30,40,80,0.07)',
            }}
          >
            <span style={{ color: p > 0.5 ? C.violet : C.muted, fontSize: 48, fontWeight: 900 }}>{'ABCDE'[i]}</span>
            <Tex tex={tx} size={size} />
          </div>
        );
      })}
    </div>
  );
};

// =====================================================================
// intro
// =====================================================================
const CLOUD: [number, number, number][] = [
  [1, 360, 340], [3, 600, 330], [5, 840, 350], [9, 1080, 330], [25, 1320, 350], [45, 1560, 335], [81, 1760, 360],
];

const Intro: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const hi = wf(scene, 0, 'two divisors');
  const dif = wf(scene, 0, 'different');
  const l2 = at(scene, 1, 0);
  const A = ease(f, hi, 14);
  const tag = ease(f, dif, 10) * (1 - ease(f, l2, 10));
  const out = fadeTo(f, l2, 0, 10);
  return (
    <>
      <div style={{ opacity: out }}>
      <Abs x={960} y={105} w={600} align="center" style={{ fontSize: 150, fontWeight: 900, lineHeight: 1 }}>
        <span style={{ color: C.violet }}>2025</span>
      </Abs>
      {CLOUD.map(([n, x, y], i) => (
        <Chip key={n} x={x} y={y} label={n} size={52} o={0.9} start={2 + i * 2} />
      ))}
      <Chip x={680} y={470} label={15} size={64} ring={A > 0.5 ? C.violet : C.line} bg={A > 0.5 ? soft(C.violet) : C.card} start={0} s={1 + 0.1 * A} />
      <Chip x={1300} y={470} label={27} size={64} ring={A > 0.5 ? C.violet : C.line} bg={A > 0.5 ? soft(C.violet) : C.card} start={0} s={1 + 0.1 * A} />
      <Stage>
        <defs>
          <marker id="ah" markerWidth="8" markerHeight="8" refX="6" refY="4" orient="auto">
            <path d="M0 0 L8 4 L0 8 Z" fill={C.violet} />
          </marker>
        </defs>
        <line x1={790} y1={470} x2={790 + 400 * A} y2={470} stroke={C.violet} strokeWidth={8} strokeDasharray="22 16" strokeLinecap="round" markerEnd={A > 0.98 ? 'url(#ah)' : undefined} opacity={A} />
      </Stage>
      <div style={{ position: 'absolute', left: 560, top: 640, width: 800, textAlign: 'center', opacity: tag, transform: `scale(${0.9 + 0.1 * tag})` }}>
        <span style={{ display: 'inline-block', background: C.violet, color: '#fff', borderRadius: 999, padding: '10px 54px', fontSize: 84, fontWeight: 900, letterSpacing: 4 }}>DIFFERENT</span>
      </div>
      </div>
      {/* the question is up by frame 240 */}
      <QCard x={260} y={125} w={1400} start={l2 + 6} hl1={l2 + 14} />
      <Abs x={0} y={0} start={l2 + 6}><ChoiceRow x={507} y={600} size={64} lit={() => INF} /></Abs>
    </>
  );
};

// =====================================================================
// question
// =====================================================================
const Question: SceneComponent = ({ scene }) => (
  <>
    <QCard x={260} y={125} w={1400} start={-20} hl1={-20} hl2={wf(scene, 2, 'one of them')} />
    <ChoiceRow
      x={507}
      y={600}
      size={64}
      lit={(i) => (i < 3 ? wf(scene, 3, `choice ${'abc'[i]}`, 1) : wf(scene, 4, `choice ${'de'[i - 3]}`, 1))}
    />
  </>
);

// =====================================================================
// asked
// =====================================================================
const Asked: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const t15 = wf(scene, 0, 'fifteen');
  const t27 = wf(scene, 0, 'twenty-seven');
  const yes = wf(scene, 1, 'yes');
  const no = wf(scene, 1, 'no');
  const l3 = at(scene, 2, 0);
  const hl = ease(f, wf(scene, 2, 'yes pairs'), 14);
  return (
    <>
      <Txt x={150} y={130} size={110} weight={900} color={C.violet} start={0}>2025</Txt>
      <Chip x={620} y={190} label={15} size={60} ring={C.violet} bg={soft(C.violet)} start={t15} />
      <TexA x={710} y={150} tex={T`2025 \div 15 = 135`} size={56} start={t15 + 18} />
      <Chip x={1330} y={190} label={27} size={60} ring={C.violet} bg={soft(C.violet)} start={t27} />
      <Abs x={1420} y={158} start={t27 + 14}><Check size={64} /></Abs>
      <Txt x={710} y={250} size={48} color={C.muted} start={t15 + 18}>each one goes into 2025 evenly</Txt>
      <Card x={200} y={330} w={760} start={yes} ring={C.green}>
        <Pad>
          <Check />
          <div style={{ fontSize: 56, fontWeight: 900 }}>15 &amp; 45 → <span style={{ color: C.green }}>YES</span></div>
        </Pad>
        <div style={{ marginTop: 6 }}><Tex tex={T`45 = 3 \times 15`} size={56} /></div>
      </Card>
      <Card x={990} y={330} w={760} start={no} ring={C.red}>
        <Pad>
          <Cross />
          <div style={{ fontSize: 56, fontWeight: 900 }}>15 &amp; 27 → <span style={{ color: C.red }}>NO</span></div>
        </Pad>
        <div style={{ marginTop: 6 }}><span style={{ fontSize: 50, fontWeight: 700, lineHeight: 1.5 }}>neither divides the other</span></div>
      </Card>
      <Card x={560} y={590} w={800} start={l3} style={{ textAlign: 'center' }}>
        <div style={{ display: 'inline-flex', flexDirection: 'column', alignItems: 'center', fontSize: 62, fontWeight: 900 }}>
          <span style={{ background: `linear-gradient(${soft(C.green, '55')}, ${soft(C.green, '55')})`, backgroundSize: `${hl * 100}% 100%`, backgroundRepeat: 'no-repeat', borderRadius: 10, padding: '0 14px', color: C.green }}>yes pairs</span>
          <div style={{ height: 6, width: 400, background: C.ink, margin: '8px 0', borderRadius: 3 }} />
          <span>all pairs</span>
        </div>
      </Card>
    </>
  );
};

// =====================================================================
// pause 1
// =====================================================================
const Pause1: SceneComponent = ({ scene }) => (
  <>
    <QCard x={90} y={135} w={1140} size={46} start={0} hl1={0} hl2={0} />
    <div style={{ position: 'absolute', left: 90, top: 560, width: 1140, display: 'flex', flexWrap: 'wrap', gap: 20 }}>
      {CHOICES.map((tx, i) => (
        <div key={i} style={{ background: C.card, border: `5px solid ${C.violet}`, borderRadius: 22, padding: '10px 24px', display: 'flex', alignItems: 'center', gap: 14 }}>
          <span style={{ color: C.violet, fontSize: 48, fontWeight: 900 }}>{'ABCDE'[i]}</span>
          <Tex tex={tx} size={56} />
        </div>
      ))}
    </div>
    <Countdown scene={scene} seconds={5} x={1540} y={540} tick={TICK} />
  </>
);

// =====================================================================
// sol1-table
// =====================================================================
const Sol1Table: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const frame = ease(f, 6, 14);
  const bottom = sq(scene, 2, 'one three nine twenty seven eighty one').filter((_, i) => i !== 5);
  const bStart = [bottom[0], bottom[1], bottom[2], bottom[3], wf(scene, 2, 'eighty-one')];
  const upper = wf(scene, 3, 'all');
  const rowStart = (r: number) => upper + (r - 1) * 14;
  const t15 = wf(scene, 4, 'fifteen');
  const t14 = wf(scene, 4, 'fourteen');
  return (
    <>
      <Txt x={1120} y={110} size={48} color={C.muted} start={4}>Divisor table</Txt>
      <Grid
        cell={(r, c) => {
          const s0 = r === 0 ? bStart[c] : rowStart(r) + c * 3;
          const p = ease(f, s0, 10);
          if (p <= 0) return { label: '', empty: true, o: frame };
          const bt = r === 0;
          return {
            label: num(r, c),
            color: bt ? C.violet : C.ink,
            bg: bt ? soft(C.violet) : soft(P3, '14'),
            ring: bt ? C.violet : P3,
            o: p,
            s: 0.85 + 0.15 * pop(f, s0),
          };
        }}
      />
      <RowLabels start={(r) => [wf(scene, 2, 'times one', 1), wf(scene, 2, 'five', 0, 0, 0), wf(scene, 2, 'twenty-five')][r]} />
      <EqSplit x={1120} y={175} size={68} parts={[[T`2025 = 81 \times 25`, wf(scene, 1, 'eighty-one')]]} />
      <EqSplit x={1120} y={268} size={60} parts={[[T`81 = ${col(P3, '3 \\cdot 3 \\cdot 3 \\cdot 3')}`, wf(scene, 1, 'four')]]} />
      <EqSplit x={1120} y={352} size={60} parts={[[T`25 = ${col(P5, '5 \\cdot 5')}`, wf(scene, 1, 'two fives')]]} />
      <Txt x={300} y={670} size={56} color={C.green} start={wf(scene, 3, 'fifteen')}>15 divisors</Txt>
      <div style={{ opacity: fadeTo(f, wf(scene, 5, 'halve') - 10, 0, 10) }}>
        <TexA x={1220} y={500} w={200} align="center" tex="15" size={76} start={t15} />
        <TexA x={1350} y={500} w={80} align="center" tex={T`\times`} size={76} start={t14} />
        <TexA x={1480} y={500} w={200} align="center" tex="14" size={76} start={t14} />
        <Txt x={1220} y={610} w={200} align="center" size={48} color={C.muted} start={t15}>1st pick</Txt>
        <Txt x={1480} y={610} w={200} align="center" size={48} color={C.muted} start={t14}>2nd pick</Txt>
      </div>
      <EqSplit x={1120} y={480} size={74} parts={[[T`\dfrac{15 \times 14}{2}`, wf(scene, 5, 'halve')], [T`= 105`, wf(scene, 5, 'one hundred five')]]} />
      <Txt x={1120} y={690} size={48} color={C.muted} start={wf(scene, 5, 'twice')}>each pair counted twice</Txt>
      <Chip x={840} y={706} label="105 pairs" size={52} ring={C.ink} start={wf(scene, 5, 'pairs')} />
    </>
  );
};

// =====================================================================
// sol1-count
// =====================================================================
const PARTNERS: [number, number][] = [[0, 0], [0, 1], [0, 2], [1, 0], [1, 1]]; // 1, 3, 9, 5, 15
const BIG: [number, number] = [1, 2]; // 45
const ROW_SUM = [15, 30, 45];

const Sol1Count: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const l5 = at(scene, 4, 0);
  const l9 = wf(scene, 9, 'take');
  const g = fadeTo(f, l9, 0, 16); // table group fades before the answer chain
  const c5 = sq(scene, 5, 'one two three four five', 'have');
  const d6 = wf(scene, 6, 'doubles');
  const d7 = wf(scene, 7, 'triples');
  const flip = (r: number, c: number) => (r === 0 ? c5[c] : r === 1 ? d6 + c * 5 : d7 + c * 5);
  const hl45 = ease(f, wf(scene, 1, 'forty-five'), 12);
  const partn = ease(f, wf(scene, 2, 'all of them'), 14);
  const dimP = ease(f, l5, 12);
  const panelO = fadeTo(f, l5, 0, 12);
  const divs = [1, 3, 5, 9, 15, 45];
  const divX = [1170, 1284, 1398, 1512, 1642, 1788];
  const dT = [...sq(scene, 1, 'one three five nine fifteen', 'are'), wf(scene, 1, 'and forty-five', 1)];
  const sumStart = [wf(scene, 5, 'fifteen'), wf(scene, 8, 'thirty'), wf(scene, 8, 'and forty-five', 1)];
  const arrow = [0, d6, d7];
  const t8 = sq(scene, 8, 'fifteen thirty forty five ninety');
  const l11 = wf(scene, 11, 'divide');
  const t5 = wf(scene, 11, 'five over seven');
  const t7 = wf(scene, 11, 'five over seven', 2);
  const l12 = at(scene, 12, 0);
  const bar = ease(f, l12 + 30, 24);
  return (
    <>
      <div style={{ opacity: g }}>
        <Txt x={1120} y={110} size={52} color={C.violet} start={0}>The BIGGER number counts</Txt>
        <Grid
          cell={(r, c) => {
            const fl = flip(r, c);
            const flipped = f >= fl;
            const isBig = r === BIG[0] && c === BIG[1];
            const isPartner = PARTNERS.some(([pr, pc]) => pr === r && pc === c);
            const dim = r === 0 ? 1 : flipped ? 1 : 1 - 0.65 * dimP;
            let ring: string | undefined;
            let bg: string | undefined;
            let ringW = 3;
            if (isBig && f < l5) { ring = C.violet; bg = soft(C.violet, '33'); ringW = 3 + 5 * hl45; }
            if (isPartner && f < l5 && partn > 0) { ring = C.amber; bg = soft(C.amber, '40'); ringW = 3 + 4 * partn; }
            if (flipped) {
              return { label: cnt(r, c), color: C.green, bg: soft(C.green, '14'), ring: soft(C.green, '88'), o: dim, s: 0.85 + 0.15 * pop(f, fl) };
            }
            return { label: num(r, c), color: r === 0 ? C.violet : C.ink, bg: bg ?? C.card, ring: ring ?? C.line, ringW, o: dim };
          }}
        />
        <RowLabels start={() => 0} o={1} />
        <div style={{ opacity: panelO }}>
          {divs.map((d, i) => (
            <Chip key={d} x={divX[i]} y={250} label={d} size={52} ring={d === 45 ? C.violet : C.amber} bg={d === 45 ? soft(C.violet) : soft(C.amber, '33')} start={dT[i]} />
          ))}
          <Txt x={1120} y={320} size={52} color={C.ink} start={wf(scene, 1, 'six')}>6 divisors</Txt>
          <Txt x={1120} y={410} size={52} color={C.amber} start={wf(scene, 2, 'five partners')}>5 partners below 45</Txt>
        </div>
        <Card x={1340} y={500} w={520} start={wf(scene, 3, 'partner')} ring={C.violet} style={{ padding: '18px 26px' }}>
          <div style={{ fontSize: 48, fontWeight: 900, lineHeight: 1.3, whiteSpace: 'normal' }}>
            partners =<br />
            divisor count − 1
          </div>
        </Card>
        {range(3).map((r) => (
          <div key={r}>
            {r > 0 && (
              <Abs x={1010} y={cellY(r) + 26} start={arrow[r]} style={{ fontSize: 52, fontWeight: 900, color: C.amber, background: soft(C.amber, '26'), borderRadius: 999, padding: '4px 20px' }}>
                ×{r + 1}
              </Abs>
            )}
            <TexA x={1160} y={cellY(r) + 24} tex={`= ${ROW_SUM[r]}`} size={60} color={C.green} start={sumStart[r]} />
          </div>
        ))}
        <EqSplit x={300} y={685} size={64} parts={[[T`15 +`, t8[0]], [T`30 +`, t8[1]], [T`45`, t8[2]], [T`= 90`, t8[3]]]} />
      </div>
      {/* answer chain */}
      <EqSplit x={300} y={120} size={76} parts={[[T`90 - 15`, wf(scene, 9, 'take')], [T`= 75`, wf(scene, 9, 'seventy-five')]]} />
      <Txt x={300} y={215} size={48} color={C.muted} start={wf(scene, 9, 'counted')}>each number counted itself</Txt>
      <Chip x={1230} y={165} label="75 yes pairs" size={56} ring={C.green} bg={soft(C.green, '22')} color={C.green} start={wf(scene, 9, 'yes pairs')} />
      <TexA x={300} y={330} tex={T`P = \dfrac{75}{\phantom{105}}`} size={72} start={wf(scene, 10, 'probability')} o={fadeTo(f, wf(scene, 10, 'one hundred five'), 0, 4)} />
      <TexA x={300} y={330} tex={T`P = \dfrac{75}{105}`} size={72} start={wf(scene, 10, 'one hundred five')} />
      <TexA x={645} y={330} tex={T`{}= \dfrac{75 \div 15}{105 \div 15}`} size={72} start={l11} />
      <TexA x={1105} y={330} tex={T`{}= \dfrac{5}{7}`} size={72} start={t5} />
      <AnswerBadge x={1560} y={418} start={t7 + 6} />
      <Chime start={lineEnd(scene, 11)} />
      <Txt x={300} y={612} size={48} color={C.green} start={l12 + 6}>YES 75</Txt>
      <Txt x={1100} y={612} size={48} color={C.muted} start={l12 + 6} w={200} align="center">NO 30</Txt>
      <div style={{ position: 'absolute', left: 300, top: 680, width: 1200, height: 52, borderRadius: 26, overflow: 'hidden', background: soft(GREY, '55'), opacity: ease(f, l12, 10) }}>
        <div style={{ width: `${bar * (75 / 105) * 100}%`, height: '100%', background: C.green }} />
      </div>
      <Chip x={1670} y={706} label="≈ 71%" size={60} ring={C.green} bg={soft(C.green, '22')} color={C.green} start={wf(scene, 12, 'seventy one')} />
    </>
  );
};

const AnswerBadge: React.FC<{ x: number; y: number; start: number }> = ({ x, y, start }) => {
  const f = useCurrentFrame();
  const s = pop(f, start);
  if (s <= 0) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, transform: `translate(-50%, -50%) scale(${s})`, background: C.green, color: '#fff', borderRadius: 999, padding: '10px 44px', fontSize: 82, fontWeight: 900, whiteSpace: 'nowrap', boxShadow: '0 16px 40px rgba(33,196,93,0.35)' }}>
      C &nbsp;5/7 ✓
    </div>
  );
};

// =====================================================================
// sol2
// =====================================================================
const Dial: React.FC<{ x: number; y: number; w: number; label: string; n: number; val: number; color: string; start: number }> = ({ x, y, w, label, n, val, color, start }) => {
  const f = useCurrentFrame();
  return (
    <Card x={x} y={y} w={w} start={start} style={{ padding: '14px 22px', textAlign: 'center' }}>
      <div style={{ fontSize: 48, fontWeight: 900, color, whiteSpace: 'nowrap' }}>{label}</div>
      <div style={{ display: 'flex', gap: 10, justifyContent: 'center', marginTop: 8 }}>
        {range(n + 1).map((k) => {
          const on = k === val && f >= start + 24;
          return (
            <div key={k} style={{ width: 76, height: 76, borderRadius: '50%', boxSizing: 'border-box', border: `4px solid ${on ? color : C.line}`, background: on ? color : C.card, color: on ? '#fff' : C.muted, fontSize: 48, fontWeight: 900, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
              {k}
            </div>
          );
        })}
      </div>
    </Card>
  );
};

const E = (a: string, b: string) => T`(${col(P3, a)}, ${col(P5, b)})`;

const Sol2: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const down = ease(f, wf(scene, 2, 'no more', 0, 0, 1), 12);
  const t2 = wf(scene, 2, 'a number');
  const t2b = wf(scene, 2, 'no more', 0, 0, 1);
  return (
    <>
      <EqSplit x={960} y={115} center size={84} parts={[[T`2025 =`, wf(scene, 0, 'two')], [T`${col(P3, '3^4')}`, wf(scene, 0, 'three')], [T`\times ${col(P5, '5^2')}`, wf(scene, 0, 'times')]]} />
      <Dial x={360} y={245} w={560} label="threes: 0 to 4" n={4} val={2} color={P3} start={wf(scene, 1, 'threes')} />
      <Dial x={960} y={245} w={420} label="fives: 0 to 2" n={2} val={1} color={P5} start={wf(scene, 1, 'fives')} />
      <EqSplit x={960} y={430} center size={56} end={t2} parts={[[T`45 = ${E('2', '1')}`, wf(scene, 1, 'takes')]]} />
      <Abs x={960} y={500} w={1700} align="center" start={t2}>
        <Pad gap={30} style={{ justifyContent: 'center' }}>
          <Tex tex={T`15 = ${E('1', '1')}`} size={56} />
          <Tex tex={T`45 = ${E('2', '1')}`} size={56} />
          <Check />
          <span style={{ fontSize: 48, fontWeight: 800, color: C.green }}>15 divides 45</span>
        </Pad>
      </Abs>
      <Abs x={960} y={595} w={1700} align="center" start={t2b}>
        <Pad gap={30} style={{ justifyContent: 'center' }}>
          <Tex tex={T`15 = ${E('1', '1')}`} size={56} />
          <Tex tex={T`27 = (${col(P3, '3')}, ${col(down > 0.5 ? C.red : P5, '0')})`} size={56} />
          <Cross />
          <span style={{ fontSize: 48, fontWeight: 800, color: C.red }}>fives go down: 1 → 0</span>
        </Pad>
      </Abs>
      <Card x={400} y={690} w={1120} start={wf(scene, 3, 'no count')} ring={C.violet} style={{ textAlign: 'center', padding: '14px 36px' }}>
        <span style={{ fontSize: 54, fontWeight: 900 }}>small → big: no count goes down</span>
      </Card>
    </>
  );
};

// =====================================================================
// sol2-count
// =====================================================================
const SG = 90;
const Stairs: React.FC<{ x: number; y: number; n: number; fillAt: (row: number) => number; diag?: number; color: string; head?: boolean }> = ({ x, y, n, fillAt, diag = 0, color, head = true }) => {
  const f = useCurrentFrame();
  return (
    <>
      {range(n).map((r) =>
        range(n).map((c) => {
          const allowed = c >= r;
          const p = allowed ? ease(f, fillAt(r) + (c - r) * 2, 10) : 0;
          const g = c === r ? diag : 0;
          return (
            <div
              key={`${r}-${c}`}
              style={{
                position: 'absolute',
                left: x + c * SG + 3,
                top: y + r * SG + 3,
                width: SG - 6,
                height: SG - 6,
                borderRadius: 14,
                boxSizing: 'border-box',
                border: allowed ? `3px solid ${p > 0 ? (g > 0.5 ? GREY : color) : C.line}` : `2px dashed ${C.line}`,
                background: p > 0 ? (g > 0.5 ? soft(GREY, '66') : soft(color, '55')) : allowed ? C.card : 'transparent',
                opacity: allowed ? 0.5 + 0.5 * p : 0.8,
              }}
            />
          );
        }),
      )}
      {head &&
        range(n).map((k) => (
          <div key={`h${k}`}>
            <div style={{ position: 'absolute', left: x + k * SG, top: y - 54, width: SG, textAlign: 'center', fontSize: 48, fontWeight: 800, color: C.muted }}>{k}</div>
            <div style={{ position: 'absolute', left: x - 56, top: y + k * SG + 18, width: 46, textAlign: 'center', fontSize: 48, fontWeight: 800, color: C.muted }}>{k}</div>
          </div>
        ))}
    </>
  );
};

const Sol2Count: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const l5 = at(scene, 5, 0);
  const g = fadeTo(f, l5, 0, 14);
  const diag = ease(f, wf(scene, 4, 'includes'), 14);
  const s2 = sq(scene, 2, 'five four three two one', 'so on');
  const rowStart = [wf(scene, 0, 'zero'), wf(scene, 1, 'one to four'), s2[2], s2[3], s2[4]];
  const rowNum = [5, 4, 3, 2, 1];
  const labelAt = [wf(scene, 0, 'five options'), wf(scene, 1, 'four options'), s2[2], s2[3], s2[4]];
  const f3 = sq(scene, 3, 'three two one', 'fives');
  const six = wf(scene, 3, 'six', 0, 0, 1);
  return (
    <>
      <div style={{ opacity: g }}>
        <Stairs x={300} y={185} n={5} color={P3} fillAt={(r) => rowStart[r]} diag={diag} />
        {range(5).map((r) => (
          <Txt key={r} x={775} y={185 + r * SG + 14} size={52} color={P3} start={labelAt[r]} w={60} align="center">{rowNum[r]}</Txt>
        ))}
        <Txt x={300} y={660} size={48} color={C.muted} w={600} start={wf(scene, 0, 'threes')} style={{ whiteSpace: 'normal' }}>rows: small number's 3s<br />columns: big number's 3s</Txt>
        <EqSplit x={880} y={140} size={72} color={P3} parts={[[T`5 +`, s2[0]], [T`4 +`, s2[1]], [T`3 +`, s2[2]], [T`2 +`, s2[3]], [T`1`, s2[4]], [T`= 15`, wf(scene, 2, 'fifteen')]]} />
        <Txt x={960} y={232} size={52} color={P5} start={wf(scene, 3, 'fives')}>fives</Txt>
        <div style={{ opacity: ease(f, wf(scene, 3, 'fives'), 12) }}><Stairs x={960} y={375} n={3} color={P5} fillAt={(r) => f3[r]} diag={diag} /></div>
        <EqSplit x={920} y={665} size={56} color={P5} parts={[[T`3 +`, f3[0]], [T`2 +`, f3[1]], [T`1`, f3[2]], [T`= 6`, six]]} />
        <EqSplit x={1350} y={330} size={72} parts={[[T`15`, wf(scene, 3, 'fifteen')], [T`\times 6`, six + 10], [T`= 90`, wf(scene, 3, 'ninety')]]} />
        <TexA x={1350} y={450} tex={T`5 \times 3 = 15`} size={64} color={GREY} start={wf(scene, 4, 'fifteen')} />
        <Txt x={1350} y={540} size={48} color={GREY} w={540} start={wf(scene, 4, 'fifteen')} style={{ whiteSpace: 'normal' }}>grey: self-pairs</Txt>
        <EqSplit x={1390} y={735} size={62} color={C.green} parts={[[T`90 - 15`, wf(scene, 4, 'minus')], [T`= 75`, wf(scene, 4, 'seventy-five')]]} />
      </div>
      <Card x={160} y={360} w={780} start={l5 + 6} ring={C.violet} style={{ textAlign: 'center' }}>
        <div style={{ fontSize: 52, fontWeight: 900, whiteSpace: 'normal' }}>table</div>
        <div style={{ fontSize: 48, fontWeight: 700, color: C.muted, whiteSpace: 'normal' }}>small numbers: you can see it</div>
      </Card>
      <Card x={980} y={360} w={780} start={wf(scene, 5, 'for')} ring={P3} style={{ textAlign: 'center' }}>
        <div style={{ fontSize: 52, fontWeight: 900, whiteSpace: 'normal' }}>prime by prime</div>
        <div style={{ fontSize: 48, fontWeight: 700, color: C.muted, whiteSpace: 'normal' }}>big numbers: fast</div>
      </Card>
    </>
  );
};

// =====================================================================
// traps
// =====================================================================
const TrapCard: React.FC<{ x: number; y: number; w?: number; h: number; letter: string; start: number; children: React.ReactNode }> = ({ x, y, w = 840, h, letter, start, children }) => (
  <Card x={x} y={y} w={w} h={h} start={start} ring={C.red} style={{ padding: '18px 30px 18px 120px' }}>
    <div style={{ position: 'absolute', left: 26, top: 22, width: 76, height: 76, borderRadius: '50%', background: C.red, color: '#fff', fontSize: 52, fontWeight: 900, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>{letter}</div>
    {children}
  </Card>
);

const Mini: React.FC<{ n: number; cell: number; color: string; start: number }> = ({ n, cell, color, start }) => {
  const f = useCurrentFrame();
  const p = ease(f, start, 12);
  return (
    <div style={{ position: 'relative', width: n * cell, height: n * cell, flex: 'none', opacity: p }}>
      {range(n).flatMap((r) =>
        range(n).map((c) => (
          <div key={`${r}-${c}`} style={{ position: 'absolute', left: c * cell, top: r * cell, width: cell - 4, height: cell - 4, borderRadius: 6, background: c >= r ? soft(color, '99') : soft(GREY, '33') }} />
        )),
      )}
    </div>
  );
};

const Traps: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const t = (i: number, p: string, skip = 0) => wf(scene, i, p, skip);
  const fix = t(5, 'fourteen');
  return (
    <>
      <Chip x={960} y={64} label="C 5/7 ✓" size={48} ring={C.green} color={C.green} start={4} o={0.9} />
      {/* E */}
      <TrapCard x={80} y={124} h={350} letter="E" start={t(0, 'e')}>
        <EqSplit x={120} y={15} size={60} parts={[[T`\dfrac{6}{7}`, t(0, 'six')], [T`= \dfrac{90}{105}`, t(0, 'ninety')]]} />
        <div style={{ position: 'absolute', left: 120, top: 170, opacity: ease(f, t(1, 'forgot'), 12), fontSize: 48, fontWeight: 900, color: C.red, whiteSpace: 'nowrap' }}>forgot to remove the 15</div>
        <div style={{ position: 'absolute', left: 120, top: 245, opacity: ease(f, t(1, 'remove'), 12) }}>
          <Tex tex={T`\cancel{90} \to ${col(C.green, '75')}`} size={56} />
        </div>
      </TrapCard>
      {/* D */}
      <TrapCard x={950} y={124} w={900} h={350} letter="D" start={t(2, 'd')}>
        <EqSplit x={120} y={15} size={56} parts={[[T`\dfrac{3}{4}`, t(2, 'three')], [T`= \dfrac{90}{120}`, t(2, 'ninety')]]} />
        <div style={{ position: 'absolute', left: 412, top: 55, whiteSpace: 'nowrap', opacity: ease(f, t(3, 'fifteen'), 12) }}>
          <Tex tex={T`120 = 105 + 15`} size={56} />
        </div>
        <div style={{ position: 'absolute', left: 120, top: 180, opacity: ease(f, t(3, 'but'), 12) }}>
          <Tex tex={T`\dfrac{90 - 15}{120 - 15} = ${col(C.green, '\\dfrac{75}{105}')}`} size={56} />
        </div>
      </TrapCard>
      {/* B */}
      <TrapCard x={80} y={490} h={350} letter="B" start={t(4, 'b')}>
        <EqSplit x={120} y={15} size={56} parts={[[T`\dfrac{2}{3}`, t(4, 'two')], [T`= \dfrac{75}{112.5}`, t(5, 'twelve')]]} />
        <div style={{ position: 'absolute', left: 490, top: 50, opacity: ease(f, t(5, 'half'), 12) * (1 - ease(f, fix, 10)), fontSize: 48, fontWeight: 900, color: C.red, whiteSpace: 'nowrap' }}>half a pair?!</div>
        <EqSplit x={120} y={180} size={56} end={fix} parts={[[T`\dfrac{15 \times 15}{2}`, t(4, 'fifteen times')], [T`= 112.5`, t(5, 'twelve')]]} />
        <EqSplit x={120} y={180} size={56} parts={[[T`\dfrac{15 \times 14}{2} = 105`, fix]]} lastColor={C.green} />
      </TrapCard>
      {/* A */}
      <TrapCard x={950} y={490} w={900} h={350} letter="A" start={t(6, 'a')}>
        <EqSplit x={120} y={10} size={56} parts={[[T`\dfrac{3}{5}`, t(6, 'three')], [T`= \dfrac{15}{25}`, t(6, 'fifteen')]]} />
        <div style={{ position: 'absolute', left: 120, top: 164, display: 'flex', alignItems: 'center', gap: 26 }}>
          <Mini n={5} cell={20} color={P3} start={t(6, 'fifteen')} />
          <div style={{ position: 'relative', width: 250, height: 62 }}>
            <div style={{ position: 'absolute', opacity: ease(f, t(6, 'threes'), 12) * (1 - ease(f, t(7, 'fives'), 8)), fontSize: 48, fontWeight: 900, color: C.red, whiteSpace: 'nowrap' }}>threes only</div>
            <div style={{ position: 'absolute', opacity: ease(f, t(7, 'fives'), 10), fontSize: 48, fontWeight: 900, color: C.green, whiteSpace: 'nowrap' }}>fives too!</div>
          </div>
          <Mini n={3} cell={20} color={P5} start={t(7, 'fives')} />
        </div>
        <div style={{ position: 'absolute', left: 120, top: 270, opacity: ease(f, t(7, 'either'), 12), fontSize: 48, fontWeight: 900, color: C.green, whiteSpace: 'nowrap' }}>either can be the small one ⇄</div>
      </TrapCard>
    </>
  );
};

// =====================================================================
// variant
// =====================================================================
const VariantScene: SceneComponent = ({ scene }) => <QCard x={260} y={260} w={1400} size={56} variant start={at(scene, 0, 0.1)} second={at(scene, 1, 0)} />;

const Pause2: SceneComponent = ({ scene }) => (
  <>
    <QCard x={260} y={130} w={1400} size={50} variant start={0} />
    <Countdown scene={scene} seconds={5} x={960} y={652} tick={TICK} />
  </>
);

const VAnswer: SceneComponent = ({ scene }) => {
  const l = (i: number, p: string, skip = 0, nth = 0) => wf(scene, i, p, skip, 0, nth);
  const w1 = sq(scene, 1, 'four three two one', 'twos');
  return (
    <>
      <EqSplit x={170} y={122} size={64} parts={[[T`1000 =`, l(0, 'one')], [T`${col(P2, '2^3')}`, l(0, 'two cubed')], [T`\times ${col(P5, '5^3')}`, l(0, 'five cubed')]]} />
      <EqSplit x={170} y={212} size={64} parts={[[T`4 \times 4`, l(0, 'makes')], [T`= 16 \text{ divisors}`, l(0, 'sixteen')]]} />
      <EqSplit x={170} y={314} size={64} parts={[[T`\dfrac{16 \times 15}{2}`, l(0, 'and')], [T`= 120 \text{ pairs}`, l(0, 'one hundred twenty')]]} />
      <EqSplit x={170} y={506} size={60} color={P2} parts={[[T`4 +`, w1[0]], [T`3 +`, w1[1]], [T`2 +`, w1[2]], [T`1`, w1[3]], [T`= 10`, l(1, 'ten')]]} />
      <TexA x={900} y={506} tex={T`\text{fives: } 10`} size={60} color={P5} start={l(1, 'give ten', 2)} />
      <TexA x={1380} y={506} tex={T`10 \times 10 = 100`} size={60} start={l(1, 'ten times ten')} />
      <EqSplit x={170} y={680} size={64} parts={[[T`100 - 16`, l(2, 'minus')], [T`= 84`, l(2, 'eighty-four')]]} />
      <EqSplit x={800} y={635} size={72} lastColor={C.green} parts={[[T`\dfrac{84}{120}`, l(2, 'and')], [T`= \dfrac{7}{10}`, l(2, 'seven over ten')]]} />
      <Abs x={1330} y={672} start={l(2, 'seven over ten', 2)}><Check size={80} /></Abs>
      <Chime start={lineEnd(scene, 2)} />
    </>
  );
};

// =====================================================================
// recap
// =====================================================================
const Recap: SceneComponent = ({ scene }) => {
  const l = (i: number, p: string) => wf(scene, i, p);
  return (
    <>
      <Txt x={960} y={150} w={1200} align="center" size={64} weight={900} start={l(0, 'big')}>The big idea</Txt>
      <Card x={300} y={270} w={1320} start={l(1, 'count')} ring={C.violet} style={{ padding: '26px 40px' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 44 }}>
          <div style={{ position: 'relative', width: 200, height: 160, flex: 'none' }}>
            {range(4).flatMap((r) =>
              range(4).map((c) => (
                <div key={`${r}-${c}`} style={{ position: 'absolute', left: c * 48, top: r * 38, width: 42, height: 32, borderRadius: 8, background: c >= r ? soft(P3, '88') : soft(GREY, '33') }} />
              )),
            )}
          </div>
          <div style={{ fontSize: 54, fontWeight: 900, lineHeight: 1.25, whiteSpace: 'normal' }}>
            Count prime by prime:
            <br />
            <span style={{ color: C.violet }}>no count goes down</span>
          </div>
        </div>
      </Card>
      <Chip x={960} y={600} label="− the self-pairs" size={64} ring={C.red} bg={soft(C.red, '14')} color={C.red} start={l(2, 'remove')} />
      <SignOff start={l(3, 'now')} text="Now go try the variant again without me!" />
    </>
  );
};

// =====================================================================
const SCENES: Record<string, SceneComponent> = {
  intro: Intro,
  question: Question,
  asked: Asked,
  try1: Pause1,
  'sol1-table': Sol1Table,
  'sol1-count': Sol1Count,
  sol2: Sol2,
  'sol2-count': Sol2Count,
  traps: Traps,
  variant: VariantScene,
  try2: Pause2,
  'variant-answer': VAnswer,
  recap: Recap,
};

export const Video: React.FC<{ timeline: Timeline | null }> = ({ timeline }) =>
  timeline ? <Explainer timeline={timeline} scenes={SCENES} badge="AMC 10-style · Level 4" /> : null;

// YouTube thumbnail (`<slug>-thumb`): hook "Goes In or Not?", 2025 with chips 15 and 27 joined by a dashed "÷ ?" arrow, faded table behind. No answer.
export const Thumb: React.FC = () => (
  <ThumbFrame chip="AMC 10 Practice" lines={['Goes In', <span key="n">or <span style={{ color: C.red }}>Not?</span></span>]}>
    <div style={{ position: 'relative', width: 660, height: 640 }}>
      {range(3).flatMap((r) =>
        range(5).map((c) => (
          <div key={`${r}-${c}`} style={{ position: 'absolute', left: c * 132, top: 40 + (2 - r) * 150, width: 124, height: 138, borderRadius: 18, border: `4px solid ${C.line}`, background: soft(P3, '14'), opacity: 0.35, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 48, fontWeight: 900, color: soft(C.ink, '33') }}>
            {num(r, c)}
          </div>
        )),
      )}
      <div style={{ position: 'absolute', left: 0, width: 660, top: 20, textAlign: 'center', fontSize: 210, fontWeight: 900, color: C.violet, lineHeight: 1, textShadow: `0 0 18px ${C.bg}, 0 0 18px ${C.bg}, 0 0 18px ${C.bg}` }}>2025</div>
      <div style={{ position: 'absolute', left: 0, top: 360, background: C.card, border: `8px solid ${C.violet}`, borderRadius: 40, padding: '8px 30px', fontSize: 120, fontWeight: 900, color: C.violet }}>15</div>
      <div style={{ position: 'absolute', right: 0, top: 360, background: C.card, border: `8px solid ${C.violet}`, borderRadius: 40, padding: '8px 30px', fontSize: 120, fontWeight: 900, color: C.violet }}>27</div>
      <svg style={{ position: 'absolute', left: 0, top: 0 }} width={660} height={640} viewBox="0 0 660 640">
        <defs>
          <marker id="tah" markerUnits="userSpaceOnUse" markerWidth="40" markerHeight="40" refX="30" refY="20" orient="auto">
            <path d="M0 0 L40 20 L0 40 Z" fill={C.red} />
          </marker>
        </defs>
        <line x1={240} y1={445} x2={405} y2={445} stroke={C.red} strokeWidth={12} strokeDasharray="26 18" strokeLinecap="round" markerEnd="url(#tah)" />
      </svg>
      <div style={{ position: 'absolute', left: 230, top: 335, width: 200, textAlign: 'center', fontSize: 84, fontWeight: 900, color: C.red, textShadow: `0 0 12px ${C.bg}` }}>÷ ?</div>
    </div>
  </ThumbFrame>
);

export type { Scene };
