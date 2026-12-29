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

export const SLUG = '2026-12-24-four-primes-in-a-row';
const CHIME = staticFile(`${SLUG}/sfx/fs-541985.mp3`); // Freesound CC0, see sfx/FREESOUND-CREDITS.md
const TICK = staticFile(`${SLUG}/sfx/fs-668355.mp3`);

const T = String.raw;
const INF = 1e9;
const GRN = C.primary; // odd
const VIO = C.violet; // even
const OK = C.green;
const RED = C.red;
const BLU = C.blue; // the window
const AMB = C.amber; // leftovers
const INK = C.ink;
const LINE = '#cfd4e2';

type Words = Record<string, [string, number][]>;
const WS = (s: Scene, i: number): [string, number][] =>
  (WORDS as unknown as Words)[`${s.id}:${i}`].flatMap(([w, f]) => w.split('-').map((p): [string, number] => [p, f]));

/** Scene-relative frame of a spoken phrase in line i (word timing, words.json). */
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

const W = (t: string) => <span>{t}</span>;

// ---------- building blocks ----------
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
        <span key={i} style={{ display: 'inline-block', opacity: ease(f, s, 8), transform: `translateY(${(1 - ease(f, s, 10)) * 14}px)`, fontSize: Math.max(48, size * 0.78), fontWeight: 800, color: i === parts.length - 1 && lastColor ? lastColor : color }}>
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
    <div style={{ position: 'absolute', left: x, top: y, width: w, transform: `translateX(${center ? '-50%' : '0'}) translateY(${(1 - ease(f, start, 10)) * 12}px)`, whiteSpace: w ? 'normal' : 'nowrap', lineHeight: 1.2, fontSize: Math.max(48, size), fontWeight: weight, color, opacity: ease(f, start, 10) * (1 - ease(f, end - 7, 7)) }}>{children}</div>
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

const Badge: React.FC<{ x: number; y: number; value: string; start: number; size?: number }> = ({ x, y, value, start, size = 240 }) => {
  const f = useCurrentFrame();
  if (f < start) return null;
  const s = pop(f, start);
  return (
    <div style={{ position: 'absolute', left: x - size / 2, top: y - size / 2, width: size, height: size, borderRadius: '50%', background: OK, color: '#fff', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: size * 0.5, fontWeight: 900, transform: `scale(${s})`, boxShadow: '0 16px 40px rgba(33, 196, 93, 0.35)' }}>
      {value}
    </div>
  );
};
const Chime: React.FC<{ start: number }> = ({ start }) => (
  <Sequence from={start} durationInFrames={60} layout="none">
    <Audio src={CHIME} volume={0.3} />
  </Sequence>
);

// ---------- the prime strip and its window ----------
const PRIMES = [2, 3, 5, 7, 11, 13, 17, 19, 23, 29, 31, 37, 41, 43, 47, 53, 59, 61, 67, 71, 73, 79, 83, 89, 97];
const SHOWN = 12, X0 = 100, STEP = 140, TILE = 96;
const clamp01 = (v: number) => Math.max(0, Math.min(1, v));
/** Window position (index of its first tile): `p0`, then an eased move to each [frame, index, duration]. */
const pos = (f: number, p0: number, moves: [number, number, number?][]) => {
  let p = p0;
  for (const [t, to, d = 22] of moves) p += (to - p) * ease(f, t, d);
  return p;
};

const Strip: React.FC<{
  y?: number; p?: number; n?: number; winAt?: number; plusAt?: number; evenAt?: number; oddAt?: number; scroll?: number; dotsPulse?: number;
  pulses?: [number, number][]; tag?: string; tagAt?: number;
}> = ({ y = 150, p, n = 4, winAt = -99, plusAt = -99, evenAt = INF, oddAt = INF, scroll = 0, dotsPulse = INF, pulses = [], tag, tagAt = -99 }) => {
  const f = useCurrentFrame();
  const cx = (i: number) => X0 + (i - scroll + 0.5) * STEP;
  const wo = p === undefined ? 0 : ease(f, winAt, 10) * clamp01(p - scroll + 1);
  const bump = (t: number) => (f >= t && f < t + 26 ? Math.sin((Math.PI * (f - t)) / 26) : 0);
  return (
    <>
      {PRIMES.map((v, i) => {
        const vis = clamp01(Math.min(i - scroll + 1, (SHOWN - 0.75 - (i - scroll)) * 5));
        if (vis <= 0) return null;
        const k = i === 0 ? ease(f, evenAt, 10) : ease(f, oddAt, 10);
        const pv = Math.max(0, ...pulses.filter(([c]) => c === i).map(([, t]) => bump(t)));
        const hot = pv > 0.01;
        const col = k > 0.5 ? (i === 0 ? VIO : GRN) : LINE;
        return (
          <div key={v} style={{ position: 'absolute', left: cx(i) - TILE / 2, top: y, width: TILE, height: TILE, boxSizing: 'border-box', borderRadius: 20, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 56, fontWeight: 900, color: INK, opacity: vis,
            background: k > 0.5 ? (i === 0 ? 'rgba(123,97,255,0.18)' : 'rgba(12,194,129,0.16)') : '#fff', border: `6px solid ${hot ? AMB : col}`, transform: `scale(${1 + 0.16 * pv})`, boxShadow: '0 3px 8px rgba(30,40,80,0.08)' }}>{v}</div>
        );
      })}
      <div style={{ position: 'absolute', left: X0 + SHOWN * STEP + 8, top: y, height: TILE, display: 'flex', alignItems: 'center', fontSize: 80, fontWeight: 900, lineHeight: 1, color: INK, transform: `scale(${1 + 0.4 * bump(dotsPulse)})` }}>…</div>
      {p !== undefined && wo > 0 && (
        <div style={{ opacity: wo }}>
          <div style={{ position: 'absolute', left: X0 + (p - scroll) * STEP + 5, top: y - 18, width: n * STEP - 10, height: TILE + 36, boxSizing: 'border-box', border: `9px solid ${BLU}`, borderRadius: 32 }} />
          {PRIMES.map((_, i) => {
            const o = clamp01(Math.min(i - p, p + n - i)) * ease(f, plusAt, 8);
            return o > 0 && <div key={i} style={{ position: 'absolute', left: cx(i) - STEP / 2 - 30, width: 60, top: y, height: TILE, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 50, fontWeight: 900, color: BLU, opacity: o }}>+</div>;
          })}
          {tag && <div style={{ position: 'absolute', left: X0 + (p - scroll + n / 2) * STEP, top: y + TILE + 28, transform: 'translateX(-50%)', whiteSpace: 'nowrap', fontSize: 54, fontWeight: 900, color: BLU, opacity: ease(f, tagAt, 8) }}>{tag}</div>}
        </div>
      )}
    </>
  );
};

/** A number box (a sum) with an optional word under it. */
const Box: React.FC<{ x: number; y: number; v: string; start: number; color: string; sub?: string; subAt?: number; dimAt?: number; end?: number }> = ({ x, y, v, start, color, sub, subAt = INF, dimAt = INF, end = INF }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  const o = (1 - 0.6 * ease(f, dimAt, 12)) * (1 - ease(f, end - 7, 7));
  return (
    <div style={{ opacity: o }}>
      <div style={{ position: 'absolute', left: x - 80, top: y, width: 160, height: 104, boxSizing: 'border-box', borderRadius: 24, border: `7px solid ${color}`, background: '#fff', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: v.length > 3 ? 50 : 64, fontWeight: 900, transform: `scale(${Math.min(1.08, pop(f, start))})` }}>{v}</div>
      {sub && <Label x={x} y={y + 108} start={subAt} size={50} color={color} weight={900}>{sub}</Label>}
    </div>
  );
};

// ---------- question card and choices ----------
const QCard: React.FC<{ x?: number; y: number; w: number; sz: number; m1?: number; m2?: number; m3?: number }> = ({ x = 60, y, w, sz, m1 = INF, m2 = INF, m3 = INF }) => (
  <div style={{ position: 'absolute', left: x, top: y, width: w, boxSizing: 'border-box', background: C.card, borderRadius: 28, padding: '16px 44px', boxShadow: '0 6px 24px rgba(30,40,80,0.08)', fontSize: sz, fontWeight: 600, lineHeight: 1.4 }}>
    Anna picks <Mark on={m1}>four primes in a row</Mark> from the list 2, 3, 5, 7, 11, 13, … and adds them. She can <Mark on={m2}>start anywhere</Mark> in the list. <Mark on={m3}>How many of the possible sums are prime?</Mark>
  </div>
);
const ChoiceRow: React.FC<{ x: number; y: number; size: number; pulses?: number[]; greenAt?: number }> = ({ x, y, size, pulses = [], greenAt = INF }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x, top: y, display: 'flex', gap: 28, whiteSpace: 'nowrap' }}>
      {[0, 1, 2, 3, 4].map((v, i) => {
        const t = pulses[i] ?? INF;
        const p = f >= t && f < t + 26 ? Math.sin((Math.PI * (f - t)) / 26) : 0;
        const green = i === 1 && f >= greenAt;
        return (
          <div key={i} style={{ background: green ? OK : C.card, color: green ? '#fff' : INK, border: `4px solid ${green ? OK : p > 0.01 ? VIO : 'transparent'}`, borderRadius: 18, padding: '8px 32px', fontSize: size, fontWeight: 800, boxShadow: '0 4px 14px rgba(30,40,80,0.08)', transform: `scale(${(1 + 0.1 * p) * (green ? Math.min(1.12, pop(f, greenAt)) : 1)})` }}>
            <span style={{ color: green ? '#fff' : VIO, marginRight: 16 }}>{'ABCDE'[i]}</span>{v}{green ? ' ✓' : ''}
          </div>
        );
      })}
    </div>
  );
};

// ---------- scenes ----------
const Intro: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const often = wf(scene, 0, 'how often');
  const p = pos(f, 2, [[often, 4, 16], [often + 18, 1, 18], [often + 38, 2, 14]]);
  return (
    <>
      <Strip y={330} p={p} winAt={wf(scene, 0, 'four')} plusAt={wf(scene, 0, 'adds')} tag="sum = ?" tagAt={wf(scene, 0, 'primes')} />
      <Label x={960} y={600} start={wf(scene, 0, 'total')} size={110} weight={900} color={RED}>prime?</Label>
    </>
  );
};

const Question: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const list = sq(scene, 1, 'two three five seven eleven thirteen', 'list');
  const any = wf(scene, 2, 'start anywhere');
  const p = pos(f, 2, [[any - 6, 6, 26], [any + 24, 1, 30], [any + 60, 2, 20]]);
  return (
    <>
      <Strip p={p} winAt={wf(scene, 1, 'four primes')} plusAt={wf(scene, 2, 'adds')} tag="sum = ?" tagAt={wf(scene, 2, 'up')} pulses={list.map((t, i): [number, number] => [i, t])} dotsPulse={wf(scene, 1, 'so on')} />
      <QCard y={360} w={1800} sz={52} m1={wf(scene, 1, 'four primes')} m2={any} m3={wf(scene, 3, 'how many')} />
      <ChoiceRow x={488} y={680} size={60} pulses={sq(scene, 4, 'zero one two three four')} />
    </>
  );
};

const Asked: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L = [0, 1, 2].map((i) => at(scene, i));
  const nums = sq(scene, 0, 'five seven eleven thirteen', 'gets');
  const scroll = 13 * ease(f, wf(scene, 2, 'list'), 190);
  return (
    <>
      <Strip p={2} scroll={scroll} pulses={nums.map((t, i): [number, number] => [i + 2, t])} />
      <QCard y={296} w={1800} sz={48} />
      <ChoiceRow x={508} y={564} size={54} />
      <Chip x={960} y={704} center start={wf(scene, 0, 'means')} end={L[1]} color={BLU} size={54}>in a row = no skipping</Chip>
      <EqSplit x={960} y={712} center end={L[2]} parts={[[W('Prime:'), wf(scene, 1, 'prime')], [W('a whole number above 1'), wf(scene, 1, 'whole')], [W('that only 1 and itself divide'), wf(scene, 1, 'only')]]} size={66} />
      <Chip x={420} y={704} start={wf(scene, 2, 'never')} color={INK} soft size={54}>never ends</Chip>
      <Chip x={900} y={704} start={wf(scene, 2, 'we need')} color={BLU} size={54}>we need a reason</Chip>
    </>
  );
};

const Pause: SceneComponent = ({ scene }) => (
  <>
    <Strip p={2} />
    <QCard y={310} w={1250} sz={50} />
    <ChoiceRow x={60} y={690} size={54} />
    <Countdown scene={scene} seconds={5} x={1600} y={580} tick={TICK} />
  </>
);

const PairBox: React.FC<{ x: number; y: number; w: number; h: number; color?: string; o?: number }> = ({ x, y, w, h, color = LINE, o = 1 }) => (
  <rect x={x - w / 2} y={y - h / 2} width={w} height={h} rx={Math.min(w, h) / 2} fill="#fff" stroke={color} strokeWidth={5} opacity={o} />
);
const Svg: React.FC<{ children: React.ReactNode }> = ({ children }) => (
  <svg style={{ position: 'absolute', left: 0, top: 0 }} width={1920} height={1080}>{children}</svg>
);

/** 5 and 7 as pairs plus one leftover; 7 slides over and the two leftovers share a column. */
const TwoOdds: React.FC<{ scene: Scene; end: number }> = ({ scene, end }) => {
  const f = useCurrentFrame();
  const a0 = wf(scene, 3, 'pairs'), lo = wf(scene, 3, 'one left'), b0 = wf(scene, 3, 'two odds'), join = wf(scene, 3, 'the leftovers');
  const S = 80, Y1 = 455, Y2 = 535, AX = 760;
  const m = ease(f, join, 24);
  const bx = AX + 2 * S + 260 * (1 - m); // the column of the 7's leftover
  const col = (x: number, o: number, k: string) => (
    <g key={k} opacity={o}><PairBox x={x} y={(Y1 + Y2) / 2} w={72} h={156} />{[Y1, Y2].map((y) => <circle key={y} cx={x} cy={y} r={28} fill={GRN} />)}</g>
  );
  const left = f >= lo ? AMB : GRN;
  return (
    <Win from={at(scene, 3)} to={end}>
      <Svg>
        <PairBox x={AX + 2 * S} y={(Y1 + Y2) / 2} w={72} h={156} color={AMB} o={ease(f, join + 22, 8)} />
        {[0, 1].map((i) => col(AX + i * S, ease(f, a0 - 20 + i * 5, 8), `a${i}`))}
        <circle cx={AX + 2 * S} cy={Y1} r={28} fill={left} opacity={ease(f, a0 - 10, 8)} />
        <circle cx={bx} cy={Y2} r={28} fill={AMB} opacity={ease(f, b0, 8)} />
        {[1, 2, 3].map((i) => col(bx + i * S, ease(f, b0 + i * 4, 8), `b${i}`))}
      </Svg>
      <Label x={AX + S} y={344} start={a0 - 20} size={64} weight={900}>5</Label>
      <div style={{ position: 'absolute', left: bx + 1.5 * S, top: 344, transform: 'translateX(-50%)', fontSize: 64, lineHeight: 1.2, fontWeight: 900, opacity: ease(f, b0, 8) }}>7</div>
      <Label x={AX + 2 * S} y={640} start={lo} end={join} size={52} color={AMB}>1 left over</Label>
    </Win>
  );
};

/** 5, 7, 11, 13 as pairs plus one leftover each; the four leftovers drop down into two pairs. */
const FourOdds: React.FC<{ scene: Scene }> = ({ scene }) => {
  const f = useCurrentFrame();
  const from = at(scene, 4) + 10, lo = wf(scene, 4, 'four leftovers'), mv = wf(scene, 4, 'they make');
  const S = 50, Y1 = 448, Y2 = 496;
  const my = ease(f, mv, 14), mx = ease(f, mv + 12, 16);
  let x = 340;
  const groups = [5, 7, 11, 13].map((v) => {
    const n = (v - 1) / 2, x0 = x;
    x += (n + 1) * S + 90;
    return { v, n, x0 };
  });
  const tx = [790, 842, 1010, 1062], TY = 618;
  return (
    <Win from={from} to={INF}>
      <Svg>
        {[816, 1036].map((c) => <PairBox key={c} x={c} y={TY} w={116} h={62} color={AMB} o={ease(f, mv + 27, 8)} />)}
        {groups.map(({ v, n, x0 }, g) => {
          const lx = x0 + n * S;
          return (
            <g key={v}>
              {Array.from({ length: n }, (_, i) => (
                <g key={i}><PairBox x={x0 + i * S} y={(Y1 + Y2) / 2} w={46} h={98} />{[Y1, Y2].map((y) => <circle key={y} cx={x0 + i * S} cy={y} r={17} fill={GRN} />)}</g>
              ))}
              <circle cx={lx + (tx[g] - lx) * mx} cy={Y1 + (TY - Y1) * my} r={19} fill={f >= lo ? AMB : GRN} />
            </g>
          );
        })}
      </Svg>
      {groups.map(({ v, n, x0 }) => <Label key={v} x={x0 + (n * S) / 2} y={354} start={from} size={56} weight={900}>{v}</Label>)}
      <Label x={1130} y={586} center={false} start={mv + 26} size={52} color={AMB} weight={900}>2 more pairs</Label>
      <Chip x={430} y={706} start={wf(scene, 4, 'even')} color={VIO} size={56}>even sum</Chip>
      <Chip x={790} y={706} start={wf(scene, 5, 'bigger')} color={INK} soft size={56}>bigger than 2</Chip>
      <Chip x={1240} y={706} start={wf(scene, 5, "can't")} color={RED} size={56}>not prime</Chip>
    </Win>
  );
};

const SolOdd: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L = [0, 1, 2, 3, 4].map((i) => at(scene, i));
  const share = wf(scene, 0, 'share'), two = wf(scene, 0, 'two');
  const by2 = wf(scene, 1, 'divided'), notP = wf(scene, 1, "isn't");
  const dont = wf(scene, 2, "doesn't", 0, 4);
  const p = pos(f, 5, [[dont, 1, 30], [wf(scene, 2, 'all four'), 2, 20]]);
  return (
    <>
      <Strip p={p} winAt={L[2]} evenAt={two} oddAt={wf(scene, 0, 'only')} tag="all odd" tagAt={wf(scene, 2, 'odd')} pulses={[[0, two], ...PRIMES.slice(0, SHOWN).map((_, i): [number, number] => [i, share + i * 2])]} />
      <Label x={X0 + STEP / 2} y={272} start={wf(scene, 0, 'even')} size={50} color={VIO} weight={900}>even</Label>
      <Label x={960} y={460} start={wf(scene, 0, 'what do')} end={two} size={72}>What do the primes share?</Label>
      <Label x={960} y={460} start={two} end={L[1]} size={72} color={VIO} weight={900}>2 is the only even prime</Label>
      <Win from={L[1]} to={dont}>
        {[4, 6, 8, 10].map((v, i) => {
          const x = 510 + i * 300, s = wf(scene, 1, 'bigger') + i * 5;
          return (
            <div key={v}>
              <Box x={x} y={400} v={String(v)} start={s} color={VIO} />
              <EqSplit x={x} y={530} center parts={[[T`2 \times ${v / 2}`, by2 + i * 5]]} size={62} color={VIO} />
            </div>
          );
        })}
        <Chip x={960} y={680} center start={notP} color={RED} size={56}>not prime</Chip>
      </Win>
      <Win from={L[2]} to={L[3]}>
        <Chip x={960} y={390} center start={dont} color={INK} soft size={56}>start is not 2</Chip>
        <EqSplit x={960} y={540} center parts={[[W('all 4 are'), wf(scene, 2, 'all four')], [W('odd'), wf(scene, 2, 'odd')]]} size={104} lastColor={GRN} />
      </Win>
      <TwoOdds scene={scene} end={L[4] + 10} />
      <Chip x={960} y={702} center start={wf(scene, 3, 'even')} end={wf(scene, 4, 'even')} color={VIO} size={56}>odd + odd = even</Chip>
      <FourOdds scene={scene} />
    </>
  );
};

const SolTwo: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L = [0, 1, 2, 3, 4].map((i) => at(scene, i));
  const st = wf(scene, 0, 'start at two');
  const p = pos(f, 2, [[st - 14, 0, 26]]);
  const e = sq(scene, 0, 'two three five seven seventeen', 'at two');
  const one = wf(scene, 4, 'one');
  return (
    <>
      <Confetti x={1230} y={540} start={one} seed={17} />
      <Strip p={p} evenAt={-99} oddAt={-99} pulses={[0, 1, 2, 3].map((i): [number, number] => [i, e[i]])} />
      <EqSplit x={770} y={310} center parts={[[T`2`, e[0]], [T`{}+\,3`, e[1]], [T`{}+\,5`, e[2]], [T`{}+\,7`, e[3]], [T`{}=\,17`, e[4]]]} size={92} />
      <Chip x={1330} y={318} start={wf(scene, 2, 'prime')} color={OK} size={56}>17 is prime ✓</Chip>
      <Chip x={960} y={640} center start={0} end={L[1]} color={RED} soft size={52}>any other start: even, not prime</Chip>
      <Win from={L[1]} to={L[3]}>
        <Label x={960} y={454} start={wf(scene, 1, 'prime')} end={wf(scene, 2, 'prime')} size={60} color={BLU} weight={900}>Is 17 prime?</Label>
        <EqSplit x={130} y={560} parts={[[T`17 = 2 \times 8 + 1`, wf(scene, 1, 'two')], [<span key="n" style={{ color: RED, paddingLeft: 26 }}>1 left over</span>, wf(scene, 1, "doesn't")]]} size={66} />
        <EqSplit x={1010} y={560} parts={[[T`17 = 3 \times 5 + 2`, wf(scene, 1, 'three')], [<span key="n" style={{ color: RED, paddingLeft: 26 }}>2 left over</span>, wf(scene, 1, "doesn't", 0, 0, 1)]]} size={66} />
        <EqSplit x={960} y={700} center parts={[[T`5 \times 5 = 25`, wf(scene, 2, 'five times')], [T`{}>\,17`, wf(scene, 2, 'past')]]} size={66} />
      </Win>
      <Win from={L[3]} to={INF}>
        <Label x={860} y={490} start={L[3]} size={80} weight={900}>prime sums:</Label>
        <Label x={1230} y={450} start={L[3]} end={one} size={130} weight={900} color={BLU}>?</Label>
        <Badge x={1230} y={540} value="1" start={one} size={190} />
        <ChoiceRow x={460} y={700} size={60} greenAt={wf(scene, 4, 'choice b')} />
      </Win>
      <Chime start={lineEnd(scene, 4)} />
    </>
  );
};

const SUMS = ['17', '26', '36', 'even', 'even'], GAPS = ['+9', '+10', '+even', '+even'];
const Sol2: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L = [0, 1, 2, 3, 4, 5, 6].map((i) => at(scene, i));
  const s0 = wf(scene, 0, 'slide');
  const out = [wf(scene, 2, 'two leaves', 1), wf(scene, 3, 'three leaves', 1), wf(scene, 4, 'leaves')];
  const p = pos(f, 0, [[s0, 3, 60], [s0 + 66, 0, 34], [out[0], 1, 34], [out[1], 2, 36], [out[2], 3, 50], [wf(scene, 5, 'stays'), 4, 34]]);
  const sumAt = [wf(scene, 1, 'seventeen'), wf(scene, 2, 'twenty-six'), wf(scene, 3, 'thirty-six'), wf(scene, 5, 'stays even', 1), wf(scene, 5, 'only grow')];
  const gapAt = [wf(scene, 2, 'nine'), wf(scene, 3, 'ten'), wf(scene, 4, 'even number'), wf(scene, 5, 'the sums')];
  const evAt = [INF, wf(scene, 2, 'even'), wf(scene, 3, 'even'), INF, INF];
  const only = wf(scene, 5, 'so seventeen');
  const bx = (i: number) => 240 + i * 360;
  const nums = sq(scene, 1, 'two three five seven');
  return (
    <>
      <Strip p={p} winAt={wf(scene, 0, 'window') - 12} evenAt={-99} oddAt={-99}
        pulses={[...nums.map((t, i): [number, number] => [i, t]), [0, wf(scene, 2, 'two leaves')], [4, wf(scene, 2, 'eleven')], [1, wf(scene, 3, 'three leaves')], [5, wf(scene, 3, 'thirteen')], [2, wf(scene, 4, 'odd prime')], [6, wf(scene, 4, 'odd prime', 0, 0, 1)]]} />
      <EqSplit x={960} y={306} center end={L[3]} parts={[[W('2 out,'), wf(scene, 2, 'two leaves')], [W('11 in:'), wf(scene, 2, 'eleven')], [W('up 9'), wf(scene, 2, 'nine')]]} size={78} lastColor={BLU} />
      <EqSplit x={960} y={306} center end={L[4]} parts={[[W('3 out,'), wf(scene, 3, 'three leaves')], [W('13 in:'), wf(scene, 3, 'thirteen')], [W('up 10'), wf(scene, 3, 'ten')]]} size={78} lastColor={BLU} />
      <EqSplit x={960} y={306} center end={L[6]} parts={[[W('odd out,'), wf(scene, 4, 'odd prime')], [W('odd in:'), wf(scene, 4, 'odd prime', 0, 0, 1)], [W('even change'), wf(scene, 4, 'even number')]]} size={78} lastColor={VIO} />
      {GAPS.map((g, i) => {
        const o = ease(f, gapAt[i], 8);
        const x1 = bx(i) + 96, x2 = bx(i + 1) - 96;
        return (
          <div key={i} style={{ opacity: o }}>
            <Svg><line x1={x1} y1={502} x2={x2 - 16} y2={502} stroke={BLU} strokeWidth={8} strokeLinecap="round" /><polygon points={`${x2},502 ${x2 - 26},486 ${x2 - 26},518`} fill={BLU} /></Svg>
            <Label x={(x1 + x2) / 2} y={424} start={gapAt[i]} size={54} color={BLU} weight={900}>{g}</Label>
          </div>
        );
      })}
      {SUMS.map((s, i) => <Box key={i} x={bx(i)} y={450} v={s} start={sumAt[i]} color={i ? VIO : f >= only ? OK : INK} sub={i ? 'even' : 'prime'} subAt={i ? evAt[i] : wf(scene, 5, 'only prime', 1)} dimAt={i ? only : INF} />)}
      <EqSplit x={960} y={690} center end={L[6]} parts={[[W('even + even'), L[5]], [W('= even,'), wf(scene, 5, 'stays even', 1)], [W('and growing'), wf(scene, 5, 'grow')]]} size={78} color={VIO} />
      <Label x={70} y={692} center={false} start={L[6]} size={54}>Pick it when</Label>
      <Chip x={395} y={680} start={wf(scene, 6, 'a group')} color={BLU} size={48}>a group slides along a list</Chip>
      <Chip x={1135} y={680} start={wf(scene, 6, 'track')} color={BLU} size={48}>you can track what changes</Chip>
    </>
  );
};

const Traps: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L = [0, 1, 2, 3].map((i) => at(scene, i));
  const every = wf(scene, 0, 'every prime'), dont = wf(scene, 0, "don't");
  const sums = sq(scene, 1, 'twenty six thirty six forty eight sixty', 'next sums are').filter((_, i) => i % 2 === 0);
  const run = wf(scene, 3, 'every sum');
  const p = pos(f, 0, [[sums[0] - 16, 1, 16], [sums[1] - 14, 2, 14], [sums[2] - 14, 3, 14], [sums[3] - 12, 4, 12], [L[3], 0, 20], [run, 15, 130]]);
  const hdr = (x: number, l: string, v: string, a: number, b: number, e: number) => (
    <>
      <Chip x={x} y={376} start={a} end={e} color={RED} size={56}>{l}</Chip>
      <Chip x={x + 130} y={376} start={b} end={e} color={RED} soft size={56}>{v}</Chip>
    </>
  );
  return (
    <>
      <Strip p={p} scroll={Math.max(0, f >= run ? p - 4 : 0)} evenAt={-99} oddAt={-99} pulses={[[0, wf(scene, 0, 'the two')], [0, wf(scene, 0, 'the two') + 28]]} tag="even" tagAt={f >= run ? run + 22 : INF} />
      <Card x={100} y={350} w={1720} h={480} start={0} />
      {hdr(150, 'A', '0', wf(scene, 0, 'choice a'), wf(scene, 0, 'zero'), L[1])}
      {hdr(150, 'C', '2', wf(scene, 1, 'choice c'), wf(scene, 1, 'two'), L[2])}
      {hdr(150, 'D', '3', wf(scene, 2, 'choices d', 1), wf(scene, 2, 'three'), L[3])}
      {hdr(480, 'E', '4', wf(scene, 2, 'e'), wf(scene, 2, 'four'), L[3])}
      <Label x={960} y={384} start={wf(scene, 0, 'what')} end={L[1]} size={60} color={RED}>what you'd get if you said:</Label>
      <Win from={every} to={L[1]}>
        <Label x={960} y={510} start={every} size={76} weight={900} color={RED}>
          <span style={{ backgroundImage: `linear-gradient(${RED}, ${RED})`, backgroundRepeat: 'no-repeat', backgroundPosition: '0 55%', backgroundSize: `${100 * ease(f, dont, 14)}% 8px` }}>every prime is odd</span>
        </Label>
        <Chip x={960} y={660} center start={wf(scene, 0, 'the two')} color={VIO} size={60}>2 is prime and even</Chip>
      </Win>
      <Label x={1130} y={384} start={wf(scene, 1, 'second')} end={L[2]} size={60} color={RED}>needs a 2nd prime sum</Label>
      {[26, 36, 48, 60].map((s, i) => <Box key={s} x={480 + i * 320} y={530} v={String(s)} start={sums[i]} end={L[3]} color={RED} sub="even" subAt={sums[i] + 8} />)}
      <Label x={1330} y={384} start={wf(scene, 2, 'even more')} end={L[3]} size={60} color={RED}>need more prime sums</Label>
      <Win from={L[3]} to={INF}>
        <EqSplit x={960} y={450} center parts={[[W('every later sum:'), run], [<span key="e" style={{ color: VIO }}>even,</span>, wf(scene, 3, 'even')], [W('bigger than 2'), wf(scene, 3, 'bigger')]]} size={84} />
        <Chip x={960} y={640} center start={wf(scene, 3, 'no more')} color={RED} size={64}>no more prime sums</Chip>
      </Win>
    </>
  );
};

// ---------- variant ----------
const VCard: React.FC<{ y: number; w: number; sz: number; m1?: number; m2?: number }> = ({ y, w, sz, m1 = INF, m2 = INF }) => (
  <div style={{ position: 'absolute', left: 60, top: y, width: w, boxSizing: 'border-box', background: C.card, borderRadius: 28, padding: '20px 44px', boxShadow: '0 6px 24px rgba(30,40,80,0.08)', fontSize: sz, fontWeight: 600, lineHeight: 1.4 }}>
    Now Anna adds <Mark on={m1}>eight primes in a row</Mark>. She can still start anywhere in the list. <Mark on={m2}>How many of the possible sums are prime?</Mark>
  </div>
);
const Variant: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const any = wf(scene, 1, 'start anywhere');
  return (
    <>
      <Strip p={pos(f, 1, [[any, 4, 26], [any + 32, 1, 26]])} n={8} winAt={wf(scene, 0, 'eight')} tag="sum = ?" tagAt={wf(scene, 0, 'primes')} />
      <VCard y={410} w={1800} sz={64} m1={wf(scene, 0, 'eight')} m2={wf(scene, 1, 'how many')} />
    </>
  );
};
const Pause2: SceneComponent = ({ scene }) => (
  <>
    <Strip p={1} n={8} tag="sum = ?" />
    <VCard y={400} w={1250} sz={58} />
    <Countdown scene={scene} seconds={5} x={1600} y={590} tick={TICK} />
  </>
);

const VarAnswer: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L = [0, 1, 2, 3, 4].map((i) => at(scene, i));
  const pairs = wf(scene, 0, 'four pairs'), even = wf(scene, 0, 'even'), here = wf(scene, 1, 'here');
  const e = sq(scene, 2, 'two three five seven eleven thirteen seventeen nineteen');
  const tot = wf(scene, 2, 'seventy-seven');
  const two = wf(scene, 1, 'at two', 1);
  const p = pos(f, 1, [[here, 0, 22]]);
  return (
    <>
      <Confetti x={1230} y={700} start={L[4]} seed={8} />
      <Strip p={p} n={8} evenAt={-99} oddAt={-99} pulses={[[0, two], ...e.map((t, i): [number, number] => [i, t])]} />
      <Win from={0} to={here}>
        {[0, 1, 2, 3].map((i) => {
          const xa = X0 + (1.5 + 2 * i) * STEP, o = ease(f, pairs + i * 6, 8);
          return (
            <div key={i} style={{ opacity: o }}>
              <Svg><path d={`M ${xa} 276 v 26 h ${STEP} v -26`} fill="none" stroke={AMB} strokeWidth={8} strokeLinecap="round" strokeLinejoin="round" /></Svg>
              <Label x={xa + STEP / 2} y={312} start={even} size={52} color={VIO} weight={900}>even</Label>
            </div>
          );
        })}
        <Label x={960} y={430} start={wf(scene, 0, 'eight odd')} size={64}>8 odd numbers</Label>
        <Label x={960} y={520} start={pairs} size={64} color={AMB} weight={900}>4 pairs</Label>
        <Chip x={620} y={650} start={even} color={VIO} size={58}>even sum</Chip>
        <Chip x={1000} y={650} start={wf(scene, 0, 'not prime')} color={RED} size={58}>not prime</Chip>
      </Win>
      <EqSplit x={960} y={320} center parts={[...e.map((t, i): Part => [i ? T`{}+\,${PRIMES[i]}` : '2', t]), [T`{}=\,77`, tot]]} size={76} />
      <EqSplit x={420} y={468} parts={[[T`77`, wf(scene, 3, 'seventy-seven')], [T`{}=\,7`, wf(scene, 3, 'seven times')], [T`{}\times\,11`, wf(scene, 3, 'times')]]} size={80} />
      <Chip x={1070} y={464} start={wf(scene, 3, 'not prime')} color={RED} size={58}>not prime</Chip>
      <Label x={860} y={650} start={wf(scene, 3, 'number of')} size={80} weight={900}>prime sums:</Label>
      <Label x={1230} y={616} start={wf(scene, 3, 'number of')} end={L[4]} size={130} weight={900} color={BLU}>?</Label>
      <Badge x={1230} y={704} value="0" start={L[4]} size={200} />
      <Chime start={lineEnd(scene, 4)} />
    </>
  );
};

const Recap: SceneComponent = ({ scene }) => {
  const ask = wf(scene, 0, 'ask');
  return (
    <>
      <Strip evenAt={wf(scene, 0, 'two')} oddAt={wf(scene, 0, 'only')} pulses={[[0, wf(scene, 0, 'two')], [0, ask]]} />
      <Label x={960} y={290} start={wf(scene, 0, 'two')} size={64} color={VIO} weight={900}>2 is the only even prime</Label>
      <Label x={960} y={420} start={ask} size={84} weight={900}>Is 2 in the group?</Label>
      <Chip x={430} y={570} start={wf(scene, 1, 'without')} color={GRN} size={56}>No</Chip>
      <EqSplit x={640} y={574} parts={[[W('4 odd primes:'), wf(scene, 1, 'four odd')], [W('even sum'), wf(scene, 1, 'even')]]} size={78} lastColor={VIO} />
      <Chip x={430} y={700} start={wf(scene, 2, 'with')} color={VIO} size={56}>Yes</Chip>
      <EqSplit x={640} y={704} parts={[[W('do the sum,'), wf(scene, 2, 'do')], [W('then test it'), wf(scene, 2, 'test')]]} size={78} />
      <SignOff start={wf(scene, 2, 'look out')} text="Look out for that lonely even prime!" />
    </>
  );
};

const SCENES: Record<string, SceneComponent> = {
  intro: Intro, question: Question, asked: Asked, try1: Pause, 'sol1-odd': SolOdd, 'sol1-two': SolTwo, sol2: Sol2,
  traps: Traps, variant: Variant, try2: Pause2, 'variant-answer': VarAnswer, recap: Recap,
};

export const Video: React.FC<{ timeline: Timeline | null }> = ({ timeline }) =>
  timeline ? <Explainer timeline={timeline} scenes={SCENES} badge="AMC 8-style · Level 4" /> : null;

// YouTube thumbnail: the window over 5, 7, 11, 13 (never 2, 3, 5, 7).
export const Thumb: React.FC = () => (
  <ThumbFrame chip="AMC 8 Practice" lines={['Test', <span key="a" style={{ color: RED }}>Them All?</span>]}>
    <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 44 }}>
      <div style={{ display: 'flex', alignItems: 'center', gap: 8, border: `12px solid ${BLU}`, borderRadius: 40, padding: '30px 18px' }}>
        {[5, 7, 11, 13].map((v, i) => (
          <div key={v} style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
            {i > 0 && <span style={{ fontSize: 60, fontWeight: 900, color: BLU }}>+</span>}
            <div style={{ width: 104, height: 124, boxSizing: 'border-box', borderRadius: 22, background: '#fff', border: `7px solid ${LINE}`, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 64, fontWeight: 900 }}>{v}</div>
          </div>
        ))}
      </div>
      <div style={{ fontSize: 170, fontWeight: 900, lineHeight: 1 }}>= <span style={{ color: RED }}>?</span></div>
    </div>
  </ThumbFrame>
);
