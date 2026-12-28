import { Audio, Sequence, staticFile, useCurrentFrame } from 'remotion';
import { ease, fadeTo, fadeUp, pop, range } from '../../lib/anim';
import { Explainer, at, type Scene, type SceneComponent, type Timeline } from '../../lib/Explainer';
import { Countdown } from '../../lib/PauseCard';
import { SignOff } from '../../lib/Brand';
import { Tex } from '../../lib/Tex';
import { C } from '../../lib/theme';
import { ThumbFrame } from '../../lib/Thumb';
import WORDS from './words.json';

export const SLUG = '2026-12-28-two-divisors-of-a-million';
const CHIME = staticFile(`${SLUG}/sfx/fs-541985.mp3`); // Freesound CC0, see sfx/FREESOUND-CREDITS.md
const TICK = staticFile(`${SLUG}/sfx/fs-668355.mp3`);

const T = String.raw;
const INF = 1e9;
const P2 = C.primary; // twos
const P5 = C.amber; // fives
const GREY = '#9aa1b0';
const soft = (hex: string, a = '26') => `${hex}${a}`;

// ---------- word timing (words.json) ----------
type Words = Record<string, [string, number][]>;
const WS = (s: Scene, i: number): [string, number][] =>
  (WORDS as unknown as Words)[`${s.id}:${i}`].flatMap(([w, f]) => w.split('-').map((p): [string, number] => [p, f]));

/** Scene-relative frame of a spoken phrase in line i. Throws when the phrase isn't there. */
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
/** Frame just after the last spoken word of line i (the answer chime goes here). */
const lineEnd = (s: Scene, i: number) => {
  const ws = WS(s, i);
  return Math.min(s.lines[i].from + s.lines[i].frames - 4, s.lines[i].from + ws[ws.length - 1][1] + 14);
};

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
  x, y, tex, size = 60, color, start = 0, o = 1, w, align = 'left',
}) => (
  <Abs x={x} y={y} w={w} align={align} start={start} o={o}>
    <Tex tex={tex} size={Math.max(56, size)} color={color} />
  </Abs>
);

const Txt: React.FC<{ x: number; y: number; size?: number; color?: string; weight?: number; start?: number; o?: number; w?: number; align?: 'left' | 'center'; style?: React.CSSProperties; children: React.ReactNode }> = ({
  x, y, size = 48, color = C.ink, weight = 800, start = 0, o = 1, w, align = 'left', style, children,
}) => (
  <Abs x={x} y={y} w={w} align={align} start={start} o={o} style={{ fontSize: Math.max(48, size), fontWeight: weight, color, ...style }}>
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
    <div style={{ position: 'absolute', left: x, top: y, transform: `translate(-50%, -50%) scale(${s * (0.8 + 0.2 * p)})`, opacity: o * p, background: bg, border: `5px solid ${ring}`, borderRadius: 999, padding: '6px 28px', whiteSpace: 'nowrap', fontSize: Math.max(48, size), fontWeight: 900, color, boxShadow: '0 4px 14px rgba(30,40,80,0.07)' }}>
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

type Part = [string, number];
/** Several parts on one baseline, each fading in at its own frame (a total shows only when said). Strings are KaTeX. */
const EqSplit: React.FC<{ x: number; y: number; parts: Part[]; size?: number; center?: boolean; color?: string; lastColor?: string; end?: number }> = ({
  x, y, parts, size = 64, center = false, color = C.ink, lastColor, end = INF,
}) => {
  const f = useCurrentFrame();
  if (f < parts[0][1] || f >= end) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, whiteSpace: 'nowrap', display: 'flex', gap: 14, alignItems: 'center', transform: `translateX(${center ? '-50%' : '0'})`, opacity: 1 - ease(f, end - 7, 7) }}>
      {parts.map(([t, s], i) => (
        <span key={i} style={{ display: 'inline-block', opacity: ease(f, s, 8), transform: `translateY(${(1 - ease(f, s, 10)) * 14}px)` }}>
          <Tex tex={t} size={Math.max(56, size)} color={i === parts.length - 1 && lastColor ? lastColor : color} />
        </span>
      ))}
    </div>
  );
};

// ---------- the divisors of 10^6: Figure A, 7 x 7, twos across and fives up ----------
const GX = 230;
const GY = 170;
const CW = 110;
const CH = 78;
const cellX = (a: number) => GX + a * CW;
const cellY = (b: number) => GY + (6 - b) * CH; // b = 0 is the BOTTOM row (no fives)
const ctr = (a: number, b: number): [number, number] => [cellX(a) + CW / 2, cellY(b) + CH / 2];
const FIVES = [1, 5, 25, 125, 625, 3125, 15625];
const cntOf = (a: number, b: number) => (a + 1) * (b + 1);
const ROW_SUM = [28, 56, 84, 112, 140, 168, 196];

type CellSt = { kind: 'empty' | 'dot' | 'num'; label?: React.ReactNode; color?: string; bg?: string; o?: number; ring?: string; ringW?: number; s?: number };

const Grid: React.FC<{ cell: (a: number, b: number) => CellSt }> = ({ cell }) => (
  <>
    {range(7).flatMap((b) =>
      range(7).map((a) => {
        const st = cell(a, b);
        return (
          <div
            key={`${a}-${b}`}
            style={{
              position: 'absolute', left: cellX(a) + 4, top: cellY(b) + 4, width: CW - 8, height: CH - 8, boxSizing: 'border-box', borderRadius: 16,
              background: st.kind === 'empty' ? 'rgba(255,255,255,0.45)' : st.bg ?? C.card,
              border: `${st.ringW ?? 3}px ${st.kind === 'empty' ? 'dashed' : 'solid'} ${st.ring ?? C.line}`,
              display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 48, fontWeight: 900, color: st.color ?? C.ink,
              opacity: st.o ?? 1, transform: `scale(${st.s ?? 1})`,
            }}
          >
            {st.kind === 'dot' ? <div style={{ width: 26, height: 26, borderRadius: '50%', background: soft(GREY, 'aa') }} /> : st.kind === 'num' ? st.label : null}
          </div>
        );
      }),
    )}
  </>
);

/** Heads: twos across (1..64) under the grid, fives up (1..15625) at the left. */
const Heads: React.FC<{ cols: (a: number) => number; rows: (b: number) => number; o?: number }> = ({ cols, rows, o = 1 }) => (
  <>
    {range(7).map((a) => (
      <Txt key={`c${a}`} x={cellX(a) + CW / 2} y={728} w={CW} align="center" size={48} weight={900} color={P2} start={cols(a)} o={o}>{2 ** a}</Txt>
    ))}
    {range(7).map((b) => (
      <Txt key={`r${b}`} x={131} y={cellY(b) + 6} w={182} align="center" size={48} weight={900} color={P5} start={rows(b)} o={o}>{FIVES[b]}</Txt>
    ))}
  </>
);

// ---------- the question card ----------
const QCard: React.FC<{ x: number; y: number; w: number; size?: number; start?: number; hl?: [number, number, number]; o?: number }> = ({ x, y, w, size = 52, start = 0, hl = [0, 0, 0], o = 1 }) => {
  const mark = (p: number): React.CSSProperties => ({ backgroundImage: `linear-gradient(${soft(C.violet, '40')}, ${soft(C.violet, '40')})`, backgroundSize: `${p * 100}% 100%`, backgroundRepeat: 'no-repeat', borderRadius: 8 });
  return (
    <Card x={x} y={y} w={w} start={start} o={o} style={{ padding: '26px 44px' }}>
      <div style={{ fontSize: size, fontWeight: 700, lineHeight: 1.32 }}>
        A divisor of <Tex tex="10^6" size={size} /> is chosen at random, and then <span style={mark(hl[0])}>another divisor of <Tex tex="10^6" size={size} /> is chosen at random, independently</span>{' '}
        <span style={mark(hl[1])}>(it may be the same one)</span>. <span style={mark(hl[2])}>What is the probability that one of the two divisors divides the other?</span>
      </div>
    </Card>
  );
};

const CHOICES = [T`\dfrac{16}{49}`, T`\dfrac{4}{7}`, T`\dfrac{31}{49}`, T`\dfrac{32}{49}`, T`\dfrac{5}{7}`];

const ChoiceRow: React.FC<{ x: number; y: number; lit: (i: number) => number; size?: number; gap?: number }> = ({ x, y, lit, size = 56, gap = 22 }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x, top: y, display: 'flex', gap }}>
      {CHOICES.map((tx, i) => {
        const p = ease(f, lit(i), 10);
        return (
          <div key={i} style={{ background: C.card, border: `5px solid ${p > 0.5 ? C.violet : C.line}`, borderRadius: 22, padding: '10px 24px', display: 'flex', alignItems: 'center', gap: 14, opacity: 0.4 + 0.6 * p, transform: `scale(${1 + 0.06 * Math.sin(p * Math.PI)})`, boxShadow: '0 4px 14px rgba(30,40,80,0.07)' }}>
            <span style={{ color: p > 0.5 ? C.violet : C.muted, fontSize: 48, fontWeight: 900 }}>{'ABCDE'[i]}</span>
            <Tex tex={tx} size={size} />
          </div>
        );
      })}
    </div>
  );
};

const ChoiceRowWrap: React.FC = () => (
  <>
    {CHOICES.map((tx, i) => (
      <div key={i} style={{ background: C.card, border: `5px solid ${C.violet}`, borderRadius: 22, padding: '10px 24px', display: 'flex', alignItems: 'center', gap: 14 }}>
        <span style={{ color: C.violet, fontSize: 48, fontWeight: 900 }}>{'ABCDE'[i]}</span>
        <Tex tex={tx} size={56} />
      </div>
    ))}
  </>
);

const AnswerBadge: React.FC<{ x: number; y: number; start: number }> = ({ x, y, start }) => {
  const f = useCurrentFrame();
  const s = pop(f, start);
  if (s <= 0) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, transform: `translate(-50%, -50%) scale(${s})`, background: C.green, color: '#fff', borderRadius: 999, padding: '10px 44px', fontSize: 82, fontWeight: 900, whiteSpace: 'nowrap', boxShadow: '0 16px 40px rgba(33,196,93,0.35)' }}>
      C &nbsp;31/49 ✓
    </div>
  );
};

// =====================================================================
// intro: a million, two blank cards, divides?
// =====================================================================
const Intro: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const hi = at(scene, 0, 0.35);
  const l2 = at(scene, 0, 0.7);
  const A = ease(f, hi, 14);
  const bt = (start: number): React.CSSProperties => ({ ...fadeUp(f, start, 14) });
  const blank = (x: number): React.ReactNode => (
    <div style={{ position: 'absolute', left: x, top: 340, width: 420, height: 230, boxSizing: 'border-box', borderRadius: 32, background: C.card, border: `6px dashed ${C.violet}`, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 120, fontWeight: 900, color: soft(C.violet, '88') }}>?</div>
  );
  return (
    <>
      <Abs x={960} y={110} w={1200} align="center" style={{ fontSize: 150, fontWeight: 900, lineHeight: 1, color: C.violet }}>1,000,000</Abs>
      {blank(330)}
      {blank(1170)}
      <svg style={{ position: 'absolute', left: 0, top: 0, width: 1920, height: 1080, pointerEvents: 'none' }} viewBox="0 0 1920 1080">
        <defs>
          <marker id="ah" markerWidth="8" markerHeight="8" refX="6" refY="4" orient="auto">
            <path d="M0 0 L8 4 L0 8 Z" fill={C.violet} />
          </marker>
        </defs>
        <line x1={770} y1={455} x2={770 + 330 * A} y2={455} stroke={C.violet} strokeWidth={8} strokeDasharray="22 16" strokeLinecap="round" markerEnd={A > 0.98 ? 'url(#ah)' : undefined} opacity={A} />
      </svg>
      <Abs x={930} y={340} w={400} align="center" start={hi + 6} style={{ fontSize: 56, fontWeight: 900, color: C.violet }}>divides?</Abs>
      <div style={{ position: 'absolute', left: 500, top: 660, ...bt(l2) }}>
        <div style={{ width: 400, textAlign: 'center', background: C.card, border: `7px solid ${C.green}`, borderRadius: 32, padding: '16px 20px', fontSize: 56, fontWeight: 900, color: C.green }}>YES</div>
      </div>
      <div style={{ position: 'absolute', left: 960 - 50, top: 665, width: 100, textAlign: 'center', fontSize: 90, fontWeight: 900, color: C.muted, ...bt(l2 + 8) }}>?</div>
      <div style={{ position: 'absolute', left: 1020, top: 660, ...bt(l2 + 4) }}>
        <div style={{ width: 400, textAlign: 'center', background: C.card, border: `7px solid ${C.red}`, borderRadius: 32, padding: '16px 20px', fontSize: 56, fontWeight: 900, color: C.red }}>NO</div>
      </div>
    </>
  );
};

// =====================================================================
// question
// =====================================================================
const Question: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  return (
    <>
      <QCard x={260} y={170} w={1400} start={0} hl={[ease(f, wf(scene, 1, 'another'), 24), ease(f, at(scene, 2, 0), 14), ease(f, wf(scene, 2, 'probability'), 24)]} />
      <ChoiceRow x={300} y={600} size={64} lit={(i) => (i < 3 ? wf(scene, 3, 'choice', 0, 0, i) : wf(scene, 4, 'choice', 0, 0, i - 3))} />
    </>
  );
};

// =====================================================================
// asked
// =====================================================================
const Asked: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const l1 = at(scene, 1, 0);
  const l3 = at(scene, 3, 0);
  const [a1, a2, c1, c2] = [wf(scene, 2, 'first'), wf(scene, 2, 'second', 0, 0, 1), sq(scene, 2, 'first second second first')[1], sq(scene, 2, 'first second second first')[3]];
  const arrows = ease(f, l3 - 8, 10);
  const yes = wf(scene, 1, 'yes');
  const no = wf(scene, 1, 'no');
  return (
    <>
      <TexA x={150} y={130} tex={T`10^6 = 1{,}000{,}000`} size={72} start={at(scene, 0, 0.02)} />
      <Chip x={190} y={285} label={20} size={48} ring={C.violet} bg={soft(C.violet)} start={wf(scene, 0, 'twenty')} />
      <TexA x={300} y={245} tex={T`1{,}000{,}000 \div 20 = 50{,}000`} size={56} start={wf(scene, 0, 'twenty') + 14} />
      <Chip x={190} y={385} label={64} size={48} ring={C.violet} bg={soft(C.violet)} start={wf(scene, 0, 'sixty')} />
      <TexA x={300} y={345} tex={T`1{,}000{,}000 \div 64 = 15{,}625`} size={56} start={wf(scene, 0, 'sixty') + 14} />
      <div style={{ opacity: 1 - arrows }}>
        <Card x={200} y={470} w={760} start={l1} ring={f >= yes ? C.green : C.line}>
          <Pad><span style={{ opacity: ease(f, yes, 8), display: 'flex' }}><Check /></span><div style={{ fontSize: 56, fontWeight: 900 }}>10, 20 <span style={{ opacity: ease(f, yes, 8) }}>→ <span style={{ color: C.green }}>YES</span></span></div></Pad>
          <div style={{ marginTop: 6, opacity: ease(f, wf(scene, 1, 'divides'), 10) }}><Tex tex={T`20 \div 10 = 2`} size={56} /></div>
        </Card>
        <Card x={990} y={470} w={760} start={wf(scene, 1, 'twenty', 0, 0, 2)} ring={f >= no ? C.red : C.line}>
          <Pad><span style={{ opacity: ease(f, no, 8), display: 'flex' }}><Cross /></span><div style={{ fontSize: 56, fontWeight: 900 }}>20, 64 <span style={{ opacity: ease(f, no, 8) }}>→ <span style={{ color: C.red }}>NO</span></span></div></Pad>
          <div style={{ marginTop: 14, fontSize: 48, fontWeight: 800, color: C.muted, opacity: ease(f, no, 8) }}>neither divides the other</div>
        </Card>
        <Abs x={960} y={725} w={1500} align="center" start={a1} style={{ fontSize: 56, fontWeight: 900 }}>
          <Pad style={{ justifyContent: 'center' }}>
            <span>first → second</span><span style={{ opacity: ease(f, c1, 8), display: 'flex' }}><Check /></span>
            <span style={{ opacity: ease(f, a2, 8), color: C.muted, margin: '0 20px' }}>or</span>
            <span style={{ opacity: ease(f, a2, 8) }}>second → first</span><span style={{ opacity: ease(f, c2, 8), display: 'flex' }}><Check /></span>
          </Pad>
        </Abs>
      </div>
      <Card x={560} y={510} w={800} start={l3 - 6} ring={C.green}>
        <Pad style={{ justifyContent: 'center' }}><Check /><div style={{ fontSize: 56, fontWeight: 900 }}>20, 20 → <span style={{ color: C.green }}>YES</span></div></Pad>
        <div style={{ marginTop: 8, textAlign: 'center', opacity: ease(f, wf(scene, 3, 'divides'), 10) }}><Tex tex={T`20 \div 20 = 1`} size={56} /></div>
      </Card>
    </>
  );
};

// =====================================================================
// pause 1
// =====================================================================
const Pause1: SceneComponent = ({ scene }) => (
  <>
    <QCard x={90} y={135} w={1260} size={48} start={0} />
    <div style={{ position: 'absolute', left: 90, top: 640, width: 1260, display: 'flex', flexWrap: 'wrap', gap: 20 }}>
      <ChoiceRowWrap />
    </div>
    <Countdown scene={scene} seconds={5} x={1600} y={420} tick={TICK} />
  </>
);

// =====================================================================
// sol1-table
// =====================================================================
const Sol1Table: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const l = (i: number, t = 0) => at(scene, i, t);
  const frame = ease(f, 6, 14);
  const d0 = wf(scene, 3, 'seven');
  const d1 = wf(scene, 3, 'divisors');
  const dotAt = (a: number, b: number) => d0 + ((d1 - d0 - 14) * (a + b * 7)) / 48;
  const forty = wf(scene, 3, 'forty');
  return (
    <>
      <Txt x={1160} y={110} size={48} color={C.muted} start={4}>Divisors of 1,000,000</Txt>
      <Grid
        cell={(a, b) => {
          const p = ease(f, dotAt(a, b), 10);
          if (p <= 0) return { kind: 'empty', o: frame };
          return { kind: 'dot', o: p, s: 0.85 + 0.15 * pop(f, dotAt(a, b)), bg: soft(P2, '14'), ring: P2 };
        }}
      />
      <Heads cols={(a) => wf(scene, 2, 'twos') + a * 6 - 30} rows={(b) => wf(scene, 2, 'fives') + b * 6 - 24} />
      <EqSplit x={1160} y={195} size={60} parts={[[T`1{,}000{,}000`, l(1, 0.05)], [T`= 2^6 \times 5^6`, wf(scene, 1, 'two')]]} />
      <Txt x={1160} y={305} size={48} color={P2} start={wf(scene, 2, 'twos')}>twos: 0 to 6</Txt>
      <Txt x={1160} y={372} size={48} color={P5} start={wf(scene, 2, 'fives')}>fives: 0 to 6</Txt>
      <TexA x={1160} y={455} tex={T`7 \times 7 = 49`} size={72} color={C.green} start={forty} />
      <Txt x={1160} y={570} size={48} color={C.muted} start={l(4, 0.05)}>1st pick: 49</Txt>
      <Txt x={1540} y={570} size={48} color={C.muted} start={sq(scene, 4, 'second')[0]}>2nd pick: 49</Txt>
      <TexA x={1160} y={650} tex={T`49 \times 49 = 2{,}401`} size={64} start={wf(scene, 5, 'forty')} />
      <Txt x={1160} y={742} size={48} color={C.muted} start={wf(scene, 5, 'ordered')}>ordered pairs</Txt>
    </>
  );
};

// =====================================================================
// sol1-count
// =====================================================================
const EX: [number, number][] = [[0, 0], [1, 0], [2, 0], [0, 1], [1, 1], [2, 1]]; // 1, 2, 4, 5, 10, 20
const Sol1Count: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const l = (i: number, t = 0) => at(scene, i, t);
  const l5 = l(5, 0);
  const l9 = l(9, 0);
  const l11 = l(11, 0);
  const g = fadeTo(f, l9, 0, 14); // the table fades before the answer chain
  const panel = fadeTo(f, l5, 0, 12);
  const exAt = sq(scene, 1, 'one two four five ten twenty', 'divisors are');
  const twenty1 = wf(scene, 1, 'twenty');
  const inBlock = (a: number, b: number) => a <= 2 && b <= 1;
  const [t5a, t5b, t5c, t5d] = sq(scene, 5, 'one two three seven');
  const startRow0 = (a: number) => (a < 3 ? [t5a, t5b, t5c][a] : t5c + ((t5d - t5c) * (a - 2)) / 4);
  const l7a = l(7, 0);
  const l7b = wf(scene, 7, 'seven');
  const rowAt = (b: number): number =>
    b === 0 ? t5a : b === 1 ? wf(scene, 6, 'doubles') : b === 2 ? wf(scene, 6, 'triples') : l7a + ((l7b - l7a) * (b - 3)) / 4;
  const fillAt = (a: number, b: number) => (b === 0 ? startRow0(a) : rowAt(b) + a * 2);
  const sumAt = (b: number) => (b === 0 ? wf(scene, 6, 'twenty') : rowAt(b) + 22);
  const chain = [
    wf(scene, 11, 'seven'), wf(scene, 11, 'twice'), wf(scene, 11, 'forty'), wf(scene, 11, 'one'),
  ];
  const yesEnd = lineEnd(scene, 12);
  const l13 = l(13, 0);
  const bar = ease(f, wf(scene, 13, 'sixty'), 24);
  return (
    <>
      <div style={{ opacity: g }}>
        <Grid
          cell={(a, b) => {
            const filled = f >= fillAt(a, b) && f >= l5;
            if (filled) return { kind: 'num', label: cntOf(a, b), color: C.green, bg: soft(C.green, '14'), ring: soft(C.green, '88'), s: 0.85 + 0.15 * pop(f, fillAt(a, b)) };
            const exI = EX.findIndex(([ea, eb]) => ea === a && eb === b);
            if (f < l5 && exI >= 0 && f >= (exI === 5 ? twenty1 : exAt[exI])) {
              const glow = ease(f, l(2, 0.05), 14);
              const isTwenty = exI === 5;
              return { kind: 'num', label: 2 ** a * 5 ** b, color: isTwenty && glow < 0.5 ? C.violet : C.ink, bg: glow > 0.2 ? soft(C.amber, '40') : isTwenty ? soft(C.violet, '33') : C.card, ring: glow > 0.2 ? C.amber : isTwenty ? C.violet : C.line, ringW: isTwenty ? 8 : 3 + 4 * glow };
            }
            return { kind: 'dot', o: f >= l(3, 0) && f < l5 && !inBlock(a, b) ? 0.25 : 1 };
          }}
        />
        <Heads cols={() => 0} rows={() => 0} />
        {/* L1-L4 panel */}
        <div style={{ opacity: panel }}>
          <Card x={1160} y={110} w={600} start={l(0, 0.1)} ring={C.violet} style={{ padding: '14px 30px' }}>
            <span style={{ fontSize: 52, fontWeight: 900 }}>first divides second</span>
          </Card>
          {EX.map(([ea, eb], i) => (
            <Chip key={i} x={1220 + (i % 3) * 160} y={285 + Math.floor(i / 3) * 98} label={2 ** ea * 5 ** eb} size={48} ring={i === 5 ? C.violet : C.amber} bg={i === 5 ? soft(C.violet) : soft(C.amber, '33')} start={exAt[i]} />
          ))}
          <Txt x={1160} y={440} size={52} color={C.green} start={wf(scene, 2, 'six')}>6 first numbers work</Txt>
          <TexA x={1160} y={525} tex={T`20 = 2^2 \times 5`} size={64} start={wf(scene, 3, 'twenty')} />
          <EqSplit x={1160} y={625} size={72} color={C.green} parts={[[T`3 \times 2`, wf(scene, 4, 'three')], [T`= 6`, wf(scene, 4, 'six')]]} />
        </div>
        {/* the 3 x 2 block */}
        {f < l5 && (
          <>
            <Chip x={ctr(1, 2)[0]} y={ctr(1, 2)[1] - 8} label="3" size={48} ring={P2} bg={soft(P2, '33')} start={wf(scene, 4, 'twos')} />
            <Chip x={ctr(3, 1)[0]} y={ctr(3, 1)[1] + CH / 2} label="2" size={48} ring={P5} bg={soft(P5, '33')} start={wf(scene, 4, 'five')} />
          </>
        )}
        {/* row tags and sums */}
        {range(7).map((b) => (
          <div key={b}>
            <Txt x={1010} y={cellY(b) + 6} size={48} color={P5} start={b === 0 ? wf(scene, 7, 'one') : rowAt(b)}>×{b + 1}</Txt>
            <Txt x={1100} y={cellY(b) + 6} size={48} color={C.green} start={sumAt(b)}>{ROW_SUM[b]}</Txt>
          </div>
        ))}
        <TexA x={1230} y={190} tex={T`1+2+\dots+7 = 28`} size={60} start={wf(scene, 6, 'twenty')} />
        <Txt x={1230} y={270} size={48} color={C.muted} start={wf(scene, 6, 'twenty')}>the bottom row</Txt>
        <EqSplit x={1230} y={360} size={60} color={P5} lastColor={C.ink} parts={[[T`1+2+\dots+7`, wf(scene, 7, 'one')], [T`= 28`, wf(scene, 7, 'twenty')]]} />
        <Txt x={1230} y={440} size={48} color={C.muted} start={wf(scene, 7, 'one')}>the multipliers</Txt>
        <EqSplit x={1230} y={560} size={72} parts={[[T`28 \times 28`, wf(scene, 8, 'twenty')], [T`= 784`, wf(scene, 8, 'seven')]]} color={C.ink} lastColor={C.green} />
        <Txt x={1230} y={680} size={48} color={C.muted} start={wf(scene, 8, 'first')}>first divides second</Txt>
      </div>
      <div style={{ opacity: fadeTo(f, l11, 0, 12) }}>
      {/* L9: the two directions */}
      <Card x={150} y={150} w={780} start={l9 + 6} ring={C.green} style={{ textAlign: 'center' }}>
        <div style={{ fontSize: 52, fontWeight: 900, color: C.green }}>first divides second</div>
        <Tex tex="784" size={72} />
      </Card>
      <Card x={990} y={150} w={780} start={wf(scene, 9, 'second')} ring={P5} style={{ textAlign: 'center' }}>
        <div style={{ fontSize: 52, fontWeight: 900, color: P5 }}>second divides first</div>
        <span style={{ opacity: ease(f, wf(scene, 9, 'seven'), 10), display: 'inline-block' }}><Tex tex="784" size={72} /></span>
      </Card>
        <svg style={{ position: 'absolute', left: 0, top: 0, width: 1920, height: 1080, pointerEvents: 'none' }} viewBox="0 0 1920 1080">
          <circle cx={870} cy={655} r={170} fill={soft(C.green, '2a')} stroke={C.green} strokeWidth={6} opacity={ease(f, l(10, 0), 14)} />
          <circle cx={1050} cy={655} r={170} fill={soft(P5, '2a')} stroke={P5} strokeWidth={6} opacity={ease(f, l(10, 0.05), 14)} />
        </svg>
        <Txt x={960} y={575} w={160} align="center" size={64} color={C.red} start={wf(scene, 10, 'forty')}>49</Txt>
        <Txt x={960} y={650} w={160} align="center" size={48} color={C.red} start={wf(scene, 10, 'ones')}>equal</Txt>
      </div>
      {/* L11: the chain */}
      <EqSplit x={960} y={120} center size={80} parts={[[T`784`, chain[0]], [T`+ \, 784`, chain[1]], [T`- \, 49`, chain[2]], [T`= 1{,}519`, chain[3]]]} lastColor={C.green} />
      <Chip x={960} y={310} label="1,519 yes pairs" size={56} ring={C.green} bg={soft(C.green, '22')} color={C.green} start={wf(scene, 11, 'yes')} />
      {/* L12: the fraction */}
      <EqSplit x={960} y={395} center size={80} lastColor={C.green} parts={[[T`\dfrac{1519}{2401}`, l(12, 0)], [T`= \dfrac{1519 \div 49}{2401 \div 49}`, wf(scene, 12, 'forty')], [T`= \dfrac{31}{49}`, wf(scene, 12, 'thirty')]]} />
      <AnswerBadge x={960} y={690} start={yesEnd} />
      <Chime start={yesEnd} />
      {/* L13: about 63% */}
      <div style={{ position: 'absolute', left: 300, top: 795, width: 1200, height: 64, borderRadius: 32, overflow: 'hidden', background: soft(C.red, '33'), opacity: ease(f, l13, 10) }}>
        <div style={{ width: `${bar * (1519 / 2401) * 100}%`, height: '100%', background: C.green, color: '#fff', fontSize: 48, fontWeight: 900, display: 'flex', alignItems: 'center', paddingLeft: 24 }}>YES</div>
      </div>
      <Txt x={1380} y={794} size={48} color={C.red} start={l13 + 6}>NO</Txt>
      <Chip x={1670} y={827} label="≈ 63%" size={60} ring={C.green} bg={soft(C.green, '22')} color={C.green} start={wf(scene, 13, 'sixty')} />
    </>
  );
};

// =====================================================================
// sol2: prime by prime
// =====================================================================
const Dial: React.FC<{ x: number; y: number; w: number; label: string; first: number; second: number; color: string; start: number; mark: number }> = ({ x, y, w, label, first, second, color, start, mark }) => {
  const f = useCurrentFrame();
  return (
    <Card x={x} y={y} w={w} start={start} style={{ padding: '14px 22px', textAlign: 'center' }}>
      <div style={{ fontSize: 48, fontWeight: 900, color, whiteSpace: 'nowrap' }}>{label}</div>
      <div style={{ display: 'flex', gap: 10, justifyContent: 'center', marginTop: 8 }}>
        {range(7).map((k) => {
          const isF = k === first && f >= mark;
          const isS = k === second && f >= mark + 8;
          return (
            <div key={k} style={{ width: 76, height: 76, borderRadius: '50%', boxSizing: 'border-box', border: `5px solid ${isF ? C.violet : isS ? C.ink : C.line}`, background: isS ? C.ink : isF ? soft(C.violet, '33') : C.card, color: isS ? '#fff' : C.muted, fontSize: 48, fontWeight: 900, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
              {k}
            </div>
          );
        })}
      </div>
    </Card>
  );
};

const SG = 80; // twos grid square
const TG = { x: 240, y: 190 };
const Sol2: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const l = (i: number, t = 0) => at(scene, i, t);
  const l2 = l(2, 0);
  const l9 = l(9, 0);
  const g1 = fadeTo(f, l2, 0, 12);
  const g2 = fadeTo(f, l(5, 0), 0, 14);
  const g3 = fadeTo(f, l9, 0, 14);
  const tw = wf(scene, 1, 'most');
  const fv = wf(scene, 1, 'at', 0, 0, 1);
  const s3a = wf(scene, 3, 'seven');
  const s3b = wf(scene, 3, 'one');
  const rowFill = (r: number) => s3a + ((s3b - s3a) * r) / 6;
  return (
    <>
      <Txt x={960} y={90} w={1200} align="center" size={64} weight={900} start={l(0, 0.1)} o={g1}>Prime by prime</Txt>
      {/* L1: two dials */}
      <div style={{ opacity: g1 }}>
        <Dial x={150} y={190} w={640} label="twos" first={1} second={2} color={P2} start={l(1, 0.05)} mark={tw} />
        <Dial x={930} y={190} w={640} label="fives" first={1} second={1} color={P5} start={l(1, 0.05)} mark={fv} />
        <TexA x={470} y={420} w={640} align="center" tex={T`1 \le 2`} size={72} start={tw + 12} />
        <TexA x={1250} y={420} w={640} align="center" tex={T`1 \le 1`} size={72} start={fv + 12} />
        <Chip x={420} y={600} label="first: 10" size={56} ring={C.violet} bg={soft(C.violet, '22')} start={l(1, 0.05)} />
        <Chip x={800} y={600} label="second: 20" size={56} ring={C.ink} bg={C.card} start={l(1, 0.05)} />
        <TexA x={400} y={690} tex={T`10 = 2^1 \times 5^1, \quad 20 = 2^2 \times 5^1`} size={60} start={l(1, 0.1)} />
      </div>
      {/* L2-L4: the twos grid */}
      <div style={{ opacity: g2 }}>
        {range(7).map((r) =>
          range(7).map((c) => {
            const allowed = c >= r;
            const p = allowed ? ease(f, rowFill(r) + (c - r) * 2, 10) : 0;
            return (
              <div key={`${r}-${c}`} style={{ position: 'absolute', left: TG.x + c * SG + 3, top: TG.y + r * SG + 3, width: SG - 6, height: SG - 6, boxSizing: 'border-box', borderRadius: 12, border: p > 0 ? `3px solid ${C.green}` : `3px solid ${C.line}`, background: p > 0 ? soft(C.green, '55') : C.card, opacity: ease(f, l2, 12) }} />
            );
          }),
        )}
        {range(7).map((k) => (
          <div key={k}>
            <Txt x={TG.x + k * SG + SG / 2} y={TG.y - 64} w={SG} align="center" size={48} color={C.muted} start={l2}>{k}</Txt>
            <Txt x={TG.x - 42} y={TG.y + k * SG + 12} w={56} align="center" size={48} color={C.muted} start={l2}>{k}</Txt>
            <Txt x={TG.x + 7 * SG + 22} y={TG.y + k * SG + 12} size={48} color={C.green} start={rowFill(k) + 12}>{7 - k}</Txt>
          </div>
        ))}
        <Txt x={900} y={190} size={48} color={C.muted} start={l2 + 20} w={900} style={{ whiteSpace: 'normal' }}>rows: twos in the first number</Txt>
        <Txt x={900} y={260} size={48} color={C.muted} start={l2 + 30} w={900} style={{ whiteSpace: 'normal' }}>columns: twos in the second</Txt>
        <TexA x={900} y={330} tex={T`7+6+5+4+3+2+1 = 28`} size={56} color={C.green} start={wf(scene, 3, 'twenty')} />
        <EqSplit x={900} y={450} size={72} parts={[[T`\dfrac{28}{49}`, l(4, 0.02)], [T`= \dfrac{4}{7}`, wf(scene, 4, 'four')]]} />
        {/* small copy for the fives */}
        {range(7).flatMap((r) =>
          range(7).map((c) => (
            <div key={`m${r}-${c}`} style={{ position: 'absolute', left: 1560 + c * 36, top: 520 + r * 36, width: 32, height: 32, borderRadius: 6, background: c >= r ? soft(P5, '99') : soft(GREY, '33'), opacity: ease(f, wf(scene, 4, 'fives'), 12) }} />
          )),
        )}
        <Txt x={1540} y={785} size={48} color={P5} start={wf(scene, 4, 'fives')}>fives: 4/7</Txt>
      </div>
      {/* L5-L6: multiply, then add the directions */}
      <div style={{ opacity: g3 }}>
        <EqSplit x={500} y={150} center size={72} parts={[[`\\textcolor{${P2}}{\\dfrac{4}{7}}`, wf(scene, 5, 'twos') + 12], [T`\times`, wf(scene, 5, 'multiply')], [`\\textcolor{${P5}}{\\dfrac{4}{7}}`, wf(scene, 5, 'fives')], [T`= \dfrac{16}{49}`, wf(scene, 5, 'sixteen')]]} />
        <Txt x={500} y={360} w={700} align="center" size={48} color={C.muted} start={wf(scene, 5, 'multiply')}>first divides second</Txt>
        <EqSplit x={1380} y={150} center size={72} parts={[[T`\dfrac{16}{49} \; +`, l(6, 0.05)], [T`\dfrac{16}{49}`, wf(scene, 6, 'sixteen')], [T`= \dfrac{32}{49}`, wf(scene, 6, 'thirty')]]} />
        <Txt x={1380} y={360} w={700} align="center" size={48} color={C.muted} start={l(6, 0.05)}>both directions</Txt>
        {/* L7: the overlap bubble returns, L8: one chip among 49 */}
        <svg style={{ position: 'absolute', left: 0, top: 0, width: 1920, height: 1080, pointerEvents: 'none' }} viewBox="0 0 1920 1080">
          <circle cx={445} cy={650} r={130} fill={soft(C.green, '2a')} stroke={C.green} strokeWidth={5} opacity={ease(f, l(7, 0), 14)} />
          <circle cx={555} cy={650} r={130} fill={soft(P5, '2a')} stroke={P5} strokeWidth={5} opacity={ease(f, l(7, 0.05), 14)} />
        </svg>
        <Txt x={500} y={617} w={140} align="center" size={48} color={C.red} start={wf(scene, 7, 'equal')}>equal</Txt>
        {range(7).flatMap((r) =>
          range(7).map((c) => {
            const hit = r === 3 && c === 3;
            return <div key={`d${r}-${c}`} style={{ position: 'absolute', left: 1180 + c * 30, top: 547 + r * 30, width: 24, height: 24, borderRadius: '50%', background: hit ? C.red : soft(GREY, '99'), opacity: ease(f, l(8, 0.05), 12), transform: hit ? `scale(${1 + 0.4 * ease(f, wf(scene, 8, 'one', 0, 0, 0) + 10, 10)})` : undefined }} />;
          }),
        )}
        <TexA x={1450} y={555} tex={T`\dfrac{1}{49}`} size={72} color={C.red} start={wf(scene, 8, 'one')} />
      </div>
      {/* L9: subtract once */}
      <EqSplit x={960} y={190} center size={96} lastColor={C.green} parts={[[T`\dfrac{32}{49}`, l9 + 12], [T`- \; \dfrac{1}{49}`, wf(scene, 9, 'away') + 6], [T`= \dfrac{31}{49}`, wf(scene, 9, 'thirty')]]} />
      {/* L10: two cards */}
      <Card x={160} y={470} w={780} start={wf(scene, 10, 'pick')} ring={C.violet} style={{ textAlign: 'center' }}>
        <div style={{ fontSize: 52, fontWeight: 900, whiteSpace: 'normal' }}>table</div>
        <div style={{ fontSize: 48, fontWeight: 700, color: C.muted, whiteSpace: 'normal' }}>see every count</div>
      </Card>
      <Card x={980} y={470} w={780} start={wf(scene, 10, 'big')} ring={P2} style={{ textAlign: 'center' }}>
        <div style={{ fontSize: 52, fontWeight: 900, whiteSpace: 'normal' }}>prime by prime</div>
        <div style={{ fontSize: 48, fontWeight: 700, color: C.muted, whiteSpace: 'normal' }}>big numbers</div>
      </Card>
    </>
  );
};

// =====================================================================
// traps
// =====================================================================
const TrapCard: React.FC<{ x: number; y: number; h: number; letter: string; start: number; children: React.ReactNode }> = ({ x, y, h, letter, start, children }) => (
  <Card x={x} y={y} w={840} h={h} start={start} ring={C.red} style={{ padding: '18px 30px 18px 120px' }}>
    <div style={{ position: 'absolute', left: 26, top: 22, width: 76, height: 76, borderRadius: '50%', background: C.red, color: '#fff', fontSize: 52, fontWeight: 900, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>{letter}</div>
    {children}
  </Card>
);

const Traps: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const l = (i: number, t = 0) => at(scene, i, t);
  const sD = wf(scene, 0, 'twice');
  const sA = wf(scene, 1, 'other');
  const sB = wf(scene, 2, 'twos');
  const flash = ease(f, wf(scene, 4, 'already'), 12);
  const on = f >= sA;
  return (
    <>
      <Chip x={960} y={62} label="C 31/49 ✓" size={48} ring={C.green} color={C.green} start={4} o={0.9} />
      {/* D */}
      <TrapCard x={60} y={130} h={340} letter="D" start={l(0, 0.05)}>
        <Tex tex={f >= sD ? T`\dfrac{16}{49} + \dfrac{16}{49} = \textcolor{#ef4343}{\cancel{\dfrac{32}{49}}}` : T`\dfrac{16}{49} + \dfrac{16}{49} = \dfrac{32}{49}`} size={56} />
        <div style={{ opacity: ease(f, sD, 12), marginTop: 26 }}>
          <div style={{ fontSize: 48, fontWeight: 900, color: C.red }}>equal pairs counted twice</div>
        </div>
      </TrapCard>
      {/* A */}
      <TrapCard x={1000} y={130} h={340} letter="A" start={l(1, 0.05)}>
        <Pad gap={30}>
          <Tex tex={on ? T`\textcolor{#ef4343}{\cancel{\dfrac{16}{49}}}` : T`\dfrac{16}{49}`} size={64} />
          <span style={{ fontSize: 48, fontWeight: 900, color: C.green }}>first → second</span>
          <Check size={48} />
        </Pad>
        <div style={{ opacity: ease(f, sA, 12), marginTop: 26 }}>
          <Pad gap={22}>
            <span style={{ fontSize: 48, fontWeight: 900, color: C.muted, border: `4px dashed ${C.red}`, borderRadius: 20, padding: '6px 22px' }}>second → first</span>
            <span style={{ fontSize: 48, fontWeight: 900, color: C.red }}>missing</span>
          </Pad>
        </div>
      </TrapCard>
      {/* B */}
      <TrapCard x={60} y={490} h={340} letter="B" start={l(2, 0.05)}>
        <Tex tex={f >= sB ? T`\dfrac{28}{49} = \textcolor{#ef4343}{\cancel{\dfrac{4}{7}}}` : T`\dfrac{28}{49} = \dfrac{4}{7}`} size={56} />
        <div style={{ opacity: ease(f, sB, 12), marginTop: 18 }}>
          <Pad gap={22}>
            <span style={{ fontSize: 48, fontWeight: 900, color: P2 }}>twos only</span>
            <Check size={48} />
          </Pad>
          <div style={{ marginTop: 14, fontSize: 48, fontWeight: 900, color: C.red }}>one direction only</div>
        </div>
      </TrapCard>
      {/* E */}
      <TrapCard x={1000} y={490} h={340} letter="E" start={l(3, 0.05)}>
        <Tex tex={flash > 0 ? T`\dfrac{4}{7} + \dfrac{1}{7} = \textcolor{#ef4343}{\cancel{\dfrac{5}{7}}}` : T`\dfrac{4}{7} + \dfrac{1}{7} = \dfrac{5}{7}`} size={56} />
        <div style={{ display: 'flex', gap: 28, marginTop: 14, opacity: ease(f, wf(scene, 3, 'added'), 12), alignItems: 'center' }}>
          <div style={{ position: 'relative', width: 7 * 20, height: 7 * 20, flex: 'none' }}>
            {range(7).flatMap((r) =>
              range(7).map((c) => {
                const green = c >= r;
                const diag = c === r;
                return <div key={`${r}-${c}`} style={{ position: 'absolute', left: c * 20, top: r * 20, width: 18, height: 18, borderRadius: 5, background: green ? soft(C.green, '66') : soft(GREY, '22'), border: diag ? `4px solid ${flash > 0.3 ? C.red : C.green}` : undefined, boxSizing: 'border-box' }} />;
              }),
            )}
          </div>
          <div style={{ fontSize: 48, fontWeight: 900, lineHeight: 1.2, whiteSpace: 'normal' }}>
            <span style={{ color: C.red }}>7 of 49 = 1/7</span>
            <br />
            <span style={{ color: P5, opacity: ease(f, wf(scene, 4, 'fives'), 10) }}>fives: not checked</span>
          </div>
        </div>
      </TrapCard>
    </>
  );
};

// =====================================================================
// variant
// =====================================================================
const VQ: React.FC<{ x: number; y: number; w: number; size: number; start: number; second?: number }> = ({ x, y, w, size, start, second }) => {
  const f = useCurrentFrame();
  const s2 = second === undefined ? 1 : ease(f, second, 14);
  return (
    <Card x={x} y={y} w={w} start={start} style={{ padding: '26px 44px' }}>
      <div style={{ fontSize: size, fontWeight: 700, lineHeight: 1.32 }}>
        Two divisors of <Tex tex="1000" size={size} /> are chosen at random, independently (they may be the same).{' '}
        <span style={{ opacity: s2 }}>What is the probability that one divides the other?</span>
      </div>
    </Card>
  );
};
const VariantScene: SceneComponent = ({ scene }) => <VQ x={260} y={260} w={1400} size={56} start={at(scene, 0, 0.1)} second={at(scene, 1, 0)} />;

const Pause2: SceneComponent = ({ scene }) => (
  <>
    <VQ x={90} y={230} w={1260} size={52} start={0} />
    <Countdown scene={scene} seconds={5} x={1600} y={420} tick={TICK} />
  </>
);

const Stairs: React.FC<{ x: number; y: number; n: number; fillAt: (row: number) => number; color: string }> = ({ x, y, n, fillAt, color }) => {
  const f = useCurrentFrame();
  const SGV = 90;
  return (
    <>
      {range(n).map((r) =>
        range(n).map((c) => {
          const allowed = c >= r;
          const p = allowed ? ease(f, fillAt(r) + (c - r) * 2, 10) : 0;
          return (
            <div key={`${r}-${c}`} style={{ position: 'absolute', left: x + c * SGV + 3, top: y + r * SGV + 3, width: SGV - 6, height: SGV - 6, borderRadius: 14, boxSizing: 'border-box', border: `3px solid ${p > 0 ? color : C.line}`, background: p > 0 ? soft(color, '55') : C.card }} />
          );
        }),
      )}
      {range(n).map((k) => (
        <div key={`h${k}`}>
          <div style={{ position: 'absolute', left: x + k * SGV, top: y - 58, width: SGV, textAlign: 'center', fontSize: 48, fontWeight: 800, color: C.muted }}>{k}</div>
          <div style={{ position: 'absolute', left: x - 60, top: y + k * SGV + 18, width: 46, textAlign: 'center', fontSize: 48, fontWeight: 800, color: C.muted }}>{k}</div>
        </div>
      ))}
    </>
  );
};

const VAnswer: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const l = (i: number, t = 0) => at(scene, i, t);
  const g = fadeTo(f, l(2, 0), 0, 12);
  const end = lineEnd(scene, 4);
  const rowsAt = sq(scene, 1, 'four three two one');
  return (
    <>
      <div style={{ opacity: g }}>
        <TexA x={170} y={128} tex={T`1000 = 2^3 \times 5^3`} size={64} start={wf(scene, 0, 'one')} />
        <EqSplit x={900} y={128} size={64} parts={[[T`4 \times 4`, wf(scene, 0, 'four')], [T`= 16`, wf(scene, 0, 'sixteen')]]} />
        <div style={{ opacity: ease(f, wf(scene, 0, 'four'), 14) }}>
          <Stairs x={260} y={300} n={4} color={P2} fillAt={(r) => rowsAt[r]} />
        </div>
        <Txt x={760} y={270} size={48} color={C.muted} start={l(1, 0)}>rows: twos in the first number</Txt>
        <Txt x={760} y={340} size={48} color={C.muted} start={l(1, 0)}>columns: twos in the second</Txt>
        <TexA x={760} y={430} tex={T`4+3+2+1 = 10`} size={64} color={P2} start={wf(scene, 1, 'ten')} />
        <EqSplit x={760} y={540} size={72} parts={[[T`\dfrac{10}{16}`, wf(scene, 1, 'sixteen')], [T`= \dfrac{5}{8}`, wf(scene, 1, 'five')]]} />
      </div>
      <Txt x={240} y={172} size={48} color={C.muted} start={l(2, 0.05) + 12}>first divides second</Txt>
      <EqSplit x={860} y={130} size={56} parts={[[T`\dfrac{5}{8} \times \dfrac{5}{8}`, l(2, 0) + 12], [T`= \dfrac{25}{64}`, wf(scene, 2, 'twenty')]]} />
      <Txt x={240} y={337} size={48} color={C.muted} start={wf(scene, 2, 'both')}>both directions</Txt>
      <EqSplit x={860} y={295} size={56} parts={[[T`\dfrac{25}{64} + \dfrac{25}{64}`, wf(scene, 2, 'both')], [T`= \dfrac{50}{64}`, wf(scene, 2, 'fifty')]]} />
      <Txt x={240} y={502} size={48} color={C.muted} start={wf(scene, 3, 'equal')}>equal pairs</Txt>
      <EqSplit x={860} y={460} size={56} parts={[[T`\dfrac{1}{16}`, wf(scene, 3, 'one')], [T`= \dfrac{4}{64}`, wf(scene, 3, 'four')]]} />
      <Txt x={240} y={667} size={48} color={C.muted} start={l(4, 0)}>one divides the other</Txt>
      <EqSplit x={860} y={625} size={56} lastColor={C.green} parts={[[T`\dfrac{50}{64} - \dfrac{4}{64}`, wf(scene, 4, 'fifty')], [T`= \dfrac{46}{64}`, wf(scene, 4, 'forty')], [T`= \dfrac{23}{32}`, wf(scene, 4, 'twenty')]]} />
      <Abs x={1530} y={660} start={end}><Check size={80} /></Abs>
      <Chime start={end} />
    </>
  );
};

// =====================================================================
// recap
// =====================================================================
const Recap: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const l = (i: number, t = 0) => at(scene, i, t);
  return (
    <>
      <Txt x={960} y={110} w={1200} align="center" size={64} weight={900} start={l(0, 0.1)}>The big idea</Txt>
      <Card x={260} y={230} w={1400} start={wf(scene, 0, 'prime')} ring={C.violet} style={{ textAlign: 'center' }}>
        <div style={{ fontSize: 54, fontWeight: 900, whiteSpace: 'normal' }}>
          <span style={{ color: P2 }}>twos</span>: first ≤ second
        </div>
        <div style={{ fontSize: 54, fontWeight: 900, whiteSpace: 'normal', marginTop: 8 }}>
          <span style={{ color: P5 }}>fives</span>: first ≤ second
        </div>
      </Card>
      <Pad gap={26} style={{ position: 'absolute', left: 960, top: 520, transform: 'translateX(-50%)', opacity: ease(f, l(1, 0.05), 14) }}>
        <span style={{ fontSize: 52, fontWeight: 900, color: C.green, border: `5px solid ${C.green}`, borderRadius: 999, padding: '6px 28px' }}>first → second</span>
        <span style={{ fontSize: 56, fontWeight: 900 }}>+</span>
        <span style={{ fontSize: 52, fontWeight: 900, color: P5, border: `5px solid ${P5}`, borderRadius: 999, padding: '6px 28px' }}>second → first</span>
      </Pad>
      <Chip x={960} y={700} label="− equal pairs, once" size={60} ring={C.red} bg={soft(C.red, '14')} color={C.red} start={wf(scene, 1, 'equal')} />
      <SignOff start={at(scene, 2, 0.1)} text="See you at the next one!" />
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
  traps: Traps,
  variant: VariantScene,
  try2: Pause2,
  'variant-answer': VAnswer,
  recap: Recap,
};

export const Video: React.FC<{ timeline: Timeline | null }> = ({ timeline }) =>
  timeline ? <Explainer timeline={timeline} scenes={SCENES} badge="AMC 10-style · Level 4" /> : null;

// YouTube thumbnail (`<slug>-thumb`): hook "Yes or No? Guess!", a big 1,000,000 with chips 20 and 64 and a dashed "?" between them. No answer.
export const Thumb: React.FC = () => (
  <ThumbFrame chip="AMC 10 Practice" lines={['Yes or No?', <span style={{ color: C.red }}>Guess!</span>]}>
    <div style={{ position: 'relative', width: 660, height: 640 }}>
      <div style={{ position: 'absolute', left: 0, width: 660, top: 60, textAlign: 'center', fontSize: 120, fontWeight: 900, color: C.violet, lineHeight: 1 }}>1,000,000</div>
      <div style={{ position: 'absolute', left: 0, top: 360, background: C.card, border: `8px solid ${C.violet}`, borderRadius: 40, padding: '8px 30px', fontSize: 120, fontWeight: 900, color: C.violet }}>20</div>
      <div style={{ position: 'absolute', right: 0, top: 360, background: C.card, border: `8px solid ${C.violet}`, borderRadius: 40, padding: '8px 30px', fontSize: 120, fontWeight: 900, color: C.violet }}>64</div>
      <svg style={{ position: 'absolute', left: 0, top: 0 }} width={660} height={640} viewBox="0 0 660 640">
        <line x1={235} y1={445} x2={425} y2={445} stroke={C.red} strokeWidth={12} strokeDasharray="26 18" strokeLinecap="round" />
      </svg>
      <div style={{ position: 'absolute', left: 230, top: 335, width: 200, textAlign: 'center', fontSize: 84, fontWeight: 900, color: C.red, textShadow: `0 0 12px ${C.bg}` }}>?</div>
    </div>
  </ThumbFrame>
);

export type { Scene };
