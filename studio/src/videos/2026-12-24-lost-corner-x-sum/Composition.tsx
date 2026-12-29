import { Audio, Sequence, staticFile, useCurrentFrame } from 'remotion';
import { ease, fadeUp, pop, range } from '../../lib/anim';
import { Explainer, at, type Scene, type SceneComponent, type Timeline } from '../../lib/Explainer';
import { Countdown } from '../../lib/PauseCard';
import { SignOff } from '../../lib/Brand';
import { Tex } from '../../lib/Tex';
import { Confetti, Mark } from '../../lib/ui';
import { C } from '../../lib/theme';
import { ThumbFrame } from '../../lib/Thumb';
import WORDS from './words.json';

export const SLUG = '2026-12-24-lost-corner-x-sum';
const CHIME = staticFile(`${SLUG}/sfx/fs-541985.mp3`); // Freesound CC0, see sfx/FREESOUND-CREDITS.md
const TICK = staticFile(`${SLUG}/sfx/fs-668355.mp3`);

const T = String.raw;
const INF = 1e9;
const GRN = C.primary;
const OK = C.green;
const VIO = C.violet;
const VT = 'rgba(123, 97, 255, 0.16)';
const RED = C.red;
const MET = '#8d9ab3';
const NEU = '#e8eaf1';
const INK = C.ink;
const AMB = C.amber;
const PCOL = [GRN, VIO, AMB];
const BLU = C.blue;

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
const rc = (s: string | number) => T`\textcolor{#ef4343}{${s}}`;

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
        <span key={i} style={{ display: 'inline-block', marginLeft: typeof t === 'string' && /^[+-] /.test(t) ? -14 : 0, opacity: ease(f, s, 8), transform: `translateY(${(1 - ease(f, s, 10)) * 14}px)`, fontSize: Math.max(48, size * 0.78), fontWeight: 800, color: i === parts.length - 1 && lastColor ? lastColor : color }}>
          {typeof t === 'string' ? <Tex tex={t.replace(/^([+-]) /, '{}$1 ')} size={size} color={i === parts.length - 1 && lastColor ? lastColor : color} /> : t}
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

/** A run of tokens ("1, 4, 4") that each show when spoken. */
const Seq: React.FC<{ x: number; y: number; items: [string, number][]; size?: number; color?: string; end?: number }> = ({ x, y, items, size = 52, color = C.ink, end = INF }) => {
  const f = useCurrentFrame();
  if (f < items[0][1] || f >= end) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, transform: 'translateX(-50%)', display: 'flex', gap: 14, whiteSpace: 'nowrap', fontSize: Math.max(48, size), fontWeight: 900, color, opacity: 1 - ease(f, end - 7, 7) }}>
      {items.map(([t, s], i) => <span key={i} style={{ opacity: ease(f, s, 6), transform: `scale(${0.7 + 0.3 * Math.min(1, pop(f, s))})` }}>{t}{i < items.length - 1 ? ',' : ''}</span>)}
    </div>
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
const Dot: React.FC<{ x: number; y: number; value: string; start: number; color: string; size?: number; end?: number }> = ({ x, y, value, start, color, size = 120, end = INF }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  return (
    <div style={{ position: 'absolute', left: x - size / 2, top: y - size / 2, width: size, height: size, borderRadius: '50%', background: color, color: '#fff', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: size * 0.58, fontWeight: 900, transform: `scale(${Math.min(1.1, pop(f, start))})`, opacity: 1 - ease(f, end - 7, 7), boxShadow: '0 6px 18px rgba(30,40,80,0.18)' }}>{value}</div>
  );
};
const Chime: React.FC<{ start: number }> = ({ start }) => (
  <Sequence from={start} durationInFrames={60} layout="none">
    <Audio src={CHIME} volume={0.3} />
  </Sequence>
);


// ---------- the question (one parallelogram, three corners) ----------
type XY = [number, number];
const CO = [[1, 2], [5, 3], [3, 7]] as const;
const SPOT = [[7, 8], [-1, 6], [3, -2]] as const; // across from P, Q, R
const LETTER = ['P', 'Q', 'R'];
const tc = (x: number, y: number, hx = false, hy = false) => {
  const h = (v: number) => T`\textcolor{#d9480f}{\mathbf{${v < 0 ? `-${-v}` : v}}}`;
  return T`(${hx ? h(x) : x < 0 ? `-${-x}` : x}, ${hy ? h(y) : y < 0 ? `-${-y}` : y})`;
};

const QCard: React.FC<{ x?: number; y?: number; w: number; sz: number; m1?: number; m2?: number; m3?: number }> = ({ x = 60, y = 150, w, sz, m1 = INF, m2 = INF, m3 = INF }) => {
  const f = useCurrentFrame();
  const mk = (on: number, c: React.ReactNode) => (on >= INF ? <span>{c}</span> : f < on ? <span style={{ padding: '0 4px' }}>{c}</span> : <Mark on={on}>{c}</Mark>);
  const t = (a: number, b: number) => <Tex tex={tc(a, b)} size={sz} />;
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, boxSizing: 'border-box', background: C.card, borderRadius: 28, padding: '14px 40px', boxShadow: '0 6px 24px rgba(30,40,80,0.08)', fontSize: sz, fontWeight: 700, lineHeight: 1.4, ...fadeUp(f, 0, 8) }}>
      The points {mk(m1, <>{t(1, 2)}, {t(5, 3)} and {t(3, 7)}</>)} are three corners of a parallelogram. There are {mk(m2, 'three different places')} the fourth corner could be. What is {mk(m3, <>the sum of their <Tex tex="x" size={sz} />-coordinates</>)}?
    </div>
  );
};
const VAL = ['3', '7', '9', '12', '18'];
const LET = ['A', 'B', 'C', 'D', 'E'];
const ChoiceRow: React.FC<{ x: number; y: number; size: number; pulses?: number[]; greenAt?: number; start?: number }> = ({ x, y, size, pulses = [], greenAt = INF, start = 0 }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x, top: y, display: 'flex', gap: 22, whiteSpace: 'nowrap', ...fadeUp(f, start, 8) }}>
      {VAL.map((v, i) => {
        const p = pulses[i] === undefined ? 0 : Math.sin(Math.PI * Math.min(1, Math.max(0, (f - pulses[i]) / 26)));
        const green = i === 2 && f >= greenAt;
        const gp = green ? pop(f, greenAt) : 1;
        return (
          <div key={i} style={{ whiteSpace: 'nowrap', background: green ? OK : C.card, color: green ? '#fff' : C.ink, border: `4px solid ${green ? OK : p > 0.05 ? VIO : 'transparent'}`, borderRadius: 18, padding: '8px 28px', fontSize: Math.max(48, size), fontWeight: 800, boxShadow: '0 4px 14px rgba(30,40,80,0.08)', transform: `scale(${(1 + 0.1 * p) * Math.min(1.12, gp)})` }}>
            <span style={{ color: green ? '#fff' : VIO }}>{LET[i]}</span> {v}{green ? ' ✓' : ''}
          </div>
        );
      })}
    </div>
  );
};

// ---------- the off-scale sketch (no axes, no grid) ----------
const BIG: XY[] = [[300, 760], [900, 730], [860, 580]];
const SMALL: XY[] = [[200, 790], [700, 760], [660, 650]];
const INTRO_PTS: XY[] = [[300, 620], [900, 560], [860, 240]];
const Sketch: React.FC<{ pts: XY[]; co: [number, number][]; coAt?: number[]; dotAt?: number[]; letterAt?: number; xHi?: number; yHi?: number; pulses?: number[]; tag?: boolean; plain?: boolean; letters?: string[] }> = ({
  pts, co, coAt = [0, 0, 0], dotAt = [0, 0, 0], letterAt = INF, xHi = INF, yHi = INF, pulses = [], tag = true, plain = false, letters = LETTER,
}) => {
  const f = useCurrentFrame();
  const lt = f >= letterAt;
  return (
    <>
      {pts.map(([x, y], i) => {
        const s = dotAt[i];
        if (f < s) return null;
        const pv = pulses[i] === undefined ? 0 : Math.sin(Math.PI * Math.min(1, Math.max(0, (f - pulses[i]) / 26)));
        const col = lt && !plain ? PCOL[i] : MET;
        return (
          <div key={i}>
            <div style={{ position: 'absolute', left: x - 30, top: y - 30, width: 60, height: 60, borderRadius: '50%', background: col, color: '#fff', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 48, fontWeight: 900, transform: `scale(${Math.min(1.1, pop(f, s)) * (1 + 0.25 * pv)})`, boxShadow: pv > 0.05 ? `0 0 ${30 * pv}px ${col}` : '0 4px 12px rgba(30,40,80,0.18)' }}>{lt && !plain ? letters[i] : ''}</div>
            {f >= coAt[i] && <div style={{ position: 'absolute', left: x + 42, top: y - 36, opacity: ease(f, coAt[i], 8), whiteSpace: 'nowrap' }}><Tex tex={tc(co[i][0], co[i][1], f >= xHi, f >= yHi)} size={56} /></div>}
          </div>
        );
      })}
      {tag && <Label x={(pts[0][0] + pts[1][0]) / 2 + 40} y={pts[0][1] - 100} start={dotAt[0]} size={48} color={C.muted} weight={700}>sketch, not to scale</Label>}
    </>
  );
};

// ---------- the coordinate grid ----------
type G = { x0: number; xmin: number; xmax: number; ymin: number; ymax: number; u: number; top: number };
const G1: G = { x0: 160, xmin: -2, xmax: 8, ymin: -3, ymax: 9, u: 60, top: 120 };
const G2: G = { x0: 160, xmin: -2, xmax: 12, ymin: -6, ymax: 12, u: 40, top: 122 };
const gx = (g: G, X: number) => g.x0 + (X - g.xmin) * g.u;
const gy = (g: G, Y: number) => g.top + (g.ymax - Y) * g.u;
const GridBG: React.FC<{ g: G; start?: number; end?: number }> = ({ g, start = 0, end = INF }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  const xs = range(g.xmax - g.xmin + 1).map((i) => g.xmin + i), ys = range(g.ymax - g.ymin + 1).map((i) => g.ymin + i);
  const W = (g.xmax - g.xmin) * g.u, H = (g.ymax - g.ymin) * g.u;
  return (
    <svg style={{ position: 'absolute', left: 0, top: 0, opacity: ease(f, start, 10) * (1 - ease(f, end - 7, 7)) }} width={1920} height={1080}>
      <rect x={g.x0} y={g.top} width={W} height={H} fill="#fff" stroke="#cfd4e2" strokeWidth={3} rx={6} />
      {xs.map((X) => <line key={`x${X}`} x1={gx(g, X)} y1={g.top} x2={gx(g, X)} y2={g.top + H} stroke={X === 0 ? INK : '#e3e6ee'} strokeWidth={X === 0 ? 4 : 2} />)}
      {ys.map((Y) => <line key={`y${Y}`} x1={g.x0} y1={gy(g, Y)} x2={g.x0 + W} y2={gy(g, Y)} stroke={Y === 0 ? INK : '#e3e6ee'} strokeWidth={Y === 0 ? 4 : 2} />)}
      <text x={g.x0 + W - 16} y={gy(g, 0) - 14} textAnchor="end" fontSize={48} fontWeight={800} fill={INK} fontStyle="italic">x</text>
      <text x={gx(g, 0) + 14} y={g.top + 44} fontSize={48} fontWeight={800} fill={INK} fontStyle="italic">y</text>
    </svg>
  );
};
const Arrow: React.FC<{ a: XY; b: XY; start: number; dur?: number; color: string; end?: number; w?: number; dash?: boolean; op?: number; trim?: number }> = ({ a: a0, b, start, dur = 22, color, end = INF, w = 10, dash = false, op = 1, trim = 0 }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  const p = ease(f, start, dur);
  const D = Math.hypot(b[0] - a0[0], b[1] - a0[1]) || 1, ux = (b[0] - a0[0]) / D, uy = (b[1] - a0[1]) / D;
  const s0 = trim ? 32 : 0, L = D - s0; // a trimmed arrow runs from dot edge to dot edge, so letters stay readable
  const a: XY = [a0[0] + ux * s0, a0[1] + uy * s0];
  const tip: XY = [a[0] + ux * (L - trim) * p, a[1] + uy * (L - trim) * p];
  const hs = 26;
  return (
    <svg style={{ position: 'absolute', left: 0, top: 0, opacity: op * (1 - ease(f, end - 7, 7)) }} width={1920} height={1080}>
      <line x1={a[0]} y1={a[1]} x2={tip[0] - ux * hs * 0.6} y2={tip[1] - uy * hs * 0.6} stroke={color} strokeWidth={w} strokeLinecap="round" strokeDasharray={dash ? '16 12' : undefined} />
      {p > 0.05 && <polygon points={`${tip[0]},${tip[1]} ${tip[0] - ux * hs - uy * hs * 0.55},${tip[1] - uy * hs + ux * hs * 0.55} ${tip[0] - ux * hs + uy * hs * 0.55},${tip[1] - uy * hs - ux * hs * 0.55}`} fill={color} />}
    </svg>
  );
};
const pxy = (g: G, p: readonly [number, number]): XY => [gx(g, p[0]), gy(g, p[1])];
const POLY: [number, number][][] = [
  [[1, 2], [5, 3], [7, 8], [3, 7]],
  [[5, 3], [1, 2], [-1, 6], [3, 7]],
  [[3, 7], [1, 2], [3, -2], [5, 3]],
];
/** P, Q, R, the three hiding places and the parallelograms on a grid. Frames: base (P, Q, R), spots, polys (fill in), outline (fill out). */
const Layer: React.FC<{
  g: G; base?: number; spots?: number[]; labs?: number[]; poly?: number[]; outline?: number[]; xHi?: number[]; yHi?: number[]; op?: (i: number, f: number) => number;
  pulses?: number[]; noBase?: boolean; end?: number;
}> = ({ g, base = -99, spots = [INF, INF, INF], labs, poly = [INF, INF, INF], outline = [INF, INF, INF], xHi = [INF, INF, INF], yHi = [INF, INF, INF], op = () => 1, pulses = [], noBase = false, end = INF }) => {
  const f = useCurrentFrame();
  if (f >= end) return null;
  const lb = labs ?? spots;
  const LP: XY[] = [[-220, -34], [42, -36], [-75, -108]];
  const LD: XY[] = [[42, -36], [-160, -95], [42, -36]];
  return (
    <div style={{ position: 'absolute', inset: 0, opacity: 1 - ease(f, end - 7, 7) }}>
      <svg style={{ position: 'absolute', left: 0, top: 0 }} width={1920} height={1080}>
        {POLY.map((pl, i) => {
          if (f < poly[i]) return null;
          const out = f >= outline[i];
          const o = ease(f, poly[i], 12) * op(i, f);
          return <polygon key={i} points={pl.map((p) => pxy(g, p).join(',')).join(' ')} fill={out ? 'none' : 'rgba(60,131,246,0.16)'} stroke={BLU} strokeWidth={out ? 5 : 8} strokeLinejoin="round" opacity={out ? 0.55 * o : o} />;
        })}
      </svg>
      {!noBase && CO.map((p, i) => {
        const [x, y] = pxy(g, p);
        if (f < base) return null;
        const pv = pulses[i] === undefined ? 0 : Math.sin(Math.PI * Math.min(1, Math.max(0, (f - pulses[i]) / 26)));
        return (
          <div key={i}>
            <div style={{ position: 'absolute', left: x - 30, top: y - 30, width: 60, height: 60, borderRadius: '50%', background: PCOL[i], color: '#fff', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 48, fontWeight: 900, transform: `scale(${Math.min(1.1, pop(f, base)) * (1 + 0.3 * pv)})`, boxShadow: '0 4px 12px rgba(30,40,80,0.2)' }}>{LETTER[i]}</div>
            <div style={{ position: 'absolute', left: x + LP[i][0], top: y + LP[i][1], whiteSpace: 'nowrap', opacity: ease(f, base, 8) }}><Tex tex={tc(p[0], p[1])} size={56} /></div>
          </div>
        );
      })}
      {SPOT.map((p, i) => {
        if (f < spots[i]) return null;
        const [x, y] = pxy(g, p);
        const o = op(i, f);
        return (
          <div key={i} style={{ opacity: o }}>
            <div style={{ position: 'absolute', left: x - 22, top: y - 22, width: 44, height: 44, borderRadius: '50%', background: INK, border: '5px solid #fff', boxSizing: 'border-box', transform: `scale(${Math.min(1.15, pop(f, spots[i]))})`, boxShadow: '0 4px 12px rgba(30,40,80,0.25)' }} />
            {f >= lb[i] && <div style={{ position: 'absolute', left: x + LD[i][0], top: y + LD[i][1], whiteSpace: 'nowrap', opacity: ease(f, lb[i], 8) }}><Tex tex={tc(p[0], p[1], f >= xHi[i], f >= yHi[i])} size={56} /></div>}
          </div>
        );
      })}
    </div>
  );
};

// ---------- the add / add / subtract board ----------
const Board: React.FC<{ x: number; y: number; vals: [number, number, number]; start: number; rows?: number[]; plus?: number; minus?: number; cancel?: number; keep?: number; empty?: boolean; end?: number }> = ({
  x, y, vals, start, rows = [0, 0, 0], plus = INF, minus = INF, cancel = INF, keep = INF, empty = false, end = INF,
}) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  const cx = (c: number) => x + 300 + c * 170;
  const cy = (r: number) => y + 92 + r * 92;
  const gone = (r: number, c: number) => (r === c) || (c === 0 && r === 1) || (c === 1 && r === 0) || (c === 2 && r === 0);
  const kept = (r: number, c: number) => (c === 0 && r === 2) || (c === 1 && r === 2) || (c === 2 && r === 1);
  return (
    <div style={{ position: 'absolute', inset: 0, opacity: ease(f, start, 8) * (1 - ease(f, end - 7, 7)) }}>
      {vals.map((v, c) => <div key={c} style={{ position: 'absolute', left: cx(c), top: y, width: 150, textAlign: 'center', fontSize: 60, fontWeight: 900, color: PCOL[c] }}>{v}</div>)}
      {[0, 1, 2].map((r) => f >= rows[r] && (
        <div key={r} style={{ opacity: ease(f, rows[r], 8) }}>
          <div style={{ position: 'absolute', left: x, top: cy(r), width: 280, height: 76, display: 'flex', alignItems: 'center', fontSize: 50, fontWeight: 900, color: PCOL[r] }}>{LETTER[r]} across</div>
          {[0, 1, 2].map((c) => {
            const neg = r === c;
            const hidden = empty && neg;
            const isPlus = !neg, lit = isPlus ? f >= plus : f >= minus;
            const dead = f >= cancel && gone(r, c);
            const k = f >= keep && kept(r, c);
            const col = neg ? RED : OK;
            return (
              <div key={c} style={{ position: 'absolute', left: cx(c), top: cy(r), width: 150, height: 76, boxSizing: 'border-box', borderRadius: 16, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 56, fontWeight: 900, color: hidden ? 'transparent' : dead ? MET : col,
                background: k ? 'rgba(33,196,93,0.22)' : '#fff', border: hidden ? `4px dashed ${MET}` : `5px solid ${k ? OK : lit && !dead ? col : '#cfd4e2'}`, opacity: dead ? 0.35 : 1, textDecoration: dead ? 'line-through' : 'none', transform: `scale(${k ? 1.06 : 1})` }}>
                {neg ? '−' : '+'}{vals[c]}
              </div>
            );
          })}
        </div>
      ))}
    </div>
  );
};

// ---------- intro ----------
const Intro: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const t3 = wf(scene, 0, 'three');
  const qx = 1000 + 560 * Math.sin(f / 27), qy = 420 + 190 * Math.sin(f / 19 + 1);
  return (
    <>
      <Sketch pts={INTRO_PTS} co={[[1, 2], [5, 3], [3, 7]]} coAt={[INF, INF, INF]} tag={false} plain />
      <div style={{ position: 'absolute', left: qx - 45, top: qy - 45, width: 90, height: 90, borderRadius: '50%', border: `7px dashed ${VIO}`, boxSizing: 'border-box', background: '#fff', color: VIO, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 56, fontWeight: 900, opacity: ease(f, 6, 8) }}>?</div>
      <Chip x={1500} y={700} center start={t3} color={VIO} size={56}>3 places</Chip>
    </>
  );
};

// ---------- question ----------
const Question: SceneComponent = ({ scene }) => {
  const w = sq(scene, 1, 'one two five three three seven', 'are');
  const pulses = ['three', 'seven', 'nine', 'twelve', 'eighteen'].map((v) => wf(scene, 4, v));
  const t3 = wf(scene, 2, 'three');
  return (
    <>
      <QCard w={1800} sz={50} m1={w[0]} m2={t3} m3={wf(scene, 3, 'sum')} />
      <ChoiceRow x={60} y={430} size={52} pulses={pulses} start={0} />
      <Sketch pts={BIG} co={[[1, 2], [5, 3], [3, 7]]} coAt={[w[0], w[2], w[4]]} dotAt={[w[0], w[2], w[4]]} />
      {[0, 1, 2].map((i) => <Dot key={i} x={1380 + i * 150} y={700} value="?" start={wf(scene, 2, 'places') + i * 5} color={VIO} size={110} />)}
      <Label x={1530} y={590} start={wf(scene, 2, 'places')} size={48} color={VIO}>the 4th corner</Label>
      <Label x={1530} y={800} start={wf(scene, 3, 'sum')} size={56} color={INK} weight={900}>sum of x = ?</Label>
    </>
  );
};

// ---------- asked ----------
const Asked: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const l = sq(scene, 0, 'p q r');
  const tx = wf(scene, 0, 'first number');
  const ac = sq(scene, 1, 'which corner across');
  const t3 = wf(scene, 1, 'three');
  return (
    <>
      <QCard w={1800} sz={50} />
      <ChoiceRow x={60} y={430} size={52} />
      <Sketch pts={BIG} co={[[1, 2], [5, 3], [3, 7]]} letterAt={l[0]} xHi={tx} pulses={[ac[1], ac[1] + 8, ac[1] + 16]} />
      <Label x={1450} y={640} start={ac[0]} size={56} color={VIO} weight={900}>across from ?</Label>
      <Chip x={1450} y={735} center start={t3} color={VIO} size={56}>3 places</Chip>
      <div style={{ opacity: f < 0 ? 0 : 1 }} />
    </>
  );
};

const Pause: SceneComponent = ({ scene }) => (
  <>
    <QCard x={60} y={150} w={1240} sz={48} />
    <ChoiceRow x={60} y={500} size={48} />
    <Sketch pts={SMALL} co={[[1, 2], [5, 3], [3, 7]]} letterAt={0} tag={false} />
    <Label x={1100} y={790} start={0} size={48} color={C.muted} weight={700}>sketch, not to scale</Label>
    <Countdown scene={scene} seconds={5} x={1600} y={590} tick={TICK} />
  </>
);

// ---------- solution 1: copy the step ----------
const Steps: SceneComponent = ({ scene }) => {
  const L = [0, 1, 2, 3, 4, 5].map((i) => at(scene, i));
  const g = G1;
  const [P, Q, R] = CO.map((p) => pxy(g, p));
  const D = SPOT.map((p) => pxy(g, p));
  // generic parallelogram (L1)
  const A: XY = [520, 700], B: XY = [1020, 700], Cc: XY = [1320, 420], Dd: XY = [820, 420];
  const tPar = wf(scene, 0, 'parallel'), tEq = wf(scene, 0, 'equal'), tSame = wf(scene, 0, 'same');
  const t1p = wf(scene, 1, 'from p'), t1q = wf(scene, 1, 'four'), t2p = wf(scene, 1, 'from p', 0, 0, 1), t2r = wf(scene, 1, 'two');
  const tPAc = wf(scene, 2, 'say p'), tQ = wf(scene, 2, 'start at q', 2), tCopy = wf(scene, 2, 'copy');
  const t3two = wf(scene, 3, 'two'), t3land = wf(scene, 3, 'lands'), t3sev = wf(scene, 3, 'seven'), t3found = wf(scene, 3, 'found');
  const t4q = wf(scene, 4, 'say q'), t4r = wf(scene, 4, 'start at r', 2), t4qp = wf(scene, 4, 'q to p', 2), t4four = wf(scene, 4, 'four'), t4neg = wf(scene, 4, 'negative');
  const t5r = wf(scene, 5, 'say r'), t5q = wf(scene, 5, 'start at q', 2), t5rp = wf(scene, 5, 'r to p', 2), t5two = wf(scene, 5, 'two'), t5three = wf(scene, 5, 'three');
  const row = (y: number, label: string, col: string, s: number, parts: Part[], end = INF) => (
    <>
      <Chip x={1000} y={y} start={s} end={end} color={col} soft size={52}>{label}</Chip>
      <EqSplit x={1000} y={y + 100} parts={parts} size={60} end={end} />
    </>
  );
  return (
    <>
      {/* L1: any parallelogram */}
      <Win from={0} to={L[1]}>
        <svg style={{ position: 'absolute', left: 0, top: 0 }} width={1920} height={1080}>
          <polygon points={[A, B, Cc, Dd].map((p) => p.join(',')).join(' ')} fill="rgba(60,131,246,0.12)" stroke={BLU} strokeWidth={8} strokeLinejoin="round" />
        </svg>
        <Arrow a={[A[0] + 80, A[1] + 56]} b={[B[0] - 80, B[1] + 56]} start={tPar} color={GRN} />
        <Arrow a={[Dd[0] + 80, Dd[1] - 56]} b={[Cc[0] - 80, Cc[1] - 56]} start={tPar + 8} color={GRN} />
        <Arrow a={[B[0] + 80, B[1] + 2]} b={[Cc[0] - 4, Cc[1] + 80]} start={tEq} color={VIO} />
        <Arrow a={[A[0] + 4, A[1] - 80]} b={[Dd[0] - 80, Dd[1] - 2]} start={tEq + 8} color={VIO} />
        <Label x={1120} y={170} start={tSame} size={60} color={INK} weight={900}>the same step</Label>
      </Win>
      {/* grid from L2 */}
      <GridBG g={g} start={L[1]} />
      <Layer g={g} base={L[1] + 4} spots={[t3sev, t4neg, t5three]} poly={[t3found, t4neg + 6, wf(scene, 5, 'negative', 0, 14)]} outline={[L[4], L[5], INF]} />
      <Arrow trim={32} a={P} b={Q} start={t1p} color={BLU} end={L[4]} />
      <Arrow trim={32} a={P} b={R} start={t2p} color="#e0559a" end={L[4]} />
      <Label x={1000} y={124} center={false} start={t1q} color={BLU} weight={900} size={50}>P to Q: 4 right, 1 up</Label>
      <Label x={1000} y={188} center={false} start={t2r} color="#e0559a" weight={900} size={50}>P to R: 2 right, 5 up</Label>
      {/* L3, L4: P across */}
      <Arrow trim={22} a={Q} b={D[0]} start={t3two} dur={t3land - t3two + 6} color="#e0559a" dash end={L[4]} />
      {row(266, 'P across', GRN, tPAc, [[T`(5, 3)`, tQ], [<span style={{ color: '#e0559a' }}>2 right, 5 up</span>, t3two], [T`\to (7, 8)`, t3sev]])}
      <Win from={tCopy} to={tCopy + 36}><Arrow trim={32} a={P} b={R} start={tCopy} dur={10} color="#e0559a" w={18} /></Win>
      {/* L5: Q across */}
      <Arrow trim={32} a={Q} b={P} start={t4qp} color={BLU} end={L[5]} />
      <Arrow trim={22} a={R} b={D[1]} start={t4four} dur={t4neg - t4four} color={BLU} dash end={L[5]} />
      {row(456, 'Q across', VIO, t4q, [[T`(3, 7)`, t4r], [<span style={{ color: BLU }}>4 left, 1 down</span>, t4four], [T`\to (-1, 6)`, t4neg]])}
      {/* L6: R across */}
      <Arrow trim={32} a={R} b={P} start={t5rp} color="#e0559a" />
      <Arrow trim={22} a={Q} b={D[2]} start={t5two} dur={t5three - t5two} color="#e0559a" dash />
      {row(646, 'R across', AMB, t5r, [[T`(5, 3)`, t5q], [<span style={{ color: '#e0559a' }}>2 left, 5 down</span>, t5two], [T`\to (3, -2)`, t5three]])}
    </>
  );
};

// ---------- solution 1: add up ----------
const Sum: SceneComponent = ({ scene }) => {
  const g = G1;
  const L = [0, 1, 2, 3].map((i) => at(scene, i));
  const pq = sq(scene, 0, 'p q r');
  const xs = sq(scene, 1, 'seven negative three');
  const six = sq(scene, 2, 'seven minus one six');
  const t2 = wf(scene, 2, 'then');
  const nine = wf(scene, 3, 'nine');
  const end = lineEnd(scene, 3);
  const rowC = (y: number, i: number, s: number) => (
    <Chip x={1000} y={y} start={s} color={PCOL[i]} soft size={50}>{LETTER[i]} across → <Tex tex={tc(SPOT[i][0], SPOT[i][1])} size={56} color={INK} /></Chip>
  );
  return (
    <>
      <GridBG g={g} />
      <Layer g={g} spots={[-99, -99, -99]} poly={[-99, -99, -99]} outline={[-99, -99, -99]} xHi={xs} />
      {rowC(124, 0, pq[0])}{rowC(236, 1, pq[1])}{rowC(348, 2, pq[2])}
      <EqSplit x={1000} y={470} parts={[[T`7`, xs[0]], [T`+ (-1)`, xs[1] - 6], [T`+ 3`, xs[2]]]} size={64} />
      <EqSplit x={1000} y={570} parts={[[T`7`, six[0]], [T`- 1`, six[1]], [T`= 6`, six[3]]]} size={64} />
      <EqSplit x={1000} y={670} parts={[[T`6 + 3 =`, t2], [T`9`, nine]]} size={64} lastColor={OK} />
      <Badge x={1680} y={600} value="9" start={nine} size={200} />
      <Confetti x={1680} y={600} start={nine} seed={3} />
      <ChoiceRow x={960} y={770} size={48} greenAt={wf(scene, 3, 'choice')} start={nine - 4} />
      <Chime start={end} />
      <div style={{ display: 'none' }}>{L[0]}</div>
    </>
  );
};

// ---------- solution 2: add, add, subtract ----------
const Sol2: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L = [0, 1, 2, 3, 4, 5, 6, 7].map((i) => at(scene, i));
  const mid: XY = [660, 560];
  const A: XY = [300, 740], B: XY = [900, 740], Cc: XY = [1020, 380], Dd: XY = [420, 380];
  const a = { x: 40, y: 0 };
  void a;
  const tDiag = wf(scene, 0, 'diagonals'), tHalf = wf(scene, 0, 'half');
  const tShare = wf(scene, 1, 'middle'), tOne = wf(scene, 1, 'one'), tOther = wf(scene, 1, 'other');
  const m = sq(scene, 3, 'five three one seven');
  const tp = wf(scene, 3, 'with p');
  const rows = [wf(scene, 4, 'three'), wf(scene, 4, 'three', 0, 10), wf(scene, 4, 'three', 0, 20)];
  const tNb = wf(scene, 4, 'neighbor'), tAc = wf(scene, 4, 'across');
  const tAdd = wf(scene, 5, 'added'), tSub = wf(scene, 5, 'subtracted'), tCopy = wf(scene, 5, 'copy');
  const s7 = sq(scene, 6, 'one five three nine');
  const tTot = wf(scene, 7, 'total');
  const gen = f < L[4];
  const dcol = (i: number) => (i % 2 === 0 ? GRN : VIO);
  const pts = [A, Dd, Cc, B];
  return (
    <>
      <Win from={0} to={L[4]}>
        <svg style={{ position: 'absolute', left: 0, top: 0 }} width={1920} height={1080}>
          <polygon points={[A, B, Cc, Dd].map((p) => p.join(',')).join(' ')} fill="rgba(60,131,246,0.12)" stroke={BLU} strokeWidth={8} strokeLinejoin="round" />
          <line x1={A[0]} y1={A[1]} x2={Cc[0]} y2={Cc[1]} stroke={GRN} strokeWidth={9} strokeDasharray="1 1" pathLength={1} strokeLinecap="round" opacity={ease(f, tDiag, 14)} />
          <line x1={B[0]} y1={B[1]} x2={Dd[0]} y2={Dd[1]} stroke={VIO} strokeWidth={9} opacity={ease(f, tDiag + 10, 14)} strokeLinecap="round" />
          {f >= tHalf && <circle cx={mid[0]} cy={mid[1]} r={20} fill={INK} opacity={ease(f, tHalf, 8)} />}
        </svg>
        {gen && pts.map((p, i) => <div key={i} style={{ position: 'absolute', left: p[0] - 32, top: p[1] - 32, width: 64, height: 64, borderRadius: '50%', background: i === 0 || i === 2 ? GRN : VIO, color: '#fff', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 48, fontWeight: 900, fontStyle: 'italic', transform: `scale(${Math.min(1.1, pop(f, tOne + i))})`, opacity: f >= tShare - 20 ? 1 : 0 }}>x</div>)}
      </Win>
      {/* L2 */}
      <EqSplit x={1080} y={560} end={L[2]} parts={[[T`\textcolor{#0cc281}{x + x}`, tOne], [T`=`, tOther - 8], [T`\textcolor{#7b61ff}{x + x}`, tOther]]} size={64} />
      <Label x={1080} y={470} center={false} start={tShare} end={L[2]} size={52} color={INK}>same middle point</Label>
      {/* L3 */}
      <Win from={L[2]} to={L[4]}>
        <div style={{ position: 'absolute', left: 60, top: 150, width: 1800, textAlign: 'center' }}>
          <Tex tex={T`\text{missing } x = \text{neighbor} + \text{neighbor} - \text{across}`} size={62} />
        </div>
        <Label x={1065} y={350} center={false} start={wf(scene, 2, 'missing')} size={48}>missing</Label>
        <Label x={420} y={288} start={wf(scene, 2, 'neighbors\'')} size={48} color={VIO}>neighbor</Label>
        <Label x={900} y={780} start={wf(scene, 2, 'neighbors\'')} size={48} color={VIO}>neighbor</Label>
        <Label x={300} y={780} start={wf(scene, 2, 'across')} size={48} color={GRN}>across</Label>
      </Win>
      <EqSplit x={1080} y={520} end={L[4]} parts={[[T`5`, m[0]], [T`+ 3`, m[1]], [T`- 1`, m[2]], [T`= 7`, m[3]]]} size={68} />
      <Chip x={1080} y={430} start={tp} end={L[4]} color={GRN} soft size={52}>P across</Chip>
      {/* L5-L8: the board */}
      <Board x={1000} y={150} vals={[1, 5, 3]} start={L[4]} rows={rows} plus={tNb} minus={tAc} cancel={tSub} keep={tCopy} />
      <EqSplit x={1000} y={560} parts={[[T`1`, s7[0]], [T`+ 5`, s7[1]], [T`+ 3`, s7[2]], [T`= 9`, s7[3]]]} size={68} lastColor={OK} />
      <Label x={60} y={380} center={false} start={wf(scene, 4, 'think')} size={52} color={INK} weight={900}>every corner:</Label>
      <Chip x={60} y={450} start={tNb} color={OK} soft size={50}>+ neighbor, twice</Chip>
      <Chip x={60} y={552} start={tAc} color={RED} soft size={50}>− across, once</Chip>
      <Chip x={60} y={654} start={tSub} color={VIO} soft size={50}>one copy left</Chip>
      <Label x={60} y={765} center={false} start={tTot} size={52} color={VIO} weight={900}>only the total? pick this way!</Label>
    </>
  );
};

// ---------- traps ----------
const Traps: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const g = G1;
  const L = [0, 1, 2, 3].map((i) => at(scene, i));
  const hdr = (l: string, v: string, a: number, b: number, e: number) => (
    <>
      <Chip x={1010} y={165} start={a} end={e} color={RED} size={56}>{l}</Chip>
      <Chip x={1150} y={165} start={b} end={e} color={RED} size={56}>{v}</Chip>
    </>
  );
  const w0 = sq(scene, 0, 'seven seven eight');
  const w1 = sq(scene, 1, 'three three');
  const w2 = sq(scene, 2, 'eight six minus');
  const tY = wf(scene, 2, 'second numbers');
  const w3 = sq(scene, 3, 'neighbors');
  const lit = (i: number) => (_: number, f: number) => (f >= L[i] && f < (i + 1 < 4 ? L[i + 1] : INF) ? 1 : 0.28);
  const op = (i: number, f: number) => {
    if (f < L[2]) return f < L[1] ? (i === 0 ? 1 : 0.28) : (i === 2 ? 1 : 0.28);
    return f < L[3] ? 1 : 0.28;
  };
  void lit;
  return (
    <>
      <GridBG g={g} />
      <Layer g={g} spots={[-99, -99, -99]} poly={[-99, -99, -99]} outline={[-99, -99, -99]} yHi={f < L[3] ? [tY, tY, tY] : undefined} op={op} />
      <Card x={990} y={140} w={880} h={700} start={0} />
      {hdr('B', '7', wf(scene, 0, 'seven'), wf(scene, 0, 'seven'), L[1])}
      {hdr('A', '3', wf(scene, 1, 'three'), wf(scene, 1, 'three'), L[2])}
      {hdr('D', '12', wf(scene, 2, 'twelve'), wf(scene, 2, 'twelve'), L[3])}
      {hdr('E', '18', wf(scene, 3, 'eighteen'), wf(scene, 3, 'eighteen'), INF)}
      {/* B 7 */}
      <EqSplit x={1030} y={330} end={L[1]} parts={[[T`7`, w0[0]], [T`+ {?}`, wf(scene, 0, 'two')], [T`+ {?}`, wf(scene, 0, 'more')]]} size={72} />
      <Label x={1030} y={450} center={false} start={wf(scene, 0, 'two')} end={L[1]} size={52} color={RED}>two more x's missing</Label>
      {/* A 3 */}
      <EqSplit x={1030} y={330} end={L[2]} parts={[[T`3`, w1[0]], [T`+ {?}`, L[1] + 70], [T`+ {?}`, L[1] + 80]]} size={72} />
      <Label x={1030} y={450} center={false} start={L[1] + 70} end={L[2]} size={52} color={RED}>just one place again</Label>
      {/* D 12 */}
      <EqSplit x={1030} y={330} end={L[3]} parts={[[T`8`, w2[0]], [T`+ 6`, w2[1]], [T`- 2`, w2[2]]]} size={72} />
      <Label x={1030} y={450} center={false} start={tY} end={L[3]} size={52} color={RED}>these are the y's</Label>
      {/* E 18 */}
      <Board x={1010} y={260} vals={[1, 5, 3]} start={L[3]} rows={[L[3] + 6, L[3] + 12, L[3] + 18]} plus={w3[0]} empty end={INF} />
      <Label x={1030} y={640} center={false} start={wf(scene, 3, 'forgot')} size={52} color={RED}>forgot the minus</Label>
    </>
  );
};

// ---------- variant ----------
const VCard: React.FC<{ x: number; y: number; w: number; sz: number; t1?: number; t2?: number; h?: number }> = ({ x, y, w, sz, t1 = 0, t2 = 0, h }) => (
  <>
    <Card x={x} y={y} w={w} h={h ?? sz * 3.6} start={0} color="#cfd4e2" />
    <Label x={x + 40} y={y + 20} center={false} start={t1} size={sz} w={w - 80} weight={900}>Corners: <Tex tex={tc(2, 1)} size={sz + 6} />, <Tex tex={tc(8, 3)} size={sz + 6} />, <Tex tex={tc(5, 9)} size={sz + 6} /></Label>
    <Label x={x + 40} y={y + 20 + sz * 1.55} center={false} start={t2} size={sz} w={w - 80} weight={700}>Sum of the <Tex tex="y" size={sz + 6} />-coordinates of the 3 fourth corners?</Label>
  </>
);
const Variant: SceneComponent = ({ scene }) => {
  const w = sq(scene, 0, 'two one eight three five nine', 'are');
  return (
    <>
      <Chip x={60} y={140} start={0} color={GRN} size={56}>Your turn!</Chip>
      <VCard x={60} y={240} w={1800} sz={54} t1={w[0] - 10} t2={at(scene, 1) + 2} />
      <Sketch pts={BIG} co={[[2, 1], [8, 3], [5, 9]]} coAt={[w[0], w[2], w[4]]} dotAt={[w[0], w[2], w[4]]} plain />
    </>
  );
};
const Pause2: SceneComponent = ({ scene }) => (
  <>
    <Chip x={60} y={140} start={0} color={GRN} size={50}>Your turn!</Chip>
    <VCard x={60} y={230} w={1240} sz={50} h={290} />
    <Sketch pts={SMALL} co={[[2, 1], [8, 3], [5, 9]]} plain tag={false} />
    <Label x={1100} y={790} start={0} size={48} color={C.muted} weight={700}>sketch, not to scale</Label>
    <Countdown scene={scene} seconds={5} x={1600} y={590} tick={TICK} />
  </>
);

const VarAnswer: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const g = G2;
  const L = [0, 1, 2, 3, 4].map((i) => at(scene, i));
  const end = lineEnd(scene, 4);
  const ys = sq(scene, 1, 'one three nine');
  const t13 = wf(scene, 2, 'thirteen');
  const sp = [sq(scene, 3, 'eleven eleven')[0], wf(scene, 3, 'negative one'), wf(scene, 3, 'and five', 1)];
  const v = sq(scene, 4, 'eleven seven five thirteen');
  const V: [number, number][] = [[2, 1], [8, 3], [5, 9]];
  const S: [number, number][] = [[11, 11], [-1, 7], [5, -5]];
  const gp = (p: [number, number]): XY => [gx(g, p[0]), gy(g, p[1])];
  return (
    <>
      <Win to={L[3]}>
        <Sketch pts={[[160, 620], [660, 580], [520, 300]]} co={V} letterAt={0} yHi={wf(scene, 0, 'each y')} tag={false} />
        <Label x={430} y={730} start={0} size={48} color={C.muted} weight={700}>sketch, not to scale</Label>
      </Win>
      <Board x={1000} y={150} vals={[1, 3, 9]} start={0} rows={[wf(scene, 0, 'each'), wf(scene, 0, 'each', 0, 8), wf(scene, 0, 'each', 0, 16)]} plus={wf(scene, 0, 'added')} minus={wf(scene, 0, 'subtracted')} cancel={wf(scene, 0, 'subtracted', 0, 20)} keep={wf(scene, 0, 'left')} end={L[3]} />
      <EqSplit x={1000} y={560} parts={[[T`1`, ys[0]], [T`+ 3`, ys[1]], [T`+ 9`, ys[2]], [T`= 13`, t13]]} size={68} lastColor={OK} />
      <Badge x={1670} y={650} value="13" start={t13} size={200} />
      <Confetti x={1670} y={650} start={t13} seed={7} />
      <GridBG g={g} start={L[3]} />
      <Win from={L[3]} to={INF}>
        <svg style={{ position: 'absolute', left: 0, top: 0 }} width={1920} height={1080}>
          {S.map((p, i) => <circle key={i} cx={gp(p)[0]} cy={gp(p)[1]} r={14} fill={INK} opacity={ease(f, sp[i], 8)} />)}
        </svg>
      </Win>
      {V.map((p, i) => <Dot key={`v${i}`} x={gp(p)[0]} y={gp(p)[1]} value={LETTER[i]} start={L[3]} color={PCOL[i]} size={84} />)}
      {S.map((p, i) => (
        <Label key={i} x={gp(p)[0] + (i === 1 ? -125 : 20)} y={gp(p)[1] - (i === 1 ? 76 : 34)} start={sp[i]} size={48} center={false} color={INK} weight={900}>{`(${p[0] < 0 ? '−' + -p[0] : p[0]}, ${p[1] < 0 ? '−' + -p[1] : p[1]})`}</Label>
      ))}
      <EqSplit x={1000} y={730} parts={[[T`11 + 7 - 5`, v[0]], [T`= 13`, v[3]]]} size={68} lastColor={OK} />
      <Chime start={end} />
    </>
  );
};

// ---------- recap ----------
const Recap: SceneComponent = ({ scene }) => {
  const g = G1;
  const L2 = at(scene, 1);
  const r = sq(scene, 1, 'places as');
  const t3 = wf(scene, 0, 'three possible'), at3 = [t3, t3 + 8, t3 + 16];
  return (
    <>
      <GridBG g={g} />
      <Layer g={g} spots={at3} poly={at3} outline={[-99, -99, -99]} labs={[-99, -99, -99]} xHi={[L2, L2, L2]} />
      <Label x={1400} y={150} start={t3} size={52} color={BLU}>3 possible places</Label>
      <Label x={1400} y={290} start={r[0]} size={52} color={VIO}>x's of the 3 places</Label>
      <EqSplit x={1400} y={360} center parts={[[T`7 - 1 + 3`, r[0] + 4]]} size={72} />
      <Label x={1400} y={490} start={wf(scene, 1, 'same')} size={90} weight={900}>=</Label>
      <Label x={1400} y={620} start={r[1]} size={52} color={VIO}>x's we started with</Label>
      <EqSplit x={1400} y={690} center parts={[[T`1 + 5 + 3`, r[1] + 4]]} size={72} />
      <SignOff start={at(scene, 2, 0.1)} text="Have fun!" />
    </>
  );
};

const SCENES: Record<string, SceneComponent> = {
  intro: Intro,
  question: Question,
  asked: Asked,
  try1: Pause,
  'sol1-steps': Steps,
  'sol1-sum': Sum,
  sol2: Sol2,
  traps: Traps,
  variant: Variant,
  try2: Pause2,
  'variant-answer': VarAnswer,
  recap: Recap,
};

export const Video: React.FC<{ timeline: Timeline | null }> = ({ timeline }) =>
  timeline ? <Explainer timeline={timeline} scenes={SCENES} badge="AMC 8-style · Level 4" /> : null;

// YouTube thumbnail (`<slug>-thumb`): three labelled corners and three "?" marks. No fourth corner, no sum.
export const Thumb: React.FC = () => (
  <ThumbFrame chip="AMC 8 Practice" lines={['It Has', <span key="u" style={{ color: RED }}>3 Homes?</span>]}>
    <svg width={640} height={560} viewBox="0 0 640 560">
      {[[110, 400, 'P', GRN, '(1, 2)'], [440, 350, 'Q', VIO, '(5, 3)'], [380, 120, 'R', AMB, '(3, 7)']].map(([x, y, l, c, t]) => (
        <g key={String(l)}>
          <circle cx={Number(x)} cy={Number(y)} r={34} fill={String(c)} />
          <text x={Number(x)} y={Number(y) + 3} textAnchor="middle" dominantBaseline="central" fontSize={44} fontWeight={900} fill="#fff">{String(l)}</text>
          <text x={Number(x) + 46} y={Number(y) - 38} fontSize={48} fontWeight={800} fill={INK}>{String(t)}</text>
        </g>
      ))}
      {[150, 290, 430].map((x) => (
        <g key={x}>
          <circle cx={x} cy={500} r={42} fill="#fff" stroke={VIO} strokeWidth={7} strokeDasharray="12 9" />
          <text x={x} y={506} textAnchor="middle" dominantBaseline="central" fontSize={54} fontWeight={900} fill={VIO}>?</text>
        </g>
      ))}
    </svg>
  </ThumbFrame>
);

export type { Scene };
