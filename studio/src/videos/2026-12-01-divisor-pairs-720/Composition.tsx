import { Audio, Sequence, staticFile, useCurrentFrame } from 'remotion';
import { ease, fadeTo, fadeUp, pop, range } from '../../lib/anim';
import { Explainer, at, type Scene, type SceneComponent, type Timeline } from '../../lib/Explainer';
import { Countdown } from '../../lib/PauseCard';
import { Stage } from '../../lib/grid';
import { SignOff } from '../../lib/Brand';
import { Tex } from '../../lib/Tex';
import { C } from '../../lib/theme';
import { ThumbFrame } from '../../lib/Thumb';

export const SLUG = '2026-12-01-divisor-pairs-720';
const CHIME = staticFile(`${SLUG}/sfx/fs-541985.mp3`); // Freesound CC0, see sfx/FREESOUND-CREDITS.md
const TICK = staticFile(`${SLUG}/sfx/fs-668355.mp3`);

const T = String.raw;
const col = (hex: string, s: string) => `{\\color{${hex}}${s}}`;
const P2 = C.primary; // twos
const P3 = C.violet; // threes
const P5 = C.amber; // fives
const GREY = '#9aa1b0';
const soft = (hex: string, a = '26') => `${hex}${a}`;

// ---------- the divisor table (Figure A) ----------
const ODD = [1, 3, 5, 9, 15, 45];
const TAUO = [1, 2, 2, 3, 4, 6];
const MULT = [1, 2, 4, 8, 16];
const GX = 300;
const GY = 170;
const CW = 120;
const CH = 100;
const cellX = (c: number) => GX + c * CW;
const cellY = (r: number) => GY + (4 - r) * CH; // r = 0 is the BOTTOM row (×1)
const num = (r: number, c: number) => MULT[r] * ODD[c];
const cnt = (r: number, c: number) => (r + 1) * TAUO[c];
const ROW_SUM = [18, 36, 54, 72, 90];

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

// ---------- grid cells ----------
type CellSt = { label: React.ReactNode; color?: string; bg?: string; o?: number; ring?: string; ringW?: number; s?: number; empty?: boolean };

const Grid: React.FC<{ cell: (r: number, c: number) => CellSt }> = ({ cell }) => (
  <>
    {range(5).flatMap((r) =>
      range(6).map((c) => {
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
              fontSize: 52,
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
    {range(5).map((r) => (
      <Txt key={r} x={150} y={cellY(r) + 20} w={130} align="center" size={52} weight={900} color={C.muted} start={start(r)} o={o}>
        ×{MULT[r]}
      </Txt>
    ))}
  </>
);

// ---------- the question card ----------
const QCard: React.FC<{ x: number; y: number; w: number; size?: number; start?: number; second?: number; n?: string; o?: number }> = ({ x, y, w, size = 52, start = 0, second, n = '720', o = 1 }) => {
  const f = useCurrentFrame();
  const s2 = second === undefined ? 0 : ease(f, second, 14);
  return (
    <Card x={x} y={y} w={w} start={start} o={o} style={{ padding: '26px 44px' }}>
      <div style={{ fontSize: size, fontWeight: 700, lineHeight: 1.32 }}>
        Two different positive divisors of <Tex tex={n} size={size} /> are chosen at random.{' '}
        <span style={{ opacity: second === undefined ? 1 : s2 }}>What is the probability that one of them divides the other?</span>
      </div>
    </Card>
  );
};

const CHOICES = [T`\dfrac{1}{2}`, T`\dfrac{8}{15}`, T`\dfrac{16}{29}`, T`\dfrac{18}{29}`, T`\dfrac{2}{3}`];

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
  [1, 330, 350], [2, 520, 330], [3, 760, 350], [4, 1000, 330], [5, 1230, 355], [6, 1440, 335], [9, 1650, 360],
  [8, 380, 450], [90, 1590, 460],
  [10, 450, 565], [15, 700, 580], [36, 960, 560], [60, 1210, 580], [720, 1480, 565],
];

const Intro: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const hi = at(scene, 0, 0.35);
  const l2 = at(scene, 0, 0.7);
  const A = ease(f, hi, 14);
  const bt = (start: number): React.CSSProperties => ({ ...fadeUp(f, start, 14) });
  return (
    <>
      <Abs x={960} y={105} w={600} align="center" style={{ fontSize: 150, fontWeight: 900, lineHeight: 1 }}>
        <span style={{ color: C.violet }}>720</span>
      </Abs>
      {CLOUD.map(([n, x, y], i) => (
        <Chip key={n} x={x} y={y} label={n} size={52} o={0.9} start={2 + i * 2} />
      ))}
      <Chip x={680} y={450} label={12} size={64} ring={A > 0.5 ? C.violet : C.line} bg={A > 0.5 ? soft(C.violet) : C.card} start={0} s={1 + 0.1 * A} />
      <Chip x={1300} y={450} label={45} size={64} ring={A > 0.5 ? C.violet : C.line} bg={A > 0.5 ? soft(C.violet) : C.card} start={0} s={1 + 0.1 * A} />
      <Stage>
        <defs>
          <marker id="ah" markerWidth="8" markerHeight="8" refX="6" refY="4" orient="auto">
            <path d="M0 0 L8 4 L0 8 Z" fill={C.violet} />
          </marker>
        </defs>
        <line x1={790} y1={450} x2={790 + 400 * A} y2={450} stroke={C.violet} strokeWidth={8} strokeDasharray="22 16" strokeLinecap="round" markerEnd={A > 0.98 ? 'url(#ah)' : undefined} opacity={A} />
      </Stage>
      <Abs x={990} y={375} w={200} align="center" start={hi + 6} style={{ fontSize: 60, fontWeight: 900, color: C.violet }}>÷ ?</Abs>
      {/* YES / NO, styled equally */}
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
const Question: SceneComponent = ({ scene }) => (
  <>
    <QCard x={260} y={170} w={1400} start={0} />
    <ChoiceRow
      x={415}
      y={580}
      size={64}
      lit={(i) => (i < 3 ? at(scene, 3, 0.02 + i * 0.3) : at(scene, 4, 0.05 + (i - 3) * 0.4))}
    />
  </>
);

// =====================================================================
// asked
// =====================================================================
const Asked: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const l1 = at(scene, 0, 0);
  const l2 = at(scene, 1, 0);
  const l3 = at(scene, 2, 0);
  const hl = ease(f, l3 + 8, 14);
  return (
    <>
      <Txt x={150} y={130} size={110} weight={900} color={C.violet} start={0}>720</Txt>
      <Chip x={500} y={190} label={12} size={60} ring={C.violet} bg={soft(C.violet)} start={l1 + 6} />
      <TexA x={590} y={150} tex={T`720 \div 12 = 60`} size={56} start={l1 + 24} />
      <Chip x={1180} y={190} label={45} size={60} ring={C.violet} bg={soft(C.violet)} start={l1 + 40} />
      <TexA x={1270} y={150} tex={T`720 \div 45 = 16`} size={56} start={l1 + 58} />
      <Txt x={590} y={228} size={44} color={C.muted} start={l1 + 24}>each one goes into 720 evenly</Txt>
      {/* pair cards */}
      <Card x={200} y={330} w={760} start={l2} ring={C.green}>
        <Pad>
          <Check />
          <div style={{ fontSize: 56, fontWeight: 900 }}>12 &amp; 36 → <span style={{ color: C.green }}>YES</span></div>
        </Pad>
        <div style={{ marginTop: 6 }}><Tex tex={T`36 \div 12 = 3`} size={52} /></div>
      </Card>
      <Card x={990} y={330} w={760} start={l2 + 70} ring={C.red}>
        <Pad>
          <Cross />
          <div style={{ fontSize: 56, fontWeight: 900 }}>12 &amp; 45 → <span style={{ color: C.red }}>NO</span></div>
        </Pad>
        <div style={{ marginTop: 6 }}><Tex tex={T`12 \nmid 45, \quad 45 \nmid 12`} size={52} /></div>
      </Card>
      {/* yes pairs / all pairs */}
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
    <QCard x={90} y={140} w={1140} size={46} start={0} />
    <div style={{ position: 'absolute', left: 90, top: 520, width: 1140, display: 'flex', flexWrap: 'wrap', gap: 20 }}>
      <ChoiceRowWrap />
    </div>
    <Countdown scene={scene} seconds={5} x={1540} y={540} tick={TICK} />
  </>
);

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

// =====================================================================
// sol1-table
// =====================================================================
const Sol1Table: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const l = (i: number, t = 0) => at(scene, i, t);
  const frame = ease(f, 6, 14);
  const bottomStart = (c: number) => l(3, 0.1 + c * 0.1);
  const rowStart = (r: number) => l(4, 0.04 + (r - 1) * 0.17);
  const l6 = l(5, 0);
  const l7 = l(6, 0);
  return (
    <>
      <Txt x={1100} y={110} size={48} color={C.muted} start={4}>Divisor table</Txt>
      <Grid
        cell={(r, c) => {
          const s0 = r === 0 ? bottomStart(c) : rowStart(r) + c * 2;
          const p = ease(f, s0, 10);
          if (p <= 0) return { label: '', empty: true, o: frame };
          const bottom = r === 0;
          return {
            label: num(r, c),
            color: bottom ? C.violet : C.ink,
            bg: bottom ? soft(C.violet) : soft(P2, '14'),
            ring: bottom ? C.violet : P2,
            o: p,
            s: 0.85 + 0.15 * pop(f, s0),
          };
        }}
      />
      <RowLabels start={(r) => l(2, 0.1 + r * 0.16)} />
      {/* right panel */}
      <TexA x={1100} y={190} tex={T`720 = 16 \times 45`} size={68} start={l(1, 0.05)} />
      <Txt x={1100} y={285} size={48} color={C.violet} start={l(1, 0.55)}>45 is odd</Txt>
      <Txt x={1100} y={370} size={46} color={C.muted} w={780} start={l(2, 0.05)}>divisor of 45 × (1, 2, 4, 8, 16)</Txt>
      <Txt x={1100} y={450} size={52} color={C.violet} start={l(3, 0.05)} o={fadeTo(f, l(4, 0.68), 0, 8)}>45 has 6 divisors</Txt>
      <Abs x={1100} y={450} start={l(4, 0.72)} style={{ fontSize: 66, fontWeight: 900, color: C.green, background: C.bg }}>30 divisors</Abs>
      {/* L6: 30 x 29 */}
      <TexA x={1100} y={560} tex={T`30 \times 29`} size={76} start={l6} o={fadeTo(f, l7, 0, 10)} />
      <Txt x={1100} y={670} size={48} color={C.muted} start={l6 + 22} o={fadeTo(f, l7, 0, 10)}>1st pick: 30</Txt>
      <Txt x={1420} y={670} size={48} color={C.muted} start={l6 + 50} o={fadeTo(f, l7, 0, 10)}>2nd pick: 29</Txt>
      {/* L7 */}
      <TexA x={1100} y={545} tex={T`\dfrac{30 \times 29}{2} = 435`} size={74} start={l7} />
      <Txt x={1100} y={745} size={48} color={C.muted} start={l7 + 30}>each pair counted twice</Txt>
      <Chip x={590} y={785} label="435 pairs" size={52} ring={C.ink} start={l7 + 150} />
    </>
  );
};

// =====================================================================
// sol1-count
// =====================================================================
const PARTNERS: [number, number][] = [[0, 0], [1, 0], [0, 1], [2, 0], [1, 1]]; // 1, 2, 3, 4, 6
const TWELVE: [number, number] = [2, 1];
const ctr = (r: number, c: number): [number, number] => [cellX(c) + CW / 2, cellY(r) + CH / 2];

const Sol1Count: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const l = (i: number, t = 0) => at(scene, i, t);
  const l5 = l(4, 0);
  const l10 = l(10, 0);
  const g = fadeTo(f, l10, 0, 16); // table group fades before the answer chain
  const flip = (r: number, c: number) => {
    if (r === 0) return l(5, 0.04 + c * 0.09);
    if (r === 1) return l(6, 0.2 + c * 0.07);
    if (r === 2) return l(7, 0.2 + c * 0.07);
    if (r === 3) return l(8, 0.4 + c * 0.03);
    return l(8, 0.8 + c * 0.03);
  };
  const rowFlipStart = (r: number) => flip(r, 0);
  const hl12 = ease(f, l(1, 0.3), 12);
  const partn = ease(f, l(2, 0.05), 14);
  const dimP = ease(f, l5, 12) * (1 - 0);
  const panelO = fadeTo(f, l5, 0, 12);
  const sumStart = [l(5, 0.8), l(6, 0.9), l(7, 0.9), l(9, 0.55), l(9, 0.66)];
  const multAt = [0, l(6, 0.2), l(7, 0.2), l(8, 0.0), l(8, 0.5)];
  const divs = [1, 2, 3, 4, 6, 12];
  const l11 = l(11, 0);
  const l12 = l(12, 0);
  const l13 = l(13, 0);
  const bar = ease(f, l13 + 30, 24);
  return (
    <>
      <div style={{ opacity: g }}>
        <Txt x={1100} y={100} size={48} color={C.violet} start={0} style={{ whiteSpace: 'nowrap' }}>BIGGER number counts</Txt>
        <Grid
          cell={(r, c) => {
            const fl = flip(r, c);
            const flipped = f >= fl;
            const isTwelve = r === TWELVE[0] && c === TWELVE[1];
            const isPartner = PARTNERS.some(([pr, pc]) => pr === r && pc === c);
            const dim = r === 0 ? 1 : flipped ? 1 : 1 - 0.65 * dimP;
            let ring: string | undefined;
            let bg: string | undefined;
            let ringW = 3;
            if (isTwelve && f < l5) { ring = C.violet; bg = soft(C.violet, '33'); ringW = 3 + 5 * hl12; }
            if (isPartner && f < l5) { const a = partn; if (a > 0) { ring = C.amber; bg = soft(C.amber, '40'); ringW = 3 + 4 * a; } }
            if (flipped) {
              return { label: cnt(r, c), color: C.green, bg: soft(C.green, '14'), ring: soft(C.green, '88'), o: dim, s: 0.85 + 0.15 * pop(f, fl) };
            }
            return { label: num(r, c), color: r === 0 ? C.violet : C.ink, bg: bg ?? C.card, ring: ring ?? C.line, ringW, o: dim };
          }}
        />
        <RowLabels start={() => 0} o={1} />
        {/* lines from the partners to 12 */}
        <svg style={{ position: 'absolute', left: 0, top: 0, width: 1920, height: 1080, pointerEvents: 'none' }} viewBox="0 0 1920 1080">
          {PARTNERS.map(([pr, pc], i) => {
            const [x1, y1] = ctr(pr, pc);
            const [x2, y2] = ctr(...TWELVE);
            const p = ease(f, l(2, 0.1 + i * 0.1), 14) * (f < l5 ? 1 : 0);
            return p > 0 ? <line key={i} x1={x1} y1={y1} x2={x1 + (x2 - x1) * p} y2={y1 + (y2 - y1) * p} stroke={C.amber} strokeWidth={6} strokeLinecap="round" opacity={0.85} /> : null;
          })}
        </svg>
        {/* L2: 12's divisors */}
        <div style={{ opacity: panelO }}>
          {divs.map((d, i) => (
            <Chip key={d} x={1170 + i * 120} y={275} label={d} size={52} ring={d === 12 ? C.violet : C.amber} bg={d === 12 ? soft(C.violet) : soft(C.amber, '33')} start={l(1, 0.35 + i * 0.07)} />
          ))}
          <Txt x={1110} y={335} size={50} color={C.ink} start={l(1, 0.75)}>12 has 6 divisors</Txt>
          <Txt x={1110} y={420} size={50} color={C.amber} start={l(2, 0.3)}>5 partners below 12</Txt>
        </div>
        {/* L4 rule */}
        <Card x={1340} y={500} w={540} start={l(3, 0.05)} ring={C.violet} style={{ padding: '18px 26px' }}>
          <div style={{ fontSize: 46, fontWeight: 900, lineHeight: 1.3, whiteSpace: 'normal' }}>
            partners =<br />
            divisor count − 1
          </div>
        </Card>
        {/* L6-L9: row multipliers and sums */}
        {range(5).map((r) => (
          <div key={r}>
            {r > 0 && (
              <Abs x={1034} y={cellY(r) + 22} start={multAt[r]} style={{ fontSize: 48, fontWeight: 900, color: C.amber, background: soft(C.amber, '26'), borderRadius: 999, padding: '4px 14px' }}>
                ↑×{r + 1}
              </Abs>
            )}
            <TexA x={1150} y={cellY(r) + 14} tex={`= ${ROW_SUM[r]}`} size={60} color={C.green} start={sumStart[r]} />
          </div>
        ))}
        <TexA x={300} y={715} tex={T`18+36+54+72+90 = 270`} size={64} start={l(9, 0.8)} />
      </div>
      {/* answer chain */}
      <TexA x={300} y={120} tex={T`270 - 30 = 240`} size={76} start={l10 + 4} />
      <Txt x={300} y={215} size={44} color={C.muted} start={l10 + 40}>each number counted itself</Txt>
      <Chip x={1130} y={165} label="240 yes pairs" size={56} ring={C.green} bg={soft(C.green, '22')} color={C.green} start={l10 + 90} />
      <TexA x={300} y={290} tex={T`P = \dfrac{240}{435}`} size={72} start={l11} />
      <TexA x={300} y={490} tex={T`\dfrac{240 \div 15}{435 \div 15}`} size={70} start={l12} />
      <TexA x={800} y={490} tex={T`= \dfrac{16}{29}`} size={70} start={at(scene, 12, 0.68)} />
      <AnswerBadge x={1400} y={575} start={at(scene, 12, 0.9)} />
      <Chime start={at(scene, 12, 1)} />
      {/* L13: about 55% */}
      <Txt x={300} y={712} size={48} color={C.green} start={l13 + 6}>YES 240</Txt>
      <Txt x={1300} y={712} size={48} color={C.muted} start={l13 + 6} w={200} align="center">NO 195</Txt>
      <div style={{ position: 'absolute', left: 300, top: 770, width: 1200, height: 52, borderRadius: 26, overflow: 'hidden', background: soft(GREY, '55'), opacity: ease(f, l13, 10) }}>
        <div style={{ width: `${bar * (240 / 435) * 100}%`, height: '100%', background: C.green }} />
      </div>
      <Chip x={1670} y={795} label="≈ 55%" size={60} ring={C.green} bg={soft(C.green, '22')} color={C.green} start={l13 + 50} />
    </>
  );
};

const AnswerBadge: React.FC<{ x: number; y: number; start: number }> = ({ x, y, start }) => {
  const f = useCurrentFrame();
  const s = pop(f, start);
  if (s <= 0) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, transform: `translate(-50%, -50%) scale(${s})`, background: C.green, color: '#fff', borderRadius: 999, padding: '10px 44px', fontSize: 82, fontWeight: 900, whiteSpace: 'nowrap', boxShadow: '0 16px 40px rgba(33,196,93,0.35)' }}>
      C &nbsp;16/29 ✓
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
      <div style={{ fontSize: 46, fontWeight: 900, color, whiteSpace: 'nowrap' }}>{label}</div>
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

const E = (a: string, b: string, c: string) => T`(${col(P2, a)}, ${col(P3, b)}, ${col(P5, c)})`;

const Sol2: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const l = (i: number, t = 0) => at(scene, i, t);
  const down = ease(f, l(2, 0.55), 12);
  return (
    <>
      <TexA x={960} y={115} w={1500} align="center" tex={T`720 = ${col(P2, '2^4')} \times ${col(P3, '3^2')} \times ${col(P5, '5')}`} size={84} start={l(0, 0.55)} />
      <Dial x={150} y={245} w={540} label="twos: 0 to 4" n={4} val={2} color={P2} start={l(1, 0.1)} />
      <Dial x={690 + 20} y={245} w={460} label="threes: 0 to 2" n={2} val={1} color={P3} start={l(1, 0.25)} />
      <Dial x={1150 + 40} y={245} w={400} label="fives: 0 to 1" n={1} val={0} color={P5} start={l(1, 0.4)} />
      <TexA x={960} y={415} w={900} align="center" tex={T`12 = ${E('2', '1', '0')}`} size={56} start={l(1, 0.6)} o={fadeTo(f, l(2, 0.02), 0, 8)} />
      <Abs x={960} y={500} w={1700} align="center" start={l(2, 0.05)}>
        <Pad gap={30} style={{ justifyContent: 'center' }}>
          <Tex tex={T`12 = ${E('2', '1', '0')}`} size={56} />
          <Tex tex={T`36 = ${E('2', '2', '0')}`} size={56} />
          <Check />
          <span style={{ fontSize: 48, fontWeight: 800, color: C.green }}>12 divides 36</span>
        </Pad>
      </Abs>
      <Abs x={960} y={595} w={1700} align="center" start={l(2, 0.38)}>
        <Pad gap={30} style={{ justifyContent: 'center' }}>
          <Tex tex={T`12 = ${E('2', '1', '0')}`} size={56} />
          <Tex tex={T`45 = (${col(down > 0.5 ? C.red : P2, '0')}, ${col(P3, '2')}, ${col(P5, '1')})`} size={56} />
          <Cross />
          <span style={{ fontSize: 48, fontWeight: 800, color: C.red }}>twos go down: 2 → 0</span>
        </Pad>
      </Abs>
      <Card x={400} y={690} w={1120} start={l(3, 0.1)} ring={C.violet} style={{ textAlign: 'center', padding: '14px 36px' }}>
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
          const isDiag = c === r;
          const g = isDiag ? diag : 0;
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
  const l = (i: number, t = 0) => at(scene, i, t);
  const l7 = l(6, 0);
  const g = fadeTo(f, l7, 0, 14);
  const diag = ease(f, l(5, 0.1), 14);
  const rowStart = [l(0, 0.35), l(1, 0.3), l(2, 0.0), l(2, 0.15), l(2, 0.3)];
  const rowNum = [5, 4, 3, 2, 1];
  return (
    <>
      <div style={{ opacity: g }}>
        <Stairs x={300} y={185} n={5} color={P2} fillAt={(r) => rowStart[r]} diag={diag} />
        {range(5).map((r) => (
          <Txt key={r} x={775} y={185 + r * SG + 14} size={52} color={P2} start={rowStart[r] + 10} w={60} align="center">{rowNum[r]}</Txt>
        ))}
        <Txt x={300} y={648} size={36} color={C.muted} w={560} start={l(0, 0.1)} style={{ whiteSpace: 'normal' }}>rows: small number's twos<br />columns: big number's twos</Txt>
        <TexA x={880} y={150} tex={T`5+4+3+2+1 = 15`} size={72} color={P2} start={l(2, 0.55)} />
        <Txt x={880} y={250} size={44} color={P3} start={l(3, 0.05)}>threes</Txt>
        <Txt x={1330} y={250} size={44} color={P5} start={l(3, 0.05)}>fives</Txt>
        <Stairs x={880} y={365} n={3} color={P3} fillAt={(r) => l(3, 0.15 + r * 0.1)} diag={diag} />
        <Stairs x={1330} y={365} n={2} color={P5} fillAt={(r) => l(3, 0.5 + r * 0.1)} diag={diag} />
        <TexA x={880} y={645} tex={T`3+2+1 = 6`} size={56} color={P3} start={l(3, 0.45)} />
        <TexA x={1330} y={645} tex={T`2+1 = 3`} size={56} color={P5} start={l(3, 0.85)} />
        <Txt x={1580} y={380} size={40} color={GREY} w={300} start={l(5, 0.1)} style={{ whiteSpace: 'normal' }}>grey: a number with itself</Txt>
        <TexA x={300} y={745} tex={T`15 \times 6 \times 3 = 270`} size={62} start={l(4, 0.45)} />
        <TexA x={1030} y={745} tex={T`270 - 30 = 240`} size={62} color={C.green} start={l(5, 0.5)} />
      </div>
      <Card x={160} y={230} w={780} start={l7 + 6} ring={C.violet} style={{ textAlign: 'center' }}>
        <div style={{ fontSize: 52, fontWeight: 900, whiteSpace: 'normal' }}>table</div>
        <div style={{ fontSize: 48, fontWeight: 700, color: C.muted, whiteSpace: 'normal' }}>small numbers: you can see it</div>
      </Card>
      <Card x={980} y={230} w={780} start={l7 + 40} ring={P2} style={{ textAlign: 'center' }}>
        <div style={{ fontSize: 52, fontWeight: 900, whiteSpace: 'normal' }}>prime by prime</div>
        <div style={{ fontSize: 48, fontWeight: 700, color: C.muted, whiteSpace: 'normal' }}>big numbers: fast</div>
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
  const bar = ease(f, l(7, 0.3), 24);
  const strike = ease(f, l(5, 0.1), 10);
  return (
    <>
      <Chip x={960} y={72} label="C 16/29 ✓" size={48} ring={C.green} color={C.green} start={4} o={0.9} />
      {/* D */}
      <TrapCard x={80} y={125} h={330} letter="D" start={l(0, 0.05)}>
        <Tex tex={T`\dfrac{270}{435} = \dfrac{18}{29}`} size={60} />
        <div style={{ opacity: ease(f, l(1, 0.1), 12), marginTop: 6 }}>
          <div style={{ fontSize: 46, fontWeight: 900, color: C.red }}>forgot −30 on top</div>
          <Tex tex={T`\cancel{270} \to ${col(C.green, '240')}`} size={52} />
        </div>
      </TrapCard>
      {/* E */}
      <TrapCard x={980} y={125} h={330} letter="E" start={l(2, 0.05)}>
        <Tex tex={T`\dfrac{270}{435-30} = \dfrac{270}{405} = \dfrac{2}{3}`} size={52} />
        <div style={{ opacity: ease(f, l(3, 0.1), 12), marginTop: 10, fontSize: 46, fontWeight: 900, color: C.red }}>took 30 from the bottom</div>
      </TrapCard>
      {/* B */}
      <TrapCard x={80} y={480} h={350} letter="B" start={l(4, 0.05)}>
        <Tex tex={T`\dfrac{240}{450} = \dfrac{8}{15}`} size={52} />
        <div style={{ display: 'flex', alignItems: 'center', gap: 6, whiteSpace: 'nowrap', marginTop: 24 }}>
          <div style={{ opacity: ease(f, l(4, 0.5), 12) }}>
            <Tex tex={strike > 0.5 ? T`\dfrac{${col(C.red, '\\cancel{30 \\times 30}')}}{2}` : T`\dfrac{30 \times 30}{2}`} size={50} />
          </div>
          <div style={{ opacity: ease(f, l(5, 0.45), 12), display: 'flex', alignItems: 'center', gap: 6 }}>
            <Tex tex={T`\to`} size={50} />
            <Tex tex={T`${col(C.green, '\\dfrac{30 \\times 29}{2} = 435')}`} size={50} />
          </div>
        </div>
      </TrapCard>
      {/* A */}
      <TrapCard x={980} y={480} h={350} letter="A" start={l(6, 0.05)}>
        <Pad gap={30}>
          <Tex tex={T`\dfrac{1}{2}`} size={64} />
          <span style={{ fontSize: 48, fontWeight: 900, color: C.red }}>coin flip?</span>
        </Pad>
        <div style={{ opacity: ease(f, l(7, 0.1), 12), marginTop: 22 }}>
          <div style={{ display: 'flex', width: 700, height: 56, borderRadius: 28, overflow: 'hidden', background: soft(GREY, '55') }}>
            <div style={{ width: `${bar * (240 / 435) * 100}%`, background: C.green, color: '#fff', fontSize: 48, fontWeight: 900, display: 'flex', alignItems: 'center', paddingLeft: 18, whiteSpace: 'nowrap', overflow: 'hidden' }}>YES 240</div>
          </div>
          <div style={{ marginTop: 8, fontSize: 48, fontWeight: 800, color: C.muted }}>NO 195 = 435 − 240</div>
        </div>
      </TrapCard>
    </>
  );
};

// =====================================================================
// variant
// =====================================================================
const VariantScene: SceneComponent = ({ scene }) => <QCard x={260} y={260} w={1400} size={56} n="72" start={at(scene, 0, 0.1)} second={at(scene, 1, 0)} />;

const Pause2: SceneComponent = ({ scene }) => (
  <>
    <QCard x={260} y={110} w={1400} size={50} n="72" start={0} />
    <Countdown scene={scene} seconds={5} x={960} y={665} tick={TICK} />
  </>
);

const VAnswer: SceneComponent = ({ scene }) => {
  const l = (i: number, t = 0) => at(scene, i, t);
  return (
    <>
      <TexA x={170} y={130} tex={T`72 = 2^3 \times 3^2`} size={64} start={l(0, 0.15)} />
      <TexA x={820} y={130} tex={T`4 \times 3 = 12 \text{ divisors}`} size={64} start={l(0, 0.5)} />
      <TexA x={170} y={240} tex={T`\dfrac{12 \times 11}{2} = 66 \text{ pairs}`} size={64} start={l(0, 0.78)} />
      <TexA x={170} y={430} tex={T`4+3+2+1 = 10`} size={60} color={P2} start={l(1, 0.1)} />
      <TexA x={850} y={430} tex={T`3+2+1 = 6`} size={60} color={P3} start={l(1, 0.45)} />
      <TexA x={1370} y={430} tex={T`10 \times 6 = 60`} size={60} start={l(1, 0.75)} />
      <TexA x={170} y={560} tex={T`60 - 12 = 48`} size={66} start={l(2, 0.1)} />
      <TexA x={760} y={545} tex={T`\dfrac{48}{66} = \dfrac{8}{11}`} size={72} color={C.green} start={l(2, 0.82)} />
      <Abs x={1120} y={565} start={l(2, 0.9)}><Check size={80} /></Abs>
      <Chime start={l(2, 1)} />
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
      <Txt x={960} y={150} w={1200} align="center" size={64} weight={900} start={l(0, 0.1)}>The big idea</Txt>
      <Card x={300} y={270} w={1320} start={l(1, 0.1)} ring={C.violet} style={{ padding: '26px 40px' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 44 }}>
          <div style={{ position: 'relative', width: 200, height: 160, flex: 'none' }}>
            {range(4).flatMap((r) =>
              range(4).map((c) => (
                <div key={`${r}-${c}`} style={{ position: 'absolute', left: c * 48, top: r * 38, width: 42, height: 32, borderRadius: 8, background: c >= r ? soft(P2, '88') : soft(GREY, '33') }} />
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
      <Chip x={960} y={600} label="− the self-pairs" size={64} ring={C.red} bg={soft(C.red, '14')} color={C.red} start={l(2, 0.1)} />
      <SignOff start={at(scene, 3, 0.1)} text="You have got this!" />
      {f < 0 && null}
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
  timeline ? <Explainer timeline={timeline} scenes={SCENES} badge="AMC 10-style · Level 5" /> : null;

// YouTube thumbnail (`<slug>-thumb`): hook "Yes or No?", 720 with chips 12 and 45 joined by a dashed "÷ ?" arrow, faded table behind. No answer.
export const Thumb: React.FC = () => (
  <ThumbFrame chip="AMC 10 Practice" lines={['Yes or', <span style={{ color: C.red }}>No?</span>]}>
    <div style={{ position: 'relative', width: 660, height: 640 }}>
      {range(5).flatMap((r) =>
        range(6).map((c) => (
          <div key={`${r}-${c}`} style={{ position: 'absolute', left: c * 110, top: 20 + (4 - r) * 124, width: 100, height: 110, borderRadius: 18, border: `4px solid ${C.line}`, background: soft(P2, '14'), opacity: 0.35, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 48, fontWeight: 900, color: soft(C.ink, '33') }}>
            {num(r, c)}
          </div>
        )),
      )}
      <div style={{ position: 'absolute', left: 0, width: 660, top: 20, textAlign: 'center', fontSize: 210, fontWeight: 900, color: C.violet, lineHeight: 1, textShadow: `0 0 18px ${C.bg}, 0 0 18px ${C.bg}, 0 0 18px ${C.bg}` }}>720</div>
      <div style={{ position: 'absolute', left: 0, top: 360, background: C.card, border: `8px solid ${C.violet}`, borderRadius: 40, padding: '8px 30px', fontSize: 120, fontWeight: 900, color: C.violet }}>12</div>
      <div style={{ position: 'absolute', right: 0, top: 360, background: C.card, border: `8px solid ${C.violet}`, borderRadius: 40, padding: '8px 30px', fontSize: 120, fontWeight: 900, color: C.violet }}>45</div>
      <svg style={{ position: 'absolute', left: 0, top: 0 }} width={660} height={640} viewBox="0 0 660 640">
        <defs>
          <marker id="tah" markerUnits="userSpaceOnUse" markerWidth="40" markerHeight="40" refX="30" refY="20" orient="auto">
            <path d="M0 0 L40 20 L0 40 Z" fill={C.red} />
          </marker>
        </defs>
        <line x1={250} y1={445} x2={400} y2={445} stroke={C.red} strokeWidth={12} strokeDasharray="26 18" strokeLinecap="round" markerEnd="url(#tah)" />
      </svg>
      <div style={{ position: 'absolute', left: 230, top: 335, width: 200, textAlign: 'center', fontSize: 84, fontWeight: 900, color: C.red, textShadow: `0 0 12px ${C.bg}` }}>÷ ?</div>
    </div>
  </ThumbFrame>
);

export type { Scene };
