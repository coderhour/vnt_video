import { Audio, Sequence, staticFile, useCurrentFrame } from 'remotion';
import { ease, fadeUp, pop, range } from '../../lib/anim';
import { Explainer, at, type Scene, type SceneComponent, type Timeline } from '../../lib/Explainer';
import { Countdown } from '../../lib/PauseCard';
import { SignOff } from '../../lib/Brand';
import { Confetti, Mark } from '../../lib/ui';
import { C } from '../../lib/theme';
import { ThumbFrame } from '../../lib/Thumb';
import WORDS from './words.json';

export const SLUG = '2026-12-24-king-crosses-board';
const CHIME = staticFile(`${SLUG}/sfx/fs-541985.mp3`); // Freesound CC0, see sfx/FREESOUND-CREDITS.md
const TICK = staticFile(`${SLUG}/sfx/fs-668355.mp3`);

const INF = 1e9;
const INK = C.ink;
const OK = C.green;
const RED = C.red;
const VIO = C.violet;
type M = 'R' | 'U' | 'D';
const STEP: Record<M, [number, number]> = { R: [1, 0], U: [0, 1], D: [1, 1] };
const COL: Record<M, string> = { R: '#0cc281', U: '#7b61ff', D: '#f5a524' };
const TXT: Record<M, string> = { R: '#089a66', U: '#7b61ff', D: '#c97a00' }; // darker, for numbers on white
const NAME: Record<M, string> = { R: 'right', U: 'up', D: 'diagonal' };
const RUD: M[] = ['R', 'U', 'D'];

/** Trips from the bottom-left square to column c, row r (both from 0). */
const ways = (c: number, r: number): number => (c === 0 || r === 0 ? 1 : ways(c - 1, r) + ways(c, r - 1) + ways(c - 1, r - 1));

// ---------- word cues ----------
type Words = Record<string, [string, number][]>;
const WS = (s: Scene, i: number): [string, number][] =>
  (WORDS as unknown as Words)[`${s.id}:${i}`].flatMap(([w, f]) => w.split('-').map((p): [string, number] => [p, f]));
const toksOf = (p: string) => p.toLowerCase().split(/[^a-z0-9']+/).filter(Boolean);
/** Scene-relative frame of a spoken phrase in line i (its nth occurrence; `skip` words into it). Throws when absent. */
const wf = (s: Scene, i: number, phrase: string, skip = 0, off = 0, nth = 0) => {
  const ws = WS(s, i), toks = toksOf(phrase);
  let seen = 0;
  for (let k = 0; k + toks.length <= ws.length; k++) {
    if (toks.every((t, j) => ws[k + j][0] === t) && seen++ === nth) return s.lines[i].from + ws[k + skip][1] + off;
  }
  throw new Error(`phrase "${phrase}" #${nth} not in line ${i} of ${s.id}`);
};
/** Frames of a run of spoken words in order (words in between are skipped), after an optional phrase. */
const sq = (s: Scene, i: number, words: string, after?: string) => {
  const ws = WS(s, i);
  let cur = 0;
  if (after) {
    const toks = toksOf(after);
    const k = ws.findIndex((_, j) => toks.every((t, q) => ws[j + q]?.[0] === t));
    if (k < 0) throw new Error(`after "${after}" not in line ${i} of ${s.id}`);
    cur = k + toks.length;
  }
  return words.split(' ').map((w) => {
    let k = cur;
    while (k < ws.length && ws[k][0] !== w) k++;
    if (k >= ws.length) throw new Error(`word "${w}" not in line ${i} of ${s.id}`);
    cur = k + 1;
    return s.lines[i].from + ws[k][1];
  });
};
const lineEnd = (s: Scene, i: number) => {
  const ws = WS(s, i);
  return Math.min(s.lines[i].from + s.lines[i].frames - 4, s.lines[i].from + ws[ws.length - 1][1] + 14);
};

// ---------- text blocks ----------
const Label: React.FC<{ x: number; y: number; start?: number; end?: number; size?: number; color?: string; center?: boolean; children: React.ReactNode }> = ({
  x, y, start = -99, end = INF, size = 52, color = INK, center = false, children,
}) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, transform: `translateX(${center ? '-50%' : '0'}) translateY(${(1 - ease(f, start, 10)) * 12}px)`, whiteSpace: 'nowrap', lineHeight: 1.2, fontSize: size, fontWeight: 800, color, opacity: ease(f, start, 10) * (1 - ease(f, end - 7, 7)) }}>{children}</div>
  );
};
const Chip: React.FC<{ x: number; y: number; start: number; end?: number; color: string; size?: number; children: React.ReactNode }> = ({ x, y, start, end = INF, color, size = 50, children }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, transform: `scale(${pop(f, start)})`, transformOrigin: '0 50%', opacity: ease(f, start, 6) * (1 - ease(f, end - 7, 7)), whiteSpace: 'nowrap', background: color, color: '#fff', borderRadius: 999, padding: '8px 30px', fontSize: size, fontWeight: 900 }}>{children}</div>
  );
};
type Part = [React.ReactNode, number, string?];
/** Parts on one baseline; each keeps its place and shows at its own frame. */
const Eq: React.FC<{ x: number; y: number; parts: Part[]; size?: number; end?: number }> = ({ x, y, parts, size = 72, end = INF }) => {
  const f = useCurrentFrame();
  if (f < Math.min(...parts.map((p) => p[1])) || f >= end) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, whiteSpace: 'nowrap', display: 'flex', gap: size * 0.26, alignItems: 'center', lineHeight: 1.2, fontSize: size, fontWeight: 900, opacity: 1 - ease(f, end - 7, 7) }}>
      {parts.map(([t, s, c], i) => (
        <span key={i} style={{ color: c ?? INK, opacity: ease(f, s, 7), transform: `translateY(${(1 - ease(f, s, 9)) * 14}px)` }}>{t}</span>
      ))}
    </div>
  );
};
const Win: React.FC<{ from?: number; to?: number; children: React.ReactNode }> = ({ from = -99, to = INF, children }) => {
  const f = useCurrentFrame();
  if (f < from || f >= to) return null;
  return <>{children}</>; // hard cut: a fade would blink
};
const Chime: React.FC<{ start: number }> = ({ start }) => (
  <Sequence from={start} durationInFrames={60} layout="none">
    <Audio src={CHIME} volume={0.3} />
  </Sequence>
);
const Badge: React.FC<{ x: number; y: number; value: string; start: number; size?: number }> = ({ x, y, value, start, size = 240 }) => {
  const f = useCurrentFrame();
  if (f < start) return null;
  return (
    <div style={{ position: 'absolute', left: x - size / 2, top: y - size / 2, width: size, height: size, borderRadius: '50%', background: OK, color: '#fff', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: size * 0.5, fontWeight: 900, transform: `scale(${pop(f, start)})`, boxShadow: '0 16px 40px rgba(33, 196, 93, 0.35)' }}>
      {value}
      <svg width={80} height={80} viewBox="0 0 54 54" style={{ position: 'absolute', right: -8, bottom: -8 }}>
        <circle cx={27} cy={27} r={25} fill="#fff" stroke={OK} strokeWidth={4} />
        <path d="M15 28 L24 37 L40 19" stroke={OK} strokeWidth={6} fill="none" strokeLinecap="round" strokeLinejoin="round" />
      </svg>
    </div>
  );
};

// ---------- pieces ----------
/** Chess king in a 100×100 box centred on (0, 0). */
const KingG: React.FC<{ x: number; y: number; s: number }> = ({ x, y, s }) => (
  <g transform={`translate(${x} ${y}) scale(${s / 100})`} fill={INK} stroke="#fff" strokeWidth={5} strokeLinejoin="round" paintOrder="stroke">
    <path d="M -5 -50 H 5 V -41 H 14 V -31 H 5 V -20 H -5 V -31 H -14 V -41 H -5 Z" />
    <path d="M 0 -20 C 12 -30 42 -26 40 -4 C 39 10 28 16 26 26 H -26 C -28 16 -39 10 -40 -4 C -42 -26 -12 -30 0 -20 Z" />
    <path d="M -32 31 H 32 V 47 H -32 Z" />
  </g>
);
const starPts = (x: number, y: number, r: number) =>
  range(10).map((i) => { const a = ((-90 + i * 36) * Math.PI) / 180, q = i % 2 ? r * 0.45 : r; return `${x + Math.cos(a) * q},${y + Math.sin(a) * q}`; }).join(' ');
const ArrowG: React.FC<{ x1: number; y1: number; x2: number; y2: number; color: string; w: number; o?: number }> = ({ x1, y1, x2, y2, color, w, o = 1 }) => {
  const l = Math.hypot(x2 - x1, y2 - y1) || 1, ux = (x2 - x1) / l, uy = (y2 - y1) / l, h = Math.min(w * 2.4, l * 0.7);
  const bx = x2 - ux * h, by = y2 - uy * h, k = h * 0.62;
  return (
    <g opacity={o}>
      <line x1={x1} y1={y1} x2={bx + ux * 2} y2={by + uy * 2} stroke={color} strokeWidth={w} strokeLinecap="round" />
      <polygon points={`${x2},${y2} ${bx - uy * k},${by + ux * k} ${bx + uy * k},${by - ux * k}`} fill={color} />
    </g>
  );
};
/** A square tile with one move on it. */
const Tile: React.FC<{ m: M; size?: number }> = ({ m, size = 60 }) => {
  const [dx, dy] = STEP[m], k = m === 'D' ? 25 : 32;
  return (
    <svg width={size} height={size} viewBox="-50 -50 100 100" style={{ display: 'block', flex: 'none' }}>
      <rect x={-48} y={-48} width={96} height={96} rx={20} fill={COL[m]} />
      <ArrowG x1={-dx * k} y1={dy * k} x2={dx * k} y2={-dy * k} color="#fff" w={13} />
    </svg>
  );
};
/** A tile placed on the stage. */
const T: React.FC<{ m: M; x: number; y: number; size?: number; start?: number; end?: number }> = ({ m, x, y, size = 100, start = -99, end = INF }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  return <div style={{ position: 'absolute', left: x, top: y, transform: `scale(${pop(f, start)})` }}><Tile m={m} size={size} /></div>;
};
const Slot: React.FC<{ x: number; y: number; size?: number; start: number; end?: number }> = ({ x, y, size = 100, start, end = INF }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  return <div style={{ position: 'absolute', left: x, top: y, width: size, height: size, boxSizing: 'border-box', border: '5px dashed #b4bccd', borderRadius: 20, opacity: ease(f, start, 8) }} />;
};

// ---------- the board ----------
type Pos = [number, number];
type Num = { c: number; r: number; at: number; color?: string };
type Arr = { c: number; r: number; m: M; at: number; end?: number; t0?: number; t1?: number; x?: number };
type Glow = { c: number; r: number; at: number; end?: number; color?: string };
type Trip = { m: string; t: number[]; end?: number; dash?: boolean };
/** King's square after the moves already started, with a small hop during each. */
const kingAt = (f: number, tr: Trip): { p: Pos; lift: number } => {
  let p: Pos = [0, 0], lift = 0;
  tr.m.split('').forEach((m, i) => {
    const e = ease(f, tr.t[i], 12), [a, b] = STEP[m as M];
    p = [p[0] + a * e, p[1] + b * e];
    if (e > 0 && e < 1) lift = Math.sin(Math.PI * e) * 0.16;
  });
  return { p, lift };
};
/** W×H squares of side s, bottom-left square dark. `small` = the frame king and star shrink into their corners (numbers take the centre). */
const Board: React.FC<{
  x: number; y: number; s: number; W?: number; H?: number; nums?: Num[]; arrows?: Arr[]; glow?: Glow[]; trips?: Trip[]; king?: Pos; small?: number; star?: boolean; pulse?: { c: number; r: number; at: number }[]; mirror?: [number, number]; children?: React.ReactNode;
}> = ({ x, y, s, W = 4, H = 4, nums = [], arrows = [], glow = [], trips = [], king = [0, 0], small = INF, star = true, pulse = [], mirror, children }) => {
  const f = useCurrentFrame();
  const cx = (c: number) => x + (c + 0.5) * s, cy = (r: number) => y + (H - r - 0.5) * s;
  const k = ease(f, small, 14);
  const live = trips.filter((t) => f >= t.t[0] && f < (t.end ?? INF));
  const kg = live.length ? kingAt(f, live[live.length - 1]) : { p: king, lift: 0 };
  const beat = (c: number, r: number) => pulse.reduce((v, p) => (p.c === c && p.r === r && f > p.at && f < p.at + 40 ? 1 + 0.22 * Math.abs(Math.sin((Math.PI * (f - p.at)) / 20)) : v), 1);
  return (
    <svg style={{ position: 'absolute', left: 0, top: 0, overflow: 'visible' }} width={1920} height={1080}>
      {range(W * H).map((i) => { const c = i % W, r = Math.floor(i / W); return <rect key={i} x={x + c * s} y={y + (H - 1 - r) * s} width={s} height={s} fill={(c + r) % 2 ? '#ffffff' : '#dde3ee'} />; })}
      {glow.map((g, i) => f >= g.at && f < (g.end ?? INF) && (
        <rect key={i} x={x + g.c * s + 5} y={y + (H - 1 - g.r) * s + 5} width={s - 10} height={s - 10} rx={10} fill={g.color ?? OK} fillOpacity={0.2 * ease(f, g.at, 6)} stroke={g.color ?? OK} strokeWidth={7} strokeOpacity={ease(f, g.at, 6)} />
      ))}
      <rect x={x} y={y} width={W * s} height={H * s} rx={6} fill="none" stroke="#7d879b" strokeWidth={6} />
      {mirror && f >= mirror[0] && f < mirror[1] && range(H).flatMap((i) => [[0.02, 0.24], [0.76, 0.98]].map(([a, b]) => (
        <line key={`${i}${a}`} x1={x + (i + a) * s} y1={y + (H - i - a) * s} x2={x + (i + b) * s} y2={y + (H - i - b) * s} stroke={RED} strokeWidth={9} strokeLinecap="round" opacity={ease(f, mirror[0] + (i + a) * 10, 6)} />
      )))}
      {star && <polygon points={starPts(cx(W - 1) + k * s * 0.34, cy(H - 1) - k * s * 0.33, s * (0.34 - 0.2 * k) * beat(W - 1, H - 1))} fill={C.amber} stroke="#fff" strokeWidth={4} strokeLinejoin="round" />}
      {live.map((tr, j) => {
        let p: Pos = [0, 0];
        return tr.m.split('').map((m, i) => {
          const [a, b] = STEP[m as M], q = p, e = ease(f, tr.t[i], 12);
          p = [q[0] + a, q[1] + b];
          return e > 0 && <line key={`${j}-${i}`} x1={cx(q[0])} y1={cy(q[1])} x2={cx(q[0] + a * e)} y2={cy(q[1] + b * e)} stroke={COL[m as M]} strokeWidth={s * 0.085} strokeLinecap="round" strokeDasharray={tr.dash ? `${s * 0.02} ${s * 0.16}` : undefined} />;
        });
      })}
      {arrows.map((a, i) => {
        if (f < a.at || f >= (a.end ?? INF)) return null;
        const [dx, dy] = STEP[a.m], t0 = a.t0 ?? 0.37, t1 = a.t1 ?? 0.69, e = t0 + (t1 - t0) * (0.4 + 0.6 * ease(f, a.at, 10));
        const crossed = a.x !== undefined && f >= a.x, mx = cx(a.c + (dx * (t0 + t1)) / 2), my = cy(a.r + (dy * (t0 + t1)) / 2), q = s * 0.13;
        return (
          <g key={i} opacity={ease(f, a.at, 6)}>
            <ArrowG x1={cx(a.c + dx * t0)} y1={cy(a.r + dy * t0)} x2={cx(a.c + dx * e)} y2={cy(a.r + dy * e)} color={COL[a.m]} w={s * 0.085} o={crossed ? 0.45 : 1} />
            {crossed && <path d={`M ${mx - q} ${my - q} L ${mx + q} ${my + q} M ${mx - q} ${my + q} L ${mx + q} ${my - q}`} stroke={RED} strokeWidth={s * 0.075} strokeLinecap="round" opacity={ease(f, a.x!, 6)} />}
          </g>
        );
      })}
      <KingG x={cx(kg.p[0]) - k * s * 0.33} y={cy(kg.p[1]) - kg.lift * s + k * s * 0.32} s={s * (0.68 - 0.42 * k) * beat(kg.p[0], kg.p[1])} />
      {nums.map((n, i) => f >= n.at && (
        <text key={i} x={cx(n.c)} y={cy(n.r)} dy="0.35em" textAnchor="middle" fontSize={Math.max(48, s * 0.4)} fontWeight={900} fill={n.color ?? INK} opacity={ease(f, n.at, 5)} transform={`translate(${cx(n.c)} ${cy(n.r)}) scale(${(0.6 + 0.4 * pop(f, n.at)) * beat(n.c, n.r)}) translate(${-cx(n.c)} ${-cy(n.r)})`}>{ways(n.c, n.r)}</text>
      ))}
      {children}
    </svg>
  );
};

/** One "add the three neighbors" step: t = frames of the left, below and diagonal terms, res = frame of the total. */
type Sum = { c: number; r: number; t: number[]; res: number; end: number };
const sumArrows = (S: Sum[]): Arr[] => S.flatMap((q) => RUD.map((m, i) => ({ c: q.c - STEP[m][0], r: q.r - STEP[m][1], m, at: q.t[i], end: q.end })));
const sumGlow = (S: Sum[]): Glow[] => S.flatMap((q) => [
  { c: q.c, r: q.r, at: q.t[0], end: q.end },
  ...RUD.map((m, i) => ({ c: q.c - STEP[m][0], r: q.r - STEP[m][1], at: q.t[i], end: q.end, color: COL[m] })),
]);
const sumParts = (q: Sum, res = true): Part[] => {
  const v = RUD.map((m) => ways(q.c - STEP[m][0], q.r - STEP[m][1]));
  return [
    ...RUD.flatMap((m, i): Part[] => [...(i ? [['+', q.t[i]] as Part] : []), [v[i], q.t[i], TXT[m]]]),
    ...(res ? [['=', q.res] as Part, [ways(q.c, q.r), q.res] as Part] : []),
  ];
};
/** Three rows "from the left / below / the diagonal". */
const FromList: React.FC<{ x: number; y: number; t: number[]; end?: number }> = ({ x, y, t, end }) => (
  <>
    {RUD.map((m, i) => (
      <Label key={m} x={x} y={y + i * 110} start={t[i]} end={end} size={58}>
        <span style={{ display: 'flex', gap: 28, alignItems: 'center' }}><Tile m={m} size={80} /> from {['the left', 'below', 'the diagonal'][i]}</span>
      </Label>
    ))}
  </>
);

// ---------- question card and choices ----------
const CARD: React.CSSProperties = { position: 'absolute', boxSizing: 'border-box', background: C.card, borderRadius: 28, padding: '16px 34px', boxShadow: '0 6px 24px rgba(30,40,80,0.08)', fontSize: 48, fontWeight: 600, lineHeight: 1.28 };
const QCard: React.FC<{ w: number; y?: number; m?: number[] }> = ({ w, y = 122, m = [] }) => {
  const f = useCurrentFrame();
  const mk = (i: number, c: React.ReactNode) => (m[i] === undefined ? c : <Mark on={m[i]}>{c}</Mark>);
  return (
    <div style={{ ...CARD, left: 50, top: y, width: w, ...fadeUp(f, m[0] > 0 ? 0 : -99, 8) }}>
      A king starts in the {mk(0, <><Nb>bottom-left</Nb> square</>)} of a <Nb>4 by 4</Nb> board. Each move takes it {mk(1, 'one square right')}, {mk(2, 'one square up')}, or {mk(3, 'one square diagonally up and to the right')}. In {mk(4, 'how many ways')} can it reach the {mk(5, <><Nb>top-right</Nb> square</>)}?
    </div>
  );
};
const Nb: React.FC<{ children: React.ReactNode }> = ({ children }) => <span style={{ whiteSpace: 'nowrap' }}>{children}</span>;
const VCard: React.FC<{ w: number; y: number; m?: number[] }> = ({ w, y, m = [] }) => {
  const f = useCurrentFrame();
  const mk = (i: number, c: React.ReactNode) => (m[i] === undefined ? c : <Mark on={m[i]}>{c}</Mark>);
  return (
    <div style={{ ...CARD, left: 50, top: y, width: w, ...fadeUp(f, m.length ? 0 : -99, 8) }}>
      {mk(0, 'Same king, same moves.')} The board is {mk(1, <Nb>5 squares wide</Nb>)} and {mk(2, <Nb>3 squares tall</Nb>)}. In {mk(3, 'how many ways')} can it get from the <Nb>bottom-left</Nb> square to the {mk(4, <><Nb>top-right</Nb> square</>)}?
    </div>
  );
};
const VAL = [20, 27, 48, 63, 64];
const ChoiceRow: React.FC<{ x: number; y: number; pulses?: number[]; hot?: [number, number, number][]; strike?: [number, number][]; greenAt?: number }> = ({ x, y, pulses = [], hot = [], strike = [], greenAt = INF }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x, top: y, display: 'flex', gap: 20 }}>
      {VAL.map((v, i) => {
        const p = pulses[i] !== undefined && f > pulses[i] && f < pulses[i] + 26 ? Math.sin((Math.PI * (f - pulses[i])) / 26) : 0;
        const green = i === 3 && f >= greenAt, red = hot.some(([c, a, b]) => c === i && f >= a && f < b);
        const st = strike.find(([c]) => c === i);
        return (
          <div key={i} style={{ position: 'relative', whiteSpace: 'nowrap', width: 172, textAlign: 'center', boxSizing: 'border-box', background: green ? OK : C.card, color: green ? '#fff' : INK, border: `5px solid ${green ? OK : red ? RED : p > 0.01 ? VIO : 'transparent'}`, borderRadius: 18, padding: '5px 0', fontSize: 50, lineHeight: 1.2, fontWeight: 800, boxShadow: '0 4px 14px rgba(30,40,80,0.08)', transform: `scale(${1 + 0.08 * p})` }}>
            <span style={{ color: green ? '#fff' : VIO }}>{'ABCDE'[i]}</span> {v}
            {st && f >= st[1] && <div style={{ position: 'absolute', left: 8, right: 8, top: '46%', height: 8, borderRadius: 4, background: RED, transform: `rotate(-12deg) scaleX(${ease(f, st[1], 8)})` }} />}
          </div>
        );
      })}
    </div>
  );
};

// ---------- intro, question, asked, pause ----------
const Intro: SceneComponent = ({ scene }) => {
  const heads = wf(scene, 0, 'heads');
  return (
    <>
      <Board x={200} y={140} s={170} trips={[{ m: 'RDUD', t: [0, 1, 2, 3].map((i) => heads + i * 19) }]} />
      <Label x={1010} y={300} start={wf(scene, 0, 'how many')} size={110} color={VIO}>How many</Label>
      <Label x={1010} y={440} start={wf(scene, 0, 'different')} size={110} color={VIO}>different trips?</Label>
    </>
  );
};

const QB = { x: 1240, y: 130, s: 150 };
const QCHY = 495;
const Question: SceneComponent = ({ scene }) => {
  const mv = [wf(scene, 2, 'one square right'), wf(scene, 2, 'one square up'), wf(scene, 2, 'diagonally')];
  return (
    <>
      <QCard w={1140} m={[wf(scene, 1, 'bottom left'), ...mv, wf(scene, 3, 'how many ways'), wf(scene, 3, 'top right')]} />
      <ChoiceRow x={90} y={QCHY} pulses={['twenty', 'twenty seven', 'forty eight', 'sixty three', 'sixty four'].map((w) => wf(scene, 4, w))} />
      {RUD.map((m, i) => (
        <Label key={m} x={110 + [0, 330, 590][i]} y={625} start={mv[i]} size={56} color={TXT[m]}>
          <span style={{ display: 'flex', gap: 20, alignItems: 'center' }}><Tile m={m} size={80} /> {NAME[m]}</span>
        </Label>
      ))}
      <Board {...QB} pulse={[{ c: 0, r: 0, at: wf(scene, 1, 'king') }, { c: 3, r: 3, at: wf(scene, 3, 'top right') }]} arrows={RUD.map((m, i) => ({ c: 0, r: 0, m, at: mv[i], t0: 0.42, t1: 1.05 }))} />
    </>
  );
};

const Asked: SceneComponent = ({ scene }) => {
  const t1 = wf(scene, 0, 'trip'), t2 = wf(scene, 0, 'change');
  const ts = [[0, 1, 2, 3].map((i) => t1 + i * 15), [0, 1, 2, 3].map((i) => t2 + i * 12)];
  const row = (tr: string, t: number[], y: number) => tr.split('').map((m, i) => <T key={i} m={m as M} x={110 + i * 88} y={y} size={76} start={t[i]} />);
  return (
    <>
      <QCard w={1140} m={range(6).map(() => -99)} />{/* marks stay on: same line breaks as in the question scene */}
      <ChoiceRow x={90} y={QCHY} />
      <Board {...QB} trips={[{ m: 'RUDD', t: ts[0], end: t2 - 1 }, { m: 'URDD', t: ts[1] }]} />
      {row('RUDD', ts[0], 612)}
      {row('URDD', ts[1], 714)}
      <Label x={500} y={620} start={t1 + 45} size={50}>trip 1</Label>
      <Label x={500} y={722} start={t2 + 36} size={50}>trip 2</Label>
      <Chip x={720} y={662} start={wf(scene, 0, 'different trip')} color={VIO} size={50}>different trips</Chip>
    </>
  );
};

const Pause: SceneComponent = ({ scene }) => (
  <>
    <QCard w={800} y={135} />
    <ChoiceRow x={50} y={730} />
    <Board x={890} y={180} s={120} />
    <Countdown scene={scene} seconds={5} x={1640} y={430} tick={TICK} />
  </>
);

// ---------- solution 1 ----------
const SB = { x: 110, y: 130, s: 172 };
const PX = 900;
const EDGE = (at_: number): Num[] => [...range(4).map((c) => ({ c, r: 0, at: at_ })), ...[1, 2, 3].map((r) => ({ c: 0, r, at: at_ }))];
const Edges: SceneComponent = ({ scene }) => {
  const one = wf(scene, 1, 'gets a one', 2), onesR = wf(scene, 2, 'gets a one', 2), onesU = wf(scene, 3, 'all ones', 1);
  const goR = wf(scene, 2, 'only go right'), goU = wf(scene, 3, 'only go up');
  const nums: Num[] = [{ c: 0, r: 0, at: one }, ...[1, 2, 3].map((c, i) => ({ c, r: 0, at: onesR + i * 5 })), ...[1, 2, 3].map((r, i) => ({ c: 0, r, at: onesU + i * 5 }))];
  const L = [1, 2, 3].map((i) => at(scene, i));
  return (
    <>
      <Board {...SB} small={wf(scene, 0, 'write')} nums={nums}
        glow={[{ c: 0, r: 0, at: L[0], end: L[1] }, ...[1, 2, 3].map((c) => ({ c, r: 0, at: wf(scene, 2, 'bottom'), end: L[2], color: COL.R })), ...[1, 2, 3].map((r) => ({ c: 0, r, at: wf(scene, 3, 'left'), color: COL.U }))]}
        arrows={[...range(3).map((c) => ({ c, r: 0, m: 'R' as M, at: goR + c * 10, end: L[2] })), ...range(3).map((r) => ({ c: 0, r, m: 'U' as M, at: goU + r * 8 }))]} />
      <Label x={PX} y={170} start={0} size={62} color={VIO}>In each square, write:</Label>
      <Label x={PX} y={255} start={wf(scene, 0, 'how many ways')} size={62} color={VIO}>how many ways to get there</Label>
      <Label x={PX} y={400} start={wf(scene, 1, 'one way')} size={58}>Start: 1 way (don't move)</Label>
      <Label x={PX} y={510} start={goR} size={58} color={TXT.R}><span style={{ display: 'flex', gap: 24, alignItems: 'center' }}><Tile m="R" size={80} /> Bottom row: right only</span></Label>
      <Label x={PX} y={620} start={goU} size={58} color={TXT.U}><span style={{ display: 'flex', gap: 24, alignItems: 'center' }}><Tile m="U" size={80} /> Left side: up only</span></Label>
    </>
  );
};

const Fill: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L = scene.lines.map((_, i) => at(scene, i));
  const from = [wf(scene, 0, 'from the left'), wf(scene, 0, 'from below'), wf(scene, 0, 'from the diagonal')];
  const a = sq(scene, 2, 'one one one three three one one five'), b = sq(scene, 3, 'one three one five five five three thirteen'), c = sq(scene, 4, 'thirteen seven five twenty');
  const last = wf(scene, 2, 'the last'), seven = wf(scene, 2, 'is seven', 1), tb = wf(scene, 3, 'then'), t63 = L[7];
  const e = sq(scene, 6, 'twenty twenty thirteen');
  const mir = wf(scene, 5, 'mirror');
  const S: Sum[] = [
    { c: 1, r: 1, t: a.slice(0, 3), res: a[3], end: a[4] },
    { c: 2, r: 1, t: a.slice(4, 7), res: a[7], end: last },
    { c: 3, r: 1, t: [last, last, last], res: seven, end: L[3] },
    { c: 1, r: 2, t: b.slice(0, 3), res: b[3], end: tb },
    { c: 2, r: 2, t: b.slice(4, 7), res: b[7], end: L[4] },
    { c: 3, r: 2, t: c.slice(0, 3), res: c[3], end: mir },
    { c: 3, r: 3, t: e, res: t63, end: INF },
  ];
  // the right column's numbers slide across the long diagonal onto the top row and land on their words
  const land = sq(scene, 5, 'one seven twenty', 'starts');
  const px = (cc: number, r: number): Pos => [SB.x + (cc + 0.5) * SB.s, SB.y + (3.5 - r) * SB.s];
  const intro: Sum = { c: 1, r: 1, t: from, res: INF, end: S[0].end }; // same square as S[0], so its arrows just stay on
  return (
    <>
      <Confetti x={1400} y={420} start={t63} seed={7} />
      <Board {...SB} small={-99} mirror={[mir, L[6]]}
        nums={[...EDGE(-99), ...S.slice(0, 6).map((q) => ({ c: q.c, r: q.r, at: q.res })), { c: 1, r: 3, at: land[1] }, { c: 2, r: 3, at: land[2] }, { c: 3, r: 3, at: t63, color: '#128a3e' }]}
        arrows={sumArrows([intro, ...S.slice(1)])}
        glow={[{ c: 1, r: 1, at: 0, end: from[0] + 8 }, ...sumGlow([intro, ...S.slice(1)]), ...[0, 1, 2].flatMap((i) => [{ c: 3, r: i, at: land[i] - 24, end: L[6], color: VIO }, { c: i, r: 3, at: land[i], end: L[6], color: VIO }])]}
      >
        {[0, 1, 2].map((i) => {
          if (f < land[i] - 24 || f >= land[i]) return null;
          const p = ease(f, land[i] - 24, 24), A = px(3, i), B = px(i, 3);
          return <text key={i} x={A[0] + (B[0] - A[0]) * p} y={A[1] + (B[1] - A[1]) * p} dy="0.35em" textAnchor="middle" fontSize={SB.s * 0.4} fontWeight={900} fill={VIO} stroke="#fff" strokeWidth={8} paintOrder="stroke">{ways(3, i)}</text>;
        })}
      </Board>

      <Win to={a[0]}>
        <Label x={PX} y={170} size={62} color={VIO}>The last move came…</Label>
        <FromList x={PX} y={290} t={from} />
        <Chip x={PX} y={650} start={wf(scene, 1, 'add')} color={OK} size={60}>add the three numbers</Chip>
      </Win>
      <Win from={a[0]} to={mir}>
        <Label x={PX} y={135} size={54} color={VIO}>Second row</Label>
        {S.slice(0, 3).map((q, i) => <Eq key={i} x={PX} y={205 + i * 92} parts={sumParts(q)} size={70} />)}
        <Label x={PX} y={495} start={L[3]} size={54} color={VIO}>Third row</Label>
        {S.slice(3, 6).map((q, i) => <Eq key={i} x={PX} y={565 + i * 92} parts={sumParts(q)} size={70} />)}
      </Win>
      <Win from={mir} to={L[6]}>
        <Label x={PX} y={230} size={72} color={VIO}>Swap right and up:</Label>
        <Label x={PX} y={350} start={mir} size={72} color={RED}>a mirror image</Label>
        <Label x={PX} y={470} start={wf(scene, 5, 'so the top')} size={62}>Top row matches right side</Label>
      </Win>
      <Win from={L[6]}>
        <Label x={PX} y={170} size={62} color={VIO}>The last square</Label>
        <Eq x={PX} y={280} parts={sumParts(S[6], false)} size={96} />
        <Badge x={1150} y={590} value="63" start={t63} size={270} />
        <Label x={1330} y={545} start={t63} size={80} color="#128a3e">ways</Label>
      </Win>
      <Chime start={lineEnd(scene, 7)} />
    </>
  );
};

// ---------- solution 2 ----------
const TX = 600;
const Sol2: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L = scene.lines.map((_, i) => at(scene, i));
  const w1 = (p: string, k = 0) => wf(scene, 1, p, k);
  const n2 = sq(scene, 2, 'six five four over six twenty', 'for the rights');
  const n4 = sq(scene, 4, 'four three over two', 'for the rights');
  const n5 = sq(scene, 5, 'five times six thirty', 'five spots');
  const n6 = sq(scene, 6, 'four three twelve');
  const n8 = sq(scene, 8, 'twenty plus thirty plus twelve plus one is sixty');
  const l4 = wf(scene, 4, 'six orders');
  const STAY = 70; // a finished sum stays this long, into the next line
  const rp = wf(scene, 3, 'replaces'), lv = wf(scene, 3, 'leaves');
  const spots = [13, 37, 55, 73, 91].map((d) => L[5] + d); // words: "before" 28, "between" 55, "after" 80; steps >= 18
  const seg = (t: number, n: number, d = 9) => range(n).map((i) => t + i * d);
  const at5 = spots.filter((s) => f >= s).length - 1;
  const five = 'RURU';
  const trips: Trip[] = [
    { m: 'RRRUUU', t: [...seg(w1('three right'), 3), ...seg(w1('three up'), 3)], end: L[3] },
    { m: 'DRRUU', t: [wf(scene, 3, 'one diagonal', 1, 0, 1), ...seg(wf(scene, 3, 'two rights', 1), 2), ...seg(wf(scene, 3, 'two ups', 0), 2)], end: l4 },
    ...(at5 >= 0 ? [{ m: `${five.slice(0, at5)}D${five.slice(at5)}`, t: [-99, -99, -99, -99, -99], end: L[6] }] : []),
    { m: 'DRDU', t: [L[6], wf(scene, 6, 'for the right'), wf(scene, 6, 'for the right') + 12, wf(scene, 6, 'for the up')], end: L[7] },
    { m: 'DDD', t: seg(wf(scene, 7, 'three diagonals'), 3, 14) },
  ];
  const heads = wf(scene, 0, 'how many');
  const res = [n2[5], n5[3], n6[2], wf(scene, 7, 'one trip')];
  const act = [[L[1], L[3]], [L[3], L[6]], [L[6], L[7]], [L[7], L[8]]];
  const six = wf(scene, 1, "that's six moves", 1);
  const orders = ['RRUU', 'RURU', 'RUUR', 'URRU', 'URUR', 'UURR'];
  const pickR = wf(scene, 2, 'for the rights', 2);
  const S0 = 110, sx = (i: number) => TX + i * 135;
  return (
    <>
      <Board x={60} y={150} s={118} trips={trips} />

      {/* the four cases */}
      {range(4).map((i) => {
        const on = f >= act[i][0] && f < act[i][1];
        return (
          <div key={i} style={{ position: 'absolute', left: TX + i * 318, top: 655, width: 302, height: 178, boxSizing: 'border-box', background: C.card, borderRadius: 24, border: `6px solid ${on ? COL.D : C.line}`, textAlign: 'center', fontWeight: 900, paddingTop: 8, ...fadeUp(f, heads + i * 8, 10) }}>
            <div style={{ fontSize: 48, lineHeight: 1.2, color: TXT.D }}>{i} diagonal{i === 1 ? '' : 's'}</div>
            <div style={{ fontSize: 78, lineHeight: 1.2, opacity: ease(f, res[i], 6), transform: `scale(${pop(f, res[i])})` }}>{[20, 30, 12, 1][i]}</div>
          </div>
        );
      })}

      <Win to={L[1]}>
        <Label x={TX} y={200} size={80} color={VIO}>Is it really 63?</Label>
        <Label x={TX} y={340} start={wf(scene, 0, 'sort')} size={62}>Sort the trips by</Label>
        <Label x={TX} y={430} start={heads} size={62} color={TXT.D}><span style={{ display: 'flex', gap: 24, alignItems: 'center' }}><Tile m="D" size={90} /> how many diagonals</span></Label>
      </Win>

      {/* no diagonals */}
      <Win from={L[1]} to={L[2]}>
        <Label x={TX} y={150} size={56} color={VIO}>3 right and 3 up</Label>
        {range(6).map((i) => <T key={i} m={i < 3 ? 'R' : 'U'} x={sx(i)} y={250} size={S0} start={trips[0].t[i]} />)}
      </Win>
      <Label x={TX} y={400} start={six} end={n2[0] - 4} size={72}>6 moves</Label>
      <Win from={L[2]} to={L[3]}>
        <Label x={TX} y={150} size={56} color={VIO}>Pick 3 of the 6 spots for “right”</Label>
        {range(6).map((i) => <Slot key={i} x={sx(i)} y={240} size={S0} start={-99} />)}
        {[0, 2, 3].map((i, j) => <T key={i} m="R" x={sx(i)} y={240} size={S0} start={pickR + j * 6} />)}
        {[1, 4, 5].map((i, j) => <T key={i} m="U" x={sx(i)} y={240} size={S0} start={pickR + 24 + j * 4} />)}
      </Win>
      <Eq x={TX} y={390} size={82} end={n2[5] + STAY} parts={[['6', n2[0]], ['× 5', n2[1]], ['× 4', n2[2]], ['÷ 6', n2[3], RED], ['= 20', n2[5]]]} />
      <Label x={TX} y={520} start={n2[3]} end={n2[5] + STAY} size={54} color={RED}>÷ 6: same 3 spots, picked in 6 orders</Label>

      {/* one diagonal */}
      <Win from={L[3]} to={l4}>
        <T m="D" x={TX} y={150} size={S0} start={wf(scene, 3, 'one diagonal', 1)} />
        <Label x={TX + 135} y={170} start={rp} size={56}>replaces</Label>
        <T m="R" x={TX + 390} y={150} size={S0} start={wf(scene, 3, 'one right', 1)} />
        <Label x={TX + 520} y={160} start={wf(scene, 3, 'and one up')} size={72}>+</Label>
        <T m="U" x={TX + 580} y={150} size={S0} start={wf(scene, 3, 'one up', 1)} />
        <Label x={TX} y={330} start={lv} size={56} color={VIO}>Now it's 5 moves</Label>
        {'DRRUU'.split('').map((m, i) => <T key={i} m={m as M} x={sx(i)} y={420} size={S0} start={trips[1].t[i]} />)}
      </Win>
      <Win from={l4} to={L[5]}>
        {orders.map((o, i) => o.split('').map((m, j) => <T key={`${i}${j}`} m={m as M} x={TX + (i % 3) * 330 + j * 72} y={150 + Math.floor(i / 3) * 90} size={66} start={i ? l4 + i * 6 : -99} />))}
        <Label x={TX + 1000} y={195} start={l4} size={62} color={VIO}>6 orders</Label>
        <Label x={TX} y={350} start={wf(scene, 4, 'pick two')} size={56} color={VIO}>Pick 2 of the 4 spots for “right”</Label>
      </Win>
      {/* these stay on through "before, between, after", so they can be read */}
      <Label x={TX} y={545} start={n4[2]} end={n5[0] - 8} size={54} color={RED}>÷ 2: same 2 spots, picked in 2 orders</Label>
      <Eq x={TX} y={435} size={82} end={n5[0] - 8} parts={[['4', n4[0]], ['× 3', n4[1]], ['÷ 2', n4[2], RED], ['= 6 orders', n4[3] + 4]]} />
      <Win from={L[5]} to={L[6]}>
        {range(4).map((i) => <T key={i} m={five[i] as M} x={TX + 122 + i * 244} y={150} size={S0} />)}
        {range(5).map((i) => <Slot key={i} x={TX + i * 244} y={150} size={S0} start={spots[i]} />)}
        {at5 >= 0 && <T m="D" x={TX + at5 * 244} y={150} size={S0} />}
        {range(5).map((i) => <Label key={i} center x={TX + i * 244 + S0 / 2} y={268} start={spots[i]} size={52} color={TXT.D}>{i + 1}</Label>)}
        <Label x={TX} y={350} start={wf(scene, 5, 'five spots')} size={56} color={TXT.D}>5 spots for the diagonal</Label>
      </Win>
      <Eq x={TX} y={435} size={82} end={n5[3] + STAY} parts={[['5', n5[0], TXT.D], ['× 6', n5[1]], ['= 30', n5[3]]]} />

      {/* two diagonals */}
      <Win from={L[6]} to={L[7]}>
        {'DDRU'.split('').map((m, i) => <T key={i} m={m as M} x={sx(i)} y={135} size={S0} start={[-99, -99, wf(scene, 6, 'one right', 1), wf(scene, 6, 'one up', 1)][i]} />)}
        {range(4).map((i) => <Slot key={i} x={sx(i)} y={290} size={S0} start={n5[3] + STAY} />)}
        <T m="R" x={sx(1)} y={290} size={S0} start={wf(scene, 6, 'for the right', 2)} />
        <T m="U" x={sx(3)} y={290} size={S0} start={wf(scene, 6, 'for the up', 2)} />
        <T m="D" x={sx(0)} y={290} size={S0} start={wf(scene, 6, 'for the up', 2) + 14} />
        <T m="D" x={sx(2)} y={290} size={S0} start={wf(scene, 6, 'for the up', 2) + 18} />
        <Label x={TX + 590} y={270} start={n6[0]} size={54} color={TXT.R}>4 spots for “right”,</Label>
        <Label x={TX + 590} y={340} start={n6[1]} size={54} color={TXT.U}>then 3 for “up”</Label>
      </Win>
      <Eq x={TX} y={450} size={90} end={n6[2] + STAY} parts={[['4', n6[0], TXT.R], ['× 3', n6[1], TXT.U], ['= 12', n6[2]]]} />

      {/* three diagonals */}
      <Win from={L[7]} to={L[8]}>
        {range(3).map((i) => <T key={i} m="D" x={sx(i)} y={200} size={S0} start={i ? trips[trips.length - 1].t[i] : -99} />)}
        <Label x={TX} y={380} start={res[3]} size={82}>1 trip, straight there</Label>
      </Win>

      <Win from={L[8]}>
        <Eq x={TX} y={170} size={92} parts={[['20', -99], ['+', n8[1]], ['30', n8[2]], ['+', n8[3]], ['12', n8[4]], ['+', n8[5]], ['1', n8[6]], ['=', n8[7]], ['63 ✓', n8[8], '#128a3e']]} />
        <Label x={TX} y={285} start={wf(scene, 8, 'same')} size={60} color="#128a3e">Same answer!</Label>
        <Chip x={TX} y={375} start={L[9]} color={VIO} size={50}>When to use it</Chip>
        <Label x={TX} y={472} start={wf(scene, 9, 'a few cases')} size={58}>just a few cases</Label>
        <Label x={TX} y={550} start={wf(scene, 9, 'each one')} size={58}>each one is quick to count</Label>
      </Win>
      <Chime start={lineEnd(scene, 8)} />
    </>
  );
};

// ---------- traps ----------
const Traps: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L = scene.lines.map((_, i) => at(scene, i));
  const B = { x: 70, y: 150, s: 135 }, X = 790;
  const forgets = wf(scene, 0, 'moves', 0, 10), edge = wf(scene, 2, 'edge'), noStep = wf(scene, 3, 'no step');
  const n1 = sq(scene, 1, 'three three three', 'three times'), n3 = sq(scene, 3, 'four four four');
  const o4 = [wf(scene, 4, 'three odd'), wf(scene, 4, 'odd numbers'), wf(scene, 4, 'numbers')], oo = wf(scene, 4, 'an odd number', 1);
  const all = wf(scene, 5, 'every number');
  const three: Arr[] = RUD.map((m) => ({ c: 0, r: 0, m, at: -99, t0: 0.42, t1: 1.05 }));
  const cross48 = wf(scene, 5, 'forty eight'), cross64 = wf(scene, 5, 'sixty four');
  const sTrip = wf(scene, 2, 'from three', 1), lTrip = wf(scene, 2, 'to six', 1);
  const dTrip = wf(scene, 2, 'anywhere'); // the 3-move trip lands on the star before the 6-move trip starts
  const nums = range(16).map((i) => ({ c: i % 4, r: Math.floor(i / 4), at: -99 }));
  const t3 = wf(scene, 1, 'three choices');
  return (
    <>
      {/* boards: hard cuts from one to the next */}
      {f < L[1] && <Board {...B} arrows={three.map((a) => (a.m === 'D' ? { ...a, x: forgets } : a))} />}
      {f >= L[1] && f < dTrip && <Board {...B} arrows={three} />}
      {f >= dTrip && f < edge && <Board {...B} trips={[{ m: 'DDD', t: [0, 1, 2].map((i) => dTrip + i * 8), end: lTrip }, { m: 'RRRUUU', t: range(6).map((i) => lTrip + i * 6) }]} />}
      {f >= edge && f < L[3] && <Board {...B} king={[3, 1]} arrows={RUD.map((m) => ({ c: 3, r: 1, m, at: edge, t0: 0.42, t1: m === 'U' ? 1.05 : 0.95, x: m === 'U' ? undefined : edge + 10 }))} />}
      {f >= L[3] && f < L[4] && <Board {...B} arrows={three} />}
      {f >= L[4] && <Board {...B} small={-99} nums={nums} glow={nums.filter((n) => f >= all || n.c * n.r === 0).map((n) => ({ ...n, at: f >= all ? all + (n.c + n.r) * 6 : wf(scene, 4, 'the ones'), color: VIO }))} />}

      <div style={{ position: 'absolute', left: 730, top: 140, width: 1130, height: 560, boxSizing: 'border-box', background: '#fff', border: `6px solid ${RED}`, borderRadius: 30, boxShadow: '0 6px 24px rgba(30,40,80,0.08)', ...fadeUp(f, -4, 8) }} />
      <ChoiceRow x={810} y={735} hot={[[0, L[0], L[1]], [1, L[1], L[3]], [4, L[3], L[4]], [2, L[4], INF], [4, cross64, INF]]} strike={[[2, cross48], [4, cross64]]} />

      <Win to={L[1]}>
        <Label x={X} y={170} start={-99} size={120} color={RED}>20</Label>
        <Label x={X} y={340} start={wf(scene, 0, 'only right')} size={62}><span style={{ display: 'flex', gap: 24, alignItems: 'center' }}>only <Tile m="R" size={90} /> and <Tile m="U" size={90} /></span></Label>
        <Label x={X} y={490} start={forgets} size={62} color={RED}><span style={{ display: 'flex', gap: 24, alignItems: 'center' }}>forgets the diagonal <Tile m="D" size={90} /></span></Label>
      </Win>
      <Win from={L[1]} to={L[3]}>
        <Label x={X} y={170} start={-99} size={120} color={RED}>27</Label>
        <Label x={X} y={330} start={t3} end={L[2]} size={76}>3 choices, 3 times</Label>
        <Eq x={X + 175} y={184} size={92} parts={[['= 3', n1[0]], ['× 3', n1[1]], ['× 3', n1[2]]]} />
      </Win>
      <Win from={L[2]} to={L[3]}>
        <Label x={X} y={315} size={58}>But trips differ in length:</Label>
        <Label x={X} y={403} start={sTrip} size={58}><span style={{ display: 'flex', gap: 14, alignItems: 'center' }}><span style={{ width: 230 }}>3 moves</span>{range(3).map((i) => <Tile key={i} m="D" size={76} />)}</span></Label>
        <Label x={X} y={493} start={lTrip} size={58}><span style={{ display: 'flex', gap: 14, alignItems: 'center' }}><span style={{ width: 230 }}>6 moves</span>{range(6).map((i) => <Tile key={i} m={i < 3 ? 'R' : 'U'} size={76} />)}</span></Label>
        <Label x={X} y={588} start={edge} size={58} color={RED}>At the edge: only 1 choice left</Label>
      </Win>
      <Win from={L[3]} to={L[4]}>
        <Label x={X} y={170} start={-99} size={120} color={RED}>64</Label>
        <Eq x={X} y={330} size={96} parts={[['4', n3[0]], ['× 4', n3[1]], ['× 4', n3[2]], ['= 64', n3[2] + 10]]} />
        <Label x={X} y={510} start={noStep} size={62} color={RED}>No step has 4 choices.</Label>
      </Win>
      <Win from={L[4]} to={L[5]}>
        <Label x={X} y={170} start={-99} size={120} color={RED}>48</Label>
        <Label x={X} y={380} start={wf(scene, 4, 'the ones')} size={66}>The 1s are odd.</Label>
      </Win>
      <Eq x={X} y={565} size={76} parts={[['odd', o4[0]], ['+ odd', o4[1]], ['+ odd', o4[2]], ['= odd', oo, VIO]]} />
      <Win from={L[5]}>
        <Label x={X} y={175} start={all} size={76} color={VIO}>Every number is odd!</Label>
        <Label x={X} y={310} start={cross48} size={72} color={RED}>48 is even: ruled out</Label>
        <Label x={X} y={420} start={cross64} size={72} color={RED}>64 is even: ruled out</Label>
      </Win>
    </>
  );
};

// ---------- variant ----------
const VB = { x: 960, y: 200, s: 145, W: 5, H: 3 };
const Variant: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const m = [wf(scene, 0, 'same king'), wf(scene, 0, 'five squares'), wf(scene, 0, 'three squares'), wf(scene, 1, 'how many ways'), wf(scene, 1, 'top right')];
  const X2 = VB.x + 5 * VB.s, Y2 = VB.y + 3 * VB.s;
  return (
    <>
      <VCard w={850} y={200} m={m} />
      <Board {...VB} pulse={[{ c: 0, r: 0, at: wf(scene, 1, 'bottom left') }, { c: 4, r: 2, at: m[4] }]} arrows={RUD.map((q) => ({ c: 0, r: 0, m: q, at: wf(scene, 0, 'same moves'), t0: 0.42, t1: 1.05 }))} />
      <svg style={{ position: 'absolute', left: 0, top: 0 }} width={1920} height={1080} stroke={VIO} strokeWidth={6} strokeLinecap="round" fill="none">
        <path d={`M ${VB.x} ${Y2 + 14} V ${Y2 + 38} M ${VB.x} ${Y2 + 26} H ${X2} M ${X2} ${Y2 + 14} V ${Y2 + 38}`} opacity={ease(f, m[1], 8)} />
        <path d={`M ${X2 + 14} ${VB.y} H ${X2 + 38} M ${X2 + 26} ${VB.y} V ${Y2} M ${X2 + 14} ${Y2} H ${X2 + 38}`} opacity={ease(f, m[2], 8)} />
      </svg>
      <Label center x={(VB.x + X2) / 2} y={Y2 + 48} start={m[1]} color={VIO} size={56}>5 wide</Label>
      <Label x={X2 + 48} y={VB.y + 185} start={m[2]} color={VIO} size={50}>3 tall</Label>
    </>
  );
};
const Pause2: SceneComponent = ({ scene }) => (
  <>
    <VCard w={740} y={180} />
    <Board x={830} y={270} s={112} W={5} H={3} />
    <Countdown scene={scene} seconds={5} x={1660} y={450} tick={TICK} />
  </>
);

const VarAnswer: SceneComponent = ({ scene }) => {
  const L = scene.lines.map((_, i) => at(scene, i));
  const VA = { x: 60, y: 190, s: 172, W: 5, H: 3 }, X = 1030;
  const bot = wf(scene, 0, 'ones along'), up = wf(scene, 0, 'ones up'), add = wf(scene, 0, 'add three');
  const two = sq(scene, 1, 'one three five seven nine');
  const b = sq(scene, 2, 'one three one five five five three thirteen'), c = sq(scene, 3, 'thirteen seven five twenty'), e = sq(scene, 4, 'twenty nine seven');
  const from = [0, 1, 2].map((i) => wf(scene, 0, 'three neighbors') + i * 9);
  const S: Sum[] = [
    // the voice only reads the totals of the second row, so each square's three arrows come in as the one before is done
    ...[1, 2, 3, 4].map((q) => ({ c: q, r: 1, t: [0, 0, 0].map(() => two[q] - 12), res: two[q], end: q < 4 ? two[q + 1] - 12 : L[2] })),
    { c: 1, r: 2, t: b.slice(0, 3), res: b[3], end: wf(scene, 2, 'then') },
    { c: 2, r: 2, t: b.slice(4, 7), res: b[7], end: L[3] },
    { c: 3, r: 2, t: c.slice(0, 3), res: c[3], end: e[0] },
    { c: 4, r: 2, t: e, res: L[5], end: INF },
  ];
  const demo: Sum = { c: 1, r: 1, t: from, res: INF, end: S[0].end }; // same square as S[0], so its arrows just stay on
  return (
    <>
      <Confetti x={1420} y={420} start={L[5]} seed={9} />
      <Board {...VA} small={-99}
        nums={[...range(5).map((q) => ({ c: q, r: 0, at: bot + q * 6 })), { c: 0, r: 1, at: up }, { c: 0, r: 2, at: up + 8 }, ...S.map((q, i) => ({ c: q.c, r: q.r, at: q.res, color: i === 7 ? '#128a3e' : undefined }))]}
        arrows={sumArrows([demo, ...S.slice(1)])} glow={sumGlow([demo, ...S.slice(1)])} />
      <Win to={two[0]}>
        <Label x={X} y={190} start={bot} size={62} color={VIO}>1s along two edges</Label>
        <Label x={X} y={300} start={add} size={62}>Then add three neighbors:</Label>
        <FromList x={X} y={400} t={from} />
      </Win>
      <Win from={two[0]} to={e[0]}>
        <Label x={X} y={150} size={54} color={VIO}>Second row</Label>
        <Eq x={X} y={225} size={72} parts={two.map((t, i): Part => [`${2 * i + 1}${i < 4 ? ',' : ''}`, t])} />
        <Label x={X} y={360} start={L[2]} size={54} color={VIO}>Third row</Label>
        {S.slice(4, 7).map((q, i) => <Eq key={i} x={X} y={435 + i * 100} parts={sumParts(q)} size={72} />)}
      </Win>
      <Win from={e[0]}>
        <Label x={X} y={170} size={62} color={VIO}>The last square</Label>
        <Eq x={X} y={270} parts={sumParts(S[7], false)} size={96} />
        <Badge x={1260} y={580} value="41" start={L[5]} size={270} />
        <Label x={1440} y={535} start={L[5]} size={80} color="#128a3e">ways</Label>
      </Win>
      <Chime start={lineEnd(scene, 5)} />
    </>
  );
};

// ---------- recap ----------
const Recap: SceneComponent = ({ scene }) => {
  const L1 = at(scene, 1), t = wf(scene, 0, 'where');
  const from = [t, t + 10, t + 20];
  return (
    <>
      <Win to={L1}>
        <Board x={180} y={200} s={270} W={2} H={2} star={false} arrows={sumArrows([{ c: 1, r: 1, t: from, res: INF, end: INF }]).map((a) => ({ ...a, t0: 0.2, t1: 0.6 }))} glow={[{ c: 1, r: 1, at: -99 }]} king={[1, 1]} />
        <Label x={860} y={190} size={72} color={VIO}>Where did the last</Label>
        <Label x={860} y={280} size={72} color={VIO}>move come from?</Label>
        <FromList x={860} y={400} t={from} />
        <Chip x={860} y={740} start={wf(scene, 0, 'add')} color={OK} size={56}>add up the ways</Chip>
      </Win>
      <Win from={L1}>
        <Board x={640} y={150} s={82} W={8} H={8} star={false} />
      </Win>
      <SignOff start={wf(scene, 1, 'see you')} text="See you next time!" />
    </>
  );
};

const SCENES: Record<string, SceneComponent> = {
  intro: Intro,
  question: Question,
  asked: Asked,
  try1: Pause,
  'sol1-edges': Edges,
  'sol1-fill': Fill,
  sol2: Sol2,
  traps: Traps,
  variant: Variant,
  try2: Pause2,
  'variant-answer': VarAnswer,
  recap: Recap,
};

export const Video: React.FC<{ timeline: Timeline | null }> = ({ timeline }) =>
  timeline ? <Explainer timeline={timeline} scenes={SCENES} badge="AMC 8-style · Level 4" /> : null;

// YouTube thumbnail: the board, the king's three moves, a "?" on the goal square. No numbers.
export const Thumb: React.FC = () => (
  <ThumbFrame chip="AMC 8 Practice" lines={['Count', 'the', <span key="t" style={{ color: RED }}>Trips</span>]}>
    <div style={{ position: 'relative', width: 620, height: 620 }}>
      <Board x={6} y={6} s={152} star={false} arrows={RUD.map((m) => ({ c: 0, r: 0, m, at: -99, t0: 0.42, t1: 1.05 }))}>
        <text x={6 + 3.5 * 152} y={6 + 0.5 * 152} dy="0.36em" textAnchor="middle" fontSize={150} fontWeight={900} fill={RED} stroke="#fff" strokeWidth={14} paintOrder="stroke">?</text>
      </Board>
    </div>
  </ThumbFrame>
);
