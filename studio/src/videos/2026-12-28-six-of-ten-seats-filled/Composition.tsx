import { Audio, Sequence, staticFile, useCurrentFrame } from 'remotion';
import { ease, fadeTo, pop, range } from '../../lib/anim';
import { SignOff } from '../../lib/Brand';
import { Explainer, at, type Scene, type SceneComponent, type Timeline } from '../../lib/Explainer';
import { Countdown } from '../../lib/PauseCard';
import { Tex } from '../../lib/Tex';
import { C } from '../../lib/theme';
import { ThumbFrame } from '../../lib/Thumb';
import { Answer, Mark } from '../../lib/ui';
import WORDS from './words.json';

export const SLUG = '2026-12-28-six-of-ten-seats-filled';
const CHIME = staticFile(`${SLUG}/sfx/fs-541985.mp3`); // Freesound CC0, see sfx/FREESOUND-CREDITS.md
const TICK = staticFile(`${SLUG}/sfx/fs-668355.mp3`);

const GRN = C.primary; // filled chair
const GRY = '#9aa0a6'; // empty chair outline
const RED = C.red;
const VIO = C.violet; // inside blocks
const AMB = C.amber; // end blocks
const OK = C.green;
const INK = C.ink;
const T = String.raw;
const LATE = 1e9;

type Words = Record<string, [string, number][]>;
const WS = (s: Scene, i: number): [string, number][] =>
  (WORDS as unknown as Words)[`${s.id}:${i}`].flatMap(([w, f]) => w.split('-').map((p): [string, number] => [p, f]));
/** Scene-relative frame of a spoken phrase in line i (word timing, words.json); throws if it is not there. */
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
/** Index 0..n-1 of a step that advances evenly between frames a and b. */
const stepAt = (f: number, a: number, b: number, n: number) => Math.min(n - 1, Math.max(0, Math.floor(((f - a) / (b - a)) * n)));

// ---------- helpers ----------
const H: React.FC<{ t?: number; out?: number; children: React.ReactNode }> = ({ t = 0, out, children }) => {
  const f = useCurrentFrame();
  const q = ease(f, t, 12);
  const o = q * (out === undefined ? 1 : fadeTo(f, out, 0, 10));
  return o <= 0 ? null : (
    <div style={{ position: 'absolute', left: 0, top: 0, width: 1920, height: 1080, opacity: o, transform: `translateY(${(1 - q) * 14}px)`, pointerEvents: 'none' }}>{children}</div>
  );
};
const Tx: React.FC<{ x: number; y: number; tex: string; size?: number; color?: string; center?: boolean }> = ({ x, y, tex, size = 60, color = INK, center }) => (
  <div style={{ position: 'absolute', left: x, top: y, whiteSpace: 'nowrap', lineHeight: 1.1, transform: center ? 'translateX(-50%)' : undefined }}>
    <Tex tex={tex} size={size} color={color} />
  </div>
);
const Tag: React.FC<{ x: number; y: number; t: number; out?: number; color?: string; size?: number; center?: boolean; children: React.ReactNode }> = ({ x, y, t, out, color = INK, size = 50, center, children }) => (
  <H t={t} out={out}>
    <div style={{ position: 'absolute', left: x, top: y, fontSize: Math.max(48, size), fontWeight: 900, color, whiteSpace: 'nowrap', lineHeight: 1.15, transform: center ? 'translateX(-50%)' : undefined }}>{children}</div>
  </H>
);
/** A maths row that fades in at the first step; later steps swap the tex in place. */
const TS: React.FC<{ x: number; y: number; steps: [number, string][]; size?: number; color?: string; center?: boolean; out?: number }> = ({ x, y, steps, size = 64, color = INK, center, out }) => {
  const f = useCurrentFrame();
  let cur = steps[0][1];
  for (const [t, tex] of steps) if (f >= t) cur = tex;
  return (
    <H t={steps[0][0]} out={out}>
      <Tx x={x} y={y} tex={cur} size={Math.max(56, size)} color={color} center={center} />
    </H>
  );
};
const Pl: React.FC<{ x: number; y: number; t: number; out?: number; bg: string; size?: number; children: React.ReactNode }> = ({ x, y, t, out, bg, size = 48, children }) => (
  <H t={t} out={out}>
    <div style={{ position: 'absolute', left: x, top: y, transform: 'translateX(-50%)', background: bg, color: '#fff', borderRadius: 999, padding: '6px 30px', fontSize: Math.max(48, size), fontWeight: 900, whiteSpace: 'nowrap' }}>{children}</div>
  </H>
);
const Svg: React.FC<{ children: React.ReactNode }> = ({ children }) => (
  <svg width={1920} height={1080} viewBox="0 0 1920 1080" style={{ position: 'absolute', left: 0, top: 0 }}>{children}</svg>
);
const Chime: React.FC<{ at: number; vol?: number }> = ({ at: s, vol = 0.3 }) => (
  <Sequence from={Math.max(0, s)} durationInFrames={60} layout="none">
    <Audio src={CHIME} volume={vol} />
  </Sequence>
);
const Badge: React.FC<{ x: number; y: number; ok: boolean; t: number }> = ({ x, y, ok, t }) => (
  <H t={t}>
    <svg width={1920} height={1080} style={{ position: 'absolute' }}>
      <circle cx={x} cy={y} r={44} fill={ok ? OK : RED} />
      {ok ? (
        <path d={`M${x - 22} ${y + 2} L${x - 7} ${y + 17} L${x + 24} ${y - 16}`} stroke="#fff" strokeWidth={10} fill="none" strokeLinecap="round" strokeLinejoin="round" />
      ) : (
        <path d={`M${x - 20} ${y - 20} L${x + 20} ${y + 20} M${x + 20} ${y - 20} L${x - 20} ${y + 20}`} stroke="#fff" strokeWidth={10} strokeLinecap="round" />
      )}
    </svg>
  </H>
);

// ---------- chairs ----------
type Kind = 'empty' | 'filled' | 'bad' | 'halo';
const ChairG: React.FC<{ x: number; y: number; s: number; kind?: Kind; sc?: number; op?: number }> = ({ x, y, s, kind = 'empty', sc = 1, op = 1 }) => {
  const stroke = kind === 'bad' ? RED : kind === 'filled' ? GRN : kind === 'halo' ? VIO : GRY;
  const fill = kind === 'filled' ? GRN : kind === 'bad' ? 'rgba(239,67,67,0.15)' : '#fff';
  return (
    <g transform={`translate(${x} ${y}) scale(${sc})`} opacity={op}>
      <rect x={-s / 2} y={-s / 2} width={s} height={s} rx={s * 0.2} fill={fill} stroke={stroke} strokeWidth={Math.max(3, s * 0.055)} strokeDasharray={kind === 'halo' ? `${s * 0.14} ${s * 0.1}` : undefined} />
      {kind === 'bad' && <text y={s * 0.2} textAnchor="middle" fontSize={s * 0.64} fontWeight={900} fill={RED}>!</text>}
    </g>
  );
};
const RX = (i: number) => 285 + 150 * (i - 1);
type Fr = Record<number, number>;
/** Empty chairs (1-based) of the row whose blocks, left to right, have these sizes (one filled chair between blocks). */
const emptiesOf = (sizes: number[]) => {
  const e: number[] = [];
  let c = 1;
  for (const n of sizes) {
    for (let j = 0; j < n; j++) e.push(c++);
    c++;
  }
  return e;
};
/** The empty chairs of a row of n with no filled neighbor, all marked from frame t. */
const badOf = (e: number[], n: number, t: number): Fr =>
  Object.fromEntries(e.filter((c) => (c === 1 || e.includes(c - 1)) && (c === n || e.includes(c + 1))).map((c) => [c, t]));
/** A row of n chairs numbered 1..n. filled / bad / halo[i] = frame at which chair i changes. */
const Row: React.FC<{ n?: number; x0?: number; pitch?: number; y: number; s: number; filled?: Fr; bad?: Fr; halo?: Fr; op?: number }> = ({ n = 10, x0 = 285, pitch = 150, y, s, filled = {}, bad = {}, halo = {}, op = 1 }) => {
  const f = useCurrentFrame();
  return (
    <g opacity={op}>
      {range(n).map((k) => {
        const i = k + 1;
        const x = x0 + pitch * k;
        if (bad[i] !== undefined && f >= bad[i]) return <ChairG key={i} x={x} y={y} s={s} kind="bad" sc={0.85 + 0.15 * pop(f, bad[i])} />;
        if (filled[i] !== undefined && f >= filled[i]) return <ChairG key={i} x={x} y={y} s={s} kind="filled" sc={0.7 + 0.3 * pop(f, filled[i])} />;
        if (halo[i] !== undefined && f >= halo[i]) return <ChairG key={i} x={x} y={y} s={s} kind="halo" />;
        return <ChairG key={i} x={x} y={y} s={s} />;
      })}
    </g>
  );
};
const fillSet = (set: number[], t: number, gap = 5): Fr => Object.fromEntries(set.map((c, j) => [c, t + j * gap]));
const Arrow: React.FC<{ x1: number; x2: number; y: number; color?: string; p?: number; w?: number }> = ({ x1, x2, y, color = GRN, p = 1, w = 6 }) => {
  if (p <= 0) return null;
  const d = Math.sign(x2 - x1);
  const xe = x1 + (x2 - x1) * p;
  const h = w * 2.6;
  return (
    <g>
      <line x1={x1} y1={y} x2={xe - d * h * 0.5} y2={y} stroke={color} strokeWidth={w} strokeLinecap="round" />
      <polygon points={`${xe},${y} ${xe - d * h},${y - h * 0.65} ${xe - d * h},${y + h * 0.65}`} fill={color} />
    </g>
  );
};
/** Bracket drawn under (up=true, arms up) or over (up=false, arms down) a run of chairs. */
const Brace: React.FC<{ x1: number; x2: number; y: number; color: string; p: number; up?: boolean }> = ({ x1, x2, y, color, p, up = true }) => {
  const a = up ? -16 : 16;
  return p <= 0 ? null : (
    <path d={`M ${x1} ${y + a} L ${x1} ${y} L ${x2} ${y} L ${x2} ${y + a}`} pathLength={1} strokeDasharray={1} strokeDashoffset={1 - p} stroke={color} strokeWidth={8} fill="none" strokeLinecap="round" strokeLinejoin="round" />
  );
};

// ---------- block slots ----------
type Slot = { v?: React.ReactNode; col?: string; dim?: boolean; lit?: boolean };
const SX7 = [260, 493, 727, 960, 1193, 1427, 1660];
const Slots: React.FC<{ xs?: number[]; y?: number; slots: Slot[]; op?: number; caps?: boolean; end?: boolean }> = ({ xs = SX7, y = 600, slots, op = 1, caps = true, end = true }) => {
  const last = xs.length - 1;
  return (
    <g opacity={op}>
      {xs.map((x, i) => {
        const isEnd = end && (i === 0 || i === last);
        const col = isEnd ? AMB : VIO;
        const s = slots[i] ?? {};
        return (
          <g key={i} opacity={s.lit === false ? 0.3 : 1}>
            <rect x={x - 75} y={y - 60} width={150} height={120} rx={24} fill="#fff" stroke={col} strokeWidth={6} />
            {s.v !== undefined && (
              <text x={x} y={y + 22} textAnchor="middle" fontSize={64} fontWeight={900} fill={s.col ?? (s.dim ? '#b5bac4' : INK)}>
                {s.v}
              </text>
            )}
            {caps && (
              <text x={x} y={y + 108} textAnchor="middle" fontSize={48} fontWeight={800} fill={col}>
                {isEnd ? 'max 1' : 'max 2'}
              </text>
            )}
          </g>
        );
      })}
      {end && range(last).map((i) => <ChairG key={`s${i}`} x={(xs[i] + xs[i + 1]) / 2} y={y} s={48} kind="filled" />)}
    </g>
  );
};
const ex = (a: number[]): Slot[] => a.map((v) => ({ v, col: v > 0 ? GRN : undefined, dim: v === 0 }));
const Ledger: React.FC<{ lines: { t: number; text: string; color?: string }[]; out?: number }> = ({ lines, out }) => {
  const f = useCurrentFrame();
  return (
    <H t={lines[0].t} out={out}>
      <div style={{ position: 'absolute', left: 1560, top: 205, width: 320, background: C.card, borderRadius: 24, padding: '16px 20px', boxShadow: '0 6px 24px rgba(30,40,80,0.08)' }}>
        {lines.map((l, i) => {
          const p = ease(f, l.t, 12);
          return (
            <div key={i} style={{ fontSize: 50, fontWeight: 900, color: l.color ?? INK, opacity: p, height: p > 0 ? undefined : 0, overflow: 'hidden', lineHeight: 1.35, whiteSpace: 'nowrap' }}>
              {l.text}
            </div>
          );
        })}
      </div>
    </H>
  );
};

// ---------- question card + chips ----------
const QCard: React.FC<{ x: number; y: number; w: number; size: number; marks?: [number, number, number] }> = ({ x, y, w, size, marks = [LATE, LATE, LATE] }) => (
  <div style={{ position: 'absolute', left: x, top: y, width: w, background: C.card, borderRadius: 32, padding: '30px 44px', fontSize: size, fontWeight: 600, lineHeight: 1.4, boxShadow: '0 8px 30px rgba(30,40,80,0.09)' }}>
    <Mark on={marks[0]}>Ten chairs</Mark> stand in a row. In how many ways can <Mark on={marks[1]}>6 of the chairs be chosen to be filled</Mark>, so that <Mark on={marks[2]}>every empty chair is next to at least one filled chair</Mark>?
  </div>
);
const CHOICES = ['35', '45', '120', '161', '210'];
const Chips: React.FC<{ x: number; y: number; starts: number[]; pulses?: number[]; green?: number; greenAt?: number }> = ({ x, y, starts, pulses = [], green = -1, greenAt = LATE }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x, top: y, display: 'flex', gap: 18 }}>
      {CHOICES.map((c, i) => {
        const p = ease(f, starts[i], 10);
        const pl = pulses[i] === undefined ? 0 : Math.max(0, 1 - Math.abs(f - (pulses[i] + 8)) / 14);
        const g = i === green && f >= greenAt;
        return (
          <div key={i} style={{ opacity: p, transform: `translateY(${(1 - p) * 20}px) scale(${1 + pl * 0.14})`, background: g ? OK : C.card, color: g ? '#fff' : INK, outline: pl > 0.1 ? `5px solid ${VIO}` : undefined, borderRadius: 18, padding: '12px 22px', fontSize: 52, fontWeight: 800, boxShadow: '0 4px 14px rgba(30,40,80,0.07)', whiteSpace: 'nowrap' }}>
            <span style={{ color: g ? '#fff' : C.muted, fontSize: 48, marginRight: 10 }}>{'ABCDE'[i]}</span>
            {c}
            {g && ' ✓'}
          </div>
        );
      })}
    </div>
  );
};

// ---------- scenes ----------
const Intro: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const w = (i: number, p: string, n = 0) => wf(scene, i, p, 0, 0, n);
  const g = ease(f, at(scene, 1), 16); // row slides up, question card and choices come in
  return (
    <>
      <Svg>
        <Row y={330 - 140 * g} s={110 - 46 * g} />
      </Svg>
      <Tag x={960} y={168} t={w(0, 'six')} out={at(scene, 1) - 8} size={64} center>fill 6 of 10</Tag>
      <Pl x={960} y={470} t={w(0, 'every')} out={at(scene, 1) - 8} bg={VIO}>every empty chair has a filled neighbor</Pl>
      <H t={at(scene, 1) + 4}>
        <QCard x={210} y={290} w={1500} size={54} />
        <Chips x={502} y={740} starts={[0, 0, 0, 0, 0]} />
      </H>
      <Pl x={700} y={612} t={w(1, 'follow')} bg={GRN} size={56}>follow?</Pl>
      <Pl x={1220} y={612} t={w(1, 'break')} bg={RED} size={56}>break?</Pl>
    </>
  );
};

const Question: SceneComponent = ({ scene }) => {
  const w = (i: number, p: string) => wf(scene, i, p);
  const cs = [w(3, 'choice a'), w(3, 'choice b'), w(3, 'choice c'), w(4, 'choice d'), w(4, 'choice e')];
  return (
    <>
      <Svg>
        <Row y={190} s={64} />
      </Svg>
      <QCard x={210} y={290} w={1500} size={54} marks={[w(0, 'ten chairs'), w(1, 'six of'), w(2, 'every empty')]} />
      <Chips x={502} y={740} starts={[0, 0, 0, 0, 0]} pulses={cs} />
    </>
  );
};

const Asked: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const w = (i: number, p: string, n = 0) => wf(scene, i, p, 0, 0, n);
  const GOOD = [2, 5, 6, 7, 9, 10];
  const BADS = [3, 4, 6, 7, 8, 10];
  const t1 = w(1, 'six');
  const tb = w(2, 'needs');
  const arrows: [number, number, number][] = [
    [1, 2, w(2, 'its right')],
    [3, 2, w(2, 'its left')],
    [4, 5, w(2, 'its right')],
    [8, 7, w(2, 'its left')],
    [8, 9, w(2, 'its right')],
  ];
  return (
    <>
      <Svg>
        <Row y={330} s={110} filled={fillSet(GOOD, t1, 8)} />
        {arrows.map(([a, b, t], j) => {
          const d = b > a ? 1 : -1;
          return <Arrow key={j} x1={RX(a) + d * 14} x2={RX(b) - d * 50} y={245} p={ease(f, t + j, 10)} w={5} />;
        })}
        <g opacity={ease(f, tb, 12)}>
          <Row y={650} s={96} filled={fillSet(BADS, tb, 4)} bad={{ 1: w(2, 'beside') }} />
        </g>
      </Svg>
      <Tag x={700} y={440} t={t1} color={GRN} size={56} center>6 filled</Tag>
      <Tag x={1220} y={440} t={w(1, 'four')} color={GRY} size={56} center>4 empty</Tag>
      <Badge x={1800} y={330} ok t={w(2, 'its right') + 6} />
      <Tag x={960} y={740} t={w(2, 'beside') + 6} color={RED} size={52} center>chair 1 has no filled neighbor</Tag>
      <Badge x={1800} y={650} ok={false} t={w(2, 'beside') + 14} />
    </>
  );
};

const Pause1: SceneComponent = ({ scene }) => (
  <>
    <Svg>
      <Row y={190} s={64} />
    </Svg>
    <QCard x={60} y={290} w={1140} size={48} />
    <Chips x={60} y={730} starts={[0, 0, 0, 0, 0]} />
    <Countdown scene={scene} seconds={5} x={1560} y={600} tick={TICK} />
  </>
);

// blocks scene --------------------------------------------------------------
const BCH = [2, 5, 6, 7, 9, 10]; // E F E E F F F E F F
const BBL = [
  { x1: 223, x2: 347, n: 1, end: true },
  { x1: 523, x2: 797, n: 2 },
  { x1: 960, x2: 960, n: 0 },
  { x1: 1110, x2: 1110, n: 0 },
  { x1: 1273, x2: 1397, n: 1 },
  { x1: 1560, x2: 1560, n: 0 },
  { x1: 1710, x2: 1710, n: 0, end: true },
];
const BSIZES = [1, 2, 0, 0, 1, 0, 0];
const Blocks: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const k = (i: number, t = 0) => at(scene, i, t);
  const w = (i: number, p: string, n = 0) => wf(scene, i, p, 0, 0, n);
  const tint = ease(f, w(0, 'empty'), 16);
  const glide = ease(f, w(6, 'so'), 24);
  const braceOut = 1 - ease(f, w(6, 'so'), 12);
  const rowDim = 1 - 0.65 * ease(f, w(6, 'so'), 14);
  const slotIn = ease(f, w(6, 'so'), 14);
  const bx = (i: number) => (BBL[i].x1 + BBL[i].x2) / 2;
  const lab = (i: number) => ({ x: bx(i) + (SX7[i] - bx(i)) * glide, y: 470 + (600 - 470) * glide });
  const cur = range(7).filter((i) => f >= k(i)).pop() ?? 0;
  const tb = w(1, 'seven');
  const bad3 = w(3, 'middle');
  const bad4 = w(4, 'second');
  const mini = (xs: number[], kinds: Kind[]) => (
    <g>
      {xs.map((x, i) => (
        <ChairG key={i} x={x} y={680} s={96} kind={kinds[i]} sc={kinds[i] === 'bad' ? 1 : 1} />
      ))}
    </g>
  );
  return (
    <>
      <Svg>
        {BBL.map((b, i) =>
          b.x2 > b.x1 ? <rect key={i} x={b.x1 - 8} y={262} width={b.x2 - b.x1 + 16} height={136} rx={26} fill={b.end ? 'rgba(245,159,10,0.16)' : C.violetSoft} opacity={tint * braceOut} /> : null,
        )}
        <Row y={330} s={110} filled={fillSet(BCH, -100)} op={rowDim} />
        {BBL.map((b, i) => {
          const col = b.end ? AMB : VIO;
          const p = ease(f, tb + i * 8, 14);
          if (b.x2 === b.x1) {
            return p > 0 ? <line key={i} x1={b.x1} y1={352} x2={b.x1} y2={412} stroke={col} strokeWidth={9} strokeLinecap="round" opacity={p * braceOut} /> : null;
          }
          return (
            <g key={i} opacity={braceOut}>
              <Brace x1={b.x1} x2={b.x2} y={412} color={col} p={p} />
            </g>
          );
        })}
        {cur === 2 && (
          <>
            <Arrow x1={560} x2={482} y={262} p={ease(f, w(2, 'each'), 12)} />
            <Arrow x1={760} x2={838} y={262} p={ease(f, w(2, 'each') + 8, 12)} />
          </>
        )}
        {cur === 3 && mini([720, 840, 960, 1080, 1200], ['filled', 'empty', f >= bad3 ? 'bad' : 'empty', 'empty', 'filled'])}
        {cur === 4 && (
          <g>
            <line x1={770} y1={620} x2={770} y2={740} stroke={C.muted} strokeWidth={12} strokeLinecap="round" />
            {mini([840, 960, 1080], [f >= bad4 ? 'bad' : 'empty', 'empty', 'filled'])}
          </g>
        )}
        {cur === 5 && (
          <g>
            <ChairG x={900} y={680} s={96} kind="filled" />
            <ChairG x={1020} y={680} s={96} kind="filled" />
            <line x1={960} y1={635} x2={960} y2={725} stroke={VIO} strokeWidth={9} strokeLinecap="round" opacity={ease(f, w(5, 'zero'), 10)} />
          </g>
        )}
        <Slots slots={[]} op={slotIn} />
      </Svg>
      <Tag x={960} y={500} t={w(1, 'two')} out={k(2, 0)} color={INK} size={52} center>7 blocks = <span style={{ color: AMB }}>2 ends</span> + <span style={{ color: VIO }}>5 inside</span></Tag>
      <Tag x={960} y={500} t={w(2, 'hold two')} out={k(3, 0)} color={VIO} size={52} center>inside: up to 2</Tag>
      <Tag x={960} y={520} t={bad3} out={k(4, 0)} color={RED} size={52} center>no filled neighbor</Tag>
      <Tag x={960} y={520} t={bad4} out={k(5, 0)} color={AMB} size={52} center>end: up to 1</Tag>
      <Tag x={960} y={520} t={w(5, 'zero')} out={k(6, 0)} color={VIO} size={52} center>0 is fine</Tag>
      <H t={w(6, 'once')}>
        {range(7).map((i) => {
          const l = lab(i);
          return (
            <div key={i} style={{ position: 'absolute', left: l.x - 40, top: l.y - 40, width: 80, textAlign: 'center', fontSize: 64, fontWeight: 900, color: i === 0 || i === 6 ? AMB : VIO, lineHeight: '80px' }}>
              {BSIZES[i]}
            </div>
          );
        })}
      </H>
    </>
  );
};

// cases scene ---------------------------------------------------------------
const Cases: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const k = (i: number, t = 0) => at(scene, i, t);
  const w = (i: number, p: string, n = 0) => wf(scene, i, p, 0, 0, n);
  const cur = range(14).filter((i) => f >= k(i)).pop() ?? 0;
  const gz: Slot = { v: 0, dim: true };
  const blank = (): Slot[] => range(5).map(() => ({}));
  let ends: Slot[] = [{}, {}];
  let ins: Slot[] = blank();
  const e0 = [gz, gz];
  const eL: Slot[] = [{ v: 1, col: GRN }, gz];
  const eR: Slot[] = [gz, { v: 1, col: GRN }];
  const eB: Slot[] = [{ v: 1, col: GRN }, { v: 1, col: GRN }];
  if (cur === 1) {
    ends = e0;
  }
  if (cur === 2) {
    ends = e0;
    ins = ex([2, 0, 2, 0, 0]);
  }
  if (cur === 3) {
    ends = e0;
    ins = ex([1, 2, 0, 1, 0]);
  }
  if (cur === 4) {
    ends = e0;
    const a = w(4, 'five'), b = w(4, 'six'), c = w(4, 'five times');
    if (f < b) {
      const s = stepAt(f, a + 4, b - 8, 5);
      ins = range(5).map((i) => (i === s ? { v: 2, col: GRN } : { v: 0, dim: true }));
    } else {
      const pairs = [[0, 1], [0, 2], [0, 3], [1, 2], [1, 3], [2, 3]];
      const pr = pairs[stepAt(f, b, c, 6)];
      ins = range(5).map((i) => (i === 4 ? { v: 2, col: GRN } : pr.includes(i) ? { v: 1, col: GRN } : { v: 0, dim: true }));
    }
  }
  if (cur === 5) {
    ends = e0;
    const a = w(5, 'five'), b = w(5, 'ten');
    if (f < a) ins = ex([1, 1, 0, 1, 1]);
    else {
      const s = stepAt(f, a, b - 10, 5);
      ins = range(5).map((i) => (i === s ? { v: 0, dim: true } : { v: 1, col: GRN }));
    }
  }
  if (cur === 6) {
    ends = f < w(6, 'right end') ? eL : eR;
    ins = blank();
  }
  if (cur === 7) {
    ends = eL;
    ins = blank();
    if (f >= w(7, 'no block')) ins[2] = { v: 3, col: RED };
  }
  if (cur === 8) {
    ends = eL;
    ins = ex([1, 0, 1, 1, 0]);
  }
  if (cur === 9) {
    ends = eL;
    ins = ex([0, 2, 0, 0, 1]);
  }
  if (cur === 10) {
    ends = Math.floor((f - k(10)) / 24) % 2 === 0 ? eL : eR;
    ins = blank();
  }
  if (cur === 11) {
    ends = eB;
    ins = blank();
  }
  if (cur === 12) {
    ends = eB;
    ins = f < w(12, 'or') + 0 && f < w(12, 'two blocks') ? ex([0, 0, 2, 0, 0]) : ex([0, 1, 0, 0, 1]);
  }
  const slots = [ends[0], ...ins, ends[1]];
  const pill = (n: number, label: string, on: boolean) => (
    <div key={n} style={{ background: on ? (n === 1 ? GRN : n === 2 ? VIO : AMB) : C.card, color: on ? '#fff' : C.muted, borderRadius: 999, padding: '8px 26px', fontSize: 48, fontWeight: 900, boxShadow: '0 4px 14px rgba(30,40,80,0.07)', whiteSpace: 'nowrap' }}>
      {label}
    </div>
  );
  const fade = cur === 13 ? 0.3 : 1;
  return (
    <>
      <Svg>
        <Slots slots={slots} op={fade} />
        {cur === 7 && f >= w(7, 'no block') + 6 && (
          <g opacity={ease(f, w(7, 'no block') + 6, 8)}>
            <path d="M 1015 545 L 905 655" stroke={RED} strokeWidth={10} strokeLinecap="round" />
          </g>
        )}
      </Svg>
      <H t={w(0, 'cases')}>
        <div style={{ position: 'absolute', left: 100, top: 130, display: 'flex', gap: 16 }}>
          {pill(1, 'both ends filled', cur >= 1 && cur <= 5)}
          {pill(2, 'one end empty', cur >= 6 && cur <= 10)}
          {pill(3, 'both ends empty', cur >= 11)}
        </div>
      </H>
      <Tag x={960} y={742} t={w(1, 'the')} out={k(2, 0)} color={C.muted} size={52} center>4 empty chairs in 5 blocks</Tag>
      {/* case 1 */}
      <TS x={800} y={225} steps={[[w(2, 'pick'), T`\binom{5}{2}`], [w(2, 'ten'), T`\binom{5}{2}=10`]]} center out={k(6, 0)} />
      <Tag x={960} y={742} t={w(4, 'five')} out={w(4, 'six') - 10} color={GRN} size={52} center>5 places for the 2</Tag>
      <Tag x={960} y={742} t={w(4, 'six')} out={k(5, 0)} color={VIO} size={52} center>6 ways to pick two others</Tag>
      <TS x={800} y={340} steps={[[w(4, 'five times'), T`5\times 6`], [w(4, 'thirty'), T`5\times 6=30`]]} center out={k(6, 0)} />
      <Tag x={960} y={742} t={w(5, 'five')} out={k(6, 0)} color={GRN} size={52} center>5 places for the 0</Tag>
      <TS x={800} y={425} color={OK} steps={[[w(5, 'ten'), T`10`], [w(5, 'plus'), T`10+30`], [w(5, 'plus five'), T`10+30+5`], [w(5, 'forty five'), T`10+30+5=45`]]} center out={k(6, 0)} />
      {/* case 2 */}
      <Pl x={960} y={742} t={w(6, "that's")} out={k(7, 0)} bg={VIO}>× 2</Pl>
      <Tag x={960} y={742} t={w(7, 'three empty')} out={k(8, 0)} color={C.muted} size={52} center>3 empty chairs inside</Tag>
      <TS x={800} y={225} steps={[[w(8, 'pick'), T`\binom{5}{3}`], [w(8, 'ten'), T`\binom{5}{3}=10`]]} center out={w(10, 'thirty times') - 10} />
      <TS x={800} y={340} steps={[[w(9, 'five times'), T`5\times 4`], [w(9, 'twenty'), T`5\times 4=20`]]} center out={w(10, 'thirty times') - 10} />
      <TS x={800} y={425} steps={[[w(9, 'that\'s'), T`10+20=30`]]} center out={w(10, 'thirty times') - 10} color={OK} />
      <TS x={800} y={240} steps={[[w(10, 'thirty times'), T`30\times 2`], [w(10, 'sixty'), T`30\times 2=60`]]} center out={k(11, 0)} />
      <Tag x={960} y={742} t={w(9, 'five times')} out={k(10, 0)} color={VIO} size={52} center>5 places for the 2, then 4 for the 1</Tag>
      {/* case 3 */}
      <Tag x={960} y={742} t={w(11, 'the inside')} out={k(12, 0)} color={C.muted} size={52} center>2 empty chairs inside</Tag>
      <TS x={800} y={240} steps={[[w(12, 'five'), T`5`], [w(12, 'ten'), T`5+10`], [w(12, 'fifteen'), T`5+10=15`]]} center out={k(13, 0)} />
      <TS x={960} y={250} steps={[[w(13, 'forty'), T`45`], [w(13, 'plus'), T`45+60`], [w(13, 'plus fifteen'), T`45+60+15`], [w(13, 'is'), T`45+60+15=?`], [w(13, 'one hundred'), T`45+60+15=120`]]} center size={96} />
      <Ledger
        lines={[
          { t: w(5, 'forty five'), text: 'Case 1: 45', color: GRN },
          { t: w(10, 'sixty'), text: 'Case 2: 60', color: VIO },
          { t: w(12, 'fifteen'), text: 'Case 3: 15', color: AMB },
        ]}
      />
      <Chips x={474} y={760} starts={range(5).map(() => w(13, 'one hundred'))} green={2} greenAt={w(13, 'one hundred')} />
      <Chime at={lineEnd(scene, 13)} />
    </>
  );
};

// minus scene ---------------------------------------------------------------
const Minus: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const k = (i: number, t = 0) => at(scene, i, t);
  const w = (i: number, p: string, n = 0) => wf(scene, i, p, 0, 0, n);
  const cur = range(11).filter((i) => f >= k(i)).pop() ?? 0;
  let filled: Fr = {};
  let bad: Fr = {};
  let halo: Fr = {};
  const all = range(10).map((j) => j + 1);
  const t4 = w(7, 'the fourth');
  const s4 = f < t4 ? 4 : cur >= 8 ? 0 : stepAt(f, t4, w(7, 'five') - 4, 7);
  const comp = (e: number[]) => all.filter((i) => !e.includes(i));
  if (cur === 1) {
    filled = fillSet(comp([2, 5, 6, 9]), w(1, 'pick'), 3);
    halo = Object.fromEntries([2, 5, 6, 9].map((c) => [c, w(1, 'pick')]));
  }
  if (cur === 2) {
    halo = { 1: w(2, 'first'), 2: w(2, 'first') };
    bad = { 1: w(2, 'both') };
  }
  if (cur === 3) {
    halo = { 1: 0, 2: 0, 5: w(3, 'any'), 8: w(3, 'any') };
    filled = fillSet([3, 4, 6, 7, 9, 10], w(3, 'any'), 3);
    bad = { 1: 0 };
  }
  if (cur === 4) {
    halo = { 9: 0, 10: 0, 3: w(4, 'the'), 6: w(4, 'the') };
    filled = fillSet([1, 2, 4, 5, 7, 8], w(4, 'the'), 3);
    bad = { 10: 0 };
  }
  if (cur === 5) {
    filled = fillSet([3, 4, 5, 6, 7, 8], k(5), 0);
    bad = { 1: w(5, 'both'), 10: w(5, 'both') };
  }
  if (cur >= 6 && cur <= 8) {
    // one inside block has 3; the fourth empty chair sits in block `s4` (row and size boxes show the same case)
    const sizes = [0, 3, 0, 0, 0, 0, 0];
    sizes[s4]++;
    const e = emptiesOf(sizes);
    filled = fillSet(comp(e), -100);
    if (cur >= 7) bad = badOf(e, 10, w(7, 'put') + 10);
  }
  const bp = (n: number) => 1 - ease(f, k(n, 0), 8);
  const slotsOn = cur >= 6 && cur <= 8;
  const sl: Slot[] = range(7).map((i) => ({ lit: i > 0 && i < 6 || cur >= 8 }));
  if (cur === 6 && f >= w(6, 'three or more')) sl[1] = { ...sl[1], v: '3+', col: RED };
  let ctr: React.ReactNode = null;
  if (cur === 7) {
    sl[1] = { ...sl[1], v: 3, col: RED };
    if (f >= t4) sl[s4] = { ...sl[s4], v: s4 === 1 ? 4 : 1, col: RED };
    sl.forEach((_, i) => (sl[i] = { ...sl[i], lit: true }));
    ctr = <>4th empty chair: block {s4 + 1} of 7</>;
  }
  if (cur === 8) {
    sl[0] = { v: 2, col: RED, lit: true };
    sl[1] = { v: 3, col: RED, lit: true };
  }
  const mainSteps: [number, string][] = [
    [w(1, 'ten'), T`\binom{10}{4}`],
    [w(1, 'two hundred ten'), T`\binom{10}{4}=210`],
    [w(5, 'fifty five'), T`210-55`],
    [w(8, 'ninety'), T`210-90`],
    [w(9, 'one hundred twenty'), T`210-90=120`],
  ];
  return (
    <>
      <Svg>
        <Row y={330} s={110} filled={filled} bad={bad} halo={halo} op={cur >= 10 ? 0 : cur >= 9 ? 1 - ease(f, k(9, 0), 10) * 0.7 : 1} />
        {cur === 3 && <Brace x1={RX(3) - 62} x2={RX(10) + 62} y={250} color={VIO} p={ease(f, w(3, 'eight'), 14)} up={false} />}
        {cur === 4 && <Brace x1={RX(1) - 62} x2={RX(8) + 62} y={250} color={VIO} p={ease(f, w(4, 'the'), 14)} up={false} />}
        {slotsOn && <Slots y={600} slots={sl} caps={false} op={ease(f, k(6, 0), 12) * bp(9)} />}
      </Svg>
      <Tag x={960} y={150} t={w(0, 'count every')} out={k(1, 0)} color={C.muted} size={60} center>all ways − bad ways</Tag>
      <Tag x={RX(3) + (RX(10) - RX(3)) / 2} y={175} t={w(3, 'eight')} out={k(4, 0)} color={VIO} size={52} center>8 left</Tag>
      <Tag x={RX(1) + (RX(8) - RX(1)) / 2} y={175} t={w(4, 'the')} out={k(5, 0)} color={VIO} size={52} center>8 left</Tag>
      <Tag x={960} y={175} t={t4} out={k(8, 0)} color={RED} size={52} center>{ctr}</Tag>
      <TS x={960} y={440} steps={[[w(3, 'twenty eight'), T`\binom{8}{2}=28`]]} center out={w(4, 'twenty eight') - 10} />
      <TS x={960} y={440} steps={[[w(4, 'twenty eight'), T`28+28`], [w(4, 'fifty six'), T`28+28=56`]]} center out={w(5, 'take') - 10} />
      <TS x={960} y={440} steps={[[w(5, 'take'), T`56-1`], [w(5, 'fifty five'), T`56-1=55`]]} center out={k(6, 0)} color={RED} />
      <TS x={960} y={435} steps={[[w(7, 'five times'), T`5\times 7`], [w(7, 'thirty five'), T`5\times 7=35`]]} center out={w(8, 'would') - 10} />
      <TS x={960} y={435} steps={[[w(8, 'would'), T`3+2`], [w(8, 'five'), T`3+2=5`]]} center out={w(8, 'fifty five') - 10} />
      <Tag x={1480} y={442} t={w(8, 'take')} out={w(8, 'fifty five') - 10} color={C.muted} size={52} center>we have 4</Tag>
      <TS x={960} y={435} steps={[[w(8, 'fifty five'), T`55+35`], [w(8, 'ninety'), T`55+35=90`]]} center out={w(9, 'more') - 10} />
      <TS x={960} y={690} steps={mainSteps} center size={72} out={k(10, 0)} color={OK} />
      <H t={w(9, 'more')} out={k(10, 0)}>
        {[[520, 'follow', '120', OK], [1400, 'break', '90', RED]].map(([x, l, n, col]) => (
          <div key={String(l)} style={{ position: 'absolute', left: Number(x) - 290, top: 540, width: 580, height: 130, background: C.card, border: `6px solid ${col}`, borderRadius: 30, display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 26, boxShadow: '0 8px 30px rgba(30,40,80,0.1)' }}>
            <span style={{ fontSize: 64, fontWeight: 900, color: String(col) }}>{l}</span>
            <span style={{ fontSize: 80, fontWeight: 900, color: INK }}>{n}</span>
          </div>
        ))}
      </H>
      <Chime at={w(9, 'again') + 10} vol={0.16} />
      {cur === 10 && (
        <H t={k(10, 0.05)}>
          <div style={{ position: 'absolute', left: 260, top: 450, width: 1400, background: C.card, borderRadius: 36, padding: '36px 50px', textAlign: 'center', fontSize: 64, fontWeight: 900, lineHeight: 1.3, boxShadow: '0 8px 30px rgba(30,40,80,0.1)', border: `6px solid ${GRN}` }}>
            Few ways to break the rule?
            <br />
            <span style={{ color: GRN }}>Count all, take away the bad.</span>
          </div>
        </H>
      )}
    </>
  );
};

// traps scene ---------------------------------------------------------------
const TrapCard: React.FC<{ x: number; t: number; letter: string; value: string; children: React.ReactNode }> = ({ x, t, letter, value, children }) => {
  const f = useCurrentFrame();
  const p = ease(f, t, 14);
  return (
    <div style={{ position: 'absolute', left: x, top: 150, width: 430, height: 550, opacity: p, transform: `translateY(${(1 - p) * 30}px)`, background: C.card, borderRadius: 30, overflow: 'hidden', boxShadow: '0 8px 30px rgba(30,40,80,0.1)' }}>
      <div style={{ background: RED, color: '#fff', padding: '12px 30px', display: 'flex', alignItems: 'baseline', gap: 16 }}>
        <span style={{ fontSize: 48, fontWeight: 800 }}>{letter}</span>
        <span style={{ fontSize: 80, fontWeight: 900 }}>{value}</span>
      </div>
      <div style={{ padding: '20px 24px', fontSize: 48, fontWeight: 800, lineHeight: 1.25 }}>{children}</div>
    </div>
  );
};
const Traps: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const w = (i: number, p: string, n = 0) => wf(scene, i, p, 0, 0, n);
  const xs = [70, 518, 966, 1414];
  const ta = w(0, 'choice a');
  const tc = w(0, 'side');
  const strike = ease(f, w(1, 'only'), 12);
  const redp = ease(f, w(2, 'its'), 12);
  const skip = ease(f, w(3, 'skips'), 12);
  return (
    <>
      <TrapCard x={xs[0]} t={ta} letter="A" value="35">
        <div>empties may touch</div>
        <svg width={382} height={110} viewBox="0 0 382 110" style={{ marginTop: 14, opacity: ease(f, tc, 10) }}>
          {['filled', 'empty', 'empty', 'filled'].map((kd, i) => (
            <ChairG key={i} x={48 + i * 95} y={55} s={78} kind={kd as Kind} />
          ))}
        </svg>
        <div style={{ color: OK, opacity: ease(f, tc + 10, 10) }}>legal ✓</div>
      </TrapCard>
      <TrapCard x={xs[1]} t={w(1, 'choice b')} letter="B" value="45">
        <div style={{ fontSize: 52, whiteSpace: 'nowrap' }}>
          45 <span style={{ color: C.muted, border: `4px dashed ${C.muted}`, borderRadius: 16, padding: '0 8px', opacity: 0.4 + 0.6 * strike }}>+ 60 + 15</span>
        </div>
        <div style={{ color: RED, marginTop: 24, opacity: strike }}>only case 1</div>
      </TrapCard>
      <TrapCard x={xs[2]} t={w(2, 'choice d')} letter="D" value="161">
        <div>end block of 2</div>
        <svg width={382} height={130} viewBox="0 0 382 130" style={{ marginTop: 14, opacity: ease(f, w(2, 'lets'), 10) }}>
          <ChairG x={65} y={65} s={96} kind={redp > 0.5 ? 'bad' : 'empty'} />
          <ChairG x={187} y={65} s={96} />
          <ChairG x={309} y={65} s={96} kind="filled" />
        </svg>
        <div style={{ color: RED, opacity: redp }}>no filled neighbor</div>
      </TrapCard>
      <TrapCard x={xs[3]} t={w(3, 'choice e')} letter="E" value="210">
        <Tex tex={T`\binom{10}{6}=210`} size={56} />
        <div style={{ color: RED, marginTop: 24, opacity: skip }}>rule skipped</div>
      </TrapCard>
      <Pl x={960} y={738} t={ta} bg={OK} size={50}>C · 120 ✓</Pl>
    </>
  );
};

// variant -------------------------------------------------------------------
const VX = (i: number) => 435 + 150 * (i - 1);
const VCARD = (y: number, x = 960, wd = 1400) => (
  <div style={{ position: 'absolute', left: x - wd / 2, top: y, width: wd, background: C.card, borderRadius: 32, padding: '30px 44px', fontSize: 56, fontWeight: 700, lineHeight: 1.4, textAlign: 'center', boxShadow: '0 8px 30px rgba(30,40,80,0.09)' }}>
    <span style={{ color: VIO }}>8 chairs</span> in a row, <span style={{ color: GRN }}>fill 5</span>. Every empty chair is next to a filled chair. How many ways?
  </div>
);
const Variant: SceneComponent = ({ scene }) => {
  const w = (i: number, p: string) => wf(scene, i, p);
  return (
    <>
      <Svg>
        <Row n={8} x0={435} y={330} s={110} />
      </Svg>
      <Tag x={960} y={190} t={w(0, 'eight')} size={56} color={VIO} center>8 chairs, fill 5</Tag>
      <H t={w(0, 'choose')}>{VCARD(520)}</H>
    </>
  );
};
const Pause2: SceneComponent = ({ scene }) => (
  <>
    <Svg>
      <Row n={8} x0={435} y={190} s={80} />
    </Svg>
    <div style={{ position: 'absolute', left: 0, top: 0 }}>{VCARD(330, 600, 1000)}</div>
    <Countdown scene={scene} seconds={5} x={1560} y={600} tick={TICK} />
  </>
);

const VAnswer: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const k = (i: number, t = 0) => at(scene, i, t);
  const w = (i: number, p: string, n = 0) => wf(scene, i, p, 0, 0, n);
  const cur = range(5).filter((i) => f >= k(i)).pop() ?? 0;
  let filled: Fr = {};
  let bad: Fr = {};
  let halo: Fr = {};
  const bs = stepAt(f, w(3, 'one'), w(3, 'that\'s'), 4);
  if (cur === 1) {
    const s = 3 + stepAt(f, w(1, 'third'), w(1, 'six'), 6);
    halo = { 1: 0, 2: 0, [s]: w(1, 'third') };
    bad = { 1: w(1, 'first') + 6 };
  }
  if (cur === 2) {
    halo = { 7: 0, 8: 0, 3: 0 };
    bad = { 8: 0 };
  }
  if (cur === 3) {
    const e = emptiesOf(range(6).map((i) => (i === bs + 1 ? 3 : 0)));
    filled = fillSet(range(8).map((j) => j + 1).filter((i) => !e.includes(i)), k(3, 0), 0);
    bad = badOf(e, 8, w(3, 'all') + 10);
  }
  const bx = [585, 835, 1085, 1335];
  const ansAt = w(4, 'forty');
  return (
    <>
      <Svg>
        <Row n={8} x0={435} y={330} s={110} filled={filled} bad={bad} halo={halo} />
        {cur === 3 && (
          <g opacity={ease(f, w(3, 'inside'), 10)}>
            {bx.map((x, i) => (
              <g key={i}>
                <rect x={x - 75} y={520} width={150} height={120} rx={24} fill="#fff" stroke={VIO} strokeWidth={6} />
                {i === bs && <text x={x} y={602} textAnchor="middle" fontSize={64} fontWeight={900} fill={RED}>3</text>}
              </g>
            ))}
          </g>
        )}
      </Svg>
      <Tag x={960} y={175} t={w(0, 'three')} out={k(1, 0)} color={C.muted} size={52} center>3 empty chairs</Tag>
      <Tag x={960} y={445} t={w(1, 'third')} out={k(2, 0)} color={RED} size={52} center>third empty chair: {stepAt(f, w(1, 'third'), w(1, 'six'), 6) + 1} of 6</Tag>
      <TS x={960} y={445} steps={[[w(2, 'six'), T`6+6`], [w(2, 'twelve'), T`6+6=12`]]} center out={k(3, 0)} />
      <TS x={960} y={535} steps={[[w(2, 'would'), T`2+2`], [w(2, 'four'), T`2+2=4`]]} center out={k(3, 0)} />
      <Tag x={1450} y={540} t={w(2, 'take')} out={k(3, 0)} color={C.muted} size={52} center>we have 3</Tag>
      <Tag x={960} y={435} t={w(3, 'inside')} out={k(4, 0)} color={VIO} size={52} center>{`inside block ${bs + 1} of 4`}</Tag>
      <TS x={960} y={500} steps={[[w(4, 'twelve'), T`12+4`], [w(4, 'sixteen'), T`12+4=16`]]} center size={72} color={RED} />
      <TS
        x={960}
        y={690}
        steps={[
          [w(0, 'eight choose'), T`\binom{8}{3}`],
          [w(0, 'fifty six'), T`\binom{8}{3}=56`],
          [w(4, 'fifty six'), T`56-16`],
          [w(4, 'forty'), T`56-16=40`],
        ]}
        center
        size={72}
      />
      <Answer x={1740} y={560} value="40" start={ansAt} chime={CHIME} />
    </>
  );
};

// recap ---------------------------------------------------------------------
const Recap: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const w = (i: number, p: string, n = 0) => wf(scene, i, p, 0, 0, n);
  const tile = (x: number, label: string, tex: string, col: string, t: number) => {
    const p = ease(f, t, 14);
    return (
      <div style={{ position: 'absolute', left: x, top: 290, width: 600, height: 190, opacity: p, transform: `translateY(${(1 - p) * 24}px)`, background: C.card, borderRadius: 30, border: `6px solid ${col}`, boxShadow: '0 8px 30px rgba(30,40,80,0.1)', textAlign: 'center' }}>
        <div style={{ fontSize: 48, fontWeight: 900, color: col, marginTop: 14 }}>{label}</div>
        <div style={{ marginTop: 6 }}>
          <Tex tex={tex} size={64} />
        </div>
      </div>
    );
  };
  return (
    <>
      <Svg>
        <Slots slots={[]} op={ease(f, 0, 12)} />
      </Svg>
      <Tag x={960} y={190} t={w(0, 'turn')} color={VIO} size={56} center>seating rule → block limits</Tag>
      {tile(250, 'cases', T`45+60+15`, GRN, w(1, 'by cases'))}
      {tile(1070, 'take away', T`210-90`, VIO, w(1, 'or count'))}
      <SignOff start={at(scene, 2, 0.1)} text="You have got this!" />
    </>
  );
};

const SCENES: Record<string, SceneComponent> = {
  intro: Intro,
  question: Question,
  asked: Asked,
  try1: Pause1,
  blocks: Blocks,
  cases: Cases,
  minus: Minus,
  traps: Traps,
  variant: Variant,
  try2: Pause2,
  'variant-answer': VAnswer,
  recap: Recap,
};

export const Video: React.FC<{ timeline: Timeline | null }> = ({ timeline }) =>
  timeline ? <Explainer timeline={timeline} scenes={SCENES} badge="AMC 10-style · Level 4" /> : null;

// YouTube thumbnail (`<slug>-thumb`): the bad row from `asked` drawn plain. No answer, no choices, no red.
const THUMB_FILLED = [3, 4, 6, 7, 8, 10];
export const Thumb: React.FC = () => {
  return (
    <ThumbFrame chip="AMC 10 Practice" lines={['Any', 'Lonely', <span key="c" style={{ color: RED }}>Seats?</span>]}>
      <svg width={660} height={360} viewBox="0 0 660 360">
        {range(10).map((j) => {
          const i = j + 1;
          return <ChairG key={i} x={33 + 66 * j} y={180} s={56} kind={THUMB_FILLED.includes(i) ? 'filled' : 'empty'} />;
        })}
      </svg>
    </ThumbFrame>
  );
};

export type { Scene };
