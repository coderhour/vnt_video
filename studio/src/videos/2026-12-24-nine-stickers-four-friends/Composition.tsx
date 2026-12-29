import { Audio, Sequence, staticFile, useCurrentFrame } from 'remotion';
import { ease, fadeUp, pop } from '../../lib/anim';
import { Explainer, at, type Scene, type SceneComponent, type Timeline } from '../../lib/Explainer';
import { Countdown } from '../../lib/PauseCard';
import { SignOff } from '../../lib/Brand';
import { Tex } from '../../lib/Tex';
import { Mark } from '../../lib/ui';
import { C } from '../../lib/theme';
import { ThumbFrame } from '../../lib/Thumb';
import WORDS from './words.json';

export const SLUG = '2026-12-24-nine-stickers-four-friends';
const CHIME = staticFile(`${SLUG}/sfx/fs-541985.mp3`); // Freesound CC0, see sfx/FREESOUND-CREDITS.md
const TICK = staticFile(`${SLUG}/sfx/fs-668355.mp3`);

const T = String.raw;
const INF = 1e9;
const GRN = C.primary;
const OK = C.green;
const VIO = C.violet;
const RED = C.red;
const AMB = C.amber;
const BLU = '#3c83f6';
const PNK = '#e0559c';
const STK = '#ff7aa2'; // every sticker is identical: one colour
const FR = [GRN, VIO, AMB, BLU]; // the four friends
const PART5 = [GRN, VIO, AMB, BLU, PNK];

// ---------- word timing (words.json: frame of each spoken word inside its line) ----------
type Words = Record<string, [string, number][]>;
const WN: Words = {};
for (const [k, v] of Object.entries(WORDS as unknown as Record<string, unknown>)) {
  if (k.endsWith(':segs')) continue;
  // "thirty-six" -> thirty, six at the same frame
  WN[k] = (v as [string, number][]).flatMap(([w, fr]) => w.split('-').filter(Boolean).map((p) => [p, fr] as [string, number]));
}
/** Scene-relative frame of a spoken phrase in line i (throws if it is not there). */
const wf = (s: Scene, i: number, phrase: string, skip = 0, off = 0, nth = 0) => {
  const ws = WN[`${s.id}:${i}`];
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
  const ws = WN[`${s.id}:${i}`];
  return Math.min(s.lines[i].from + s.lines[i].frames - 4, s.lines[i].from + ws[ws.length - 1][1] + 14);
};

// ---------- building blocks ----------
type Part = [string | React.ReactNode, number];
/** Several parts on one baseline, each fading in at its own frame. Strings are KaTeX. */
const EqSplit: React.FC<{ x: number; y: number; parts: Part[]; size?: number; center?: boolean; color?: string; lastColor?: string; end?: number }> = ({
  x, y, parts, size = 64, center = false, color = C.ink, lastColor, end = INF,
}) => {
  const f = useCurrentFrame();
  if (f < parts[0][1] || f >= end) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, whiteSpace: 'nowrap', display: 'flex', gap: 22, alignItems: 'center', transform: `translateX(${center ? '-50%' : '0'})`, opacity: 1 - ease(f, end - 7, 7) }}>
      {parts.map(([t, s], i) => (
        <span key={i} style={{ display: 'inline-block', opacity: ease(f, s, 8), transform: `translateY(${(1 - ease(f, s, 10)) * 14}px)`, fontSize: Math.max(50, size * 0.8), fontWeight: 800, color: i === parts.length - 1 && lastColor ? lastColor : color }}>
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

const Label: React.FC<{ x: number; y: number; start: number; end?: number; size?: number; color?: string; weight?: number; center?: boolean; right?: boolean; w?: number; children: React.ReactNode }> = ({
  x, y, start, end = INF, size = 52, color = C.ink, weight = 800, center = false, right = false, w, children,
}) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, transform: `translateX(${center ? '-50%' : right ? '-100%' : '0'})`, whiteSpace: w ? 'normal' : 'nowrap', lineHeight: 1.2, fontSize: size, fontWeight: weight, color, opacity: ease(f, start, 10) * (1 - ease(f, end - 7, 7)) }}>{children}</div>
  );
};

/** A group that fades in at `from` and out at `to`. */
const Win: React.FC<{ from?: number; to?: number; children: React.ReactNode }> = ({ from = 0, to = INF, children }) => {
  const f = useCurrentFrame();
  if (f < from - 1 || f >= to) return null;
  const o = ease(f, from, 10) * (1 - ease(f, to - 8, 8));
  return <div style={{ position: 'absolute', inset: 0, opacity: o }}>{children}</div>;
};

const Chime: React.FC<{ start: number }> = ({ start }) => (
  <Sequence from={start} durationInFrames={60} layout="none">
    <Audio src={CHIME} volume={0.3} />
  </Sequence>
);

/** Text that gets struck through in red from `from` on. */
const Struck: React.FC<{ from: number; children: React.ReactNode }> = ({ from, children }) => {
  const f = useCurrentFrame();
  const on = f >= from;
  return <span style={{ textDecoration: on ? 'line-through' : 'none', textDecorationColor: RED, textDecorationThickness: 8, color: on ? RED : C.ink }}>{children}</span>;
};

/** "?" that turns into the answer at frame `to`. */
const Q: React.FC<{ to: number; ans: string; size: number }> = ({ to, ans, size }) => {
  const f = useCurrentFrame();
  return f < to ? <Tex tex="?" size={size} color={VIO} /> : <Tex tex={ans} size={size} color={OK} />;
};

const Full: React.FC<{ children: React.ReactNode; style?: React.CSSProperties }> = ({ children, style }) => (
  <svg width={1920} height={1080} viewBox="0 0 1920 1080" style={{ position: 'absolute', left: 0, top: 0, overflow: 'visible', ...style }}>{children}</svg>
);

// ---------- stickers, rows, dividers ----------
const STAR = Array.from({ length: 10 }, (_, i) => {
  const r = i % 2 ? 11.5 : 28;
  const a = -Math.PI / 2 + (i * Math.PI) / 5;
  return `${(r * Math.cos(a)).toFixed(2)},${(r * Math.sin(a)).toFixed(2)}`;
}).join(' ');

const Sticker: React.FC<{ x: number; y: number; c?: string; s?: number }> = ({ x, y, c = STK, s = 1 }) => (
  <g transform={`translate(${x} ${y}) scale(${s})`}>
    <circle r={44} fill={c} stroke="#fff" strokeWidth={4} />
    <polygon points={STAR} fill="#fff" />
  </g>
);

// where the loose stickers lie (the first 7 are the variant's pile)
const PILE: [number, number][] = [[640, 270], [790, 220], [930, 285], [1080, 225], [1230, 280], [1350, 225], [720, 395], [900, 410], [1080, 385]];
const CARD_L = [100, 540, 980, 1420];

/** Loose stickers above four friend cards. mode "full": "Friend N"; "num": just the number (for scaled-down use). */
const Art: React.FC<{ n?: number; appear?: (k: number) => number; cardAt?: (i: number) => number; mode?: 'full' | 'num'; tx?: number; ty?: number; s?: number; cy?: number }> = ({
  n = 9, appear = () => -100, cardAt = () => -100, mode = 'full', tx = 0, ty = 0, s = 1, cy = 560,
}) => {
  const f = useCurrentFrame();
  return (
    <Full>
      <g transform={`translate(${tx} ${ty}) scale(${s})`}>
        {PILE.slice(0, n).map(([x, y], k) => (f >= appear(k) ? <Sticker key={k} x={x} y={y} s={Math.min(1.1, pop(f, appear(k)))} /> : null))}
        {CARD_L.map((l, i) => {
          const a = cardAt(i);
          if (f < a) return null;
          return (
            <g key={i} transform={`translate(${l + 200} ${cy + 100}) scale(${Math.min(1.05, pop(f, a))})`}>
              <rect x={-200} y={-100} width={400} height={200} rx={28} fill="#fff" stroke={FR[i]} strokeWidth={8} />
              {mode === 'full' ? (
                <text y={-8} textAnchor="middle" fontSize={56} fontWeight={900} fill={FR[i]}>Friend {i + 1}</text>
              ) : (
                <text y={36} textAnchor="middle" fontSize={110} fontWeight={900} fill={FR[i]}>{i + 1}</text>
              )}
            </g>
          );
        })}
      </g>
    </Full>
  );
};

const sx = (k: number, n = 9) => 960 + (k - (n - 1) / 2) * 180; // sticker k (0-based) in a row of n
const gx = (g: number, n = 9) => sx(g - 1, n) + 90; // gap g (1-based) = right after sticker g

/** A row of n stickers; `slideAt`: they glide there from the loose pile. */
const Row: React.FC<{ n?: number; y: number; slideAt?: number; color?: (k: number, f: number) => string; appear?: (k: number) => number; end?: number }> = ({
  n = 9, y, slideAt, color, appear = () => -100, end = INF,
}) => {
  const f = useCurrentFrame();
  if (f >= end) return null;
  return (
    <Full>
      {Array.from({ length: n }, (_, k) => {
        const a = appear(k);
        if (f < a) return null;
        let px = sx(k, n), py = y;
        if (slideAt !== undefined) {
          const t = Math.min(1, Math.max(0, (f - slideAt - k * 2) / 26));
          const e = t * t * (3 - 2 * t);
          px = PILE[k][0] + (px - PILE[k][0]) * e;
          py = PILE[k][1] + (y - PILE[k][1]) * e;
        }
        return <Sticker key={k} x={px} y={py} c={color ? color(k, f) : STK} s={Math.min(1.1, pop(f, a))} />;
      })}
    </Full>
  );
};

const Div: React.FC<{ x: number; y: number; h?: number; start: number; end?: number; color?: string }> = ({ x, y, h = 170, start, end = INF, color = C.ink }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  const p = ease(f, start, 8);
  return <div style={{ position: 'absolute', left: x - 8, top: y - h / 2 - (1 - p) * 50, width: 16, height: h, borderRadius: 8, background: color, opacity: p * (1 - ease(f, end - 7, 7)) }} />;
};

const GapNum: React.FC<{ g: number; n?: number; y: number; start: number; end?: number; color?: string; band?: number }> = ({ g, n = 9, y, start, end = INF, color = GRN, band = 0 }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  const o = 1 - ease(f, end - 7, 7);
  return (
    <>
      {band > 0 && <div style={{ position: 'absolute', left: gx(g, n) - 30, top: y - 38 - band, width: 60, height: band, borderRadius: 14, background: color, opacity: 0.28 * ease(f, start, 8) * o }} />}
      <div style={{ position: 'absolute', left: gx(g, n) - 38, top: y - 38, width: 76, height: 76, boxSizing: 'border-box', borderRadius: '50%', background: '#fff', border: `6px solid ${color}`, color, fontSize: 50, fontWeight: 900, display: 'flex', alignItems: 'center', justifyContent: 'center', transform: `scale(${Math.min(1.1, pop(f, start))})`, opacity: o }}>{g}</div>
    </>
  );
};

const Bracket: React.FC<{ k0: number; k1: number; n?: number; y: number; color: string; start: number; end?: number; pulse?: number }> = ({ k0, k1, n = 9, y, color, start, end = INF, pulse = INF }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  const pl = pulse < INF && f >= pulse && f < pulse + 24 ? Math.sin((Math.PI * (f - pulse)) / 24) : 0;
  const x1 = sx(k0, n) - 46, x2 = sx(k1, n) + 46;
  return (
    <Full style={{ opacity: ease(f, start, 6) * (1 - ease(f, end - 7, 7)) }}>
      <path d={`M${x1},${y - 18} L${x1},${y} L${x2},${y} L${x2},${y - 18}`} fill="none" stroke={color} strokeWidth={10 + 8 * pl} strokeLinecap="round" strokeLinejoin="round" pathLength={1} strokeDasharray={1} strokeDashoffset={1 - ease(f, start, 14)} />
    </Full>
  );
};

const Arrow: React.FC<{ x1: number; y1: number; x2: number; y2: number; color: string; start: number; end?: number }> = ({ x1, y1, x2, y2, color, start, end = INF }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  return (
    <Full style={{ opacity: ease(f, start, 6) * (1 - ease(f, end - 7, 7)) }}>
      <line x1={x1} y1={y1} x2={x2} y2={y1 + (y2 - 20 - y1) * ease(f, start, 12)} stroke={color} strokeWidth={8} strokeLinecap="round" />
      <polygon points={`${x2},${y2} ${x2 - 18},${y2 - 30} ${x2 + 18},${y2 - 30}`} fill={color} opacity={ease(f, start + 8, 6)} />
    </Full>
  );
};

/** Text that changes value over time: steps = [frame, value]. */
const Counter: React.FC<{ x: number; y: number; label: string; steps: [number, string][]; end?: number; color?: string }> = ({ x, y, label, steps, end = INF, color = C.ink }) => {
  const f = useCurrentFrame();
  let v: string | null = null;
  for (const [t, s] of steps) if (f >= t) v = s;
  if (v === null || f >= end) return null;
  return <Label x={x} y={y} center start={steps[0][0]} end={end} size={60} weight={900} color={color}>{label} {v}</Label>;
};

// ---------- the question card and the choice row ----------
const CHOICES = ['35', '56', '70', '84', '220'];
const LET = 'ABCDE';
const mk = (on: number, children: React.ReactNode) => (on >= INF ? <span>{children}</span> : <Mark on={on}>{children}</Mark>);
const QCard: React.FC<{ x?: number; y?: number; w: number; sz: number; m1?: number; m2?: number; m3?: number; start?: number }> = ({ x = 60, y = 150, w, sz, m1 = INF, m2 = INF, m3 = INF, start = 0 }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, boxSizing: 'border-box', background: C.card, borderRadius: 28, padding: '16px 40px', boxShadow: '0 6px 24px rgba(30,40,80,0.08)', fontSize: sz, fontWeight: 700, lineHeight: 1.4, ...fadeUp(f, start, 8) }}>
      {mk(m1, 'Four friends')} share {mk(m2, '9 identical stickers')}. Each friend {mk(m3, 'gets at least one sticker')}. In how many ways can they share the stickers?
    </div>
  );
};
const ChoiceRow: React.FC<{ x: number; y: number; size: number; pulses?: number[]; greenAt?: number; start?: number; end?: number }> = ({ x, y, size, pulses = [], greenAt = INF, start = 0, end = INF }) => {
  const f = useCurrentFrame();
  if (f >= end) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, display: 'flex', gap: 20, whiteSpace: 'nowrap', opacity: 1 - ease(f, end - 7, 7), ...fadeUp(f, start, 8) }}>
      {CHOICES.map((c, i) => {
        const p = pulses[i] === undefined ? 0 : Math.sin(Math.PI * Math.min(1, Math.max(0, (f - pulses[i]) / 26)));
        const green = i === 1 && f >= greenAt;
        const gp = green ? pop(f, greenAt) : 1;
        return (
          <div key={i} style={{ position: 'relative', whiteSpace: 'nowrap', background: green ? OK : C.card, color: green ? '#fff' : C.ink, border: `4px solid ${green ? OK : p > 0.05 ? VIO : 'transparent'}`, borderRadius: 18, padding: '8px 24px', fontSize: size, fontWeight: 800, boxShadow: '0 4px 14px rgba(30,40,80,0.08)', transform: `scale(${(1 + 0.1 * p) * Math.min(1.12, gp)})` }}>
            <span style={{ color: green ? '#fff' : C.muted, fontSize: size, marginRight: 10 }}>{LET[i]}</span>
            {c}{green ? ' ✓' : ''}
          </div>
        );
      })}
    </div>
  );
};

// ---------- intro ----------
const Intro: SceneComponent = ({ scene }) => {
  const a = wf(scene, 0, 'nine'), c = wf(scene, 0, 'four');
  return <Art appear={(k) => a + k * 4} cardAt={(i) => c + i * 5} />;
};

// ---------- question ----------
const Question: SceneComponent = ({ scene }) => {
  const pulses = [wf(scene, 3, 'thirty five'), wf(scene, 3, 'fifty six'), wf(scene, 3, 'seventy'), wf(scene, 3, 'eighty four'), wf(scene, 3, 'two hundred twenty')];
  return (
    <>
      <QCard y={150} w={1800} sz={56} m1={wf(scene, 1, 'four friends')} m2={wf(scene, 1, 'nine identical')} m3={wf(scene, 2, 'at least one')} />
      <ChoiceRow x={60} y={405} size={56} pulses={pulses} />
      <Art mode="num" tx={480} ty={480} s={0.46} />
    </>
  );
};

// ---------- asked ----------
const Pair: React.FC<{ x: number; y: number; vals: [string, number][] }> = ({ x, y, vals }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x, top: y, display: 'flex', gap: 14 }}>
      {vals.map(([t, s], i) => (
        <div key={i} style={{ width: 130, height: 84, boxSizing: 'border-box', borderRadius: 20, background: '#fff', border: `6px solid ${FR[i]}`, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 60, fontWeight: 900, color: t === '…' ? C.muted : FR[i], opacity: ease(f, s, 8), transform: `scale(${f >= s ? Math.min(1.08, pop(f, s)) : 0})` }}>{t}</div>
      ))}
    </div>
  );
};

const Asked: SceneComponent = ({ scene }) => {
  const s6 = wf(scene, 1, 'six for you'), s1 = wf(scene, 1, 'one for me'), ne = wf(scene, 1, 'not the same'), b = wf(scene, 1, 'as one and six', 1);
  return (
    <>
      <QCard w={1800} sz={48} y={140} />
      <ChoiceRow x={60} y={345} size={48} />
      <Art mode="num" tx={10} ty={385} s={0.5} />
      <Chip x={1381} y={455} center start={wf(scene, 0, 'identical')} color={GRN} soft size={50}>Identical: only HOW MANY matters</Chip>
      <Pair x={1100} y={575} vals={[['6', s6], ['1', s1], ['…', s6], ['…', s6]]} />
      <Label x={1381} y={652} center start={ne} size={64} color={RED} weight={900}>≠</Label>
      <Pair x={1100} y={725} vals={[['1', b], ['6', b + 12], ['…', b], ['…', b]]} />
    </>
  );
};

const Pause: SceneComponent = ({ scene }) => (
  <>
    <QCard w={1240} sz={48} y={140} />
    <ChoiceRow x={60} y={405} size={48} />
    <Art mode="num" tx={40} ty={440} s={0.5} />
    <Countdown scene={scene} seconds={5} x={1600} y={590} tick={TICK} />
  </>
);

// ---------- solution 1: dividers in the gaps ----------
const PARTS_CUT = [2, 5, 6]; // example cut 2 | 3 | 1 | 3: dividers after stickers 2, 5 and 6
const partOf = (k: number) => PARTS_CUT.filter((p) => k >= p).length;
const EX: [number, number][] = [[0, 1], [2, 4], [5, 5], [6, 8]];

const Sol1Row: SceneComponent = ({ scene }) => {
  const w = (i: number, p: string, sk = 0, off = 0, nth = 0) => wf(scene, i, p, sk, off, nth);
  const L4 = at(scene, 3), L6 = at(scene, 5);
  const RY = 300;
  const br = [w(1, 'first part'), w(1, 'next part'), w(1, 'second friend', 1, 12), w(1, 'and so on')];
  const ar = [w(1, 'first friend', 1), w(1, 'second friend', 1), w(1, 'second friend', 1, 20), w(1, 'and so on', 1)];
  const dv = [w(2, 'two parts'), w(2, 'make three'), w(2, 'four parts')];
  // L2: the finished cut, part by part; L3: starts over, one more colour per divider
  const col = (k: number, f: number) => {
    if (f >= L4) return STK;
    if (f >= dv[0]) return FR[PARTS_CUT.filter((p, j) => k >= p && f >= dv[j]).length];
    return f >= br[partOf(k)] + 4 ? FR[partOf(k)] : STK;
  };
  const g4 = w(3, 'a gap');
  const gaps = w(4, 'after every');
  const redEnd = w(5, 'need');
  return (
    <>
      <Art n={0} mode="full" cy={600} />
      <Row y={RY} slideAt={w(0, 'lay')} color={col} />
      {/* L2: four parts -> four friends */}
      {EX.map(([k0, k1], j) => (
        <Bracket key={j} k0={k0} k1={k1} y={420} color={FR[j]} start={br[j]} end={dv[0]} />
      ))}
      {EX.map(([k0, k1], j) => (
        <Arrow key={j} x1={(sx(k0) + sx(k1)) / 2} y1={434} x2={CARD_L[j] + 200} y2={596} color={FR[j]} start={ar[j]} end={dv[0]} />
      ))}
      {/* L3: dividers drop in one at a time */}
      {PARTS_CUT.map((g, j) => (
        <Div key={j} x={gx(g)} y={RY} start={dv[j]} end={L4} />
      ))}
      <Counter x={960} y={125} label="parts:" steps={[[dv[0], '2'], [dv[1], '3'], [dv[2], '4']]} end={L4} />
      {/* L4: where can a divider go */}
      <Div x={gx(4)} y={RY} start={g4} end={w(3, 'at an end')} color={VIO} />
      <Div x={gx(0)} y={RY} start={w(3, 'an end')} end={gaps} color={RED} />
      <Label x={60} y={440} start={w(3, 'a friend')} end={gaps} size={56} color={RED} weight={900}>Friend 1: 0</Label>
      {/* L5: the eight gaps */}
      {Array.from({ length: 8 }, (_, i) => (
        <GapNum key={i} g={i + 1} y={440} start={gaps + i * 8} end={w(5, 'an empty')} band={150} />
      ))}
      <Chip x={960} y={122} center start={w(4, 'eight gaps')} end={redEnd} color={GRN} size={60}>8 gaps</Chip>
      {/* L6: two dividers in one gap, then three different gaps */}
      <Div x={gx(2) - 14} y={RY} start={L6} end={redEnd} color={RED} />
      <Div x={gx(2) + 14} y={RY} start={L6 + 4} end={redEnd} color={RED} />
      <Label x={gx(2)} y={440} center start={w(5, 'empty part')} end={redEnd} size={56} color={RED} weight={900}>empty part</Label>
      {[2, 5, 7].map((g, j) => (
        <Div key={g} x={gx(g)} y={RY} start={w(5, 'three different') + j * 6} />
      ))}
    </>
  );
};

// ---------- solution 1: count ----------
const ORD = ['1st', '2nd', '3rd'];
const PERMS = [[0, 1, 2], [1, 0, 2], [2, 1, 0], [0, 2, 1], [1, 2, 0], [2, 0, 1]];
const OrderLabels: React.FC<{ gaps: number[]; starts: number[]; shuffleAt: number }> = ({ gaps, starts, shuffleAt }) => {
  const f = useCurrentFrame();
  const idx = f >= shuffleAt ? Math.min(5, Math.floor((f - shuffleAt) / 17)) : 0;
  return (
    <>
      {gaps.map((g, j) => (
        <Label key={j} x={gx(g)} y={128} center start={starts[j]} size={56} weight={900} color={VIO}>{ORD[PERMS[idx][j]]}</Label>
      ))}
    </>
  );
};

const Sol1Count: SceneComponent = ({ scene }) => {
  const w = (i: number, p: string, sk = 0, off = 0, nth = 0) => wf(scene, i, p, sk, off, nth);
  const RY = 300;
  const G = [2, 5, 7];
  const d = [w(0, 'eight choices'), w(0, 'then seven', 1), w(0, 'then six', 1)];
  const L4 = at(scene, 3);
  const ans = w(3, 'fifty six');
  return (
    <>
      <Row y={RY} />
      {G.map((g, j) => (
        <Div key={g} x={gx(g)} y={RY} start={d[j]} />
      ))}
      <OrderLabels gaps={G} starts={d} shuffleAt={w(1, 'come up')} />
      <EqSplit x={400} y={410} size={66} parts={[[T`8 \,\times`, d[0]], [T`7 \,\times`, d[1]], [T`6`, d[2]], [T`=\ 336`, w(0, 'three hundred thirty six')]]} />
      <EqSplit x={400} y={505} size={66} parts={[[T`3 \,\times`, w(1, 'three times')], [T`2 \,\times`, w(1, 'two times')], [T`1`, w(1, 'times one', 1)], [T`=\ 6\ \text{orders}`, w(1, 'six orders')]]} />
      <EqSplit x={1250} y={460} size={72} parts={[[T`\dfrac{336}{6}\,=`, w(2, 'three hundred thirty six')], [<Q key="q" to={ans} ans="56" size={72} />, w(2, 'over six')]]} />
      <ChoiceRow x={60} y={710} size={52} start={L4} greenAt={w(3, 'choice')} />
      <Chime start={lineEnd(scene, 3)} />
    </>
  );
};

// ---------- solution 2: list the shares ----------
const LISTS = [[6, 1, 1, 1], [5, 2, 1, 1], [4, 3, 1, 1], [4, 2, 2, 1], [3, 3, 2, 1], [3, 2, 2, 2]];
const LX = 100, LY = 230, LS = 100;
const Num: React.FC<{ r: number; k: number; v: number; start: number }> = ({ r, k, v, start }) => {
  const f = useCurrentFrame();
  if (f < start) return null;
  return (
    <div style={{ position: 'absolute', left: LX + k * 116, top: LY + r * LS, width: 100, height: 84, boxSizing: 'border-box', borderRadius: 20, background: '#fff', border: '5px solid #cfd4e2', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 64, fontWeight: 900, color: C.ink, transform: `scale(${Math.min(1.08, pop(f, start))})`, opacity: ease(f, start, 6) }}>{v}</div>
  );
};
const ListRows: React.FC<{ appear: (r: number, k: number) => number }> = ({ appear }) => (
  <>
    {LISTS.map((row, r) => row.map((v, k) => <Num key={`${r}-${k}`} r={r} k={k} v={v} start={appear(r, k)} />))}
  </>
);
const Ring: React.FC<{ r: number; k0: number; k1: number; start: number; color: string }> = ({ r, k0, k1, start, color }) => {
  const f = useCurrentFrame();
  if (f < start) return null;
  return <div style={{ position: 'absolute', left: LX + k0 * 116 - 12, top: LY + r * LS - 8, width: (k1 - k0) * 116 + 124, height: 100, boxSizing: 'border-box', borderRadius: 30, border: `7px solid ${color}`, opacity: ease(f, start, 8), transform: `scale(${Math.min(1.06, pop(f, start))})` }} />;
};

const Sol2List: SceneComponent = ({ scene }) => {
  const w = (i: number, p: string, sk = 0, off = 0, nth = 0) => wf(scene, i, p, sk, off, nth);
  const base = [w(3, 'six one one one'), w(3, 'five two one one'), w(4, 'four three one one'), w(4, 'four two two one'), w(5, 'three three two one'), w(5, 'three two two two')];
  return (
    <>
      <Label x={80} y={140} start={w(0, 'biggest first')} size={52} weight={900} color={VIO}>Shares, biggest first</Label>
      <div style={{ position: 'absolute', left: 80, top: 210, width: 500, height: 620, boxSizing: 'border-box', borderRadius: 28, border: `5px dashed ${C.muted}`, opacity: 0.6 }} />
      <ListRows appear={(r, k) => base[r] + k * 7} />
      <EqSplit x={760} y={270} size={66} parts={[[T`{?}+{?}+{?}+{?}=9`, 0]]} end={w(1, 'at least three')} />
      <Win from={0} to={w(3, 'biggest share five')}>
        <Chip x={760} y={170} start={w(1, 'at least three')} color={VIO} soft size={52}>Biggest share: 3 or more</Chip>
        <EqSplit x={760} y={270} size={66} parts={[[T`2+2+2+2=8`, w(1, 'four twos')]]} />
        <Chip x={760} y={385} start={w(1, 'only eight')} color={RED} soft size={52}>only 8, not 9</Chip>
        <Chip x={760} y={500} start={w(2, 'at most six')} color={VIO} soft size={52}>Biggest share: 6 or less</Chip>
        <EqSplit x={760} y={600} size={66} parts={[[T`6+1+1+1=9`, w(2, 'need one each')]]} />
      </Win>
      <Chip x={760} y={500} start={w(5, 'six lists')} color={VIO} size={64}>6 lists</Chip>
    </>
  );
};

const Sol2Orders: SceneComponent = ({ scene }) => {
  const w = (i: number, p: string, sk = 0, off = 0, nth = 0) => wf(scene, i, p, sk, off, nth);
  const pairs: [number, number, number][] = [[1, 2, 3], [2, 2, 3], [3, 1, 2], [4, 0, 1]];
  const ps = w(2, 'one pair', 1);
  const t12 = w(3, 'for each list');
  const tag = (r: number, text: string, start: number, color: string) => <Chip x={600} y={LY + r * LS + 4} start={start} color={color} size={52}>{text}</Chip>;
  return (
    <>
      <ListRows appear={() => -100} />
      <Ring r={0} k0={0} k1={0} start={w(0, 'the six', 1)} color={VIO} />
      {tag(0, '4 ways', w(0, 'four ways'), VIO)}
      <Ring r={5} k0={0} k1={0} start={w(1, 'who gets')} color={VIO} />
      {tag(5, '4 ways', w(1, 'four ways'), VIO)}
      {pairs.map(([r, a, b], j) => (
        <Ring key={r} r={r} k0={a} k1={b} start={ps + j * 8} color={AMB} />
      ))}
      <Ring r={1} k0={0} k1={0} start={w(3, 'the five')} color={VIO} />
      <Ring r={1} k0={1} k1={1} start={w(3, 'the two')} color={GRN} />
      {[1, 2, 3, 4].map((r, j) => tag(r, '12 ways', t12 + j * 6, GRN))}
      <EqSplit x={900} y={310} size={72} parts={[[T`4 \,\times`, w(3, 'four friends')], [T`3`, w(3, 'three friends')], [T`=\ 12`, w(3, 'twelve')]]} />
      <EqSplit x={900} y={420} size={72} parts={[[T`4 \,\times`, w(4, 'four lists')], [T`12`, w(4, 'twelve')], [T`=\ 48`, w(4, 'forty eight')]]} />
      <EqSplit x={900} y={530} size={72} parts={[[T`48 \,+`, w(4, 'add')], [T`4 \,+`, w(4, 'add four', 1)], [T`4`, w(4, 'and four', 1)], [T`=\ 56`, w(4, 'fifty six')]]} lastColor={OK} />
      <Chime start={lineEnd(scene, 4)} />
      <Chip x={900} y={635} start={w(5, 'when would')} color={VIO} soft size={52}>When to use dividers?</Chip>
      <Chip x={900} y={740} start={w(5, 'bigger')} color={GRN} size={52}>bigger numbers</Chip>
      <Chip x={1390} y={740} start={w(5, 'long')} color={GRN} size={52}>a long list</Chip>
    </>
  );
};

// ---------- traps ----------
const StarRing: React.FC<{ k: number; y: number; start: number }> = ({ k, y, start }) => {
  const f = useCurrentFrame();
  if (f < start) return null;
  return <Full style={{ opacity: ease(f, start, 8) }}><circle cx={sx(k)} cy={y} r={62} fill="none" stroke={RED} strokeWidth={8} /></Full>;
};

const Traps: SceneComponent = ({ scene }) => {
  const w = (i: number, p: string, sk = 0, off = 0, nth = 0) => wf(scene, i, p, sk, off, nth);
  // each card holds until the next choice's number is spoken, so its result can be read
  const L = [at(scene, 0), w(1, 'seventy', 0, 8), w(2, 'eighty four', 0, 8), w(3, 'two hundred', 0, 8)];
  const RY = 450;
  const chip = (i: number, txt: string, strike: number) => (
    <Chip x={60} y={150} start={L[i]} color={RED} soft size={60}><Struck from={strike}>{txt}</Struck></Chip>
  );
  return (
    <>
      {/* A: 3 of 7 gaps */}
      <Win from={L[0]} to={L[1]}>
        {chip(0, 'A  35', w(0, 'but'))}
        <Label x={960} y={235} center start={w(0, 'picks three')} size={60}><Struck from={w(0, 'but')}>3 of 7 gaps</Struck></Label>
        <Row y={RY} appear={(k) => L[0] + k * 2} />
        {Array.from({ length: 8 }, (_, i) => <GapNum key={i} g={i + 1} y={570} start={w(0, 'nine stickers') + i * 7} />)}
        <Label x={960} y={660} center start={w(0, 'eight gaps')} size={60} color={OK} weight={900}>9 stickers, 8 gaps</Label>
      </Win>
      {/* C: four dividers make five parts */}
      <Win from={L[1]} to={L[2]}>
        {chip(1, 'C  70', w(1, 'but'))}
        <Label x={960} y={235} center start={w(1, 'four dividers')} size={60}><Struck from={w(1, 'but')}>4 dividers, one for each friend</Struck></Label>
        <Row y={RY} appear={(k) => L[1] + k * 2} />
        {[2, 4, 6, 8].map((g, j) => <Div key={g} x={gx(g)} y={RY} start={w(1, 'one for each friend') + j * 6} />)}
        {[[0, 1], [2, 3], [4, 5], [6, 7], [8, 8]].map(([a, b], j) => <Bracket key={j} k0={a} k1={b} y={565} color={PART5[j]} start={w(1, 'five parts') + j * 3} />)}
        <Label x={960} y={625} center start={w(1, 'five parts')} size={60} color={OK} weight={900}>5 parts</Label>
      </Win>
      {/* D: 3 of 9 stickers */}
      <Win from={L[2]} to={L[3]}>
        {chip(2, 'D  84', w(2, 'counts'))}
        <Label x={960} y={235} center start={w(2, 'picks three')} size={60}><Struck from={w(2, 'counts')}>3 of 9 stickers</Struck></Label>
        <Row y={RY} appear={(k) => L[2] + k * 2} />
        {[1, 4, 7].map((k, j) => <StarRing key={k} k={k} y={RY} start={w(2, 'three out') + j * 8} />)}
        {Array.from({ length: 8 }, (_, i) => <GapNum key={i} g={i + 1} y={570} start={w(2, 'not the gaps') + i * 3} />)}
        <Label x={960} y={660} center start={w(2, 'not the gaps')} size={60} color={OK} weight={900}>count the gaps</Label>
      </Win>
      {/* E: a friend with none */}
      <Win from={L[3]} to={INF}>
        {chip(3, 'E  220', w(3, 'at all'))}
        <Label x={960} y={235} center start={w(3, 'a friend')} size={60}><Struck from={w(3, 'at all')}>a friend can get 0</Struck></Label>
        <ValCards vals={[4, 0, 5, 0]} start={w(3, 'what')} zeroAt={w(3, 'no stickers')} />
      </Win>
    </>
  );
};

const ValCards: React.FC<{ vals: number[]; start: number; zeroAt: number }> = ({ vals, start, zeroAt }) => {
  const f = useCurrentFrame();
  return (
    <Full>
      {vals.map((v, i) => {
        const s = start + i * 5;
        if (f < s) return null;
        const hot = v === 0 && f >= zeroAt;
        return (
          <g key={i} transform={`translate(${CARD_L[i] + 200} 500) scale(${Math.min(1.05, pop(f, s))})`}>
            <rect x={-200} y={-100} width={400} height={200} rx={28} fill={hot ? '#fdecec' : '#fff'} stroke={hot ? RED : FR[i]} strokeWidth={8} />
            <text y={36} textAnchor="middle" fontSize={110} fontWeight={900} fill={v === 0 && f >= zeroAt ? RED : FR[i]}>{v}</text>
          </g>
        );
      })}
    </Full>
  );
};

// ---------- variant ----------
const VarCard: React.FC<{ s1: number; s2: number; s3: number; w?: number; sz?: number; y?: number }> = ({ s1, s2, s3, w = 1800, sz = 56, y = 250 }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: 60, top: y, width: w, boxSizing: 'border-box', background: C.card, borderRadius: 28, padding: '16px 40px', boxShadow: '0 6px 24px rgba(30,40,80,0.08)', fontSize: sz, fontWeight: 700, lineHeight: 1.4 }}>
      <span style={{ opacity: ease(f, s1, 10) }}>Four friends share 7 identical stickers.</span>{' '}
      <span style={{ opacity: ease(f, s2, 10) }}>Each friend gets at least one sticker.</span>{' '}
      <span style={{ opacity: ease(f, s3, 10) }}>In how many ways can they share the stickers?</span>
    </div>
  );
};
const Variant: SceneComponent = ({ scene }) => {
  const sv = wf(scene, 0, 'seven');
  return (
    <>
      <Chip x={60} y={135} start={0} color={GRN} size={56}>Your turn!</Chip>
      <VarCard s1={wf(scene, 0, 'four friends')} s2={wf(scene, 0, 'each friend')} s3={wf(scene, 1, 'in how')} />
      <Art n={7} mode="num" tx={480} ty={480} s={0.46} appear={(k) => sv + k * 4} />
    </>
  );
};
const Pause2: SceneComponent = ({ scene }) => (
  <>
    <Chip x={60} y={135} start={0} color={GRN} size={56}>Your turn!</Chip>
    <VarCard s1={0} s2={0} s3={0} w={1240} sz={48} y={248} />
    <Art n={7} mode="num" tx={40} ty={455} s={0.5} />
    <Countdown scene={scene} seconds={5} x={1600} y={640} tick={TICK} />
  </>
);

const VarAnswer: SceneComponent = ({ scene }) => {
  const w = (i: number, p: string, sk = 0, off = 0, nth = 0) => wf(scene, i, p, sk, off, nth);
  const RY = 230;
  const d3 = w(0, 'three dividers');
  const ans = w(3, 'twenty');
  return (
    <>
      <Row n={7} y={RY} />
      {Array.from({ length: 6 }, (_, i) => <GapNum key={i} g={i + 1} n={7} y={368} start={w(0, 'six gaps') + i * 3} />)}
      {[2, 4, 6].map((g, j) => <Div key={g} x={gx(g, 7)} y={RY} start={d3 + j * 6} />)}
      <EqSplit x={400} y={430} size={72} parts={[[T`6 \,\times`, w(1, 'six times')], [T`5 \,\times`, w(1, 'five times')], [T`4`, w(1, 'four')], [T`=\ 120`, w(1, 'one hundred twenty')]]} />
      <Chip x={1080} y={440} start={w(2, 'six orders')} color={VIO} soft size={52}>6 orders</Chip>
      <EqSplit x={400} y={575} size={72} parts={[[T`\dfrac{120}{6}\,=`, w(2, 'one hundred twenty')], [<Q key="q" to={ans} ans="20" size={72} />, w(2, 'over six')]]} />
      <Chime start={lineEnd(scene, 3)} />
    </>
  );
};

// ---------- recap ----------
const Recap: SceneComponent = ({ scene }) => {
  const w = (i: number, p: string, sk = 0, off = 0, nth = 0) => wf(scene, i, p, sk, off, nth);
  const RY = 330;
  const dv = w(0, 'dividers');
  const cAt = w(1, 'different gaps');
  const col = (k: number, f: number) => (f >= cAt ? FR[partOf(k)] : STK);
  return (
    <>
      <Row y={RY} color={col} appear={(k) => w(0, 'line the stickers') + k * 5} />
      {PARTS_CUT.map((g, j) => <Div key={g} x={gx(g)} y={RY} start={dv + j * 7} />)}
      {EX.map(([k0, k1], j) => (
        <Bracket key={j} k0={k0} k1={k1} y={450} color={FR[j]} start={cAt} pulse={w(1, 'nobody') + j * 14} />
      ))}
      {EX.map(([k0, k1], j) => (
        <Label key={j} x={(sx(k0) + sx(k1)) / 2} y={475} center start={w(1, 'zero') + j * 4} size={52} color={FR[j]} weight={900}>at least 1</Label>
      ))}
      <Chip x={960} y={640} center start={w(1, 'each choice')} color={GRN} soft size={56}>Each set of gaps = 1 way to share</Chip>
      <SignOff start={at(scene, 2, 0.1)} text="See you at the next one!" />
    </>
  );
};

const SCENES: Record<string, SceneComponent> = {
  intro: Intro,
  question: Question,
  asked: Asked,
  try1: Pause,
  'sol1-row': Sol1Row,
  'sol1-count': Sol1Count,
  'sol2-list': Sol2List,
  'sol2-orders': Sol2Orders,
  traps: Traps,
  variant: Variant,
  try2: Pause2,
  'variant-answer': VarAnswer,
  recap: Recap,
};

export const Video: React.FC<{ timeline: Timeline | null }> = ({ timeline }) =>
  timeline ? <Explainer timeline={timeline} scenes={SCENES} badge="AMC 8-style · Level 4" /> : null;

// YouTube thumbnail (`<slug>-thumb`): a loose pile of nine star stickers over four empty friend cards with "?". No answer, no choices.
export const Thumb: React.FC = () => (
  <ThumbFrame chip="AMC 8 Practice" lines={['One for', <span key="u" style={{ color: RED }}>Everyone?</span>]}>
    <svg width={640} height={600} viewBox="0 0 640 600">
      {[[110, 120], [250, 70], [390, 130], [530, 80], [180, 240], [330, 270], [470, 230], [90, 300], [560, 295]].map(([x, y], k) => (
        <Sticker key={k} x={x} y={y} s={1.15} />
      ))}
      {[0, 1, 2, 3].map((i) => (
        <g key={i} transform={`translate(${80 + i * 160} 460)`}>
          <rect x={-72} y={-80} width={144} height={160} rx={22} fill="#fff" stroke={FR[i]} strokeWidth={8} />
          <text y={34} textAnchor="middle" fontSize={96} fontWeight={900} fill={FR[i]}>?</text>
        </g>
      ))}
    </svg>
  </ThumbFrame>
);

export type { Scene };
