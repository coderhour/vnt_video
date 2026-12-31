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

export const SLUG = '2026-12-24-product-even-sum-too';
const CHIME = staticFile(`${SLUG}/sfx/fs-541985.mp3`); // Freesound CC0, see sfx/FREESOUND-CREDITS.md
const TICK = staticFile(`${SLUG}/sfx/fs-668355.mp3`);

const T = String.raw;
const INF = 1e9;
const GRN = C.primary;
const OK = C.green;
const VIO = C.violet;
const VT = 'rgba(123, 97, 255, 0.16)';
const VT2 = 'rgba(123, 97, 255, 0.34)';
const RED = C.red;
const INK = C.ink;
const GREY = '#e8ebf2';
const AMB = '#f5a524';

type Words = Record<string, [string, number][]>;
const WS = (s: Scene, i: number): [string, number][] =>
  (WORDS as unknown as Words)[`${s.id}:${i}`].flatMap(([w, f]) => w.split('-').map((p): [string, number] => [p, f]));

/** Scene-relative frame of a spoken phrase in line i (word timing, words.json). Throws if the phrase isn't there. */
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
/** Frame just after the last spoken word of line i (answer chimes go here). */
const lineEnd = (s: Scene, i: number) => {
  const ws = WS(s, i);
  return Math.min(s.lines[i].from + s.lines[i].frames - 4, s.lines[i].from + ws[ws.length - 1][1] + 14);
};

// ---------- building blocks ----------
type Part = [string, number];
/** Several KaTeX parts on one baseline, each fading in at its own frame. */
const EqSplit: React.FC<{ x: number; y: number; parts: Part[]; size?: number; center?: boolean; color?: string; lastColor?: string }> = ({
  x, y, parts, size = 68, center = false, color = C.ink, lastColor,
}) => {
  const f = useCurrentFrame();
  if (f < parts[0][1]) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, whiteSpace: 'nowrap', display: 'flex', gap: 14, alignItems: 'center', transform: `translateX(${center ? '-50%' : '0'})` }}>
      {parts.map(([t, s], i) => (
        <span key={i} style={{ display: 'inline-block', opacity: ease(f, s, 8), transform: `translateY(${(1 - ease(f, s, 10)) * 14}px)` }}>
          <Tex tex={t} size={size} color={i === parts.length - 1 && lastColor ? lastColor : color} />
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
    <div style={{ position: 'absolute', left: x, top: y, width: w, transform: `translateX(${center ? '-50%' : '0'}) translateY(${(1 - ease(f, start, 10)) * 12}px)`, whiteSpace: w ? 'normal' : 'nowrap', lineHeight: 1.2, fontSize: Math.max(48, size), fontWeight: weight, color, opacity: ease(f, start, 10) * (1 - ease(f, end - 7, 7)) }}>{children}</div>
  );
};

/** A group that fades in at `from` and out at `to`. */
const Win: React.FC<{ from?: number; to?: number; children: React.ReactNode }> = ({ from = 0, to = INF, children }) => {
  const f = useCurrentFrame();
  if (f < from - 1 || f >= to) return null;
  const o = ease(f, from, 10) * (1 - ease(f, to - 8, 8));
  return <div style={{ position: 'absolute', inset: 0, opacity: o }}>{children}</div>;
};

const Badge: React.FC<{ x: number; y: number; start: number; size?: number; children: React.ReactNode }> = ({ x, y, start, size = 260, children }) => {
  const f = useCurrentFrame();
  if (f < start) return null;
  const s = pop(f, start);
  return (
    <div style={{ position: 'absolute', left: x - size / 2, top: y - size / 2, width: size, height: size, borderRadius: '50%', background: OK, color: '#fff', display: 'flex', alignItems: 'center', justifyContent: 'center', transform: `scale(${s})`, boxShadow: '0 16px 40px rgba(33, 196, 93, 0.35)' }}>
      {children}
    </div>
  );
};
const Chime: React.FC<{ start: number }> = ({ start }) => (
  <Sequence from={start} durationInFrames={60} layout="none">
    <Audio src={CHIME} volume={0.3} />
  </Sequence>
);

// ---------- dice (pip faces) ----------
const PIPS: Record<number, [number, number][]> = {
  0: [],
  3: [[-1, -1], [0, 0], [1, 1]],
  4: [[-1, -1], [1, -1], [-1, 1], [1, 1]],
};
/** SVG die centred at (x, y); v = 0 draws a "?" face. */
const DieSvg: React.FC<{ x: number; y: number; s?: number; v: number; color?: string; o?: number }> = ({ x, y, s = 120, v, color = GRN, o = 1 }) => {
  if (o < 0.003) return null;
  const k = s * 0.26;
  return (
    <g opacity={o} transform={`translate(${x} ${y})`}>
      <rect x={-s / 2} y={-s / 2} width={s} height={s} rx={s * 0.18} fill={color} />
      <rect x={-s / 2 + 5} y={-s / 2 + 5} width={s - 10} height={s - 10} rx={s * 0.15} fill="none" stroke="#fff" strokeOpacity={0.35} strokeWidth={3} />
      {v === 0 && <text x={0} y={s * 0.04} textAnchor="middle" dominantBaseline="central" fontSize={s * 0.6} fontWeight={900} fill="#fff" fontFamily="inherit">?</text>}
      {PIPS[v].map(([a, b], i) => <circle key={i} cx={a * k} cy={b * k} r={s * 0.085} fill="#fff" />)}
    </g>
  );
};

// ---------- the 6 x 6 grid: first die down the left, second die across the top ----------
const GX = 220, GY = 220, CS = 100;
type CellS = { fill?: string; stroke?: string; grey?: boolean; cross?: boolean };
const odd = (n: number) => n % 2 === 1;
const Grid: React.FC<{ start: number; end?: number; cell: (r: number, c: number, f: number) => CellS; hdr?: (n: number, f: number) => string | undefined }> = ({ start, end = INF, cell, hdr }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  const R = [1, 2, 3, 4, 5, 6];
  return (
    <svg style={{ position: 'absolute', left: 0, top: 0, opacity: 1 - ease(f, end - 7, 7) }} width={1920} height={1080}>
      {R.map((n) => (
        <g key={n} opacity={ease(f, start + n * 3, 8)}>
          <text x={GX + (n - 0.5) * CS} y={GY - 34} textAnchor="middle" dominantBaseline="central" fontSize={52} fontWeight={900} fill={hdr?.(n, f) ?? INK}>{n}</text>
          <text x={GX - 46} y={GY + (n - 0.5) * CS} textAnchor="middle" dominantBaseline="central" fontSize={52} fontWeight={900} fill={hdr?.(n, f) ?? INK}>{n}</text>
        </g>
      ))}
      {R.flatMap((r) => R.map((c) => {
        const s = cell(r, c, f);
        const x = GX + (c - 1) * CS, y = GY + (r - 1) * CS;
        return (
          <g key={`${r}-${c}`} opacity={ease(f, start + (r + c) * 2, 8)}>
            <rect x={x + 4} y={y + 4} width={CS - 8} height={CS - 8} rx={14} fill={s.grey ? GREY : s.fill ?? '#fff'} stroke={s.stroke ?? '#cfd4e2'} strokeWidth={s.stroke ? 8 : 4} />
            <circle cx={x + CS / 2} cy={y + CS / 2} r={13} fill={s.grey ? '#b8bfcc' : '#8d9ab3'} />
            {s.cross && <path d={`M ${x + 22} ${y + 22} L ${x + CS - 22} ${y + CS - 22} M ${x + CS - 22} ${y + 22} L ${x + 22} ${y + CS - 22}`} stroke={RED} strokeWidth={9} strokeLinecap="round" />}
          </g>
        );
      }))}
    </svg>
  );
};
/** Fade-in time for cell (r, c) in a stagger that starts at t. */
const stag = (t: number, r: number, c: number) => t + (r + c) * 1.5;

// ---------- question card and the five choices ----------
const QCard: React.FC<{ x?: number; y?: number; w: number; sz: number; m1?: number; m2?: number }> = ({ x = 60, y = 300, w, sz, m1 = INF, m2 = INF }) => {
  const f = useCurrentFrame();
  const mk = (on: number, c: React.ReactNode) => (on >= INF ? <span>{c}</span> : <Mark on={on}>{c}</Mark>);
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, boxSizing: 'border-box', background: C.card, borderRadius: 28, padding: '16px 44px', boxShadow: '0 6px 24px rgba(30,40,80,0.08)', fontSize: sz, fontWeight: 700, lineHeight: 1.4, ...fadeUp(f, 0, 8) }}>
      Two fair six-sided dice are rolled, and the product of the numbers is {mk(m1, 'even')}. What is the probability that the sum is {mk(m2, 'also even')}?
    </div>
  );
};
const LET = ['A', 'B', 'C', 'D', 'E'];
const VAL = [T`\dfrac{1}{4}`, T`\dfrac{1}{3}`, T`\dfrac{1}{2}`, T`\dfrac{2}{3}`, T`\dfrac{3}{4}`];
const ChoiceRow: React.FC<{ x: number; y: number; size: number; pulses?: number[]; greenAt?: number; start?: number }> = ({ x, y, size, pulses = [], greenAt = INF, start = 0 }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x, top: y, display: 'flex', gap: 22, whiteSpace: 'nowrap', alignItems: 'center', ...fadeUp(f, start, 8) }}>
      {VAL.map((v, i) => {
        const p = pulses[i] === undefined ? 0 : Math.sin(Math.PI * Math.min(1, Math.max(0, (f - pulses[i]) / 26)));
        const green = i === 1 && f >= greenAt;
        const gp = green ? pop(f, greenAt) : 1;
        return (
          <div key={i} style={{ display: 'flex', alignItems: 'center', gap: 10, whiteSpace: 'nowrap', background: green ? OK : C.card, color: green ? '#fff' : C.ink, border: `4px solid ${green ? OK : p > 0.05 ? VIO : 'transparent'}`, borderRadius: 18, padding: '8px 24px', fontSize: Math.max(48, size), fontWeight: 800, boxShadow: '0 4px 14px rgba(30,40,80,0.08)', transform: `scale(${(1 + 0.1 * p) * Math.min(1.12, gp)})` }}>
            <span style={{ color: green ? '#fff' : VIO }}>{LET[i]}</span>
            <Tex tex={v} size={Math.max(56, size)} color={green ? '#fff' : C.ink} />
            {green ? <span>✓</span> : null}
          </div>
        );
      })}
    </div>
  );
};

// ---------- intro ----------
const Intro: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const tDice = wf(scene, 0, 'two dice');
  const tCup = wf(scene, 0, 'under a cup', 2);
  const tClue = wf(scene, 0, 'one clue', 1);
  const cupY = (1 - ease(f, tCup, 16)) * -420;
  return (
    <>
      <svg style={{ position: 'absolute', left: 0, top: 0 }} width={1920} height={1080}>
        <DieSvg x={540} y={620} s={150} v={0} color={GRN} o={ease(f, tDice, 10)} />
        <DieSvg x={730} y={620} s={150} v={0} color={VIO} o={ease(f, tDice + 8, 10)} />
        {f >= tCup - 20 && (
          <g transform={`translate(0 ${cupY})`} opacity={ease(f, tCup - 20, 6)}>
            <polygon points="400,400 870,400 830,740 440,740" fill={AMB} stroke="#d98c0a" strokeWidth={8} strokeLinejoin="round" />
            <rect x={400} y={400} width={470} height={34} rx={12} fill="#d98c0a" />
            <polygon points="450,470 500,470 520,700 480,700" fill="#fff" fillOpacity={0.28} />
          </g>
        )}
      </svg>
      <div style={{ position: 'absolute', left: 1100, top: 420, width: 560, height: 300, boxSizing: 'border-box', background: '#fff', border: `6px dashed ${VIO}`, borderRadius: 30, display: 'flex', alignItems: 'center', justifyContent: 'center', opacity: ease(f, tClue - 6, 10), boxShadow: '0 6px 24px rgba(30,40,80,0.08)' }}>
        <span style={{ fontSize: 96, fontWeight: 900, color: VIO, opacity: ease(f, tClue, 10) }}>clue</span>
      </div>
    </>
  );
};

// ---------- question ----------
const Question: SceneComponent = ({ scene }) => {
  const pulses = sq(scene, 3, 'four three two three four');
  return (
    <>
      <QCard y={300} w={1800} sz={54} m1={wf(scene, 2, 'is even', 1)} m2={wf(scene, 2, 'also even')} />
      <ChoiceRow x={120} y={660} size={56} pulses={pulses} />
    </>
  );
};

// ---------- asked ----------
const Asked: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const tP = wf(scene, 0, 'product');
  const tS = wf(scene, 1, 'even sum', 1);
  return (
    <>
      <QCard y={170} w={1800} sz={48} />
      <ChoiceRow x={60} y={430} size={48} />
      <Chip x={60} y={620} start={tP} color={VIO} soft size={52}>product = multiply → even (the clue)</Chip>
      <Chip x={60} y={740} start={tS} color={GRN} soft size={52}>sum = add → even?</Chip>
      <svg style={{ position: 'absolute', left: 0, top: 0 }} width={1920} height={1080}>
        <DieSvg x={1500} y={700} s={140} v={4} color={GRN} o={ease(f, tP, 10)} />
        <DieSvg x={1700} y={700} s={140} v={3} color={VIO} o={ease(f, tP + 6, 10)} />
      </svg>
    </>
  );
};

const Pause: SceneComponent = ({ scene }) => (
  <>
    <QCard x={60} y={170} w={1240} sz={48} />
    <ChoiceRow x={60} y={560} size={48} />
    <Countdown scene={scene} seconds={5} x={1600} y={590} tick={TICK} />
  </>
);

// ---------- solution 1: cross out the grid ----------
const SolGrid: SceneComponent = ({ scene }) => {
  const L = [0, 1, 2, 3, 4].map((i) => at(scene, i));
  const t66 = wf(scene, 0, 'six by six');
  const t36 = wf(scene, 0, 'thirty six');
  const tOdd = wf(scene, 2, 'only when', 0);
  const tEven = wf(scene, 2, 'just one');
  const tf = sq(scene, 3, 'one three five', 'faces');
  const tX = wf(scene, 3, 'cross out');
  const tt = wf(scene, 3, 'three times three');
  const t9 = wf(scene, 3, 'nine rolls');
  const t27 = wf(scene, 4, 'twenty seven');
  const hot = (n: number, f: number) => odd(n) && f >= tf[(n - 1) / 2];
  return (
    <>
      <Grid
        start={t66}
        cell={(r, c, f) => {
          const oo = odd(r) && odd(c);
          if (oo && f >= tX) return { grey: true, cross: true };
          if (f >= t27) return { stroke: GRN };
          const a = hot(r, f), b = hot(c, f);
          return a || b ? { fill: a && b ? VT2 : VT } : {};
        }}
        hdr={(n, f) => (hot(n, f) ? VIO : undefined)}
      />
      <EqSplit x={960} y={190} parts={[[T`6 \times 6`, t66], [T`= 36`, t36]]} />
      <Win from={L[1]} to={L[3]}>
        <Chip x={960} y={310} start={wf(scene, 1, 'odd product')} color={RED} soft size={52}>odd product = breaks the clue</Chip>
      </Win>
      <Win from={L[2]} to={L[3]}>
        <Label x={960} y={440} center={false} start={tOdd} size={60}>odd × odd = odd</Label>
        <Label x={960} y={550} center={false} start={tEven} size={60}>even × anything = even</Label>
      </Win>
      <EqSplit x={960} y={330} color={RED} parts={[[T`3 \times 3`, tt], [T`= 9`, t9]]} />
      <EqSplit x={960} y={470} parts={[[T`36`, wf(scene, 4, 'thirty six')], [T`{} - 9`, wf(scene, 4, 'minus nine', 1)], [T`= 27`, t27]]} lastColor={GRN} />
    </>
  );
};

// ---------- solution 1: the target ----------
const SolTarget: SceneComponent = ({ scene }) => {
  const L = [0, 1, 2, 3, 4].map((i) => at(scene, i));
  const tE = sq(scene, 2, 'two four six', 'must be even');
  const tt = wf(scene, 2, 'three times three');
  const t9 = wf(scene, 2, 'nine rolls');
  const hot = (n: number, f: number) => !odd(n) && f >= tE[n / 2 - 1];
  return (
    <>
      <Grid
        start={0}
        cell={(r, c, f) => {
          if (odd(r) && odd(c)) return { grey: true, cross: true };
          if (!odd(r) && !odd(c) && f >= stag(tt, r / 2, c / 2)) return { fill: OK, stroke: OK };
          const a = hot(r, f), b = hot(c, f);
          return { stroke: GRN, fill: a || b ? VT : undefined };
        }}
        hdr={(n, f) => (hot(n, f) ? VIO : undefined)}
      />
      <Win from={0} to={L[1]}>
        <Chip x={960} y={330} start={wf(scene, 0, 'twenty seven')} color={GRN} soft size={56}>27 rolls fit</Chip>
      </Win>
      <Win from={L[1]} to={L[2]}>
        <Label x={960} y={330} center={false} start={wf(scene, 1, 'both numbers')} size={60}>even + even = even</Label>
        <Label x={960} y={440} center={false} start={wf(scene, 1, 'both are odd')} size={60}>odd + odd = even</Label>
        <Chip x={960} y={560} start={wf(scene, 1, 'already crossed')} color={RED} size={52}>already crossed out</Chip>
      </Win>
      <Win from={L[2]} to={L[3]}>
        <EqSplit x={960} y={330} color={OK} parts={[[T`3 \times 3`, tt], [T`= 9`, t9]]} />
      </Win>
      <Win from={L[3]} to={L[4]}>
        <EqSplit x={960} y={300} parts={[[T`\dfrac{9}{27}`, wf(scene, 3, 'nine out')], [T`= \dfrac{9 \div 9}{27 \div 9}`, wf(scene, 3, 'divide')]]} size={72} />
      </Win>
      <Win from={L[4]}>
        <Badge x={1400} y={330} start={wf(scene, 4, 'one over three')}><Tex tex={T`\dfrac{1}{3}`} size={84} color="#fff" /></Badge>
        <Confetti x={1400} y={330} start={wf(scene, 4, 'one over three')} seed={5} />
      </Win>
      <ChoiceRow x={880} y={600} size={52} start={L[4]} greenAt={wf(scene, 4, 'choice b')} />
      <Chime start={lineEnd(scene, 4)} />
    </>
  );
};

// ---------- solution 2: just odd or even ----------
const PAT: [string, number, number][] = [['odd and odd', 3, 3], ['odd and even', 3, 4], ['even and odd', 4, 3], ['even and even', 4, 4]];
const Sol2: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L = [0, 1, 2, 3, 4, 5, 6].map((i) => at(scene, i));
  const tCards = wf(scene, 1, 'four patterns', 1, -10);
  const tLab = PAT.map(([p]) => wf(scene, 2, p));
  const tOut = wf(scene, 3, 'knocks out');
  const tSum = [0, wf(scene, 4, 'odd plus even'), wf(scene, 4, 'either order'), wf(scene, 4, 'even and even')];
  const CX = [70, 500, 930, 1360];
  return (
    <>
      <Label x={960} y={150} start={wf(scene, 0, 'odd or even')} end={L[1]} size={72}>just write odd or even</Label>
      <Label x={960} y={150} start={wf(scene, 1, 'three odd faces', 1)} end={L[2]} size={64}>each die: 3 odd faces, 3 even faces</Label>
      {PAT.map(([, a, b], i) => {
        const x = CX[i], y = 230;
        const out = i === 0 && f >= tOut;
        const o = ease(f, tCards, 10);
        return (
          <div key={i}>
            <div style={{ position: 'absolute', left: x, top: y, width: 420, height: 430, boxSizing: 'border-box', background: out ? GREY : '#fff', border: `6px solid ${out ? RED : i === 3 && f >= tSum[3] ? OK : '#cfd4e2'}`, borderRadius: 30, opacity: o, boxShadow: '0 6px 24px rgba(30,40,80,0.08)' }} />
            <svg style={{ position: 'absolute', left: 0, top: 0 }} width={1920} height={1080}>
              <DieSvg x={x + 110} y={y + 90} s={110} v={a} color={GRN} o={ease(f, tLab[i], 10)} />
              <DieSvg x={x + 310} y={y + 90} s={110} v={b} color={VIO} o={ease(f, tLab[i], 10)} />
              {out && <path d={`M ${x + 40} ${y + 40} L ${x + 380} ${y + 360} M ${x + 380} ${y + 40} L ${x + 40} ${y + 360}`} stroke={RED} strokeWidth={12} strokeLinecap="round" opacity={ease(f, tOut, 8)} />}
            </svg>
            <Label x={x + 210} y={y + 160} start={tLab[i]} size={52}>{PAT[i][0].replace(' and ', ' · ')}</Label>
            <Chip x={x + 210} y={y + 235} center start={tLab[i]} color={VIO} soft size={48}>9 rolls</Chip>
            {i > 0 && <Chip x={x + 210} y={y + 315} center start={tSum[i]} color={i === 3 ? OK : RED} size={48}>{i === 3 ? 'sum even' : 'sum odd'}</Chip>}
          </div>
        );
      })}
      <Win from={L[5]} to={L[6]}>
        <Chip x={500} y={700} start={wf(scene, 5, 'one pattern')} color={GRN} soft size={60}>1 of 3 patterns</Chip>
        <EqSplit x={1100} y={680} parts={[[T`= \dfrac{1}{3}`, wf(scene, 5, 'matches')]]} size={64} color={OK} />
      </Win>
      <Win from={L[6]}>
        <div style={{ position: 'absolute', left: 160, top: 710, width: 1600, boxSizing: 'border-box', background: '#fff', border: `6px solid ${VIO}`, borderRadius: 28, padding: '20px 40px', fontSize: 54, fontWeight: 800, textAlign: 'center', opacity: ease(f, L[6], 10) }}>
          Question only cares about odd and even? Use patterns!
        </div>
      </Win>
    </>
  );
};

// ---------- traps ----------
const EE = (r: number, c: number) => !odd(r) && !odd(c);
const OO = (r: number, c: number) => odd(r) && odd(c);
const Traps: SceneComponent = ({ scene }) => {
  const L = [0, 1, 2, 3, 4, 5, 6].map((i) => at(scene, i));
  const tE = wf(scene, 0, 'nine out');
  const tE3 = wf(scene, 2, 'even sum');
  const tO = wf(scene, 3, 'two odd');
  const tD = wf(scene, 4, 'odd sum', 1);
  const t27 = wf(scene, 5, 'twenty seven');
  const t27b = wf(scene, 6, 'twenty seven');
  const tEv = wf(scene, 6, 'even sums');
  return (
    <>
      <Grid
        start={0}
        cell={(r, c, f) => {
          const ee = EE(r, c), oo = OO(r, c);
          if (f >= L[6]) return oo ? { grey: true, cross: true } : ee && f >= tEv ? { fill: OK, stroke: OK } : { stroke: f >= t27b ? GRN : undefined };
          if (f >= L[5]) return oo ? { grey: true } : { stroke: f >= t27 ? GRN : undefined };
          if (f >= L[4]) return oo ? { grey: true, cross: true } : !ee ? { stroke: f >= tD ? RED : undefined, fill: f >= tD ? 'rgba(239,67,67,0.12)' : undefined } : {};
          if (f >= L[3]) return ee ? { fill: OK, stroke: OK } : oo && f >= tO ? { fill: VT2, stroke: VIO } : {};
          if (f >= L[2]) return ee && f >= tE3 ? { fill: OK, stroke: OK } : {};
          return ee && f >= tE ? { fill: OK, stroke: OK } : {};
        }}
      />
      <Win from={0} to={L[2]}>
        <Chip x={960} y={200} start={wf(scene, 0, 'choice a')} color={RED} size={56}>A ✗</Chip>
        <EqSplit x={960} y={330} parts={[[T`\dfrac{9}{36}`, wf(scene, 0, 'thirty six')]]} size={80} />
        <Label x={960} y={580} center={false} start={wf(scene, 1, 'forgot the clue')} size={56} color={RED}>forgot the clue: ÷ all 36</Label>
      </Win>
      <Win from={L[2]} to={L[4]}>
        <Chip x={960} y={200} start={wf(scene, 2, 'choice c')} color={RED} size={56}>C ✗</Chip>
        <Label x={960} y={330} center={false} start={tE3} size={56}>even sum, no clue at all</Label>
        <EqSplit x={960} y={450} parts={[[T`\dfrac{9 + 9}{36}`, tO], [T`= \dfrac{18}{36}`, wf(scene, 3, 'eighteen')]]} size={72} />
      </Win>
      <Win from={L[4]} to={L[5]}>
        <Chip x={960} y={200} start={wf(scene, 4, 'choice d')} color={RED} size={56}>D ✗</Chip>
        <Label x={960} y={330} center={false} start={tD} size={56}>that's an ODD sum</Label>
        <EqSplit x={960} y={450} parts={[[T`\dfrac{18}{27}`, wf(scene, 4, 'eighteen')]]} size={80} />
      </Win>
      <Win from={L[5]} to={L[6]}>
        <Chip x={960} y={200} start={wf(scene, 5, 'choice e')} color={RED} size={56}>E ✗</Chip>
        <Label x={960} y={330} center={false} start={wf(scene, 5, 'product is even')} size={56}>the product is even</Label>
        <EqSplit x={960} y={450} parts={[[T`\dfrac{27}{36}`, t27]]} size={80} />
      </Win>
      <Win from={L[6]}>
        <Label x={960} y={260} center={false} start={wf(scene, 6, 'already know')} size={56} color={INK}>that already happened</Label>
        <Label x={960} y={400} center={false} start={tEv} size={56} color={OK} w={880}>count the even sums inside the 27</Label>
      </Win>
    </>
  );
};

// ---------- variant ----------
const VCard: React.FC<{ x: number; y: number; w: number; sz: number; t1: number; t2: number }> = ({ x, y, w, sz, t1, t2 }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, boxSizing: 'border-box', background: C.card, border: '6px solid #cfd4e2', borderRadius: 28, padding: '20px 40px', fontSize: sz, fontWeight: 700, lineHeight: 1.4, boxShadow: '0 6px 24px rgba(30,40,80,0.08)' }}>
      <span style={{ opacity: ease(f, t1, 10) }}>Two fair six-sided dice are rolled, and the product is a multiple of 3. </span>
      <span style={{ opacity: ease(f, t2, 10) }}>What is the probability that the sum is also a multiple of 3?</span>
    </div>
  );
};
const Variant: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const tP = wf(scene, 0, 'product');
  const tS = wf(scene, 1, 'sum');
  return (
    <>
      <Chip x={60} y={140} start={0} color={GRN} size={56}>Your turn!</Chip>
      <VCard x={120} y={250} w={1680} sz={54} t1={wf(scene, 0, 'two fair')} t2={at(scene, 1) + 2} />
      <Chip x={120} y={590} start={tP} color={VIO} soft size={52}>product: multiple of 3</Chip>
      <Chip x={120} y={700} start={tS} color={GRN} soft size={52}>sum: multiple of 3?</Chip>
      <svg style={{ position: 'absolute', left: 0, top: 0 }} width={1920} height={1080}>
        <DieSvg x={1450} y={640} s={150} v={4} color={GRN} o={ease(f, tP, 10)} />
        <DieSvg x={1660} y={640} s={150} v={3} color={VIO} o={ease(f, tP + 6, 10)} />
      </svg>
    </>
  );
};
const Pause2: SceneComponent = ({ scene }) => (
  <>
    <Chip x={60} y={140} start={0} color={GRN} size={50}>Your turn!</Chip>
    <VCard x={60} y={250} w={1240} sz={50} t1={0} t2={0} />
    <Countdown scene={scene} seconds={5} x={1600} y={590} tick={TICK} />
  </>
);

const VarAnswer: SceneComponent = ({ scene }) => {
  const L = [0, 1, 2, 3, 4, 5].map((i) => at(scene, i));
  const t36 = sq(scene, 0, 'three six', 'at least');
  const tX = wf(scene, 1, 'cross out');
  const t44 = wf(scene, 1, 'four times four');
  const t16 = wf(scene, 1, 'sixteen');
  const t20 = wf(scene, 1, 'twenty rolls');
  const t4 = wf(scene, 3, 'two times two');
  const tBoth = wf(scene, 3, 'both dice');
  const hot = (n: number, f: number) => (n === 3 && f >= t36[0]) || (n === 6 && f >= t36[1]);
  const m3 = (n: number) => n % 3 === 0;
  const chime = lineEnd(scene, 5);
  return (
    <>
      <Grid
        start={wf(scene, 0, 'welcome')}
        cell={(r, c, f) => {
          const mm = m3(r) && m3(c);
          if (f >= tBoth && mm) return { fill: OK, stroke: OK };
          if (f >= tX && !m3(r) && !m3(c)) return { grey: true, cross: true };
          const a = hot(r, f), b = hot(c, f);
          return a || b ? { fill: a && b ? VT2 : VT } : {};
        }}
        hdr={(n, f) => (hot(n, f) ? VIO : undefined)}
      />
      <Win from={L[1]} to={L[2]}>
        <EqSplit x={960} y={250} color={RED} parts={[[T`4 \times 4`, t44], [T`= 16`, t16]]} />
        <EqSplit x={960} y={400} parts={[[T`36 - 16`, t16], [T`= 20`, t20]]} lastColor={GRN} />
      </Win>
      <Win from={L[2]} to={L[3]}>
        <Label x={960} y={300} center={false} start={wf(scene, 2, 'one die')} size={56}>one die: 3 or 6</Label>
        <Label x={960} y={420} center={false} start={wf(scene, 2, 'the other die')} size={56} color={VIO}>other die: 3 or 6 too</Label>
      </Win>
      <Win from={L[3]} to={L[4]}>
        <EqSplit x={960} y={300} color={OK} parts={[[T`2 \times 2`, t4], [T`= 4`, wf(scene, 3, 'four rolls')]]} />
      </Win>
      <Win from={L[4]} to={L[5]}>
        <EqSplit x={960} y={300} parts={[[T`\dfrac{4}{20}`, wf(scene, 4, 'four out')], [T`= \dfrac{4 \div 4}{20 \div 4}`, wf(scene, 4, 'divide')]]} size={72} />
      </Win>
      <Win from={L[5]}>
        <Badge x={1400} y={330} start={wf(scene, 5, 'one over five')}><Tex tex={T`\dfrac{1}{5}`} size={84} color="#fff" /></Badge>
        <Confetti x={1400} y={330} start={wf(scene, 5, 'one over five')} seed={11} />
      </Win>
      <Chime start={chime} />
    </>
  );
};

// ---------- recap ----------
const Recap: SceneComponent = ({ scene }) => {
  const L2 = at(scene, 2);
  const tX = wf(scene, 0, 'cross out');
  return (
    <>
      <Win from={0} to={L2 - 4}>
        <Grid
          start={0}
          cell={(r, c, f) => (OO(r, c) && f >= tX ? { grey: true, cross: true } : f >= wf(scene, 1, 'left') ? { stroke: GRN } : {})}
        />
        <Label x={960} y={260} center={false} start={wf(scene, 0, 'clue', 0, 0, 0)} size={64}>clue → cross out</Label>
        <Label x={960} y={400} center={false} start={wf(scene, 1, 'only among')} size={64} color={GRN}>count only what's left</Label>
      </Win>
      <SignOff start={at(scene, 2, 0.1)} text="Give a clue!" />
    </>
  );
};

const SCENES: Record<string, SceneComponent> = {
  intro: Intro,
  question: Question,
  asked: Asked,
  try1: Pause,
  'sol1-grid': SolGrid,
  'sol1-target': SolTarget,
  sol2: Sol2,
  traps: Traps,
  variant: Variant,
  try2: Pause2,
  'variant-answer': VarAnswer,
  recap: Recap,
};

export const Video: React.FC<{ timeline: Timeline | null }> = ({ timeline }) =>
  timeline ? <Explainer timeline={timeline} scenes={SCENES} badge="AMC 8-style · Level 4" /> : null;

// YouTube thumbnail (`<slug>-thumb`, render.sh -> poster.jpg): a cup lifted off two "?" dice and a clue card. No answer, no grid, no fraction.
export const Thumb: React.FC = () => (
  <ThumbFrame chip="AMC 8 Practice" lines={['One', <span key="c" style={{ color: RED }}>Clue</span>]}>
    <svg width={700} height={620} viewBox="0 0 700 620">
      <DieSvg x={150} y={500} s={170} v={0} color={GRN} />
      <DieSvg x={350} y={500} s={170} v={0} color={VIO} />
      <polygon points="40,40 400,40 360,330 80,330" fill={AMB} stroke="#d98c0a" strokeWidth={10} strokeLinejoin="round" />
      <rect x={40} y={40} width={360} height={36} rx={12} fill="#d98c0a" />
      <rect x={440} y={170} width={250} height={190} rx={26} fill="#fff" stroke={VIO} strokeWidth={8} strokeDasharray="18 12" />
      <text x={565} y={265} textAnchor="middle" dominantBaseline="central" fontSize={46} fontWeight={900} fill={INK}>× = even</text>
    </svg>
  </ThumbFrame>
);

export type { Scene };
