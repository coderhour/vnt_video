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

export const SLUG = '2026-12-24-nine-person-handshakes';
const CHIME = staticFile(`${SLUG}/sfx/fs-541985.mp3`); // Freesound CC0, see sfx/FREESOUND-CREDITS.md
const TICK = staticFile(`${SLUG}/sfx/fs-668355.mp3`);

const T = String.raw;
const INF = 1e9;
const GRN = C.primary;
const OK = C.green;
const VIO = C.violet;
const RED = C.red;
const INK = C.ink;
const SOFT = '#ece8ff';

type Words = Record<string, [string, number][]>;
const WS = (s: Scene, i: number): [string, number][] =>
  (WORDS as unknown as Words)[`${s.id}:${i}`].flatMap(([w, f]) => w.split('-').map((p): [string, number] => [p, f]));

/** Scene-relative frame of a spoken phrase in line i (word timing, words.json). Throws if it is not there. */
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

const W = (t: string) => <span>{t}</span>;
const K = (size: number, color?: string) => <Tex tex="k" size={size} color={color} />;

// ---------- building blocks ----------
type Part = [string | React.ReactNode, number];
/** Parts on one baseline, each fading in at its own frame. Strings are KaTeX. */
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

const Label: React.FC<{ x: number; y: number; start: number; end?: number; size?: number; color?: string; weight?: number; center?: boolean; children: React.ReactNode }> = ({
  x, y, start, end = INF, size = 52, color = C.ink, weight = 800, center = true, children,
}) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, transform: `translateX(${center ? '-50%' : '0'}) translateY(${(1 - ease(f, start, 10)) * 12}px)`, whiteSpace: 'nowrap', lineHeight: 1.2, fontSize: Math.max(48, size), fontWeight: weight, color, opacity: ease(f, start, 10) * (1 - ease(f, end - 7, 7)) }}>{children}</div>
  );
};

const Card: React.FC<{ x: number; y: number; w: number; h: number; start: number; end?: number; color?: string }> = ({ x, y, w, h, start, end = INF, color = RED }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  return <div style={{ position: 'absolute', left: x, top: y, width: w, height: h, boxSizing: 'border-box', background: 'transparent', border: `6px solid ${color}`, borderRadius: 30, opacity: ease(f, start, 8) * (1 - ease(f, end - 7, 7)) }} />;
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

// ---------- people and handshakes ----------
type P = [number, number];
const circ = (cx: number, cy: number, R: number, n: number): P[] =>
  Array.from({ length: n }, (_, i) => {
    const a = ((-90 + (360 * i) / n) * Math.PI) / 180;
    return [cx + R * Math.cos(a), cy + R * Math.sin(a)];
  });
const rowPts = (x0: number, pitch: number, y: number, n: number): P[] => Array.from({ length: n }, (_, i) => [x0 + i * pitch, y]);
/** A handshake: a line between two people. */
type Ed = { a: number; b: number; at: number; end?: number; col?: string; dash?: boolean; w?: number };
/** Token state from frame `at` on (the latest one wins): a text in place of the person, a fill, an outline colour. */
type Tk = { i: number; at: number; txt?: string; fill?: string; edge?: string };

const Person: React.FC<{ r: number; fill: string; edge: string; txt?: string }> = ({ r, fill, edge, txt }) => (
  <>
    <circle r={r} fill={fill} stroke={edge} strokeWidth={5} />
    {txt ? (
      <text textAnchor="middle" dominantBaseline="central" fontSize={Math.max(52, r * 1.2)} fontWeight={900} fontStyle={txt === 'k' ? 'italic' : 'normal'} fill={edge === VIO ? INK : edge} y={3}>{txt}</text>
    ) : (
      <>
        <circle cy={-r * 0.2} r={r * 0.27} fill={edge} />
        <path d={`M ${-r * 0.5} ${r * 0.62} A ${r * 0.5} ${r * 0.5} 0 0 1 ${r * 0.5} ${r * 0.62} Z`} fill={edge} />
      </>
    )}
  </>
);

const Crowd: React.FC<{ pts: P[]; r?: number; start?: number; gap?: number; show?: number[]; edges?: Ed[]; tk?: Tk[]; end?: number; bob?: number[]; bobAt?: number }> = ({
  pts, r = 44, start = 0, gap = 3, show, edges = [], tk = [], end = INF, bob = [], bobAt = INF,
}) => {
  const f = useCurrentFrame();
  if (f >= end) return null;
  return (
    <svg style={{ position: 'absolute', left: 0, top: 0, opacity: 1 - ease(f, end - 7, 7) }} width={1920} height={1080}>
      {edges.map((e, j) => {
        if (f < e.at || f >= (e.end ?? INF)) return null;
        const [x1, y1] = pts[e.a], [x2, y2] = pts[e.b];
        const p = ease(f, e.at, 10);
        return <line key={j} x1={x1} y1={y1} x2={x1 + (x2 - x1) * p} y2={y1 + (y2 - y1) * p} stroke={e.col ?? VIO} strokeWidth={e.w ?? 8} strokeLinecap="round" strokeDasharray={e.dash ? '14 14' : undefined} opacity={1 - ease(f, (e.end ?? INF) - 7, 7)} />;
      })}
      {pts.map(([x, y], i) => {
        const s0 = show ? show[i] : start + i * gap;
        if (f < s0) return null;
        const act = tk.filter((t) => t.i === i && f >= t.at).sort((a, b) => a.at - b.at);
        const t = act.length ? act[act.length - 1] : undefined;
        const pl = t ? Math.sin(Math.PI * Math.min(1, (f - t.at) / 22)) : 0;
        const dy = bob.includes(i) && f > bobAt ? -Math.abs(Math.sin((f - bobAt) / 5)) * 16 : 0;
        return (
          <g key={i} transform={`translate(${x} ${y + dy}) scale(${Math.min(1.1, pop(f, s0)) * (1 + 0.18 * pl)})`}>
            <Person r={r} fill={t?.fill ?? SOFT} edge={t?.edge ?? VIO} txt={t?.txt} />
          </g>
        );
      })}
    </svg>
  );
};

const Crack: React.FC<{ x: number; y: number; start: number }> = ({ x, y, start }) => {
  const f = useCurrentFrame();
  if (f < start) return null;
  return (
    <svg style={{ position: 'absolute', left: x - 55, top: y - 35, transform: `scale(${Math.min(1.1, pop(f, start))})` }} width={110} height={70} viewBox="0 0 110 70">
      <rect x={4} y={22} width={50} height={26} rx={13} fill={SOFT} stroke={VIO} strokeWidth={5} />
      <rect x={56} y={22} width={50} height={26} rx={13} fill={SOFT} stroke={VIO} strokeWidth={5} />
      <polyline points="55,4 46,24 64,38 50,50 58,67" fill="none" stroke={RED} strokeWidth={7} strokeLinejoin="round" strokeLinecap="round" />
    </svg>
  );
};

// ---------- the question ----------
const QCard: React.FC<{ x?: number; y?: number; w: number; sz: number; m1?: number; m2?: number; m3?: number }> = ({ x = 60, y = 170, w, sz, m1 = INF, m2 = INF, m3 = INF }) => {
  const f = useCurrentFrame();
  const mk = (on: number, c: React.ReactNode) => (on >= INF ? <span>{c}</span> : <Mark on={on}>{c}</Mark>);
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, boxSizing: 'border-box', background: C.card, borderRadius: 28, padding: '16px 44px', boxShadow: '0 6px 24px rgba(30,40,80,0.08)', fontSize: sz, fontWeight: 700, lineHeight: 1.4, ...fadeUp(f, 0, 8) }}>
      At a party of {mk(m1, '9 people')}, each person shakes hands with {mk(m2, <>exactly {K(sz)}</>)} of the others. {mk(m3, <>Which of these could be {K(sz)}?</>)}
    </div>
  );
};

const LET = ['A', 'B', 'C', 'D', 'E'];
const QVAL = [1, 3, 4, 5, 7];
const Choices: React.FC<{ x: number; y: number; size: number; vals?: number[]; pulses?: number[]; greenAt?: number; strike?: (number | undefined)[]; showAt?: number[]; start?: number; center?: boolean }> = ({
  x, y, size, vals = QVAL, pulses = [], greenAt = INF, strike = [], showAt, start = 0, center = false,
}) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x, top: y, display: 'flex', gap: 22, whiteSpace: 'nowrap', opacity: showAt ? 1 : ease(f, start, 8), transform: `translateX(${center ? '-50%' : '0'}) translateY(${showAt ? 0 : (1 - ease(f, start, 8)) * 24}px)` }}>
      {vals.map((v, i) => {
        const sa = showAt ? showAt[i] : start;
        const p = pulses[i] === undefined ? 0 : Math.sin(Math.PI * Math.min(1, Math.max(0, (f - pulses[i]) / 26)));
        const green = i === 2 && f >= greenAt;
        const gp = green ? pop(f, greenAt) : 1;
        const st = strike[i] !== undefined && f >= (strike[i] as number) ? ease(f, strike[i] as number, 10) : 0;
        return (
          <div key={i} style={{ position: 'relative', whiteSpace: 'nowrap', background: green ? OK : C.card, color: green ? '#fff' : C.ink, border: `4px solid ${green ? OK : p > 0.05 ? VIO : 'transparent'}`, borderRadius: 18, padding: '8px 28px', fontSize: Math.max(48, size), fontWeight: 800, boxShadow: '0 4px 14px rgba(30,40,80,0.08)', opacity: (showAt ? ease(f, sa, 8) : 1) * (1 - 0.55 * st), transform: `scale(${(1 + 0.1 * p) * Math.min(1.12, gp)})` }}>
            <span style={{ color: green ? '#fff' : VIO }}>{LET[i]}</span> {v}{green ? ' ✓' : ''}
            {st > 0 && <div style={{ position: 'absolute', left: -6, top: '50%', width: `calc(${st * 100}% + 12px)`, height: 9, marginTop: -4, borderRadius: 5, background: RED }} />}
          </div>
        );
      })}
    </div>
  );
};

/** A trap chip: shows its letter and number, and gets struck out when `strike` comes. */
const TrapChip: React.FC<{ start: number; strike: number; l: string; v: number }> = ({ start, strike, l, v }) => {
  const f = useCurrentFrame();
  return (
    <Chip x={960} y={150} center start={start} color={RED} soft size={72}>
      <span style={{ textDecoration: f >= strike ? 'line-through' : 'none', textDecorationColor: RED, textDecorationThickness: 8 }}>
        <span style={{ color: VIO }}>{l}</span> {v}
      </span>
    </Chip>
  );
};

// ---------- intro ----------
const Intro: SceneComponent = ({ scene }) => {
  const tNine = wf(scene, 0, 'nine');
  const tHand = wf(scene, 0, 'handshakes');
  const tOne = wf(scene, 0, 'one number');
  return (
    <>
      <Crowd pts={circ(960, 500, 230, 9)} r={44} start={4} gap={4} bob={[1, 4, 7]} bobAt={tHand} />
      <Label x={960} y={140} start={tNine} size={64}>9 people</Label>
      <Label x={960} y={440} start={tOne} size={110} color={VIO}>?</Label>
    </>
  );
};

// ---------- question ----------
const Question: SceneComponent = ({ scene }) => {
  const tK = wf(scene, 2, 'k');
  const pulses = ['one', 'three', 'four', 'five', 'seven'].map((w) => wf(scene, 3, w));
  return (
    <>
      <QCard w={1100} sz={52} m1={wf(scene, 1, 'nine')} m2={wf(scene, 2, 'exactly')} m3={wf(scene, 3, 'which')} />
      <Choices x={60} y={500} size={56} pulses={pulses} />
      <Crowd pts={circ(1520, 520, 225, 9)} r={40} start={0} gap={2} tk={[{ i: 0, at: tK, fill: '#d9d1ff' }]} />
      <Label x={1520} y={165} start={tK} size={56} color={VIO}>{K(56, VIO)} others</Label>
    </>
  );
};

// ---------- asked ----------
const Asked: SceneComponent = ({ scene }) => {
  const tHow = wf(scene, 0, 'how');
  const tEight = wf(scene, 0, 'eight');
  const tNum = wf(scene, 1, 'number');
  const tk: Tk[] = [{ i: 0, at: tHow, fill: '#d9d1ff' }];
  for (let i = 1; i < 9; i++) tk.push({ i, at: tEight + i * 2, fill: '#d3f3e3', edge: GRN });
  for (let i = 0; i < 9; i++) tk.push({ i, at: tNum + i * 3, txt: 'k', fill: '#d9d1ff' });
  return (
    <>
      <QCard y={150} w={1800} sz={48} />
      <Choices x={60} y={360} size={48} />
      <Crowd pts={circ(1330, 645, 145, 9)} r={40} start={0} gap={0} tk={tk} />
      <Label x={60} y={520} center={false} start={tEight} size={72}>{K(72)} of these 8</Label>
      <Label x={60} y={680} center={false} start={wf(scene, 1, 'nine')} size={72} color={VIO}>same {K(72, VIO)} for all 9</Label>
    </>
  );
};

const Pause: SceneComponent = ({ scene }) => (
  <>
    <QCard y={150} w={1240} sz={48} />
    <Choices x={60} y={425} size={48} />
    <Crowd pts={circ(420, 690, 100, 9)} r={28} start={0} gap={0} />
    <Countdown scene={scene} seconds={5} x={1600} y={590} tick={TICK} />
  </>
);

// ---------- solution 1: count from both ends ----------
const Count: SceneComponent = ({ scene }) => {
  const L = [0, 1, 2, 3].map((i) => at(scene, i));
  const pts = circ(560, 480, 200, 9);
  const tk: Tk[] = [];
  for (let i = 0; i < 9; i++) {
    tk.push({ i, at: wf(scene, 0, 'how') + i * 3, txt: '?', fill: '#fff3d6', edge: '#f59f0a' });
    tk.push({ i, at: wf(scene, 0, 'k') + i * 2, txt: 'k', fill: '#d9d1ff' });
  }
  tk.push({ i: 0, at: wf(scene, 2, 'ana'), txt: 'k', fill: '#d3f3e3', edge: GRN }, { i: 4, at: wf(scene, 2, 'ben'), txt: 'k', fill: '#d9d1ff', edge: VIO });
  return (
    <>
      <Crowd pts={pts} r={44} start={0} gap={2} tk={tk} edges={[{ a: 0, b: 4, at: wf(scene, 2, 'shakes'), col: GRN, w: 10 }]} />
      <Label x={860} y={170} center={false} start={wf(scene, 0, 'how')} end={L[1]} size={64}>How many?</Label>
      <Label x={1315} y={170} start={wf(scene, 1, 'nine')} size={64} color={VIO}>9 people</Label>
      <EqSplit x={880} y={300} size={72} parts={[[T`k+k+\cdots+k`, wf(scene, 1, 'add')], [T`= 9 \times k`, wf(scene, 1, 'nine', 0, 0, 1)]]} />
      <Chip x={320} y={177} start={wf(scene, 2, 'ana')} end={L[3]} color={GRN} size={52}>Ana</Chip>
      <Chip x={705} y={645} start={wf(scene, 2, 'ben')} end={L[3]} color={VIO} size={52}>Ben</Chip>
      <Chip x={560} y={133} center start={wf(scene, 2, 'counts')} end={L[3]} color={OK} soft size={52}>+1</Chip>
      <Chip x={628} y={722} center start={wf(scene, 2, 'counts', 0, 0, 1)} end={L[3]} color={OK} soft size={52}>+1</Chip>
      <Chip x={1400} y={480} center start={wf(scene, 3, 'twice')} color={VIO} soft size={52}>every handshake = 2 counts</Chip>
      <Chip x={1400} y={620} center start={wf(scene, 3, 'even')} color={OK} size={56}>total is even</Chip>
    </>
  );
};

const Parity: SceneComponent = ({ scene }) => {
  const L = [0, 1, 2, 3, 4].map((i) => at(scene, i));
  const pulses = [wf(scene, 2, 'one'), wf(scene, 2, 'three'), 0, wf(scene, 2, 'five'), wf(scene, 2, 'seven')];
  const tX = wf(scene, 2, 'cross');
  const strike = [tX, tX + 6, undefined, tX + 12, tX + 18];
  const tFour = wf(scene, 4, 'four');
  return (
    <>
      <Win from={0} to={L[2]}>
        <EqSplit x={960} y={300} center size={80} parts={[[T`9 \times k`, wf(scene, 0, 'nine')], [W('is even'), wf(scene, 0, 'even')]]} />
        <EqSplit x={960} y={420} center size={80} parts={[[T`9`, wf(scene, 0, 'nine', 0, 0, 1)], [W('is odd'), wf(scene, 0, 'odd')]]} />
      </Win>
      <Win from={L[1]} to={L[2]}>
        <EqSplit x={960} y={540} center size={80} parts={[[W('odd'), wf(scene, 1, 'odd')], [T`\times`, wf(scene, 1, 'times')], [W('odd'), wf(scene, 1, 'odd', 0, 0, 1)], [W('= odd'), wf(scene, 1, 'odd', 0, 0, 2)]]} />
      </Win>
      <Label x={960} y={170} start={wf(scene, 1, "can't")} end={wf(scene, 1, 'even')} size={72} color={RED}>{K(72, RED)} can't be odd</Label>
      <Label x={960} y={170} start={wf(scene, 1, 'even')} size={72} color={OK}>{K(72, OK)} is even</Label>
      <Win from={L[2]}>
        <Choices x={960} y={400} size={72} center start={L[2]} pulses={pulses} strike={strike} greenAt={tFour + 2} />
      </Win>
      <Badge x={960} y={700} value="4" start={L[4]} size={200} />
      <Chime start={lineEnd(scene, 4)} />
    </>
  );
};

const Build: SceneComponent = ({ scene }) => {
  const pts = circ(560, 500, 230, 9);
  const first: [number, number, number][] = [
    [0, 1, wf(scene, 1, 'two')], [0, 2, wf(scene, 1, 'nearest')], [8, 0, wf(scene, 1, 'each')], [7, 0, wf(scene, 1, 'side')],
  ];
  const edges: Ed[] = first.map(([a, b, t]) => ({ a, b, at: t, col: GRN, w: 10 }));
  const tAll = wf(scene, 1, 'four');
  let n = 0;
  for (let i = 0; i < 9; i++) {
    for (const d of [1, 2]) {
      const a = i, b = (i + d) % 9;
      if (first.some(([x, y]) => (x === a && y === b))) continue;
      edges.push({ a, b, at: tAll + n * 3 });
      n++;
    }
  }
  return (
    <>
      <Label x={560} y={420} start={2} end={wf(scene, 0, 'stand')} size={64}>Can it really happen?</Label>
      <Crowd pts={pts} r={36} start={wf(scene, 0, 'stand')} gap={4} edges={edges} />
      <Chip x={1430} y={330} center start={tAll} color={GRN} size={56}>4 people each</Chip>
      <EqSplit x={1000} y={450} size={80} parts={[[T`9 \times`, wf(scene, 2, 'nine')], [T`4`, wf(scene, 2, 'four')], [T`= 36`, wf(scene, 2, 'thirty')]]} />
      <EqSplit x={1000} y={580} size={80} parts={[[T`36 \div 2`, wf(scene, 2, 'twice')], [T`= 18`, wf(scene, 2, 'eighteen')]]} />
      <Chip x={1430} y={730} center start={wf(scene, 2, 'works')} color={OK} size={56}>✓ it works</Chip>
      <Chime start={lineEnd(scene, 2)} />
    </>
  );
};

// ---------- solution 2: test the choices ----------
const COLX = [450, 960, 1470];
const ROWY = [248, 328, 408, 488, 582];
const Cell: React.FC<{ x: number; y: number; start: number; children: React.ReactNode; color?: string }> = ({ x, y, start, children, color = INK }) => (
  <Label x={x} y={y} start={start} size={64} color={color} weight={900}>{children}</Label>
);
const Sol2: SceneComponent = ({ scene }) => {
  const L = [0, 1, 4, 5].map((i) => at(scene, i));
  const rows: [number, number, number][] = [
    [0, wf(scene, 2, 'one'), wf(scene, 2, 'nine')], [1, wf(scene, 2, 'three'), wf(scene, 2, 'twenty')],
    [2, wf(scene, 3, 'five'), wf(scene, 3, 'forty')], [3, wf(scene, 3, 'seven'), wf(scene, 3, 'sixty')],
  ];
  const k = [1, 3, 5, 7], prod = ['9', '27', '45', '63'];
  const tFour = wf(scene, 5, 'four');
  return (
    <>
      <Win from={0} to={L[1]}>
        <Choices x={960} y={420} size={64} center start={wf(scene, 0, 'each')} pulses={QVAL.map((_, i) => wf(scene, 0, 'choice') + i * 8)} />
      </Win>
      <Card x={250} y={134} w={1420} h={548} start={L[1]} color="#cfd4e2" />
      <Label x={COLX[0]} y={150} start={wf(scene, 1, 'k')} size={64} color={VIO}>{K(64, VIO)}</Label>
      <Label x={COLX[1]} y={150} start={wf(scene, 1, 'nine') + 2} size={64} color={VIO}><Tex tex={T`9 \times k`} size={64} color={VIO} /></Label>
      <Label x={COLX[2]} y={150} start={wf(scene, 1, 'half')} size={64} color={VIO}><Tex tex={T`9k \div 2`} size={64} color={VIO} /></Label>
      {rows.map(([r, tk, tp], j) => (
        <div key={r}>
          <Cell x={COLX[0]} y={ROWY[r]} start={tk}>{k[j]}</Cell>
          <Cell x={COLX[1]} y={ROWY[r]} start={tp}>{prod[j]}</Cell>
          <Crack x={COLX[2]} y={ROWY[r] + 42} start={tp + 28} />
        </div>
      ))}
      <Label x={960} y={715} start={wf(scene, 4, 'such')} end={L[3]} size={56} color={RED}>no half handshakes!</Label>
      <Card x={250} y={573} w={1420} h={96} start={wf(scene, 5, 'passes')} color={OK} />
      <Cell x={COLX[0]} y={ROWY[4]} start={tFour} color={OK}>4</Cell>
      <Cell x={COLX[1]} y={ROWY[4]} start={wf(scene, 5, 'thirty')} color={OK}>36</Cell>
      <Cell x={COLX[2]} y={ROWY[4]} start={wf(scene, 5, 'eighteen')} color={OK}>18</Cell>
      <Chip x={480} y={708} center start={wf(scene, 5, 'works')} color={OK} size={56}>✓ it works</Chip>
      <Chip x={1250} y={708} center start={wf(scene, 6, 'few')} color={VIO} soft size={52}>best with a few choices</Chip>
    </>
  );
};

// ---------- traps ----------
const Traps: SceneComponent = ({ scene }) => {
  const L = [0, 1, 2, 3, 4, 5].map((i) => at(scene, i));
  const row = rowPts(360, 150, 580, 9);
  const tA = wf(scene, 0, 'everyone');
  const showA = row.map((_, i) => (i < 8 ? tA + i * 2 : wf(scene, 0, 'nine')));
  const pairs: Ed[] = [0, 2, 4, 6].map((a, j) => ({ a, b: a + 1, at: wf(scene, 0, 'pair') + j * 6 }));
  const k4 = circ(520, 560, 140, 4);
  const k4e: Ed[] = [[0, 1], [0, 2], [0, 3], [1, 2], [1, 3], [2, 3]].map(([a, b], j) => ({ a, b, at: wf(scene, 1, 'four') + j * 4 }));
  const ab: P[] = [[700, 520], [1220, 520]];
  const tSk = wf(scene, 3, 'skips');
  const eEdges: Ed[] = [{ a: 0, b: 1, at: tSk, col: RED, dash: true }, ...[2, 4, 6].map((a, j) => ({ a, b: a + 1, at: wf(scene, 4, 'pairs') + j * 8, col: RED, dash: true }))];
  const lone = wf(scene, 4, 'left');
  const dRing = circ(1450, 560, 190, 9);
  const dEdges: Ed[] = [3, 4, 6].map((b, j) => ({ a: 0, b, at: wf(scene, 5, 'three') + j * 6, col: RED, dash: true }));
  return (
    <>
      {/* A: one */}
      <Win from={0} to={L[1] + 36}>
        <TrapChip start={wf(scene, 0, 'one')} strike={wf(scene, 0, 'someone')} l="A" v={1} />
        <Crowd pts={row} r={44} show={showA} edges={pairs} tk={[{ i: 8, at: wf(scene, 0, 'someone'), fill: '#ffe0e0', edge: RED }]} />
        <Label x={row[8][0]} y={640} start={wf(scene, 0, 'someone')} size={56} color={RED}>no partner</Label>
      </Win>
      {/* B: three */}
      <Win from={L[1]} to={L[2] + 40}>
        <TrapChip start={wf(scene, 1, 'three')} strike={wf(scene, 1, 'odd')} l="B" v={3} />
        <Crowd pts={k4} r={40} start={wf(scene, 1, 'party')} gap={3} edges={k4e} />
        <Label x={520} y={260} start={wf(scene, 1, 'four')} size={56}>party of 4</Label>
        <EqSplit x={1000} y={470} size={80} parts={[[T`9 \times 3 =`, wf(scene, 1, 'add')], [T`27`, wf(scene, 1, 'twenty')]]} />
        <Label x={1000} y={610} center={false} start={wf(scene, 1, 'odd')} size={72} color={RED}>odd!</Label>
      </Win>
      {/* skips count twice */}
      <Win from={L[2]} to={L[3] + 24}>
        <Label x={960} y={150} start={wf(scene, 2, 'count')} size={72} color={RED}>count the skips</Label>
        <Crowd pts={ab} r={56} start={wf(scene, 2, 'ana')} gap={4} edges={[{ a: 0, b: 1, at: wf(scene, 2, 'skips', 0, 0, 1), col: RED, dash: true }]} />
        <Label x={700} y={600} start={wf(scene, 2, 'ana')} size={52} color={GRN}>Ana</Label>
        <Label x={1220} y={600} start={wf(scene, 2, 'ben')} size={52} color={VIO}>Ben</Label>
        <Chip x={700} y={350} center start={wf(scene, 2, 'skips', 0, 0, 1)} color={RED} soft size={52}>+1 skip</Chip>
        <Chip x={1220} y={350} center start={wf(scene, 2, 'skips', 0, 0, 2)} color={RED} soft size={52}>+1 skip</Chip>
        <Chip x={960} y={730} center start={wf(scene, 2, 'count', 0, -8, 1)} color={VIO} size={56}>skips count twice</Chip>
      </Win>
      {/* E: seven */}
      <Win from={L[3]} to={L[5] + 30}>
        <TrapChip start={wf(scene, 3, 'seven')} strike={wf(scene, 4, 'someone')} l="E" v={7} />
        <Crowd pts={row} r={44} start={wf(scene, 3, 'seven')} gap={2} edges={eEdges} tk={[{ i: 8, at: lone, fill: '#ffe0e0', edge: RED }]} />
        <Label x={960} y={290} start={wf(scene, 3, 'one')} size={72} color={RED}>1 skip each</Label>
        <EqSplit x={960} y={400} center size={80} parts={[[T`8 - 7 = 1`, wf(scene, 3, 'eight')]]} />
        <Label x={row[8][0]} y={650} start={wf(scene, 4, 'someone')} size={56} color={RED}>left over</Label>
      </Win>
      {/* D: five */}
      <Win from={L[5]}>
        <TrapChip start={wf(scene, 5, 'five')} strike={wf(scene, 5, 'odd') - 6} l="D" v={5} />
        <Crowd pts={dRing} r={38} start={wf(scene, 5, 'five')} gap={1} edges={dEdges} />
        <Label x={60} y={300} center={false} start={wf(scene, 5, 'three')} size={72} color={RED}>3 skips each</Label>
        <EqSplit x={60} y={410} size={80} parts={[[T`8 - 5 = 3`, wf(scene, 5, 'three')]]} />
        <EqSplit x={60} y={530} size={80} parts={[[T`9 \times 3 =`, wf(scene, 5, 'nine')], [T`27`, wf(scene, 5, 'twenty')], [W('skips'), wf(scene, 5, 'skips', 0, 0, 1)]]} />
        <Label x={60} y={650} center={false} start={wf(scene, 5, 'odd') - 6} size={88} color={RED}>odd again!</Label>
      </Win>
    </>
  );
};

// ---------- variant ----------
const VAL2 = [7, 9, 12, 15];
/** One person (index 0) and the 5 they shake hands with: the size of the party stays open. */
const fan = (x: number, y: number, R: number): P[] => [[x, y], ...[15, 52.5, 90, 127.5, 165].map((d): P => [x + R * Math.cos((d * Math.PI) / 180), y + R * Math.sin((d * Math.PI) / 180)])];
const Variant: SceneComponent = ({ scene }) => {
  const tFive = wf(scene, 0, 'five');
  const pts = fan(1500, 420, 270);
  const edges: Ed[] = [1, 2, 3, 4, 5].map((b, j) => ({ a: 0, b, at: tFive + j * 5, col: GRN }));
  return (
    <>
      <Chip x={60} y={150} start={0} color={GRN} size={56}>Your turn!</Chip>
      <Crowd pts={pts} r={42} start={0} gap={2} edges={edges} tk={[{ i: 0, at: tFive, txt: '5', fill: '#d3f3e3', edge: GRN }]} />
      <Label x={1500} y={255} start={wf(scene, 1, 'people')} size={64} color={VIO}>? people in all</Label>
      <EqSplit x={60} y={270} size={72} parts={[[W('Each person shakes hands'), wf(scene, 0, 'each')]]} />
      <EqSplit x={60} y={355} size={72} parts={[[W('with exactly'), wf(scene, 0, 'exactly')], [W('5'), tFive], [W('others.'), wf(scene, 0, 'others')]]} />
      <EqSplit x={60} y={465} size={72} parts={[[W('How many people could be there?'), at(scene, 1)]]} />
      <Choices x={60} y={580} size={64} vals={VAL2} showAt={['seven', 'nine', 'twelve', 'fifteen'].map((w) => wf(scene, 1, w))} />
    </>
  );
};

const Pause2: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  return (
    <>
      <Chip x={60} y={140} start={0} color={GRN} size={50}>Your turn!</Chip>
      <div style={{ position: 'absolute', left: 60, top: 248, width: 1240, boxSizing: 'border-box', background: C.card, borderRadius: 28, padding: '16px 44px', boxShadow: '0 6px 24px rgba(30,40,80,0.08)', fontSize: 52, fontWeight: 700, lineHeight: 1.4, ...fadeUp(f, 0, 8) }}>
        Each person shakes hands with exactly 5 others. How many people could be there?
      </div>
      <Choices x={60} y={452} size={56} vals={VAL2} />
      <Crowd pts={fan(420, 625, 165)} r={30} start={0} gap={0} edges={[1, 2, 3, 4, 5].map((b) => ({ a: 0, b, at: 0, col: GRN }))} tk={[{ i: 0, at: 0, txt: '5', fill: '#d3f3e3', edge: GRN }]} />
      <Label x={890} y={670} start={0} size={56} color={VIO}>? people in all</Label>
      <Countdown scene={scene} seconds={5} x={1600} y={590} tick={TICK} />
    </>
  );
};

const VarAnswer: SceneComponent = ({ scene }) => {
  const L = [0, 1, 2, 3, 4].map((i) => at(scene, i));
  const end = lineEnd(scene, 3);
  const tEven = wf(scene, 2, 'even');
  const tS = wf(scene, 2, 'even', 0, 0, 1);
  const ring = circ(1440, 480, 290, 12);
  const tAcross = wf(scene, 4, 'across');
  const edges: Ed[] = [];
  const sides = [[1, wf(scene, 4, 'two')], [2, wf(scene, 4, 'each')], [11, wf(scene, 4, 'side')], [10, wf(scene, 4, 'side', 0, 6)]];
  for (const [b, t] of sides) edges.push({ a: 0, b, at: t, col: GRN, w: 10 });
  edges.push({ a: 0, b: 6, at: tAcross, col: GRN, w: 10 });
  const used = new Set(['0-1', '0-2', '0-11', '0-10', '0-6']);
  let n = 0;
  for (let i = 0; i < 12; i++) {
    for (const d of [1, 2, 6]) {
      const b = (i + d) % 12;
      if (d === 6 && i >= 6) continue;
      if (used.has(`${Math.min(i, b)}-${Math.max(i, b)}`)) continue;
      edges.push({ a: i, b, at: tAcross + 14 + n });
      n++;
    }
  }
  return (
    <>
      <Win from={0} to={L[3]}>
        <EqSplit x={60} y={200} size={72} parts={[[W('total ='), wf(scene, 0, 'total')], [T`5`, wf(scene, 0, 'five')], [T`\times`, wf(scene, 0, 'times')], [W('the number of people'), wf(scene, 0, 'number')]]} />
        <EqSplit x={60} y={320} size={72} parts={[[W('total is'), wf(scene, 1, 'total')], [W('even'), wf(scene, 1, 'even')]]} />
        <EqSplit x={60} y={440} size={72} parts={[[T`5`, wf(scene, 2, 'five')], [W('is odd, so'), wf(scene, 2, 'odd')], [W('the number of people must be'), wf(scene, 2, 'number')], [W('even'), tEven]]} />
      </Win>
      <Choices x={60} y={620} size={64} vals={VAL2} showAt={VAL2.map(() => wf(scene, 2, 'choice'))} strike={[tS, tS + 8, undefined, tS + 16]} greenAt={L[3] + 2} />
      <Badge x={420} y={330} value="12" start={L[3]} size={220} />
      <Confetti x={420} y={330} start={L[3]} seed={12} />
      <Crowd pts={ring} r={24} start={L[4]} gap={2} edges={edges} />
      <Chime start={end} />
    </>
  );
};

// ---------- recap ----------
const Recap: SceneComponent = ({ scene }) => {
  const L = [0, 1, 2].map((i) => at(scene, i));
  const two: P[] = [[770, 470], [1150, 470]];
  const ring = circ(960, 450, 150, 9);
  const tSame = wf(scene, 1, 'same');
  const tk: Tk[] = ring.map((_, i) => ({ i, at: tSame + i * 3, txt: 'k', fill: '#d9d1ff' }));
  return (
    <>
      <Win from={0} to={L[1] + 6}>
        <Crowd pts={two} r={60} start={wf(scene, 0, 'every')} gap={6} edges={[{ a: 0, b: 1, at: wf(scene, 0, 'handshake'), col: GRN, w: 10 }]} />
        <Chip x={770} y={295} center start={wf(scene, 0, 'both')} color={OK} soft size={56}>+1</Chip>
        <Chip x={1150} y={295} center start={wf(scene, 0, 'ends')} color={OK} soft size={56}>+1</Chip>
        <Chip x={960} y={650} center start={wf(scene, 0, 'even')} color={OK} size={64}>total is even</Chip>
      </Win>
      <Win from={L[1]}>
        <EqSplit x={960} y={170} center size={72} parts={[[W('odd crowd'), wf(scene, 1, 'odd')], [W('· same odd number'), tSame]]} />
        <Crowd pts={ring} r={34} start={wf(scene, 1, 'number')} gap={2} tk={tk} />
        <Label x={960} y={695} start={wf(scene, 1, 'handshakes') - 10} size={88} color={RED}>impossible</Label>
      </Win>
      <SignOff start={at(scene, 2, 0.4)} text="Try it at your next birthday party!" />
    </>
  );
};

const SCENES: Record<string, SceneComponent> = {
  intro: Intro,
  question: Question,
  asked: Asked,
  try1: Pause,
  'sol1-count': Count,
  'sol1-parity': Parity,
  'sol1-build': Build,
  sol2: Sol2,
  traps: Traps,
  variant: Variant,
  try2: Pause2,
  'variant-answer': VarAnswer,
  recap: Recap,
};

export const Video: React.FC<{ timeline: Timeline | null }> = ({ timeline }) =>
  timeline ? <Explainer timeline={timeline} scenes={SCENES} badge="AMC 8-style · Level 4" /> : null;

// YouTube thumbnail (`<slug>-thumb`): nine people in a circle, one pair shaking hands, a big "k = ?" in the middle. No answer, no choices.
export const Thumb: React.FC = () => {
  const R = 215, r = 46;
  const pts = circ(0, 0, R, 9);
  return (
    <ThumbFrame chip="AMC 8 Practice" lines={['Can', 'Everyone', 'Match?']}>
      <svg width={620} height={620} viewBox="-310 -310 620 620">
        <line x1={pts[0][0]} y1={pts[0][1]} x2={pts[1][0]} y2={pts[1][1]} stroke={GRN} strokeWidth={14} strokeLinecap="round" />
        {pts.map(([x, y], i) => (
          <g key={i} transform={`translate(${x} ${y})`}><Person r={r} fill={i < 2 ? '#d3f3e3' : SOFT} edge={i < 2 ? GRN : VIO} /></g>
        ))}
        <text textAnchor="middle" dominantBaseline="central" fontSize={120} fontWeight={900} fill={VIO} y={6}>k = ?</text>
      </svg>
    </ThumbFrame>
  );
};

export type { Scene };
