import { Audio, Sequence, interpolate, staticFile, useCurrentFrame } from 'remotion';
import { clamp, ease, fadeUp, pop } from '../../lib/anim';
import { Explainer, at, type Scene, type SceneComponent, type Timeline } from '../../lib/Explainer';
import { Countdown } from '../../lib/PauseCard';
import { SignOff } from '../../lib/Brand';
import { Tex } from '../../lib/Tex';
import { Confetti } from '../../lib/ui';
import { C } from '../../lib/theme';
import { ThumbFrame } from '../../lib/Thumb';
import WORDS from './words.json';

export const SLUG = '2026-12-15-shuffle-six-times';
const CHIME = staticFile(`${SLUG}/sfx/fs-541985.mp3`); // Freesound CC0, see sfx/FREESOUND-CREDITS.md
const TICK = staticFile(`${SLUG}/sfx/fs-668355.mp3`);

const T = String.raw;
const INF = 1e9;
const GRN = C.primary;
const OK = C.green;
const VIO = C.violet;
const AMB = C.amber;
const RED = C.red;
const MET = '#8d9ab3';

type Words = Record<string, [string, number][]>;
const WS = (s: Scene, i: number) => (WORDS as unknown as Words)[`${s.id}:${i}`];
const tok = (p: string) => p.toLowerCase().split(/[^a-z0-9'-]+/).filter(Boolean);

/** Scene-relative frame of a spoken phrase in line i (word timing from the WAV's voiced segments, words.json). */
const wf = (s: Scene, i: number, phrase: string, skip = 0, off = 0, nth = 0) => {
  const ws = WS(s, i);
  const toks = tok(phrase);
  let seen = 0;
  for (let k = 0; k + toks.length <= ws.length; k++) {
    if (toks.every((t, j) => ws[k + j][0] === t)) {
      if (seen++ < nth) continue;
      return s.lines[i].from + ws[k + skip][1] + off;
    }
  }
  throw new Error(`phrase "${phrase}" not in line ${i} of ${s.id}`);
};
/** Frames of a run of spoken words in order (other words in between are skipped); `after` = a phrase to start behind. */
const sq = (s: Scene, i: number, words: string, after?: string) => {
  const ws = WS(s, i);
  let cur = 0;
  if (after) {
    const toks = tok(after);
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

const gc = (s: string | number) => T`\textcolor{#0cc281}{${s}}`;
const vc = (s: string | number) => T`\textcolor{#7b61ff}{${s}}`;
const rc = (s: string | number) => T`\textcolor{#ef4343}{${s}}`;
const W = (t: string) => <span>{t}</span>;
// ---------- building blocks ----------
const Eq: React.FC<{ x: number; y: number; start: number; end?: number; tex: string; size?: number; color?: string; center?: boolean }> = ({
  x, y, start, end = INF, tex, size = 56, color = C.ink, center = false,
}) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, whiteSpace: 'nowrap', transform: `translate(${center ? '-50%' : '0'}, ${(1 - ease(f, start, 12)) * 16}px)`, opacity: ease(f, start, 10) * (1 - ease(f, end - 7, 7)) }}>
      <Tex tex={tex} size={size} color={color} />
    </div>
  );
};

type Part = [string | React.ReactNode, number];
/** Several parts on one baseline, each fading in at its own frame (a total shows only when said). Strings are KaTeX. */
const EqSplit: React.FC<{ x: number; y: number; parts: Part[]; size?: number; center?: boolean; color?: string; lastColor?: string; end?: number }> = ({
  x, y, parts, size = 60, center = false, color = C.ink, lastColor, end = INF,
}) => {
  const f = useCurrentFrame();
  if (f < parts[0][1] || f >= end) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, whiteSpace: 'nowrap', display: 'flex', gap: 12, alignItems: 'center', transform: `translateX(${center ? '-50%' : '0'})`, opacity: 1 - ease(f, end - 7, 7) }}>
      {parts.map(([t, s], i) => (
        <span key={i} style={{ display: 'inline-block', opacity: ease(f, s, 8), transform: `translateY(${(1 - ease(f, s, 10)) * 14}px)`, fontSize: size * 0.78, fontWeight: 800, color: C.ink }}>
          {typeof t === 'string' ? <Tex tex={t} size={size} color={i === parts.length - 1 && lastColor ? lastColor : color} /> : t}
        </span>
      ))}
    </div>
  );
};

const Chip: React.FC<{ x: number; y: number; start: number; end?: number; color: string; size?: number; center?: boolean; soft?: boolean; children: React.ReactNode }> = ({
  x, y, start, end = INF, color, size = 46, center = false, soft = false, children,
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

const Label: React.FC<{ x: number; y: number; start: number; end?: number; size?: number; color?: string; weight?: number; center?: boolean; w?: number; children: React.ReactNode }> = ({
  x, y, start, end = INF, size = 44, color = C.ink, weight = 800, center = true, w, children,
}) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, transform: `translateX(${center ? '-50%' : '0'})`, whiteSpace: w ? 'normal' : 'nowrap', lineHeight: 1.2, fontSize: size, fontWeight: weight, color, opacity: ease(f, start, 10) * (1 - ease(f, end - 7, 7)) }}>{children}</div>
  );
};

const Strike: React.FC<{ x: number; y: number; w: number; start: number; end?: number }> = ({ x, y, w, start, end = INF }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  return <div style={{ position: 'absolute', left: x, top: y, width: w * ease(f, start, 12), height: 10, borderRadius: 5, background: RED, transform: 'rotate(-2deg)', transformOrigin: '0 50%' }} />;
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

const Badge: React.FC<{ x: number; y: number; value: string; start: number }> = ({ x, y, value, start }) => {
  const f = useCurrentFrame();
  if (f < start) return null;
  const s = pop(f, start);
  return (
    <div style={{ position: 'absolute', left: x - 120, top: y - 120, width: 240, height: 240, borderRadius: '50%', background: OK, color: '#fff', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: value.length > 2 ? 100 : 120, fontWeight: 900, transform: `scale(${s})`, boxShadow: '0 16px 40px rgba(33, 196, 93, 0.35)' }}>
      {value}
    </div>
  );
};
const Chime: React.FC<{ start: number }> = ({ start }) => (
  <Sequence from={start} durationInFrames={60} layout="none">
    <Audio src={CHIME} volume={0.3} />
  </Sequence>
);


const range = (n: number) => Array.from({ length: n }, (_, i) => i);
const GREY = '#cfd4e2';

// ---------- small helpers ----------
type SP = [React.ReactNode, number];
/** Inline words / formulas that each fade in at their own frame and wrap naturally. */
const Seq: React.FC<{ x: number; y: number; w?: number; size?: number; parts: SP[]; color?: string; end?: number; center?: boolean }> = ({
  x, y, w = 900, size = 52, parts, color = C.ink, end = INF, center = false,
}) => {
  const f = useCurrentFrame();
  if (f < parts[0][1] || f >= end) return null;
  return (
    <div style={{ position: 'absolute', left: center ? x - w / 2 : x, top: y, width: w, textAlign: center ? 'center' : 'left', fontSize: size, fontWeight: 800, lineHeight: 1.3, color, opacity: 1 - ease(f, end - 7, 7) }}>
      {parts.flatMap(([t, s], i) => (typeof t === 'string' ? t.split(' ').map((w, j) => [w, s, `${i}-${j}`] as [React.ReactNode, number, string]) : [[t, s, `${i}`] as [React.ReactNode, number, string]])).map(([t, s, key]) => (
        <span key={key} style={{ display: 'inline-block', whiteSpace: 'nowrap', opacity: ease(f, s, 8), transform: `translateY(${(1 - ease(f, s, 10)) * 10}px)`, marginRight: '0.3em' }}>{t}</span>
      ))}
    </div>
  );
};

/** ✓ or ✗ drawn as a path (no font dependence). */
const Mk: React.FC<{ cx: number; cy: number; ok: boolean; at: number; size?: number; end?: number }> = ({ cx, cy, ok, at: s, size = 60, end = INF }) => {
  const f = useCurrentFrame();
  if (f < s || f >= end) return null;
  const p = pop(f, s);
  const col = ok ? OK : RED;
  return (
    <svg style={{ position: 'absolute', left: 0, top: 0, overflow: 'visible', pointerEvents: 'none' }} width={1920} height={1080}>
      <g transform={`translate(${cx} ${cy}) scale(${Math.min(1.15, p) * size / 60})`} opacity={1 - ease(f, end - 7, 7)}>
        {ok ? <path d="M-24 2 L-8 20 L26 -22" fill="none" stroke={col} strokeWidth={13} strokeLinecap="round" strokeLinejoin="round" />
          : <path d="M-20 -20 L20 20 M20 -20 L-20 20" fill="none" stroke={col} strokeWidth={13} strokeLinecap="round" />}
      </g>
    </svg>
  );
};

const CH: [string, string][] = [['A', '2'], ['B', '3'], ['C', '4'], ['D', '5'], ['E', '6']];
const ChoiceRow: React.FC<{ x: number; y: number; size: number; pulses?: number[]; greenAt?: number; start?: number; end?: number; compact?: boolean }> = ({
  x, y, size, pulses = [], greenAt = INF, start = 0, end = INF, compact = false,
}) => {
  const f = useCurrentFrame();
  if (f >= end || f < start) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, display: 'flex', gap: compact ? 12 : 22, opacity: 1 - ease(f, end - 7, 7), ...fadeUp(f, start, 8) }}>
      {CH.map(([l, v], i) => {
        const p = pulses[i] === undefined ? 0 : Math.sin(Math.PI * Math.min(1, Math.max(0, (f - pulses[i]) / 26)));
        const green = i === 1 && f >= greenAt;
        const gp = green ? pop(f, greenAt) : 1;
        return (
          <div key={i} style={{ whiteSpace: 'nowrap', background: green ? OK : C.card, color: green ? '#fff' : C.ink, border: `4px solid ${green ? OK : p > 0.05 ? VIO : 'transparent'}`, borderRadius: 18, padding: compact ? '6px 14px' : '8px 28px', fontSize: size, fontWeight: 800, boxShadow: '0 4px 14px rgba(30,40,80,0.08)', transform: `scale(${(1 + 0.1 * p) * (green ? 0.85 + 0.27 * Math.min(1, gp) : 1)})` }}>
            <span style={{ color: green ? '#fff' : VIO, fontWeight: 900 }}>{l}</span> {v}{green ? ' ✓' : ''}
          </div>
        );
      })}
    </div>
  );
};

// ---------- the arrow diagram ----------
type Edge = { a: number; b: number; at: number };
type Halo = { nodes: number[]; at: number; col: string };
const norm = (x: number, y: number): [number, number] => { const d = Math.hypot(x, y) || 1; return [x / d, y / d]; };

const Diagram: React.FC<{
  cx: number; cy: number; s?: number; n?: number; R?: number; nr?: number; fs?: number; edges: Edge[]; box?: [number, number];
  nodeAt?: number; halos?: Halo[]; ghostAt?: number; ghostEnd?: number; sw?: number;
}> = ({ cx, cy, s = 1, n = 5, R = 230, nr, fs, edges, box = [1920, 1080], nodeAt = -100, halos = [], ghostAt = INF, ghostEnd = INF, sw = 7 }) => {
  const f = useCurrentFrame();
  const NR = nr ?? Math.max(32, 46 * s);
  const FS = fs ?? Math.max(48, 56 * s);
  const Rr = R * s;
  const P = range(n).map((k): [number, number] => [cx + Rr * Math.sin((2 * Math.PI * k) / n), cy - Rr * Math.cos((2 * Math.PI * k) / n)]);
  const hl = 14 + 14 * Math.min(1, s) + (NR > 50 ? 4 : 0);
  const hw = hl * 0.55;
  const head = (tx: number, ty: number, dx: number, dy: number) => {
    const px = -dy, py = dx;
    return `${tx},${ty} ${tx - dx * hl + px * hw},${ty - dy * hl + py * hw} ${tx - dx * hl - px * hw},${ty - dy * hl - py * hw}`;
  };
  const no = ease(f, nodeAt, 10);
  const gp = ease(f, ghostAt, 14) * (1 - ease(f, ghostEnd - 8, 8));
  return (
    <svg style={{ position: 'absolute', left: 0, top: 0, overflow: 'visible', pointerEvents: 'none' }} width={box[0]} height={box[1]}>
      {halos.map((h, hi) => h.nodes.map((k) => <circle key={`${hi}-${k}`} cx={P[k][0]} cy={P[k][1]} r={NR + 18} fill={h.col} opacity={ease(f, h.at, 12) * no} />))}
      {edges.map((e, i) => {
        const p = ease(f, e.at, 16);
        if (p <= 0) return null;
        const [x0, y0] = P[e.a];
        if (e.a === e.b) {
          const [ox, oy] = norm(x0 - cx, y0 - cy);
          const rot = 0.96;
          const ux = ox * Math.cos(rot) - oy * Math.sin(rot), uy = ox * Math.sin(rot) + oy * Math.cos(rot);
          const LR = NR * 0.62;
          const lx = x0 + ux * (NR + LR * 0.45), ly = y0 + uy * (NR + LR * 0.45);
          const phi0 = Math.atan2(y0 - ly, x0 - lx);
          const ph = phi0 - 0.95;
          const hx = lx + LR * Math.cos(ph), hy = ly + LR * Math.sin(ph);
          return (
            <g key={i} opacity={no}>
              <circle cx={lx} cy={ly} r={LR} fill="none" stroke={VIO} strokeWidth={sw} pathLength={1} strokeDasharray={1} strokeDashoffset={1 - p} />
              <polygon points={head(hx, hy, -Math.sin(ph), Math.cos(ph))} fill={VIO} opacity={ease(f, e.at + 12, 5)} />
            </g>
          );
        }
        const [x1, y1] = P[e.b];
        const d = Math.hypot(x1 - x0, y1 - y0);
        const [ux, uy] = norm(x1 - x0, y1 - y0);
        const mx = (x0 + x1) / 2 - uy * 0.2 * d, my = (y0 + y1) / 2 + ux * 0.2 * d;
        const [t0x, t0y] = norm(mx - x0, my - y0);
        const [t1x, t1y] = norm(x1 - mx, y1 - my);
        const sx = x0 + t0x * (NR + 3), sy = y0 + t0y * (NR + 3);
        const ex = x1 - t1x * (NR + 4), ey = y1 - t1y * (NR + 4);
        return (
          <g key={i} opacity={no}>
            <path d={`M${sx} ${sy} Q${mx} ${my} ${ex - t1x * hl * 0.6} ${ey - t1y * hl * 0.6}`} fill="none" stroke={VIO} strokeWidth={sw} strokeLinecap="round" pathLength={1} strokeDasharray={1} strokeDashoffset={1 - p} />
            <polygon points={head(ex, ey, t1x, t1y)} fill={VIO} opacity={ease(f, e.at + 11, 5)} />
          </g>
        );
      })}
      {gp > 0 && P.map(([x, y], k) => {
        const [ox, oy] = norm(x - cx, y - cy);
        return (
          <g key={`g${k}`} opacity={gp}>
            <circle cx={x} cy={y} r={NR + 12} fill="none" stroke={MET} strokeWidth={5} strokeDasharray="10 9" />
            <text x={x + ox * (NR + 62) + (k === 0 ? 62 : 0)} y={y + oy * (NR + 62) + (k === 0 ? 8 : 0)} fontSize={64} fontWeight={900} fill={VIO} textAnchor="middle" dominantBaseline="central">?</text>
          </g>
        );
      })}
      {P.map(([x, y], k) => (
        <g key={k} opacity={no}>
          <circle cx={x} cy={y} r={NR} fill="#fff" stroke={GREY} strokeWidth={5} />
          <text x={x} y={y + 2} fontSize={FS} fontWeight={900} fill={C.ink} textAnchor="middle" dominantBaseline="central">{k + 1}</text>
        </g>
      ))}
    </svg>
  );
};

// permutation of the example picture: 1→1, 2→4, 4→5, 5→3, 3→2 (0-indexed)
const EX: [number, number][] = [[0, 0], [1, 3], [3, 4], [4, 2], [2, 1]];
const exEdges = (t0 = -100, dt = 0): Edge[] => EX.map(([a, b], i) => ({ a, b, at: t0 + i * dt }));
const ExHalos = (at: number): Halo[] => [{ nodes: [1, 3, 4, 2], at, col: 'rgba(123, 97, 255, 0.16)' }, { nodes: [0], at, col: 'rgba(60, 131, 246, 0.14)' }];

// ---------- question card ----------
const Q = (tex: string, sz: number) => <Tex tex={tex} size={sz} />;
const LMark: React.FC<{ on: number; children: React.ReactNode }> = ({ on, children }) => {
  const f = useCurrentFrame();
  const p = ease(f, on, 18);
  return <span style={{ backgroundImage: `linear-gradient(${C.primarySoft}, ${C.primarySoft})`, backgroundSize: `${p * 100}% 100%`, backgroundRepeat: 'no-repeat', borderRadius: 8, boxDecorationBreak: 'clone', WebkitBoxDecorationBreak: 'clone', padding: 0, fontWeight: 700 }}>{children}</span>;
};
const mk = (on: number, children: React.ReactNode) => (on >= INF ? <span>{children}</span> : <LMark on={on}>{children}</LMark>);
const QCard: React.FC<{ x: number; y: number; w: number; sz: number; m?: [number, number, number, number] }> = ({ x, y, w, sz, m = [INF, INF, INF, INF] }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, boxSizing: 'border-box', background: C.card, borderRadius: 28, padding: '16px 40px', boxShadow: '0 6px 24px rgba(30,40,80,0.08)', fontSize: sz, fontWeight: 700, lineHeight: 1.4, ...fadeUp(f, 0, 8) }}>
      A {mk(m[0], <>random rearrangement {Q('\\sigma', sz)} of the numbers {Q('1,2,3,4,5', sz)}</>)} sends each {Q('x', sz)} to {Q('\\sigma(x)', sz)}, and {mk(m[1], <>all {Q('120', sz)} rearrangements are equally likely</>)}. Let {mk(m[2], Q('\\sigma^6(x)', sz))} mean applying {Q('\\sigma', sz)} to {Q('x', sz)} six times in a row. What is the {mk(m[3], <>expected number of values of {Q('x', sz)} with {Q('\\sigma^6(x)=x', sz)}</>)}?
    </div>
  );
};

// ---------- intro ----------
const Intro: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const six = wf(scene, 0, 'six');
  const back = wf(scene, 0, 'back in place');
  const p = ease(f, six, 12);
  return (
    <>
      <Diagram cx={560} cy={480} edges={exEdges(2, 3)} ghostAt={back} />
      <div style={{ position: 'absolute', left: 1130, top: 330, opacity: p, transform: `scale(${0.85 + 0.15 * p})`, background: VIO, color: '#fff', borderRadius: 40, padding: '8px 54px', fontSize: 150, fontWeight: 900, boxShadow: '0 10px 30px rgba(123,97,255,0.3)', display: 'flex', alignItems: 'center', gap: 28 }}>
        <svg width={96} height={80} viewBox="0 0 96 80"><path d="M6 20 H34 C54 20 54 60 74 60 H88 M6 60 H34 C54 60 54 20 74 20 H88" fill="none" stroke="#fff" strokeWidth={9} strokeLinecap="round" /><path d="M76 8 L92 20 L76 32 M76 48 L92 60 L76 72" fill="none" stroke="#fff" strokeWidth={9} strokeLinecap="round" strokeLinejoin="round" /></svg>
        <span>× 6</span>
      </div>
    </>
  );
};

// ---------- question ----------
const Question: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const k = ease(f, 0, 26);
  const pulses = sq(scene, 5, 'two three four five six');
  const row = wf(scene, 3, 'applying');
  return (
    <>
      <Diagram cx={560 - 230 * k} cy={480 - 50 * k} s={1 - 0.4 * k} edges={exEdges()} />
      <QCard x={640} y={130} w={1230} sz={48} m={[wf(scene, 1, 'random rearrangement'), wf(scene, 2, 'all'), wf(scene, 3, 'sigma'), wf(scene, 4, 'expected number')]} />
      <ChoiceRow x={960} y={650} size={52} pulses={pulses} start={28} />
      <Eq x={40} y={690} start={row} tex={T`\sigma^6(x) = \sigma(\sigma(\sigma(\sigma(\sigma(\sigma(x))))))`} size={56} />
    </>
  );
};

// ---------- asked ----------
const Asked: SceneComponent = ({ scene }) => {
  const a = wf(scene, 0, 'arrow');
  const loops = wf(scene, 0, 'close into loops');
  return (
    <>
      <Diagram cx={500} cy={480} edges={exEdges(a, 20)} halos={ExHalos(loops)} />
      <Label x={900} y={150} center={false} start={2} size={60} weight={900} color={GRN}>What we know</Label>
      <Seq x={900} y={250} w={960} size={52} parts={[['Each number:', wf(scene, 0, 'each number')], ['one arrow out,', wf(scene, 0, 'where')], ['one arrow in', wf(scene, 0, 'the arrows')], ['→ loops', wf(scene, 0, 'into')]]} />
      <Seq x={900} y={470} w={960} size={52} parts={[['Count the numbers back after', wf(scene, 1, 'count')], [<span key="s" style={{ color: VIO }}>6 steps,</span>, wf(scene, 1, 'six')], ['then average over all', wf(scene, 1, 'average')], [<span key="h" style={{ color: VIO }}>120</span>, wf(scene, 1, 'one hundred twenty')]]} />
    </>
  );
};

const Pause: SceneComponent = ({ scene }) => (
  <>
    <QCard x={60} y={130} w={1130} sz={48} />
    <ChoiceRow x={60} y={680} size={52} />
    <Diagram cx={1340} cy={225} s={0.46} edges={exEdges()} />
    <Countdown scene={scene} seconds={5} x={1580} y={590} tick={TICK} />
  </>
);

// ---------- walk: a token hops six steps around loops of every size ----------
const WX = (i: number) => 240 + 300 * i;
const WY = 275;
const WR = [0, 0, 62, 76, 88, 98, 108];
const dotPos = (i: number, k: number, j: number): [number, number] => {
  if (k === 1) return [WX(i), WY];
  const r = WR[k];
  return [WX(i) + r * Math.sin((2 * Math.PI * j) / k), WY - r * Math.cos((2 * Math.PI * j) / k)];
};
/** Hop state at frame f: completed steps and token position. */
const hopState = (f: number, i: number, k: number, hs: number, iv: number) => {
  const t = f - hs;
  if (t < 0) return { steps: 0, pos: dotPos(i, k, 0), sc: 1, lift: 0 };
  const j = Math.min(5, Math.floor(t / iv));
  const hp = t >= 6 * iv ? 1 : Math.min(1, (t - j * iv) / (iv * 0.55));
  const [x0, y0] = dotPos(i, k, j % k);
  const [x1, y1] = dotPos(i, k, (j + 1) % k);
  const e = ease(hp, 0, 1);
  const done = hp >= 1;
  return { steps: j + (done ? 1 : 0), pos: [x0 + (x1 - x0) * e, y0 + (y1 - y0) * e] as [number, number], sc: k === 1 ? 1 + 0.35 * Math.sin(Math.PI * hp) : 1, lift: k === 1 ? 0 : 16 * Math.sin(Math.PI * hp) };
};
const RingFig: React.FC<{ i: number; k: number; show: number; hs?: number; iv?: number; ghostAt?: number; dashed?: boolean }> = ({ i, k, show, hs = INF, iv = 12, ghostAt = INF, dashed = false }) => {
  const f = useCurrentFrame();
  if (f < show) return null;
  const o = ease(f, show, 12);
  const st = hopState(f, i, k, hs, iv);
  const live = hs < INF;
  return (
    <svg style={{ position: 'absolute', left: 0, top: 0, overflow: 'visible', pointerEvents: 'none' }} width={1920} height={1080}>
      <g opacity={o}>
        {k === 1 ? <circle cx={WX(i)} cy={WY} r={50} fill="none" stroke={dashed ? GREY : VIO} strokeWidth={6} opacity={0.5} />
          : <circle cx={WX(i)} cy={WY} r={WR[k]} fill="none" stroke={dashed ? GREY : VIO} strokeWidth={6} strokeDasharray={dashed ? '12 10' : undefined} opacity={0.5} />}
        {range(k).map((j) => {
          const [x, y] = dotPos(i, k, j);
          return <circle key={j} cx={x} cy={y} r={15} fill="#fff" stroke={j === 0 && live ? GRN : dashed ? MET : '#b3a8ff'} strokeWidth={j === 0 ? 7 : 5} />;
        })}
        {ghostAt < INF && f >= ghostAt && <circle cx={dotPos(i, k, 0)[0]} cy={dotPos(i, k, 0)[1]} r={30} fill="none" stroke={MET} strokeWidth={5} strokeDasharray="8 7" opacity={ease(f, ghostAt, 10)} />}
        {live && <circle cx={st.pos[0]} cy={st.pos[1] - st.lift} r={22 * st.sc} fill={GRN} stroke="#fff" strokeWidth={5} />}
      </g>
    </svg>
  );
};
const StepCount: React.FC<{ i: number; k: number; hs: number; iv: number; show: number }> = ({ i, k, hs, iv, show }) => {
  const f = useCurrentFrame();
  const st = hopState(f, i, k, hs, iv);
  return <Label x={WX(i)} y={465} start={show} size={48} weight={800} color={C.muted}>step {st.steps}/6</Label>;
};

const Walk: SceneComponent = ({ scene }) => {
  const rings = wf(scene, 0, 'token');
  const six = wf(scene, 0, 'six');
  const H = [
    { k: 1, hs: wf(scene, 1, 'a loop of one'), iv: 9, lab: wf(scene, 1, 'one') },
    { k: 2, hs: wf(scene, 1, 'loop of two'), iv: 13, lab: wf(scene, 1, 'two') },
    { k: 3, hs: at(scene, 2) + 4, iv: 20, lab: wf(scene, 2, 'three') },
    { k: 4, hs: wf(scene, 3, 'loop of four'), iv: 10, lab: wf(scene, 3, 'four') },
    { k: 5, hs: wf(scene, 3, 'loop of five'), iv: 12, lab: wf(scene, 3, 'five') },
  ];
  const endOf = (h: { hs: number; iv: number }) => h.hs + 6 * h.iv + 6;
  const L6 = at(scene, 5);
  const six6 = wf(scene, 5, 'loop of six');
  return (
    <>
      {H.map((h, i) => (
        <RingFig key={i} i={i} k={h.k} show={rings + i * 4} hs={h.hs} iv={h.iv} ghostAt={h.k >= 4 ? endOf(h) : INF} />
      ))}
      <RingFig i={5} k={6} show={six6} dashed />
      {H.map((h, i) => (
        <div key={i}>
          <Label x={WX(i)} y={400} start={h.lab} size={48} weight={900}>loop of {h.k}</Label>
          <StepCount i={i} k={h.k} hs={h.hs} iv={h.iv} show={six} />
        </div>
      ))}
      {/* ring 1, 2, 3: back */}
      <Mk cx={WX(0)} cy={565} ok at={endOf(H[0])} />
      <Mk cx={WX(1)} cy={565} ok at={endOf(H[1])} />
      <Mk cx={WX(2)} cy={565} ok at={endOf(H[2])} />
      <Mk cx={WX(3)} cy={565} ok={false} at={endOf(H[3])} />
      <Mk cx={WX(4)} cy={565} ok={false} at={endOf(H[4])} />
      {[2, 4, 6].map((n) => <Label key={n} x={WX(1)} y={120} start={H[1].hs + n * H[1].iv - 4} end={H[1].hs + n * H[1].iv + 20} size={48} weight={900} color={GRN}>back</Label>)}
      <Label x={WX(2)} y={120} start={H[2].hs + 3 * H[2].iv} end={H[2].hs + 6 * H[2].iv + 30} size={48} weight={900} color={GRN}>lap 1</Label>
      <Label x={WX(2)} y={120} start={H[2].hs + 6 * H[2].iv + 30} end={endOf(H[2]) + 140} size={48} weight={900} color={GRN}>lap 2</Label>
      <Label x={WX(3)} y={600} start={Math.max(endOf(H[3]), wf(scene, 3, 'plus'))} size={48} weight={900} color={RED}>1 lap + 2</Label>
      <Label x={WX(4)} y={600} start={Math.max(endOf(H[4]), wf(scene, 3, 'plus', 0, 0, 1))} size={48} weight={900} color={RED}>1 lap + 1</Label>
      {/* L5 */}
      <EqSplit x={960} y={680} center size={64} parts={[[T`x \text{ is back}`, wf(scene, 4, 'returns')], [T`\iff`, wf(scene, 4, 'when')], [T`\text{its loop size divides } 6`, wf(scene, 4, 'divides')]]} end={L6 + 400} />
      {/* L6 */}
      <Strike x={WX(5) - 105} y={WY} w={210} start={wf(scene, 5, 'make')} />
      <Seq x={960} y={770} center w={1500} size={56} parts={[['needs 6 numbers,', wf(scene, 5, 'loop of six')], [<span key="w" style={{ color: RED }}>we have 5</span>, wf(scene, 5, 'five')]]} />
      <Label x={WX(5)} y={400} start={six6} size={48} weight={900} color={C.muted}>loop of 6</Label>
    </>
  );
};

// ---------- sol1: census table ----------
const CX = { loops: 260, many: 760, back: 1215, total: 1515 };
const RY = [322, 442, 562];
const RH = 112;
const Mini: React.FC<{ cx: number; cy: number; k: number; fills: number[]; lone?: number; loneCol?: string; col?: string; sc?: number; show?: number }> = ({ cx, cy, k, fills, lone, loneCol = AMB, col = VIO, sc = 1, show = -100 }) => {
  const f = useCurrentFrame();
  if (f < show) return null;
  return (
    <svg style={{ position: 'absolute', left: 0, top: 0, overflow: 'visible', pointerEvents: 'none' }} width={1920} height={1080}>
      <circle cx={cx} cy={cy} r={28 * sc} fill="none" stroke={GREY} strokeWidth={5} />
      {range(k).map((j) => {
        const x = cx + 28 * sc * Math.sin((2 * Math.PI * j) / k), y = cy - 28 * sc * Math.cos((2 * Math.PI * j) / k);
        const on = f >= (fills[j] ?? INF);
        return <circle key={j} cx={x} cy={y} r={10 * sc} fill={on ? col : '#fff'} stroke={on ? col : MET} strokeWidth={4} transform={on ? `translate(${x} ${y}) scale(${Math.min(1.2, pop(f, fills[j]))}) translate(${-x} ${-y})` : undefined} />;
      })}
      {lone !== undefined && <circle cx={cx + 66} cy={cy} r={11} fill={f >= lone ? loneCol : '#fff'} stroke={f >= lone ? loneCol : MET} strokeWidth={4} />}
    </svg>
  );
};

const Sol1: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L8 = at(scene, 9), L11 = at(scene, 12), L12 = at(scene, 13);
  const wk = wf(scene, 13, 'work'), fl = wf(scene, 13, 'fail');
  const pulse = (s: number) => 1 + 0.04 * Math.sin(Math.PI * Math.min(1, Math.max(0, (f - s) / 24)));
  const q1 = sq(scene, 3, 'four three two one');
  const q2 = sq(scene, 5, 'three two one', 'other three');
  const rowStart = [wf(scene, 1, 'loop of five'), wf(scene, 1, 'loop of four'), L8];
  const head = (x: number, t: string, w: number) => <Label x={x} y={186} center={false} w={w} start={4} size={48} weight={900} color={C.muted}>{t}</Label>;
  return (
    <>
      {/* L1: frame + header + 120 */}
      {head(CX.loops, 'Loops', 400)}
      {head(CX.many, 'How many', 400)}
      {head(CX.back, 'Numbers back', 270)}
      {head(CX.total, 'Total back', 285)}
      <div style={{ position: 'absolute', left: 240, top: 308, width: 1560, height: 4, background: C.line, opacity: ease(f, 4, 10) }} />
      <div style={{ position: 'absolute', right: 60, top: 104, opacity: ease(f, wf(scene, 0, 'one hundred twenty'), 10), transform: `scale(${pop(f, wf(scene, 0, 'one hundred twenty'))})`, background: VIO, color: '#fff', borderRadius: 999, padding: '6px 34px', fontSize: 52, fontWeight: 900 }}>120 shuffles</div>
      {/* rows */}
      <Card x={240} y={RY[0]} w={1560} h={RH} start={rowStart[0]} color={RED} />
      <Card x={240} y={RY[1]} w={1560} h={RH} start={rowStart[1]} color={RED} />
      <Card x={240} y={RY[2]} w={1560} h={RH} start={rowStart[2]} color={OK} />
      {/* row 1: loop of 5 */}
      <Mini show={rowStart[0]} cx={CX.loops + 44} cy={RY[0] + 56} k={5} fills={[wf(scene, 2, 'one'), ...q1.slice(0, 4)]} />
      <Seq x={CX.loops + 100} y={RY[0] + 24} w={400} size={48} parts={[['loop of 5', rowStart[0]]]} />
      <EqSplit x={CX.many} y={RY[0] + 26} size={56} parts={[[T`4`, q1[0]], [T`\times 3`, q1[1]], [T`\times 2`, q1[2]], [T`\times 1`, q1[3]], [T`= 24`, wf(scene, 3, 'twenty-four')]]} />
      <EqSplit x={CX.back + 85} y={RY[0] + 26} size={56} parts={[[T`0`, wf(scene, 7, 'nobody')]]} />
      <EqSplit x={CX.total + 40} y={RY[0] + 26} size={56} parts={[[T`0`, wf(scene, 10, 'thirty')]]} />
      {/* row 2: loop of 4 + 1 */}
      <Mini show={rowStart[1]} cx={CX.loops + 44} cy={RY[1] + 56} k={4} fills={[wf(scene, 5, 'smallest'), ...q2]} lone={wf(scene, 4, 'lone')} />
      <Seq x={CX.loops + 140} y={RY[1] + 24} w={400} size={48} parts={[['loop of 4', rowStart[1]], ['+ 1', wf(scene, 4, 'plus')]]} />
      <Seq x={CX.many} y={RY[1] + 24} w={440} size={52} end={at(scene, 5)} parts={[['5 ways', wf(scene, 4, 'five')]]} />
      <EqSplit x={CX.many} y={RY[1] + 26} size={56} end={wf(scene, 6, 'thirty')} parts={[[T`3`, q2[0]], [T`\times 2`, q2[1]], [T`\times 1`, q2[2]], [T`= 6`, wf(scene, 5, 'six')]]} />
      <EqSplit x={CX.many} y={RY[1] + 26} size={56} parts={[[T`5 \times 6 = 30`, wf(scene, 6, 'thirty')]]} />
      <EqSplit x={CX.back + 85} y={RY[1] + 26} size={56} parts={[[T`1`, wf(scene, 6, 'only')]]} />
      <EqSplit x={CX.total + 40} y={RY[1] + 26} size={56} parts={[[T`30 \times 1`, wf(scene, 10, 'thirty')]]} />
      {/* L7 */}
      <EqSplit x={CX.loops} y={RY[2] + 24} size={64} end={L8} parts={[[T`24 + 30 = 54`, wf(scene, 8, 'fifty-four')]]} />
      <Chip x={CX.many + 130} y={RY[2] + 22} start={wf(scene, 8, 'fails')} end={L8} color={RED} size={52}>fail</Chip>
      {/* L8: row 3 */}
      <Seq x={CX.loops} y={RY[2] + 24} w={450} size={48} parts={[['loops of 1, 2, 3', L8 + 4]]} />
      <EqSplit x={CX.many} y={RY[2] + 26} size={52} parts={[[T`120 - 54`, wf(scene, 9, 'minus')], [T`= 66`, wf(scene, 9, 'sixty-six')]]} />
      <EqSplit x={CX.back + 85} y={RY[2] + 26} size={56} parts={[[T`5`, wf(scene, 9, 'five')]]} />
      <EqSplit x={CX.total + 40} y={RY[2] + 26} size={56} parts={[[T`66 \times 5`, wf(scene, 10, 'sixty-six')]]} />
      {/* L9: sum */}
      <div style={{ position: 'absolute', left: CX.total, top: 688, width: 285, height: 4, background: C.ink, opacity: ease(f, wf(scene, 10, 'three'), 8) }} />
      <EqSplit x={CX.total + 10} y={702} size={64} lastColor={C.ink} parts={[[T`= 360`, wf(scene, 10, 'three')]]} />
      {/* L10 / L11 */}
      <EqSplit x={CX.loops} y={702} size={72} parts={[[T`360 \div`, wf(scene, 11, 'share')], [T`120`, wf(scene, 11, 'one hundred twenty')], [<Swap key="sw" at={L11} />, wf(scene, 11, 'expected')]]} />
      <ChoiceRow x={700} y={96} size={48} compact start={L11} greenAt={lineEnd(scene, 12)} />
      <Chime start={lineEnd(scene, 12)} />
      {/* L12 */}
      <div style={{ position: 'absolute', left: 240, top: RY[0], width: 1560, height: RH, boxSizing: 'border-box', border: `6px solid ${RED}`, borderRadius: 30, opacity: f >= L12 ? 0.9 : 0, transform: `scale(${pulse(fl)})` }} />
      <div style={{ position: 'absolute', left: 240, top: RY[1], width: 1560, height: RH, boxSizing: 'border-box', border: `6px solid ${RED}`, borderRadius: 30, opacity: f >= L12 ? 0.9 : 0, transform: `scale(${pulse(fl)})` }} />
      <div style={{ position: 'absolute', left: 240, top: RY[2], width: 1560, height: RH, boxSizing: 'border-box', border: `6px solid ${OK}`, borderRadius: 30, opacity: f >= L12 ? 0.9 : 0, transform: `scale(${pulse(wk)})` }} />
      <Chip x={50} y={RY[0] + 24} start={fl} color={RED} size={48}>fail</Chip>
      <Chip x={50} y={RY[1] + 24} start={fl + 4} color={RED} size={48}>fail</Chip>
      <Chip x={50} y={RY[2] + 24} start={wk} color={OK} size={48}>work</Chip>
    </>
  );
};
/** "= ?" that turns into a big green "= 3" on "Three!". */
const Swap: React.FC<{ at: number }> = ({ at: a }) => {
  const f = useCurrentFrame();
  if (f < a) return <Tex tex={T`= \,?`} size={72} />;
  return <span style={{ display: 'inline-block', transform: `scale(${pop(f, a)})` }}><Tex tex={T`= \,\textcolor{#21c45d}{\mathbf{3}}`} size={96} /></span>;
};

// ---------- sol2: each loop size adds one ----------
const BX = (k: number) => 130 + (k - 1) * 135;
const BASE = 700, BH = 300;
const Bar: React.FC<{ k: number; grow: number; col?: string; colAt?: number; colTo?: string; fadeAt?: number }> = ({ k, grow, col = VIO, colAt = INF, colTo = OK, fadeAt = INF }) => {
  const f = useCurrentFrame();
  if (f < grow) return null;
  const h = BH * ease(f, grow, 20);
  const c = f >= colAt ? colTo : col;
  return (
    <div style={{ position: 'absolute', left: BX(k), top: BASE - h, width: 100, height: h, background: c, borderRadius: '14px 14px 0 0', opacity: 1 - 0.75 * ease(f, fadeAt, 12), display: 'flex', alignItems: 'flex-start', justifyContent: 'center', fontSize: 56, fontWeight: 900, color: '#fff', overflow: 'hidden' }}>
      {h > 70 ? <span style={{ marginTop: 8 }}>1</span> : null}
    </div>
  );
};

const Sol2: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L = (i: number) => at(scene, i);
  const ax = ease(f, 6, 14);
  const g = [wf(scene, 1, 'one loop'), wf(scene, 5, 'one number'), wf(scene, 8, 'one number'), wf(scene, 9, 'one number')];
  const sums = sq(scene, 10, 'one one one', 'divides six');
  return (
    <>
      <Label x={60} y={130} center={false} start={4} size={48} weight={900} color={C.muted}>Average numbers held,<br />by loop size</Label>
      <div style={{ position: 'absolute', left: 100, top: BASE, width: 5 * 135 + 10, height: 6, background: MET, borderRadius: 3, opacity: ax }} />
      <div style={{ position: 'absolute', left: 100, top: BASE - BH - 10, width: 6, height: BH + 10, background: MET, borderRadius: 3, opacity: ax }} />
      {[1, 2, 3, 4, 5].map((k) => {
        const s = [wf(scene, 1, 'loops of one'), wf(scene, 2, 'two'), wf(scene, 6, 'three'), wf(scene, 9, 'any'), wf(scene, 9, 'any')][k - 1];
        return <Label key={k} x={BX(k) + 50} y={BASE + 14} start={s} size={52} weight={900}>{k}</Label>;
      })}
      <Bar k={1} grow={g[0]} colAt={sums[0]} fadeAt={INF} />
      <Bar k={2} grow={g[1]} colAt={sums[1]} />
      <Bar k={3} grow={g[2]} colAt={sums[2]} />
      <Bar k={4} grow={g[3]} col={MET} fadeAt={wf(scene, 10, 'divides')} />
      <Bar k={5} grow={g[3]} col={MET} fadeAt={wf(scene, 10, 'divides')} />
      {/* block A */}
      <Label x={900} y={150} center={false} start={wf(scene, 1, 'loops of one')} end={L(2)} size={56} weight={900} color={VIO}>Loops of 1</Label>
      <EqSplit x={900} y={260} size={64} end={L(2)} parts={[[T`5 \times`, wf(scene, 1, 'of five')], [T`\dfrac{1}{5}`, wf(scene, 1, 'one over five')], [T`= 1`, g[0]], [<span key="l">loop</span>, g[0] + 4]]} />
      {/* block B */}
      <Label x={900} y={130} center={false} start={wf(scene, 2, 'loops of two')} end={L(6)} size={56} weight={900} color={VIO}>Loops of 2</Label>
      <EqSplit x={900} y={205} size={48} end={L(6)} parts={[[T`\dfrac{5 \times 4}{2}`, wf(scene, 2, 'five')], [T`= 10`, wf(scene, 2, 'ten')], [<span key="p">pairs</span>, wf(scene, 2, 'pairs')]]} />
      <EqSplit x={900} y={335} size={48} end={L(6)} parts={[[T`\dfrac{1}{5}`, wf(scene, 3, 'one over five')], [T`\quad \times \quad \dfrac{1}{4}`, wf(scene, 3, 'one over four')], [T`= \dfrac{1}{20}`, wf(scene, 4, 'one over twenty')]]} />
      <Label x={915} y={470} start={wf(scene, 3, 'points')} end={L(6)} size={48} weight={800} color={C.muted}>1 → 2</Label>
      <Label x={1125} y={470} start={wf(scene, 3, 'other')} end={L(6)} size={48} weight={800} color={C.muted}>back</Label>
      <EqSplit x={900} y={545} size={48} end={L(6)} parts={[[T`10 \times`, wf(scene, 5, 'ten')], [T`\dfrac{1}{20}`, wf(scene, 5, 'one over twenty')], [T`= \dfrac{1}{2}`, wf(scene, 5, 'is one over two')]]} />
      <EqSplit x={900} y={690} size={48} end={L(6)} parts={[[T`\dfrac{1}{2} \times 2`, wf(scene, 5, 'two numbers')], [T`= 1`, g[1]], [<span key="n">number</span>, g[1] + 4]]} />
      {/* block C */}
      <Label x={900} y={130} center={false} start={wf(scene, 6, 'loops of three')} end={L(9)} size={56} weight={900} color={VIO}>Loops of 3</Label>
      <EqSplit x={900} y={205} size={56} end={L(9)} parts={[[T`10 \text{ groups}`, wf(scene, 6, 'ten')], [T`\times 2 \text{ ways}`, wf(scene, 6, 'two')], [T`= 20 \text{ loops}`, wf(scene, 6, 'twenty')]]} />
      <EqSplit x={900} y={300} size={48} end={L(9)} parts={[[T`\dfrac{1}{5}`, wf(scene, 7, 'one over five')], [T`\times \dfrac{1}{4}`, wf(scene, 7, 'one over four')], [T`\times \dfrac{1}{3}`, wf(scene, 7, 'one over three')], [T`= \dfrac{1}{60}`, wf(scene, 7, 'one over sixty')]]} />
      <EqSplit x={900} y={450} size={48} end={L(9)} parts={[[T`20 \times`, wf(scene, 8, 'twenty')], [T`\dfrac{1}{60}`, wf(scene, 8, 'one over sixty')], [T`= \dfrac{1}{3}`, wf(scene, 8, 'is one over three')]]} />
      <EqSplit x={900} y={595} size={48} end={L(9)} parts={[[T`\dfrac{1}{3} \times 3`, wf(scene, 8, 'holds')], [T`= 1`, g[2]], [<span key="n">number</span>, g[2] + 4]]} />
      {/* general */}
      <Label x={900} y={150} center={false} start={wf(scene, 9, 'any size')} end={L(10)} size={56} weight={900} color={VIO}>Any size k that fits</Label>
      <EqSplit x={900} y={235} size={60} end={L(10)} parts={[[T`\text{loops}`, wf(scene, 9, 'loops')], [T`\times \text{chance}`, wf(scene, 9, 'times')], [T`= \dfrac{1}{k}`, wf(scene, 9, 'one over the size')]]} />
      <EqSplit x={900} y={400} size={64} end={L(10)} parts={[[T`\dfrac{1}{k} \times k = 1`, g[3] - 20]]} />
      {/* sum */}
      <Label x={900} y={150} center={false} start={wf(scene, 10, 'divides six', 1)} size={56} weight={900} color={OK}>Sizes that divide 6</Label>
      <EqSplit x={900} y={270} size={72} parts={[[T`1`, sums[0]], [T`+ 1`, sums[1]], [T`+ 1`, sums[2]], [T`= 3`, wf(scene, 10, 'same')]]} lastColor={OK} />
      <Card x={900} y={520} w={940} h={190} color={VIO} start={wf(scene, 11, 'only')} />
      <Seq x={940} y={540} w={860} size={52} parts={[['Only some loop sizes count:', wf(scene, 11, 'only')], [<span key="p" style={{ color: OK }}>+1 each</span>, wf(scene, 11, 'each')]]} />
    </>
  );
};

// ---------- traps ----------
const TPOS: [number, number][] = [[60, 140], [990, 140], [60, 490], [990, 490]];
const Traps: SceneComponent = ({ scene }) => {
  const st = [0, 1, 2, 3].map((i) => wf(scene, i, 'choice'));
  const strikeAt = [0, 1, 2, 3].map((i) => at(scene, i, 0.8));
  const o = (i: number) => TPOS[i];
  const chip = (i: number, label: string) => (
    <>
      <Chip x={o(i)[0] + 30} y={o(i)[1] + 20} start={st[i]} color={RED} soft size={48}>{label}</Chip>
      <Mk cx={o(i)[0] + 270} cy={o(i)[1] + 52} ok={false} at={strikeAt[i]} size={72} />
    </>
  );
  return (
    <>
      {TPOS.map(([x, y], i) => <Card key={i} x={x} y={y} w={870} h={320} start={st[i]} color={RED} />)}
      {/* A */}
      {chip(0, 'A  2')}
      <EqSplit x={o(0)[0] + 30} y={o(0)[1] + 110} size={60} parts={[[T`1 + 1 = 2`, wf(scene, 0, 'two')]]} />
      <Seq x={o(0)[0] + 30} y={o(0)[1] + 232} w={500} size={48} parts={[['left out size 3', wf(scene, 0, 'leaves')]]} />
      <Mini show={st[0]} cx={o(0)[0] + 690} cy={o(0)[1] + 130} k={3} sc={1.5} fills={[wf(scene, 0, 'loops of three'), wf(scene, 0, 'loops of three', 0, 3), wf(scene, 0, 'loops of three', 0, 6)]} col={MET} />
      <Mk cx={o(0)[0] + 790} cy={o(0)[1] + 130} ok={false} at={wf(scene, 0, 'leaves')} end={wf(scene, 0, 'back after')} size={50} />
      <Mk cx={o(0)[0] + 790} cy={o(0)[1] + 130} ok at={wf(scene, 0, 'back after')} size={50} />
      <Seq x={o(0)[0] + 560} y={o(0)[1] + 232} w={280} size={48} parts={[[<span key="l" style={{ color: OK }}>2 laps</span>, wf(scene, 0, 'two laps')]]} />
      {/* C */}
      {chip(1, 'C  4')}
      <EqSplit x={o(1)[0] + 30} y={o(1)[1] + 110} size={60} parts={[[T`1 + 1 + 1 + 1 = 4`, wf(scene, 1, 'four')]]} />
      <Mini show={st[1]} cx={o(1)[0] + 690} cy={o(1)[1] + 120} k={6} sc={1.5} fills={[wf(scene, 1, 'loop of six'), wf(scene, 1, 'loop of six', 0, 2), wf(scene, 1, 'loop of six', 0, 4), wf(scene, 1, 'loop of six', 0, 6), wf(scene, 1, 'loop of six', 0, 8), wf(scene, 1, 'loop of six', 0, 10)]} col={MET} />
      <Mk cx={o(1)[0] + 800} cy={o(1)[1] + 100} ok={false} at={wf(scene, 1, 'five')} size={50} />
      <Seq x={o(1)[0] + 560} y={o(1)[1] + 232} w={280} size={48} parts={[['loop of 6', wf(scene, 1, 'loop of six')]]} />
      <Seq x={o(1)[0] + 30} y={o(1)[1] + 232} w={520} size={48} parts={[['only 5 numbers', wf(scene, 1, 'five')]]} />
      {/* D */}
      {chip(2, 'D  5')}
      <Seq x={o(2)[0] + 30} y={o(2)[1] + 110} w={520} size={60} parts={[['all 5 back', wf(scene, 2, 'every')], ['= 5', wf(scene, 2, 'returned')]]} />
      <Mini show={st[2]} cx={o(2)[0] + 640} cy={o(2)[1] + 110} k={4} sc={1.3} fills={[0, 1, 2, 3].map(() => wf(scene, 2, 'loops of four'))} col={MET} />
      <Mini show={st[2]} cx={o(2)[0] + 780} cy={o(2)[1] + 110} k={5} sc={1.3} fills={[0, 1, 2, 3, 4].map(() => wf(scene, 2, 'four and five', 2))} col={MET} />
      <Mk cx={o(2)[0] + 640} cy={o(2)[1] + 210} ok={false} at={wf(scene, 2, 'loops of four') + 8} size={60} />
      <Mk cx={o(2)[0] + 780} cy={o(2)[1] + 210} ok={false} at={wf(scene, 2, 'four and five', 2)} size={60} />
      <Seq x={o(2)[0] + 30} y={o(2)[1] + 232} w={540} size={48} parts={[['loops of 4, 5 fail', wf(scene, 2, 'loops of four')]]} />
      {/* E */}
      {chip(3, 'E  6')}
      <EqSplit x={o(3)[0] + 30} y={o(3)[1] + 110} size={60} parts={[[T`1`, wf(scene, 3, 'one')], [T`+ 2`, wf(scene, 3, 'two')], [T`+ 3`, wf(scene, 3, 'three')], [T`= 6`, wf(scene, 3, 'three', 0, 10)]]} />
      <Seq x={o(3)[0] + 30} y={o(3)[1] + 232} w={800} size={48} parts={[['sizes, not 1 each', wf(scene, 3, 'not one each')]]} />
    </>
  );
};

// ---------- variant ----------
const VCard: React.FC<{ t: number[]; sz?: number }> = ({ t, sz = 52 }) => {
  const f = useCurrentFrame();
  return (
    <>
      <div style={{ position: 'absolute', left: 60, top: 140, width: 980, height: 370, boxSizing: 'border-box', background: C.card, borderRadius: 28, boxShadow: '0 6px 24px rgba(30,40,80,0.08)', ...fadeUp(f, t[0], 8) }} />
      <Seq x={100} y={170} w={900} size={sz} parts={[
        ['Now', t[0]], [Q('\\sigma', sz), t[1]], ['is a random rearrangement of the numbers', t[2]], [Q('1,2,3,4,5,6,7', sz), t[3]],
        ['What is the expected number of', t[4]], [Q('x', sz), t[4] + 4], ['with', t[5]], [Q('\\sigma^{12}(x)=x', sz), t[6]], ['?', t[6] + 6],
      ]} />
    </>
  );
};
const Variant: SceneComponent = ({ scene }) => {
  const seven = wf(scene, 0, 'seven', 0, -4);
  const t = [wf(scene, 0, 'now'), wf(scene, 0, 'sigma'), wf(scene, 0, 'random'), seven, wf(scene, 1, 'expected'), wf(scene, 1, 'with'), wf(scene, 1, 'twelfth', 0, -10)];
  return (
    <>
      <VCard t={t} />
      <Diagram cx={1470} cy={470} n={7} R={250} nr={44} fs={56} nodeAt={seven} edges={V7.map(([a, b], i) => ({ a, b, at: seven + 14 + i * 3 }))} />
    </>
  );
};
const V7: [number, number][] = [[0, 0], [1, 5], [5, 1], [2, 4], [4, 6], [6, 3], [3, 2]];
const Pause2: SceneComponent = ({ scene }) => (
  <>
    <VCard t={[0, 0, 0, 0, 0, 0, 0]} />
    <Diagram cx={540} cy={715} n={7} R={150} nr={40} fs={56} sw={6} edges={V7.map(([a, b]) => ({ a, b, at: -100 }))} />
    <Countdown scene={scene} seconds={5} x={1480} y={560} tick={TICK} />
  </>
);

// ---------- variant answer ----------
const VarAnswer: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const nums = sq(scene, 1, 'one two three four six', 'those sizes are');
  const greens = [nums[0], nums[1], nums[2], nums[3], INF, nums[4], INF];
  const no = wf(scene, 1, 'no');
  const twelve = wf(scene, 1, 'twelve');
  const adds = [0, 1, 2, 3, 4].map((j) => wf(scene, 2, 'adds', 0, j * 8));
  const gk = [1, 2, 3, 4, 6];
  return (
    <>
      <EqSplit x={960} y={170} center size={64} parts={[[T`x \text{ is back}`, wf(scene, 0, 'back')], [T`\iff`, wf(scene, 0, 'when')], [T`\text{its loop size divides } 12`, wf(scene, 0, 'divides')]]} />
      {range(7).map((i) => {
        const k = i + 1;
        const show = wf(scene, 1, 'seven', 0, 0);
        if (f < show) return null;
        const g = f >= greens[i];
        const r = f >= no && (k === 5 || k === 7);
        const col = g ? OK : r ? RED : MET;
        const sc = g ? Math.min(1.12, pop(f, greens[i])) : 1;
        return (
          <div key={k} style={{ position: 'absolute', left: 290 + 125 * i - 48, top: 340, width: 96, height: 96, borderRadius: '50%', boxSizing: 'border-box', background: g ? OK : '#fff', border: `6px solid ${col}`, color: g ? '#fff' : r ? RED : C.ink, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 60, fontWeight: 900, opacity: ease(f, show + i * 2, 8), transform: `scale(${sc})` }}>{k}</div>
        );
      })}
      {f >= twelve && (
        <>
          <div style={{ position: 'absolute', left: 1360 - 80, top: 340, width: 160, height: 96, borderRadius: 48, boxSizing: 'border-box', border: `6px dashed ${MET}`, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 60, fontWeight: 900, color: C.muted, opacity: ease(f, twelve, 8) }}>12</div>
          <Strike x={1360 - 90} y={384} w={180} start={twelve + 8} />
          <Label x={1360} y={460} start={twelve + 12} size={48} weight={800} color={RED}>won&apos;t fit</Label>
        </>
      )}
      {range(5).map((j) => {
        const i = gk[j] - 1;
        return <Label key={j} x={290 + 125 * i} y={446} start={adds[j]} end={adds[j] + 26} size={48} weight={900} color={OK}>+1</Label>;
      })}
      <EqSplit x={960} y={600} center size={84} parts={[[T`1`, adds[0] + 6], [T`+ 1`, adds[1] + 6], [T`+ 1`, adds[2] + 6], [T`+ 1`, adds[3] + 6], [T`+ 1`, adds[4] + 6], [<SwapAns key="s" at={at(scene, 3)} />, wf(scene, 2, 'expected')]]} />
      <Chime start={lineEnd(scene, 3)} />
      <Confetti x={1650} y={760} start={lineEnd(scene, 3)} seed={7} />
    </>
  );
};
const SwapAns: React.FC<{ at: number }> = ({ at: a }) => {
  const f = useCurrentFrame();
  if (f < a) return <Tex tex={T`= \,?`} size={84} />;
  return <span style={{ display: 'inline-block', transform: `scale(${pop(f, a)})` }}><Tex tex={T`= \,\textcolor{#21c45d}{\mathbf{5}}`} size={110} /></span>;
};

// ---------- recap ----------
const Recap: SceneComponent = ({ scene }) => (
  <>
    <Seq x={960} y={230} center w={1500} size={64} parts={[[<span key="a" style={{ color: GRN }}>x is back</span>, wf(scene, 0, 'returns')], ['when its loop size', wf(scene, 0, 'when')], ['divides the steps', wf(scene, 0, 'divides')]]} />
    <Seq x={960} y={400} center w={1500} size={64} parts={[[<span key="b" style={{ color: VIO }}>Each possible loop size</span>, wf(scene, 0, 'each')], ['adds 1 on average', wf(scene, 0, 'adds')]]} />
    <SignOff start={at(scene, 1, 0.1)} text="Stay curious!" />
  </>
);

const SCENES: Record<string, SceneComponent> = {
  intro: Intro,
  question: Question,
  asked: Asked,
  try1: Pause,
  walk: Walk,
  sol1: Sol1,
  sol2: Sol2,
  traps: Traps,
  variant: Variant,
  try2: Pause2,
  'variant-answer': VarAnswer,
  recap: Recap,
};

export const Video: React.FC<{ timeline: Timeline | null }> = ({ timeline }) =>
  timeline ? <Explainer timeline={timeline} scenes={SCENES} badge="AMC 10-style · Level 5" /> : null;

// YouTube thumbnail (`<slug>-thumb`): a different shuffle (1<->3 swap, 2 to 5 to 4 to 2) and the x6 badge. No answer, no choices.
const TH: [number, number][] = [[0, 2], [2, 0], [1, 4], [4, 3], [3, 1]];
export const Thumb: React.FC = () => (
  <ThumbFrame chip="AMC 10 Practice" lines={['Back', 'Where It', <span key="u" style={{ color: RED }}>Started?</span>]}>
    <div style={{ position: 'relative', width: 660, height: 560 }}>
      <Diagram cx={330} cy={300} R={185} nr={50} fs={64} sw={9} box={[660, 560]} edges={TH.map(([a, b]) => ({ a, b, at: -100 }))} />
      <div style={{ position: 'absolute', right: 0, top: 0, background: VIO, color: '#fff', borderRadius: 999, padding: '2px 40px', fontSize: 96, fontWeight: 900, boxShadow: '0 6px 16px rgba(30,40,80,0.2)', transform: 'rotate(4deg)' }}>× 6</div>
    </div>
  </ThumbFrame>
);

export type { Scene };
void interpolate;
void clamp;
