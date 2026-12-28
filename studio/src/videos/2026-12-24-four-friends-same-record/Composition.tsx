import { Audio, Sequence, staticFile, useCurrentFrame } from 'remotion';
import { ease, fadeUp, pop } from '../../lib/anim';
import { SignOff } from '../../lib/Brand';
import { Explainer, at, type Scene, type SceneComponent, type Timeline } from '../../lib/Explainer';
import { Countdown } from '../../lib/PauseCard';
import { Tex } from '../../lib/Tex';
import { C } from '../../lib/theme';
import { ThumbFrame } from '../../lib/Thumb';
import { Confetti } from '../../lib/ui';
import WORDS from './words.json';

export const SLUG = '2026-12-24-four-friends-same-record';
const CHIME = staticFile(`${SLUG}/sfx/fs-541985.mp3`); // Freesound CC0, see sfx/FREESOUND-CREDITS.md
const TICK = staticFile(`${SLUG}/sfx/fs-668355.mp3`);

const T = String.raw;
const INF = 1e9;
const GRN = '#0cc281'; // a win, wins all
const PUR = '#7b61ff'; // loses all
const AMB = '#f59f0a'; // open game, overlap
const RED = '#ef4343'; // traps only
const OK = '#21c45d'; // correct answers
const GREY = '#b8bfcc';
const BASE = '#cfd4df';
const INK = C.ink;
const DK = '#6b7280';

type Pt = [number, number];

// ---------- timing helpers ----------
type Words = Record<string, [string, number][]>;
const WS = (s: Scene, i: number): [string, number][] =>
  (WORDS as unknown as Words)[`${s.id}:${i}`].flatMap(([w, f]) => w.split('-').map((p): [string, number] => [p, f]));
/** Scene-relative frame of the nth match of a spoken phrase in line i (words.json); throws when it isn't spoken. */
const wf = (s: Scene, i: number, phrase: string, off = 0, nth = 0) => {
  const ws = WS(s, i);
  const toks = phrase.toLowerCase().split(/[^a-z0-9']+/).filter(Boolean);
  let seen = 0;
  for (let k = 0; k + toks.length <= ws.length; k++) {
    if (toks.every((t, j) => ws[k + j][0] === t) && seen++ === nth) return s.lines[i].from + ws[k][1] + off;
  }
  throw new Error(`phrase "${phrase}" (${nth}) not in line ${i} of ${s.id}`);
};
/** Frame just after the last spoken word of line i (answer chimes go here). */
const lineEnd = (s: Scene, i: number) => {
  const ws = WS(s, i);
  return Math.min(s.lines[i].from + s.lines[i].frames - 4, s.lines[i].from + ws[ws.length - 1][1] + 14);
};
const clamp01 = (x: number) => Math.max(0, Math.min(1, x));

// ---------- the game graph ----------
/** A game between a and b; `off` = sideways shift (two games per pair), `t` = where its number sits. */
type Game = { a: number; b: number; off: number; t: number };
const G4: Game[] = [[0, 1, 0.5], [0, 2, 1 / 3], [0, 3, 0.5], [1, 2, 0.5], [1, 3, 1 / 3], [2, 3, 0.5]].map(([a, b, t]) => ({ a, b, off: 0, t }));
const G3: Game[] = [[0, 1], [0, 2], [1, 2]].flatMap(([a, b]) => [{ a, b, off: 22, t: 0.36 }, { a, b, off: -22, t: 0.64 }]);
const square = (cx: number, cy: number, h: number): Pt[] => [[cx - h, cy - h], [cx + h, cy - h], [cx + h, cy + h], [cx - h, cy + h]];
const FOUR = square(520, 450, 190);
const TRI: Pt[] = [[520, 250], [745, 640], [295, 640]];

/** A highlighted game; with `win` it is decided: an arrow from the winner to the loser. */
type Ov = { g: number; win?: number; color: string; start: number; end?: number };
type Ring = { i: number; color: string; start: number; end?: number };
type Mark = { g: number; text: string; color: string; start: number; end?: number };

const gameOf = (games: Game[], i: number, j: number, copy = 0) => {
  const hits = games.map((g, k) => ({ g, k })).filter(({ g }) => (g.a === i && g.b === j) || (g.a === j && g.b === i));
  return hits[copy].k;
};
const beat = (w: number, l: number, color: string, start: number, end?: number, games = G4, copy = 0): Ov => ({ g: gameOf(games, w, l, copy), win: w, color, start, end });
/** `k` beats every other friend / loses to every other friend, one game every `step` frames. */
const sweep = (k: number, winsAll: boolean, color: string, start: number, step: number, end?: number): Ov[] =>
  [0, 1, 2, 3].filter((j) => j !== k).map((j, n) => (winsAll ? beat(k, j, color, start + n * step, end) : beat(j, k, color, start + n * step, end)));

const Graph: React.FC<{
  pts: Pt[];
  games?: Game[];
  ov?: Ov[];
  rings?: Ring[];
  marks?: Mark[];
  counters?: { start: number; end?: number; only?: number[] }; // win counters, counted from the arrows on screen
  names?: number; // letters from this frame; people icons before
  baseColor?: string;
  k?: number; // stroke scale
  nodeR?: number;
  w?: number;
  h?: number;
}> = ({ pts, games = G4, ov = [], rings = [], marks = [], counters, names = -100, baseColor = BASE, k = 1, nodeR = 44, w = 1920, h = 1080 }) => {
  const f = useCurrentFrame();
  const cy = pts.reduce((s, p) => s + p[1], 0) / pts.length;
  /** Point at fraction t of game g, from friend `from`, between the two node rims. */
  const on = (g: Game, t: number, from = g.a): Pt => {
    const A = pts[g.a], B = pts[g.b];
    const d = Math.hypot(B[0] - A[0], B[1] - A[1]);
    const ux = (B[0] - A[0]) / d, uy = (B[1] - A[1]) / d;
    const gap = nodeR + 8;
    const s = gap + (d - 2 * gap) * (from === g.a ? t : 1 - t);
    return [A[0] + ux * s - uy * g.off, A[1] + uy * s + ux * g.off];
  };
  const live = (x: { start: number; end?: number }) => f >= x.start && f < (x.end ?? INF);
  return (
    <svg style={{ position: 'absolute', left: 0, top: 0 }} width={w} height={h}>
      {games.map((g, i) => {
        const p = on(g, 0), q = on(g, 1);
        return <line key={i} x1={p[0]} y1={p[1]} x2={q[0]} y2={q[1]} stroke={baseColor} strokeWidth={5 * k} strokeLinecap="round" />;
      })}
      {ov.filter(live).map((e, i) => {
        const g = games[e.g];
        const from = e.win ?? g.a;
        const p = ease(f, e.start, 12);
        const S = on(g, 0, from), E = on(g, p, from), H = on(g, 1 / 3, from), Z = on(g, 1, from);
        const d = Math.hypot(Z[0] - S[0], Z[1] - S[1]);
        const x = (Z[0] - S[0]) / d, y = (Z[1] - S[1]) / d, z = 24 * k;
        return (
          <g key={i}>
            <line x1={S[0]} y1={S[1]} x2={E[0]} y2={E[1]} stroke={e.color} strokeWidth={8 * k} strokeLinecap="round" />
            {e.win !== undefined && p > 0.4 && (
              <polygon points={`${H[0] + x * z},${H[1] + y * z} ${H[0] - x * z * 0.6 - y * z * 0.8},${H[1] - y * z * 0.6 + x * z * 0.8} ${H[0] - x * z * 0.6 + y * z * 0.8},${H[1] - y * z * 0.6 - x * z * 0.8}`} fill={e.color} />
            )}
          </g>
        );
      })}
      {pts.map((p, i) => (
        <g key={i} transform={`translate(${p[0]} ${p[1]})`}>
          <circle r={nodeR} fill="#fff" stroke={GREY} strokeWidth={4 * k} />
          <g opacity={1 - ease(f, names, 8)} fill={DK} transform={`scale(${nodeR / 44})`}>
            <circle cy={-11} r={13} />
            <path d="M -24 25 a 24 21 0 0 1 48 0 z" />
          </g>
          <text y={3} fontSize={52} fontWeight={900} textAnchor="middle" dominantBaseline="middle" fill={INK} opacity={ease(f, names, 8)}>{'ABCD'[i]}</text>
        </g>
      ))}
      {rings.filter(live).map((r, i) => (
        <circle key={i} cx={pts[r.i][0]} cy={pts[r.i][1]} r={nodeR + 10} fill="none" stroke={r.color} strokeWidth={9} opacity={ease(f, r.start, 6)} />
      ))}
      {marks.filter(live).map((m, i) => {
        const p = on(games[m.g], games[m.g].t);
        return (
          <g key={i} transform={`translate(${p[0]} ${p[1]}) scale(${Math.min(1.08, pop(f, m.start))})`}>
            <circle r={32 * k} fill={m.color} />
            <text y={3} fontSize={48 * k} fontWeight={900} textAnchor="middle" dominantBaseline="middle" fill="#fff">{m.text}</text>
          </g>
        );
      })}
      {counters && live(counters) && pts.map((p, i) => {
        if (counters.only && !counters.only.includes(i)) return null;
        const n = ov.filter((e) => e.win === i && live(e) && f >= e.start + 5).length;
        return (
          <g key={i} transform={`translate(${p[0]} ${p[1] + (p[1] < cy ? -96 : 96)})`} opacity={ease(f, counters.start, 8)}>
            <rect x={-92} y={-32} width={184} height={64} rx={32} fill="#fff" stroke={n ? GRN : GREY} strokeWidth={4} />
            <text y={3} fontSize={48} fontWeight={900} textAnchor="middle" dominantBaseline="middle" fill={n ? '#078a5b' : DK}>{n === 1 ? '1 win' : `${n} wins`}</text>
          </g>
        );
      })}
    </svg>
  );
};

// ---------- panel building blocks ----------
const Eq: React.FC<{ x: number; y: number; start: number; end?: number; tex: string; size?: number; color?: string; center?: boolean }> = ({
  x, y, start, end = INF, tex, size = 64, color = INK, center = false,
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
/** Parts of one row, each fading in at its own frame (a total shows only when it is said). Strings are KaTeX. */
const EqSplit: React.FC<{ x: number; y: number; parts: Part[]; size?: number; center?: boolean; color?: string; lastColor?: string; end?: number; gap?: number }> = ({
  x, y, parts, size = 64, center = false, color = INK, lastColor, end = INF, gap = 14,
}) => {
  const f = useCurrentFrame();
  if (f < parts[0][1] || f >= end) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, whiteSpace: 'nowrap', display: 'flex', gap, alignItems: 'center', transform: `translateX(${center ? '-50%' : '0'})`, opacity: 1 - ease(f, end - 7, 7) }}>
      {parts.map(([t, s], i) => (
        <span key={i} style={{ display: 'inline-block', opacity: ease(f, s, 8), transform: `translateY(${(1 - ease(f, s, 10)) * 14}px)`, fontSize: Math.max(48, size * 0.78), fontWeight: 800, color: INK }}>
          {typeof t === 'string' ? <Tex tex={t} size={size} color={i === parts.length - 1 && lastColor ? lastColor : color} /> : t}
        </span>
      ))}
    </div>
  );
};

const Label: React.FC<{ x: number; y: number; start: number; end?: number; size?: number; color?: string; weight?: number; center?: boolean; w?: number; children: React.ReactNode }> = ({
  x, y, start, end = INF, size = 52, color = INK, weight = 800, center = false, w, children,
}) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, transform: `translate(${center ? '-50%' : '0'}, ${(1 - ease(f, start, 10)) * 12}px)`, whiteSpace: w ? 'normal' : 'nowrap', textAlign: center ? 'center' : 'left', lineHeight: 1.2, fontSize: Math.max(48, size), fontWeight: weight, color, opacity: ease(f, start, 10) * (1 - ease(f, end - 7, 7)) }}>
      {children}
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
    <div style={{ position: 'absolute', left: x, top: y, transform: `translateX(${center ? '-50%' : '0'}) scale(${Math.min(1.08, p)})`, transformOrigin: center ? '50% 50%' : '0 50%', opacity: ease(f, start, 6) * (1 - ease(f, end - 7, 7)), whiteSpace: 'nowrap', display: 'flex', alignItems: 'center', gap: 14,
      background: soft ? '#fff' : color, color: soft ? color : '#fff', border: soft ? `4px solid ${color}` : 'none', borderRadius: 999, padding: '6px 30px', fontSize: size, fontWeight: 900, boxShadow: '0 4px 14px rgba(30,40,80,0.10)' }}>
      {children}
    </div>
  );
};

const Card: React.FC<{ x: number; y: number; w: number; h: number; start: number; end?: number; color?: string; fill?: string }> = ({ x, y, w, h, start, end = INF, color = RED, fill = '#fff' }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  return <div style={{ position: 'absolute', left: x, top: y, width: w, height: h, boxSizing: 'border-box', background: fill, border: `6px solid ${color}`, borderRadius: 30, boxShadow: '0 6px 24px rgba(30,40,80,0.08)', opacity: ease(f, start, 8) * (1 - ease(f, end - 7, 7)) }} />;
};

const Chime: React.FC<{ start: number }> = ({ start }) => (
  <Sequence from={start} durationInFrames={60} layout="none">
    <Audio src={CHIME} volume={0.3} />
  </Sequence>
);

/** A piece of a row with a red strike through it from `start`. */
const Struck: React.FC<{ start: number; children: React.ReactNode }> = ({ start, children }) => {
  const f = useCurrentFrame();
  const p = ease(f, start, 12);
  return (
    <span style={{ position: 'relative', display: 'inline-block' }}>
      {children}
      <span style={{ position: 'absolute', left: -6, top: '50%', width: `calc(${p * 100}% + 12px)`, height: 10, marginTop: -5, borderRadius: 5, opacity: p > 0 ? 1 : 0, background: RED, transform: 'rotate(-6deg)' }} />
    </span>
  );
};
const AnsBadge: React.FC<{ x: number; y: number; start: number; tex: string }> = ({ x, y, start, tex }) => {
  const f = useCurrentFrame();
  const s = pop(f, start);
  if (f < start) return null;
  return (
    <div style={{ position: 'absolute', left: x - 140, top: y - 140, width: 280, height: 280, borderRadius: '50%', background: OK, color: '#fff', display: 'flex', alignItems: 'center', justifyContent: 'center', transform: `scale(${s})`, boxShadow: '0 16px 40px rgba(33, 196, 93, 0.35)' }}>
      <Tex tex={tex} size={92} color="#fff" />
    </div>
  );
};

// ---------- Venn ----------
const VR = 200;
const VD = 260;
/** Two circles centred on (cx, cy) at scale s; the lens (overlap) is shaded amber from `lensAt`. */
const Venn: React.FC<{ cx: number; cy: number; s: number; leftAt?: number; rightAt?: number; lensAt?: number; lensEnd?: number; rightDash?: boolean; end?: number }> = ({
  cx, cy, s, leftAt = INF, rightAt = INF, lensAt = INF, lensEnd = INF, rightDash = false, end = INF,
}) => {
  const f = useCurrentFrame();
  if (f >= end) return null;
  const r = VR * s, d = VD * s;
  const lx = cx - d / 2, rx = cx + d / 2;
  const lp = ease(f, leftAt, 14), rp = ease(f, rightAt, 14);
  const lens = ease(f, lensAt, 14) * (1 - ease(f, lensEnd - 8, 8));
  const id = `lc-${Math.round(cx)}-${Math.round(cy)}-${Math.round(s * 100)}`;
  return (
    <svg style={{ position: 'absolute', left: 0, top: 0, opacity: 1 - ease(f, end - 7, 7) }} width={1920} height={1080}>
      <defs>
        <clipPath id={id}>
          <circle cx={lx} cy={cy} r={r} />
        </clipPath>
      </defs>
      {lp > 0 && <circle cx={lx} cy={cy} r={r * (0.8 + 0.2 * lp)} fill={`${GRN}2e`} stroke={GRN} strokeWidth={7} opacity={lp} />}
      {rp > 0 && (
        <circle cx={rx} cy={cy} r={r * (0.8 + 0.2 * rp)} fill={rightDash ? 'none' : `${PUR}2a`} stroke={PUR} strokeWidth={7} strokeDasharray={rightDash ? '18 14' : undefined} opacity={rp} />
      )}
      {lens > 0 && rp > 0.9 && lp > 0.9 && <circle cx={rx} cy={cy} r={r} fill={AMB} opacity={0.62 * lens} clipPath={`url(#${id})`} />}
    </svg>
  );
};
/** Venn region label (HTML so it stays 48 px+ whatever the Venn scale). */
const VennText: React.FC<{ x: number; y: number; start: number; end?: number; children: React.ReactNode }> = ({ x, y, start, end = INF, children }) => (
  <Label x={x} y={y} start={start} end={end} center size={48} weight={900}>
    {children}
  </Label>
);
// ---------- question card and the choice row ----------
const HI: React.FC<{ on: number; color: string; children: React.ReactNode }> = ({ on, color, children }) => {
  const f = useCurrentFrame();
  const p = ease(f, on, 18);
  return (
    <span style={{ backgroundImage: `linear-gradient(${color}38, ${color}38)`, backgroundSize: `${p * 100}% 100%`, backgroundRepeat: 'no-repeat', borderRadius: 8, boxDecorationBreak: 'clone', WebkitBoxDecorationBreak: 'clone', padding: '0 4px', fontWeight: 700 }}>
      {children}
    </span>
  );
};
const W = (t: string, color = DK, size = 52) => <span style={{ fontSize: size, color }}>{t}</span>;

const QBox: React.FC<{ start?: number; children: React.ReactNode }> = ({ start = 0, children }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: 900, top: 116, width: 980, boxSizing: 'border-box', background: C.card, borderRadius: 28, padding: '18px 34px', boxShadow: '0 6px 24px rgba(30,40,80,0.08)', fontSize: 48, fontWeight: 700, lineHeight: 1.34, ...fadeUp(f, start, 8) }}>{children}</div>
  );
};
const Goal: React.FC<{ win?: number; lose?: number }> = ({ win = INF, lose = INF }) => (
  <>What is the probability that every friend <HI on={win} color={GRN}>wins at least one game</HI> and <HI on={lose} color={PUR}>loses at least one game</HI>?</>
);
type QM = { once?: number; ties?: number; fair?: number; win?: number; lose?: number };
const QCard: React.FC<{ m?: QM }> = ({ m = {} }) => (
  <QBox>
    Four friends each play <HI on={m.once ?? INF} color={AMB}>every other friend once</HI> in a game with <HI on={m.ties ?? INF} color={AMB}>no ties</HI>. In every game, each player is <HI on={m.fair ?? INF} color={AMB}>equally likely to win</HI>. <Goal win={m.win} lose={m.lose} />
  </QBox>
);
const QCard2: React.FC<{ m?: QM }> = ({ m = {} }) => (
  <QBox>
    Three friends play, and <HI on={m.once ?? INF} color={AMB}>each pair plays twice</HI>. There are <HI on={m.ties ?? INF} color={AMB}>no ties</HI>, and in every game each player is <HI on={m.fair ?? INF} color={AMB}>equally likely to win</HI>. <Goal win={m.win} lose={m.lose} />
  </QBox>
);

const CH_TEX = [T`\dfrac{1}{8}`, T`\dfrac{1}{4}`, T`\dfrac{3}{8}`, T`\dfrac{1}{2}`, T`\dfrac{3}{4}`];
const ChipRow: React.FC<{ y: number; okAt?: number; reds?: { i: number; start: number; end: number }[]; dim?: boolean }> = ({ y, okAt = INF, reds = [], dim }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: 900, top: y, display: 'flex', gap: 24, ...fadeUp(f, 0, 8), opacity: ease(f, 0, 8) * (dim ? 0.5 : 1) }}>
      {CH_TEX.map((c, i) => {
        const green = i === 2 && f >= okAt;
        const red = reds.some((r) => r.i === i && f >= r.start && f < r.end);
        return (
          <div key={i} style={{ boxSizing: 'border-box', width: 176, height: 168, display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 16, background: green ? OK : red ? '#fde8e8' : C.card, border: `5px solid ${green ? OK : red ? RED : 'transparent'}`, borderRadius: 22, boxShadow: '0 4px 14px rgba(30,40,80,0.08)', transform: `scale(${green ? Math.min(1.08, 0.7 + 0.35 * pop(f, okAt)) : 1})` }}>
            <span style={{ color: green ? '#fff' : C.muted, fontWeight: 900, fontSize: 48 }}>{'ABCDE'[i]}</span>
            <Tex tex={c} size={56} color={green ? '#fff' : INK} />
            {green ? <span style={{ fontSize: 48, fontWeight: 900, color: '#fff', marginLeft: -6 }}>✓</span> : null}
          </div>
        );
      })}
    </div>
  );
};

// ---------- intro + question ----------
const Intro: SceneComponent = ({ scene }) => {
  const flips = [12, 38, 64, 90, 116, 142, 168].map((s, n): Ov => beat(n % 2, 1 - (n % 2), GRN, s, n < 6 ? s + 26 : undefined));
  return (
    <>
      <Graph pts={square(960, 450, 190)} ov={flips} names={INF} />
      <Chip x={400} y={400} start={wf(scene, 0, 'winning')} color={GRN} size={72} center>a win?</Chip>
      <Chip x={1520} y={400} start={wf(scene, 0, 'losing')} color={PUR} size={72} center>a loss?</Chip>
    </>
  );
};

const Coin: React.FC<{ start: number; end: number }> = ({ start, end }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  const c = Math.cos((f - start) * 0.2);
  return (
    <svg style={{ position: 'absolute', left: 0, top: 0, opacity: ease(f, start, 8) * (1 - ease(f, end - 8, 8)) }} width={1920} height={1080}>
      <g transform={`translate(520 260) scale(${Math.max(0.06, Math.abs(c))} 1)`}>
        <circle r={56} fill="#ffd76a" stroke={AMB} strokeWidth={8} />
        <text y={4} fontSize={54} fontWeight={900} textAnchor="middle" dominantBaseline="middle" fill={INK}>{c > 0 ? 'W' : 'L'}</text>
      </g>
    </svg>
  );
};

const Question: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const once = wf(scene, 1, 'every other friend once');
  const pulse = Math.sin(Math.PI * clamp01((f - once) / 50));
  return (
    <>
      <Graph pts={square(960 - 440 * ease(f, 0, 30), 450, 190)} names={INF} baseColor={`rgb(${207 + 38 * pulse},${212 - 53 * pulse},${223 - 213 * pulse})`} />
      <Coin start={wf(scene, 2, 'equally')} end={at(scene, 3)} />
      <QCard m={{ once, ties: wf(scene, 1, 'no ties'), fair: wf(scene, 2, 'equally'), win: wf(scene, 3, 'wins'), lose: wf(scene, 3, 'loses') }} />
      <ChipRow y={620} />
    </>
  );
};

const Asked: SceneComponent = ({ scene }) => {
  const three = wf(scene, 1, 'three games');
  const small = (y: number, start: number, x: number, t: string) => (
    <Label x={54} y={y} start={start} size={52} weight={900} color={DK}><Struck start={x}>{t}</Struck></Label>
  );
  return (
    <>
      <Graph pts={FOUR} names={wf(scene, 0, 'a b')} ov={[1, 2, 3].map((j, n) => ({ g: gameOf(G4, 0, j), color: AMB, start: three + n * 8 }))} rings={[{ i: 0, color: AMB, start: three - 8 }]} />
      {small(360, wf(scene, 1, 'win all three'), wf(scene, 1, 'three', 0, 1), '3 wins')}
      {small(480, wf(scene, 1, 'lose all three'), wf(scene, 1, 'three', 0, 2), '0 wins')}
      <QCard m={{ win: 0, lose: 0 }} />
      <ChipRow y={620} dim />
    </>
  );
};

// ---------- pause cards ----------
const Clock: React.FC<{ scene: Scene }> = ({ scene }) => (
  <div style={{ position: 'absolute', left: 0, top: 0, width: 1920, height: 1080, transform: 'scale(0.9)', transformOrigin: '660px 450px' }}>
    <Countdown scene={scene} seconds={5} x={660} y={461} tick={TICK} />
  </div>
);
const Pause: SceneComponent = ({ scene }) => (
  <>
    <Graph pts={square(240, 450, 130)} />
    <Clock scene={scene} />
    <QCard m={{ win: 0, lose: 0 }} />
    <ChipRow y={620} />
  </>
);
const Pause2: SceneComponent = ({ scene }) => (
  <>
    <Graph pts={[[240, 330], [385, 580], [95, 580]]} games={G3} />
    <Clock scene={scene} />
    <QCard2 m={{ win: 0, lose: 0 }} />
  </>
);

// ---------- solution 1 ----------
const SolTotal: SceneComponent = ({ scene }) => {
  const L1 = at(scene, 1);
  const two = wf(scene, 0, 'two players');
  const six = wf(scene, 0, 'six games');
  const pw = wf(scene, 1, 'two possible');
  const m = wf(scene, 1, 'six twos');
  return (
    <>
      <Graph
        pts={FOUR}
        ov={[
          { g: 0, color: AMB, start: two - 12, end: six },
          beat(0, 1, GRN, pw, pw + 24), beat(1, 0, GRN, pw + 24, pw + 52),
        ]}
        rings={[0, 1].map((i) => ({ i, color: AMB, start: two + i * 6, end: six }))}
        marks={G4.map((_, g) => ({ g, text: `${g + 1}`, color: INK, start: six + g * 4, end: L1 + 6 })).concat(G4.map((_, g) => ({ g, text: '2', color: PUR, start: m + g * 7, end: INF })))}
      />
      <EqSplit x={900} y={150} size={72} parts={[
        [T`4`, wf(scene, 0, 'four friends')], [T`\times`, wf(scene, 0, 'times')], [T`3`, wf(scene, 0, 'three games')], [T`= 12`, wf(scene, 0, 'twelve')],
      ]} />
      <Label x={1330} y={160} start={wf(scene, 0, 'counts it twice')} color={AMB}>counted twice</Label>
      <EqSplit x={900} y={270} size={72} parts={[
        [T`12 \div 2`, wf(scene, 0, 'twice')], [T`= 6`, six], [W('games', INK, 60), six],
      ]} />
      <Label x={900} y={440} start={pw} color={GRN}>each game: 2 possible winners</Label>
      <EqSplit x={900} y={540} size={68} gap={12} parts={[
        ...[0, 1, 2, 3, 4, 5].map((k) => [k ? T`\times\:2` : '2', m + k * 7] as Part), [T`= 64`, wf(scene, 1, 'sixty four')],
      ]} />
      <Chip x={900} y={680} start={wf(scene, 1, 'all equally')} color={PUR}>64 outcomes, all equally likely</Chip>
    </>
  );
};

const WinBoxes: React.FC<{ y: number; x?: number; vals: string[]; hot?: number[]; total: string | null; totalColor?: string }> = ({ y, x = 900, vals, hot = [], total, totalColor = INK }) => (
  <div style={{ position: 'absolute', left: x, top: y, display: 'flex', gap: 14, alignItems: 'flex-end', whiteSpace: 'nowrap', fontWeight: 900 }}>
    {vals.map((v, i) => (
      <div key={i} style={{ display: 'flex', gap: 14, alignItems: 'flex-end' }}>
        {i > 0 && <span style={{ fontSize: 64, lineHeight: '150px', color: DK }}>+</span>}
        <div style={{ textAlign: 'center' }}>
          <div style={{ fontSize: 52, color: DK }}>{'ABCD'[i]}</div>
          <div style={{ boxSizing: 'border-box', width: 140, height: 150, borderRadius: 24, border: `6px solid ${hot.includes(i) ? GRN : GREY}`, background: hot.includes(i) ? '#e3f8ef' : '#fff', fontSize: 92, lineHeight: '138px', color: v === '?' ? GREY : INK }}>{v}</div>
        </div>
      </div>
    ))}
    {total && <span style={{ fontSize: 80, lineHeight: '150px', color: totalColor, marginLeft: 8 }}>= {total}</span>}
  </div>
);

const SolTotals: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L = (i: number) => at(scene, i);
  const six = wf(scene, 0, 'six');
  const ones = wf(scene, 2, 'one win'), four = wf(scene, 2, 'four'), up = wf(scene, 2, 'up to two');
  const vals = f < ones ? ['?', '?', '?', '?'] : f < up ? ['1', '1', '1', '1'] : ['2', '2', '1', '1'];
  const total = f < six ? null : f < ones ? '6' : f < four ? null : f < up ? '4' : '6';
  const tw = [wf(scene, 3, 'two'), wf(scene, 3, 'two', 0, 1), wf(scene, 3, 'one'), wf(scene, 3, 'one', 0, 1)];
  const hot = f < up ? [] : f < L(3) ? [0, 1] : [0, 1, 2, 3].filter((i) => f >= tw[i]);
  const win1 = wf(scene, 0, 'exactly one winner');
  const tile = (n: number, start: number) => (
    <span style={{ display: 'inline-block', width: 120, height: 120, lineHeight: '110px', boxSizing: 'border-box', textAlign: 'center', borderRadius: 20, border: `5px solid ${f >= start && (n === 1 || n === 2) ? GRN : GREY}`, background: f >= start && (n === 1 || n === 2) ? '#e3f8ef' : '#fff', fontSize: 72, fontWeight: 900 }}>{n}</span>
  );
  const zero = wf(scene, 1, 'zero'), three = wf(scene, 1, 'three'), one = wf(scene, 1, 'one'), two = wf(scene, 1, 'two');
  return (
    <>
      <Graph pts={FOUR} ov={[beat(0, 1, GRN, win1, L(1))]} counters={{ start: win1, end: L(1), only: [0] }} />
      <Label x={900} y={570} start={win1} end={L(1)} size={60} color="#078a5b">1 game → 1 win</Label>
      <Label x={900} y={130} start={wf(scene, 0, 'four win totals')} size={56}>The four win totals</Label>
      <div style={{ opacity: ease(f, wf(scene, 0, 'four win totals'), 10) }}>
        <WinBoxes y={220} vals={vals} hot={hot} total={total} totalColor={total === '4' ? RED : INK} />
      </div>
      {f >= L(1) && f < L(2) && (
        <div style={{ position: 'absolute', left: 900, top: 570, display: 'flex', gap: 34, opacity: ease(f, L(1), 8) }}>
          <Struck start={zero}>{tile(0, INF)}</Struck>
          {tile(1, one)}
          {tile(2, two)}
          <Struck start={three}>{tile(3, INF)}</Struck>
        </div>
      )}
      <Label x={900} y={560} start={wf(scene, 2, 'need two more')} end={L(3)} size={60} color={AMB}>need 2 more wins</Label>
      <Label x={900} y={660} start={wf(scene, 2, 'two friends')} end={L(3)} size={60} color={GRN}>→ two friends go up to 2</Label>
      <Chip x={900} y={580} start={tw[3]} color={GRN} size={64}>only 2, 2, 1, 1</Chip>
      <Label x={900} y={710} start={wf(scene, 3, 'no other')} size={56} color={DK}>no other mix fits</Label>
    </>
  );
};

const PAIRS: Pt[] = [[0, 1], [0, 2], [0, 3], [1, 2], [1, 3], [2, 3]];
const PAIR_SAID = ['a and b', 'a and c', 'a and d', 'b and c', 'b and d', 'c and d'];
const SolCount: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L = (i: number) => at(scene, i);
  const ps = PAIR_SAID.map((p) => wf(scene, 0, p));
  const say = wf(scene, 1, "it's a and b");
  const flip = wf(scene, 1, 'one of them'), aWon = wf(scene, 1, 'a won');
  const step = Math.floor((aWon - flip) / 4);
  const c3 = wf(scene, 3, 'against c'), d3 = wf(scene, 3, 'against d');
  const m5 = wf(scene, 5, 'a beats d');
  const ov: Ov[] = [
    ...[0, 1, 2, 3].map((n) => beat(n % 2, 1 - (n % 2), GRN, flip + n * step, flip + (n + 1) * step)),
    beat(0, 1, GRN, flip + 4 * step),
    beat(1, 2, GRN, wf(scene, 2, 'c')), beat(1, 3, GRN, wf(scene, 2, 'd')),
    { g: 1, color: AMB, start: c3, end: wf(scene, 4, 'a beats') + 4 }, { g: 2, color: AMB, start: d3, end: wf(scene, 4, 'loses') },
    beat(0, 2, GRN, wf(scene, 4, 'a beats') + 4, L(5)), beat(3, 0, GRN, wf(scene, 4, 'loses'), L(5)), beat(2, 3, GRN, wf(scene, 4, 'win the last'), L(5)),
    beat(0, 3, GRN, m5), beat(2, 0, GRN, wf(scene, 5, 'swap')), beat(3, 2, GRN, wf(scene, 5, 'd', 0, 1)),
  ];
  const rings: Ring[] = [
    ...PAIRS.flatMap((p, k) => p.map((i) => ({ i, color: GRN, start: ps[k], end: ps[k + 1] ?? L(1) }))),
    { i: 0, color: GRN, start: say }, { i: 1, color: GRN, start: say },
  ];
  return (
    <>
      <Graph pts={FOUR} ov={ov} rings={rings} counters={{ start: aWon }} />
      <EqSplit x={900} y={125} size={56} gap={22} parts={[[W('Who gets 2 wins?', INK, 56), 4], [W('6 pairs', GRN, 60), wf(scene, 0, 'six pairs')]]} />
      {PAIRS.map((p, k) => {
        const hot = f >= say ? k === 0 : f < ps[k] + 28;
        return f >= ps[k] && (
          <div key={k} style={{ position: 'absolute', left: 900 + k * 160, top: 215, width: 140, height: 84, lineHeight: '74px', boxSizing: 'border-box', textAlign: 'center', borderRadius: 20, border: `5px solid ${hot ? GRN : GREY}`, background: hot ? '#e3f8ef' : '#fff', fontSize: 52, fontWeight: 900, opacity: ease(f, ps[k], 6) * (f >= say && k ? 0.45 : 1) }}>{'ABCD'[p[0]]}{'ABCD'[p[1]]}</div>
        );
      })}
      <EqSplit x={900} y={345} size={56} gap={20} parts={[[W('A–B game:', INK, 56), flip], [W('2 ways', GRN, 60), wf(scene, 1, 'two ways')]]} />
      <EqSplit x={900} y={435} size={56} gap={20} parts={[[W('A also beats C or D:', INK, 56), c3], [W('2 ways', GRN, 60), wf(scene, 3, 'two ways')]]} />
      <EqSplit x={900} y={525} size={56} gap={20} parts={[[W('the other games:', INK, 56), wf(scene, 4, 'c must')], [W('forced, 1 way', DK, 60), wf(scene, 5, 'one way')]]} />
      <EqSplit x={900} y={630} size={68} parts={[
        [T`2 \times 2`, wf(scene, 6, 'two times two')], [T`= 4`, wf(scene, 6, 'four ways')], [W('ways for each pair', DK, 54), wf(scene, 6, 'for each pair')],
      ]} />
      <EqSplit x={900} y={725} size={68} parts={[
        [T`6`, wf(scene, 6, 'six pairs')], [T`\times\:4`, wf(scene, 6, 'times four')], [T`= 24`, wf(scene, 6, 'twenty four')], [W('good outcomes', GRN, 54), wf(scene, 6, 'good outcomes')],
      ]} />
    </>
  );
};

/** One good outcome: totals 2, 2, 1, 1. */
const GOOD = (start: number, end?: number): Ov[] => [[0, 1], [1, 2], [1, 3], [0, 2], [3, 0], [2, 3]].map(([w, l]) => beat(w, l, GRN, start, end));

const SolAnswer: SceneComponent = ({ scene }) => {
  const show = wf(scene, 1, 'three');
  return (
    <>
      <Graph pts={FOUR} ov={GOOD(-100)} counters={{ start: -100 }} />
      <ChipRow y={130} okAt={show} />
      <EqSplit x={900} y={340} size={76} gap={22} parts={[
        [T`\dfrac{24}{64}`, wf(scene, 0, 'twenty four')],
        [T`= \dfrac{24 \div 8}{64 \div 8}`, wf(scene, 0, 'by eight')],
        [T`= \dfrac{3}{8}`, show],
      ]} lastColor={OK} />
      <AnsBadge x={1390} y={690} start={show} tex={T`\dfrac{3}{8}`} />
      <Confetti x={1390} y={690} start={show} seed={4} />
      <Chime start={lineEnd(scene, 1)} />
    </>
  );
};

// ---------- solution 2 ----------
const VX = 1400, VY = 330;
const VennNames: React.FC<{ left: number; right: number; end?: number }> = ({ left, right, end }) => (
  <>
    <VennText x={1212} y={300} start={left} end={end}><span style={{ color: '#078a5b' }}>wins all</span></VennText>
    <VennText x={1594} y={300} start={right} end={end}><span style={{ color: PUR }}>loses all</span></VennText>
  </>
);
const Sol2: SceneComponent = ({ scene }) => {
  const L = (i: number) => at(scene, i);
  const wAll = wf(scene, 0, 'wins all'), lAll = wf(scene, 0, 'loses all');
  const a1 = wf(scene, 1, 'a wins'), o1 = wf(scene, 1, 'the other three');
  const so = wf(scene, 2, 'so four');
  const l3 = wf(scene, 3, 'losing');
  const w4 = wf(scene, 4, 'four choices'), t4 = wf(scene, 4, 'three for'), p12 = wf(scene, 4, 'twelve');
  const open = wf(scene, 4, 'one game');
  const cyc = Math.floor((p12 - t4) / 3);
  const others = [3, 4, 5];
  const ov: Ov[] = [
    ...sweep(0, true, GRN, a1, 9, L(3)).map((e) => (e.g === 0 ? { ...e, end: wf(scene, 2, 'they play') } : e)),
    beat(0, 1, GRN, so, L(3)),
    ...others.map((g, n) => ({ g, color: AMB, start: o1 + n * 6, end: L(2) })),
    beat(1, 2, GRN, wf(scene, 2, 'both do'), so), beat(1, 3, GRN, wf(scene, 2, 'both do') + 6, so),
    { g: 0, color: RED, start: wf(scene, 2, 'they play'), end: so },
    ...sweep(0, false, PUR, l3, 9, L(4)),
    ...sweep(0, true, GRN, w4, 7),
    beat(2, 1, PUR, p12), beat(3, 1, PUR, p12 + 6),
    { g: 5, color: AMB, start: open },
  ];
  const rings: Ring[] = [
    { i: 0, color: GRN, start: a1, end: L(3) }, { i: 1, color: GRN, start: wf(scene, 2, 'both do'), end: so },
    { i: 0, color: PUR, start: l3, end: L(4) }, { i: 0, color: GRN, start: w4 },
    { i: 1, color: PUR, start: t4, end: t4 + cyc }, { i: 2, color: PUR, start: t4 + cyc, end: t4 + 2 * cyc }, { i: 3, color: PUR, start: t4 + 2 * cyc, end: p12 }, { i: 1, color: PUR, start: p12 },
  ];
  const lens = wf(scene, 3, 'both kinds'), twice = wf(scene, 3, 'counted twice'), b24 = wf(scene, 5, 'twenty four');
  return (
    <>
      <Graph pts={FOUR} ov={ov} rings={rings} marks={[
        { g: 0, text: '✕', color: RED, start: wf(scene, 2, 'they play'), end: so },
        { g: 5, text: '?', color: AMB, start: open },
      ]} />
      <Venn cx={VX} cy={VY} s={1} leftAt={wAll} rightAt={lAll} lensAt={lens} />
      <VennNames left={wAll + 4} right={lAll + 4} />
      <Label x={985} y={300} start={wf(scene, 2, 'thirty two')} center size={64} weight={900} color="#078a5b">32</Label>
      <Label x={1812} y={300} start={wf(scene, 3, 'thirty two')} center size={64} weight={900} color={PUR}>32</Label>
      <VennText x={VX} y={300} start={lens} end={twice}>both</VennText>
      <VennText x={VX} y={300} start={twice} end={L(4)}>2×</VennText>
      <VennText x={VX} y={300} start={L(4)} end={b24}>both</VennText>
      <Label x={VX} y={292} start={b24} center size={64} weight={900}>24</Label>
      {/* rows under the circles */}
      <Label x={900} y={580} start={wf(scene, 0, 'count the bad')} end={L(1)} size={60}>Count the <span style={{ color: RED }}>bad</span> outcomes</Label>
      <Label x={900} y={570} start={a1} end={L(2)} size={56} color="#078a5b">A wins all 3 games</Label>
      <EqSplit x={900} y={660} size={68} end={so} parts={[
        [T`2`, wf(scene, 1, 'two')], [T`\times\:2`, wf(scene, 1, 'times two')], [T`\times\:2`, wf(scene, 1, 'times two', 0, 1)], [T`= 8`, wf(scene, 1, 'eight')], [W('outcomes'), wf(scene, 1, 'eight')],
      ]} />
      <Label x={900} y={570} start={wf(scene, 2, "can't both")} end={L(3)} size={56} color={DK}>only one friend can win all 3</Label>
      <EqSplit x={900} y={660} size={68} end={L(3)} parts={[
        [T`4`, so], [T`\times\:8`, wf(scene, 2, 'times eight')], [T`= 32`, wf(scene, 2, 'thirty two')], [W('outcomes'), wf(scene, 2, 'outcomes')],
      ]} />
      <Chip x={VX} y={590} start={twice} end={L(4)} color={AMB} size={56} center>both kinds: counted twice</Chip>
      <EqSplit x={900} y={570} size={68} end={L(5)} parts={[
        [T`4`, wf(scene, 4, 'four')], [T`\times\:3`, t4], [T`= 12`, p12], [W('winner–loser pairs'), wf(scene, 4, 'pairs')],
      ]} />
      <Label x={900} y={670} start={open} end={L(5)} size={56} color={AMB}>C–D is still open: 2 ways</Label>
      <EqSplit x={900} y={570} size={68} end={L(6)} parts={[
        [T`12`, wf(scene, 5, 'twelve')], [T`\times\:2`, wf(scene, 5, 'times two')], [T`= 24`, b24], [W('with both'), wf(scene, 5, 'with both')],
      ]} />
      <EqSplit x={900} y={680} size={68} end={wf(scene, 6, 'same as')} parts={[
        [W('bad:', RED, 56), wf(scene, 5, 'so bad')], [T`32`, wf(scene, 5, 'thirty two')], [T`+\:32`, wf(scene, 5, 'plus')], [T`-\:24`, wf(scene, 5, 'minus')], [T`= 40`, wf(scene, 5, 'forty')],
      ]} lastColor={RED} />
      <EqSplit x={900} y={565} size={68} end={L(7)} parts={[
        [T`64`, wf(scene, 6, 'sixty four')], [T`-\:40`, wf(scene, 6, 'minus')], [T`= 24`, wf(scene, 6, 'twenty four')], [W('good ones', GRN, 56), wf(scene, 6, 'good ones')],
      ]} />
      <EqSplit x={900} y={676} size={60} end={L(7)} parts={[[T`\dfrac{24}{64} = \dfrac{3}{8}`, wf(scene, 6, 'same as')]]} color={OK} />
      <Chip x={1240} y={700} start={wf(scene, 6, 'the matching')} end={L(7)} color={AMB}>the two 24s: just luck</Chip>
      <Card x={900} y={570} w={980} h={190} start={L(7)} color={GRN} />
      <Label x={940} y={595} w={900} start={L(7) + 4} size={56}><span style={{ color: '#078a5b' }}>Use it when</span></Label>
      <Label x={940} y={675} w={920} start={wf(scene, 7, 'the bad')} size={52}>the bad ones are easier to describe</Label>
    </>
  );
};

// ---------- traps ----------
const Traps: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L = (i: number) => at(scene, i);
  const reds = [{ i: 0, start: L(0), end: L(1) }, { i: 1, start: L(1), end: L(2) }, { i: 0, start: L(2), end: L(3) }, { i: 1, start: L(2), end: L(3) }, { i: 3, start: L(3), end: L(4) }, { i: 4, start: L(4), end: INF }];
  const w0 = wf(scene, 0, 'wins'), w1 = wf(scene, 1, 'wins'), l1 = wf(scene, 1, 'loses');
  const forgets = wf(scene, 3, 'forgets'), rules = wf(scene, 3, 'rules out');
  const win4 = wf(scene, 4, 'win'), loss4 = wf(scene, 4, 'loss');
  const all5 = wf(scene, 5, 'all four');
  const card = (i: number, h: number, end = L(i + 1)) => <Card x={900} y={320} w={980} h={h} start={L(i) + 4} end={end} />;
  const frac = (i: number, ph: string, tex: string, x = 950, y = 355, line = i) => <Eq x={x} y={y} start={wf(scene, line, ph)} end={L(i + 1)} tex={tex} size={72} color={RED} />;
  return (
    <>
      <Graph
        pts={FOUR}
        ov={[
          ...sweep(0, true, GRN, w0, 8, w1), ...sweep(0, true, GRN, w1, 8, l1), ...sweep(0, false, PUR, l1, 6, L(3)),
          beat(0, 1, GRN, win4, all5), beat(2, 0, PUR, loss4, all5), ...GOOD(all5),
        ]}
        rings={[
          { i: 0, color: AMB, start: wf(scene, 0, 'one certain'), end: L(3) }, { i: 0, color: AMB, start: wf(scene, 4, 'one certain'), end: all5 },
          ...[0, 1, 2, 3].map((i) => ({ i, color: GRN, start: all5 + i * 5 })),
        ]}
        counters={{ start: all5 }}
      />
      <ChipRow y={130} okAt={-100} reds={reds} />
      {card(0, 250)}
      {frac(0, 'one over', T`\dfrac{1}{8}`)}
      <Label x={1080} y={360} w={770} start={wf(scene, 0, 'one certain')} end={L(1)} size={56}>one certain friend<br />wins all 3 games</Label>
      {card(1, 250)}
      {frac(1, 'one over', T`\dfrac{1}{4}`)}
      <Label x={1080} y={360} w={770} start={wf(scene, 1, 'one certain')} end={L(2)} size={56}>one certain friend<br />wins all 3 <span style={{ opacity: ease(f, l1 - 4, 8) }}>or loses all 3</span></Label>
      {card(2, 400)}
      <Eq x={960} y={350} start={L(2) + 4} end={L(3)} tex={T`\dfrac{1}{8}`} size={72} color={RED} />
      <Eq x={1130} y={350} start={L(2) + 4} end={L(3)} tex={T`\dfrac{1}{4}`} size={72} color={RED} />
      <Label x={950} y={552} start={wf(scene, 2, 'something bad')} end={L(3)} size={56}>chances of something bad</Label>
      <Label x={950} y={632} start={wf(scene, 2, 'for just')} end={L(3)} size={56}>for <Struck start={wf(scene, 2, 'friend')}>just one friend</Struck></Label>
      {card(3, 480)}
      {frac(3, 'one over', T`\dfrac{1}{2}`)}
      <Label x={1080} y={385} start={rules} end={L(4)} size={56}>rules out only “wins all”</Label>
      <Venn cx={1390} cy={640} s={0.72} leftAt={L(3) + 6} rightAt={forgets} rightDash end={L(4)} />
      <VennText x={1040} y={610} start={L(3) + 10} end={L(4)}><span style={{ color: '#078a5b' }}>wins all</span></VennText>
      <VennText x={1748} y={610} start={forgets} end={L(4)}><span style={{ color: PUR }}>loses all</span></VennText>
      {f >= rules && f < L(4) && (
        <svg style={{ position: 'absolute', left: 0, top: 0 }} width={1920} height={1080}>
          <line x1={1190} y1={740} x2={1190 + 212 * ease(f, rules, 14)} y2={740 - 200 * ease(f, rules, 14)} stroke={RED} strokeWidth={11} strokeLinecap="round" />
        </svg>
      )}
      <Chip x={1748} y={690} start={forgets + 6} end={L(4)} color={RED} center>forgot!</Chip>
      {card(4, 400, INF)}
      <Eq x={950} y={350} start={wf(scene, 4, 'three over')} tex={T`\dfrac{3}{4}`} size={72} color={RED} />
      <Label x={1080} y={360} w={770} start={wf(scene, 4, 'one certain')} size={56}><Struck start={wf(scene, 5, 'but')}>one certain friend</Struck></Label>
      <Label x={1080} y={435} start={wf(scene, 4, 'both')} size={56}>gets a win and a loss</Label>
      <Label x={950} y={550} start={all5} size={60} color="#078a5b">all four friends,</Label>
      <Label x={950} y={630} start={wf(scene, 5, 'the same')} size={60} color="#078a5b">in the same outcome: harder!</Label>
    </>
  );
};

// ---------- variant ----------
const Variant: SceneComponent = ({ scene }) => {
  const twice = wf(scene, 0, 'twice');
  return (
    <>
      <Graph pts={TRI} games={G3} ov={G3.map((_, g) => ({ g, color: AMB, start: wf(scene, 0, 'each pair') + g * 7, end: twice + 40 }))} />
      <QCard2 m={{ once: wf(scene, 0, 'each pair'), ties: wf(scene, 0, 'no ties'), fair: wf(scene, 0, 'fifty fifty'), win: wf(scene, 1, 'wins'), lose: wf(scene, 1, 'loses') }} />
    </>
  );
};

const VarAnswer: SceneComponent = ({ scene }) => {
  const L = (i: number) => at(scene, i);
  const b3 = (w: number, l: number, copy: number, color: string, start: number, end?: number) => beat(w, l, color, start, end, G3, copy);
  const six0 = wf(scene, 0, 'six games'), each = wf(scene, 0, 'each friend');
  const w1 = wf(scene, 1, 'wins all'), o1 = wf(scene, 1, 'the other two');
  const l2 = wf(scene, 2, 'losing');
  const w3 = wf(scene, 3, 'three all winners'), l3 = wf(scene, 3, 'two all losers');
  const six3 = wf(scene, 3, 'six outcomes');
  const show = wf(scene, 6, 'twenty three');
  const four = (c: string, s: number, e: number | undefined, out: boolean) => [1, 2].flatMap((j) => [0, 1].map((k) => (out ? b3(0, j, k, c, s + (j * 2 + k - 2) * 6, e) : b3(j, 0, k, c, s + (j * 2 + k - 2) * 6, e))));
  return (
    <>
      <Graph
        pts={TRI}
        games={G3}
        ov={[
          ...[0, 1, 2, 3].map((g) => ({ g, color: AMB, start: each + g * 5, end: L(1) })),
          ...four(GRN, w1, L(2), true), { g: 4, color: AMB, start: o1, end: L(2) }, { g: 5, color: AMB, start: o1 + 6, end: L(2) },
          ...four(PUR, l2, L(3), false),
          ...four(GRN, w3, undefined, true), b3(2, 1, 0, PUR, l3), b3(2, 1, 1, PUR, l3 + 6),
        ]}
        rings={[
          { i: 0, color: AMB, start: each, end: L(1) }, { i: 0, color: GRN, start: w1, end: L(2) }, { i: 0, color: PUR, start: l2, end: L(3) },
          { i: 0, color: GRN, start: w3 }, { i: 1, color: PUR, start: l3 },
        ]}
        marks={G3.map((_, g) => ({ g, text: `${g + 1}`, color: INK, start: six0 + g * 4, end: each }))}
      />
      <EqSplit x={900} y={170} size={72} end={L(1)} parts={[
        [T`3`, wf(scene, 0, 'three pairs')], [T`\times\:2`, wf(scene, 0, 'two games')], [T`= 6`, six0], [W('games', INK, 60), six0],
      ]} />
      <Label x={900} y={310} start={wf(scene, 0, 'sixty four')} end={L(1)} size={64} color={PUR}>64 outcomes again</Label>
      <Label x={900} y={440} start={wf(scene, 0, 'four games')} end={L(1)} size={64} color={AMB}>4 games for each friend</Label>

      <Venn cx={VX} cy={VY} s={1} leftAt={L(1) + 4} rightAt={L(2)} lensAt={wf(scene, 3, 'overlap')} />
      <VennNames left={L(1) + 8} right={L(2) + 4} />
      <Label x={985} y={300} start={wf(scene, 1, 'twelve')} center size={64} weight={900} color="#078a5b">12</Label>
      <Label x={1812} y={300} start={wf(scene, 2, 'twelve')} center size={64} weight={900} color={PUR}>12</Label>
      <VennText x={VX} y={300} start={wf(scene, 3, 'overlap')} end={six3}>both</VennText>
      <Label x={VX} y={292} start={six3} center size={64} weight={900}>6</Label>

      <EqSplit x={900} y={570} size={68} end={L(2)} parts={[
        [W('other 2 games:', AMB, 54), o1], [T`2 \times 2 = 4`, wf(scene, 1, 'four ways')], [W('ways'), wf(scene, 1, 'four ways')],
      ]} />
      <EqSplit x={900} y={680} size={68} end={L(2)} parts={[
        [T`3`, wf(scene, 1, 'three friends')], [T`\times\:4`, wf(scene, 1, 'times four')], [T`= 12`, wf(scene, 1, 'twelve')], [W('outcomes'), wf(scene, 1, 'outcomes')],
      ]} />
      <Label x={900} y={580} start={wf(scene, 2, 'the same way')} end={L(3)} size={60} color={PUR}>loses all 4: same count</Label>
      <EqSplit x={900} y={570} size={68} end={L(4)} parts={[
        [T`3`, w3], [T`\times\:2`, l3], [T`= 6`, wf(scene, 3, 'six pairs')], [W('winner–loser pairs'), wf(scene, 3, 'pairs')],
      ]} />
      <EqSplit x={900} y={680} size={68} end={L(4)} gap={20} parts={[
        [W('no game left open', DK, 56), wf(scene, 3, 'no game')], [W('→ 6 outcomes', AMB, 56), six3],
      ]} />
      <EqSplit x={900} y={570} size={68} end={L(5)} parts={[
        [T`12`, wf(scene, 4, 'twelve')], [T`+\:12`, wf(scene, 4, 'plus')], [T`-\:6`, wf(scene, 4, 'minus')], [T`= 18`, wf(scene, 4, 'eighteen')], [W('bad', RED, 60), wf(scene, 4, 'bad ones')],
      ]} />
      <EqSplit x={900} y={680} size={68} end={L(5)} parts={[
        [T`64 - 18`, wf(scene, 4, 'that leaves')], [T`= 46`, wf(scene, 4, 'forty six')], [W('good', GRN, 60), wf(scene, 4, 'good ones')],
      ]} />
      <EqSplit x={900} y={610} size={68} gap={18} parts={[
        [T`\dfrac{46}{64}`, wf(scene, 5, 'forty six')], [T`= \dfrac{46 \div 2}{64 \div 2}`, wf(scene, 5, 'by two')], [T`= \dfrac{23}{32}`, show],
      ]} lastColor={OK} />
      <AnsBadge x={1735} y={700} start={show} tex={T`\dfrac{23}{32}`} />
      <Confetti x={1735} y={700} start={show} seed={7} />
      <Chime start={lineEnd(scene, 6)} />
    </>
  );
};

// ---------- recap ----------
const Recap: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L = (i: number) => at(scene, i);
  const fixed = wf(scene, 0, 'fixed sum');
  return (
    <>
      {f < L(1) && (
        <div style={{ opacity: 1 - ease(f, L(1) - 8, 8) }}>
          <Label x={960} y={150} start={wf(scene, 0, 'one win')} center size={64} weight={900}>one win per game</Label>
          <div style={{ opacity: ease(f, wf(scene, 0, 'win totals'), 10) }}>
            <WinBoxes x={440} y={270} vals={['2', '2', '1', '1']} hot={[0, 1, 2, 3]} total={f >= fixed ? '6 games' : null} />
          </div>
          <Label x={960} y={570} start={fixed} center size={60} weight={900} color="#078a5b">win totals always add up to the number of games</Label>
          <Label x={960} y={680} start={wf(scene, 0, 'few patterns')} center size={56} color={DK}>so few patterns fit</Label>
        </div>
      )}
      <Venn cx={960} cy={340} s={1} leftAt={L(1)} rightAt={L(1) + 6} lensAt={wf(scene, 1, 'subtract')} end={L(2)} />
      <VennText x={772} y={310} start={L(1) + 6} end={L(2)}><span style={{ color: '#078a5b' }}>wins all</span></VennText>
      <VennText x={1154} y={310} start={L(1) + 12} end={L(2)}><span style={{ color: PUR }}>loses all</span></VennText>
      <VennText x={960} y={310} start={wf(scene, 1, 'subtract')} end={L(2)}>− 1×</VennText>
      <Label x={960} y={580} start={wf(scene, 1, 'subtract')} end={L(2)} center size={60} weight={900} color={AMB}>subtract the overlap once</Label>
      <Label x={960} y={680} start={wf(scene, 1, 'take them')} end={L(2)} center size={60} weight={900}>all outcomes − bad = good</Label>
      {f >= L(2) && <Graph pts={square(960, 400, 160)} ov={GOOD(L(2) + 6)} names={INF} />}
      <Label x={960} y={680} start={L(2)} center size={64} weight={900}>You + 3 friends!</Label>
      <SignOff start={wf(scene, 2, 'see you', -10)} text="See you at the next one!" />
    </>
  );
};

const SCENES: Record<string, SceneComponent> = {
  intro: Intro,
  question: Question,
  asked: Asked,
  try1: Pause,
  'sol1-total': SolTotal,
  'sol1-totals': SolTotals,
  'sol1-count': SolCount,
  'sol1-answer': SolAnswer,
  sol2: Sol2,
  traps: Traps,
  variant: Variant,
  try2: Pause2,
  'variant-answer': VarAnswer,
  recap: Recap,
};

export const Video: React.FC<{ timeline: Timeline | null }> = ({ timeline }) =>
  timeline ? <Explainer timeline={timeline} scenes={SCENES} badge="AMC 8-style · Level 5" /> : null;

// Thumbnail: the four friends and their six undecided games. No counts, no fraction.
export const Thumb: React.FC = () => (
  <ThumbFrame chip="AMC 8 Practice" lines={['A Fair', <span key="t" style={{ color: RED }}>Share?</span>]}>
    <div style={{ position: 'relative', width: 640, height: 620 }}>
      <Graph pts={square(320, 310, 215)} names={INF} w={640} h={620} nodeR={72} k={1.5} baseColor="#a9b0c0" marks={G4.map((_, g) => ({ g, text: '?', color: PUR, start: -100 }))} />
    </div>
  </ThumbFrame>
);
