import { useCurrentFrame } from 'remotion';
import { clamp, ease, fadeTo, mulberry32 } from '../../lib/anim';
import { C } from '../../lib/theme';
import { Mark } from '../../lib/ui';
import { GRN, MUTED, NUNITO, RED, VIO, bump } from './kit';
import { interpolate } from 'remotion';

export const AMB = C.amber;
export const ORG = '#dc2626';
export const BLU = C.blue;
export const lin = (f: number, a: number, b: number, n: number) => interpolate(f, [a, b], [0, n], clamp);

// ---------- maths helpers (same as verify.py) ----------
export const leadsOf = (w: string): number[] => {
  let h = 0;
  return [...w].map((c) => (h += c === 'A' ? 1 : -1));
};
export const goodRow = (w: string) => Math.min(...leadsOf(w)) >= 1;
export const startsOf = (w: string): number[] => [...w].map((_, i) => i).filter((i) => goodRow(w.slice(i) + w.slice(0, i))).map((i) => i + 1);

export const BAD = 'AABABBABAAABAAB';
export const GOOD = 'AABAABABAABABBA';
export const TWIN = 'BBABAAABAAABAAB';
export const RING = 'ABAABBAABAABABA';

// ---------- ballot cards ----------
export type Skin = { ca: string; cb: string; la: string; lb: string; round?: boolean };
export const BALLOT: Skin = { ca: GRN, cb: VIO, la: 'A', lb: 'B' };
export const TEAMS: Skin = { ca: ORG, cb: BLU, la: 'R', lb: 'B', round: true };

type CardsP = {
  word: string;
  x0?: number;
  y?: number;
  pitch?: number;
  size?: number;
  show?: number; // cards that have appeared (fractional)
  up?: number; // cards face up (fractional); others show "?"
  flip?: (i: number) => number; // 0..1 letter-swap progress
  o?: number;
  skin?: Skin;
  hl?: { a: number; b: number; o: number; color?: string };
  pulse?: Record<number, number>; // card -> frame of a pulse
  dim?: (i: number) => number; // opacity multiplier
  font?: number;
};
export const Cards: React.FC<CardsP> = ({ word, x0 = 135, y = 120, pitch = 110, size = 100, show = 99, up = 99, flip, o = 1, skin = BALLOT, hl, pulse, dim, font }) => {
  const f = useCurrentFrame();
  const n = word.length;
  return (
    <g opacity={o}>
      {hl && hl.o > 0.01 && (
        <rect x={x0 + hl.a * pitch - 2} y={y - 14} width={(hl.b - hl.a + 1) * pitch + 4 - (pitch - size)} height={size + 28} rx={22} fill="none" stroke={hl.color ?? AMB} strokeWidth={8} opacity={hl.o} />
      )}
      {[...word].map((ch, i) => {
        const a = Math.max(0, Math.min(1, show - i));
        if (a <= 0) return null;
        const p = flip ? flip(i) : 0;
        const swapped = p > 0.5;
        const isA = (ch === 'A') !== swapped;
        const faceUp = Math.max(0, Math.min(1, up - i));
        const sx = Math.abs(Math.cos(Math.PI * p));
        const cx = x0 + i * pitch + pitch / 2;
        const sc = 1 + 0.12 * (pulse && pulse[i] !== undefined ? bump(f, pulse[i], 24) : 0);
        const col = faceUp < 0.5 ? '#c7cdd8' : isA ? skin.ca : skin.cb;
        const d = dim ? dim(i) : 1;
        return (
          <g key={i} opacity={a * d} transform={`translate(${cx} ${y + size / 2}) scale(${sx * sc} ${sc}) translate(${-size / 2} ${-size / 2})`}>
            {skin.round ? <circle cx={size / 2} cy={size / 2} r={size / 2} fill={col} /> : <rect width={size} height={size} rx={20} fill={col} />}
            <text x={size / 2} y={size / 2 + 2} textAnchor="middle" dominantBaseline="central" fontFamily={NUNITO} fontWeight={900} fontSize={font ?? size * 0.56} fill="#fff">
              {faceUp < 0.5 ? '?' : isA ? skin.la : skin.lb}
            </text>
          </g>
        );
      })}
      {n === 0 && null}
    </g>
  );
};

/** A row that reshuffles: each card keeps its letter and slides to its slot in the next word. */
export const SlideRow: React.FC<{ words: string[]; times: number[]; y?: number; x0?: number; pitch?: number; size?: number }> = ({ words, times, y = 380, x0 = 135, pitch = 110, size = 100 }) => {
  const f = useCurrentFrame();
  const slots = (w: string) => {
    const k = { A: 0, B: 0 } as Record<string, number>;
    return [...w].map((c) => ({ c, k: k[c]++, i: 0 })).map((s, i) => ({ ...s, i }));
  };
  const S = words.map(slots);
  const find = (j: number, c: string, k: number) => S[j].find((s) => s.c === c && s.k === k)!.i;
  const first = S[0];
  return (
    <g>
      {first.map((card) => {
        let slot = card.i;
        let lift = 0;
        for (let j = 0; j < words.length - 1; j++) {
          const p = ease(f, times[j], 22);
          slot += (find(j + 1, card.c, card.k) - find(j, card.c, card.k)) * p;
          lift = Math.max(lift, Math.sin(Math.PI * p));
        }
        const cx = x0 + slot * pitch;
        const isA = card.c === 'A';
        return (
          <g key={`${card.c}${card.k}`} transform={`translate(${cx} ${y - lift * 26})`}>
            <rect width={size} height={size} rx={20} fill={isA ? GRN : VIO} />
            <text x={size / 2} y={size / 2 + 2} textAnchor="middle" dominantBaseline="central" fontFamily={NUNITO} fontWeight={900} fontSize={size * 0.56} fill="#fff">
              {card.c}
            </text>
          </g>
        );
      })}
    </g>
  );
};

export const shuffles = (seed: number, n = 4): string[] => {
  const r = mulberry32(seed);
  const out: string[] = ['AAAAAAAAABBBBBB'];
  for (let t = 0; t < n; t++) {
    const a = [...'AAAAAAAAABBBBBB'];
    for (let i = a.length - 1; i > 0; i--) {
      const j = Math.floor(r() * (i + 1));
      [a[i], a[j]] = [a[j], a[i]];
    }
    out.push(a.join(''));
  }
  return out;
};

// ---------- lead graph ----------
export type GCfg = { x0: number; pitch: number; unit: number; y0: number; ymin: number; ymax: number };
export const G15: GCfg = { x0: 135, pitch: 110, unit: 60, y0: 500, ymin: -2, ymax: 4 };
export const GV: GCfg = { x0: 135, pitch: 110, unit: 60, y0: 560, ymin: -2, ymax: 5 };
export const gx = (g: GCfg, j: number) => g.x0 + j * g.pitch;
export const gy = (g: GCfg, l: number) => g.y0 - l * g.unit;

type GraphP = {
  g?: GCfg;
  word: string;
  prog?: number; // steps drawn (fractional)
  o?: number;
  skin?: Skin;
  flipK?: number; // first K steps are mirrored by flipP
  flipP?: number;
  rings?: { j: number; color?: string; at: number; r?: number }[];
  dots?: boolean;
  w?: number;
  zeroLabel?: boolean;
  grid?: boolean;
  startDot?: boolean;
  bare?: boolean; // grey lines instead of letter colours
};
export const Graph: React.FC<GraphP> = ({ g = G15, word, prog, o = 1, skin = BALLOT, flipK = 0, flipP = 0, rings = [], dots = true, w = 11, zeroLabel = true, grid = true, startDot = true, bare = false }) => {
  const f = useCurrentFrame();
  const n = word.length;
  const P = prog ?? n;
  const lead = [0, ...leadsOf(word)];
  const sc = (j: number) => (j <= flipK ? 1 - 2 * flipP : 1);
  const Y = (j: number) => gy(g, lead[j] * sc(j));
  const xr = gx(g, n);
  const sw = flipP > 0.5 ? -1 : 1; // letter colours follow the swap
  return (
    <g opacity={o}>
      {grid &&
        Array.from({ length: g.ymax - g.ymin + 1 }, (_, k) => g.ymin + k).map((l) =>
          l === 0 ? null : <line key={l} x1={g.x0 - 8} x2={xr + 8} y1={gy(g, l)} y2={gy(g, l)} stroke="#e3e6ee" strokeWidth={3} />,
        )}
      <line x1={g.x0 - 14} x2={xr + 14} y1={gy(g, 0)} y2={gy(g, 0)} stroke="#aeb6c4" strokeWidth={9} strokeLinecap="round" />
      {zeroLabel && (
        <text x={g.x0 - 26} y={gy(g, 0) + 15} textAnchor="end" fontFamily={NUNITO} fontWeight={900} fontSize={44} fill={MUTED}>
          tie
        </text>
      )}
      {[...word].map((ch, i) => {
        const j = i + 1;
        const p = Math.max(0, Math.min(1, P - i));
        if (p <= 0) return null;
        const x1 = gx(g, i), y1 = Y(i), x2 = gx(g, j), y2 = Y(j);
        const isA = (ch === 'A') !== (i < flipK && sw < 0);
        return <line key={i} x1={x1} y1={y1} x2={x1 + (x2 - x1) * p} y2={y1 + (y2 - y1) * p} stroke={bare ? C.ink : isA ? skin.ca : skin.cb} strokeWidth={w} strokeLinecap="round" />;
      })}
      {dots &&
        lead.map((_, j) => {
          if (j === 0 || P < j) return null;
          return <circle key={j} cx={gx(g, j)} cy={Y(j)} r={w * 0.85} fill="#fff" stroke={C.ink} strokeWidth={4} />;
        })}
      {startDot && <circle cx={gx(g, 0)} cy={Y(0)} r={w * 0.9} fill="#64748b" />}
      {rings.map((rg, k) => {
        const a = ease(f, rg.at, 8);
        if (a <= 0) return null;
        return <circle key={k} cx={gx(g, rg.j)} cy={Y(rg.j)} r={(rg.r ?? 26) + 8 * (1 - a)} fill="none" stroke={rg.color ?? RED} strokeWidth={8} opacity={a} />;
      })}
    </g>
  );
};

// ---------- ring ----------
export const spotXY = (cx: number, cy: number, R: number, p: number): [number, number] => {
  const t = ((p - 1) * 24 * Math.PI) / 180;
  return [cx + R * Math.sin(t), cy - R * Math.cos(t)];
};
const arcPath = (cx: number, cy: number, R: number, a: number, b: number) => {
  const [x1, y1] = spotXY(cx, cy, R, a);
  const [x2, y2] = spotXY(cx, cy, R, b);
  const span = (((b - a) % 15) + 15) % 15;
  return `M${x1} ${y1} A${R} ${R} 0 ${span > 7.5 ? 1 : 0} 1 ${x2} ${y2}`;
};

type RingP = {
  word: string;
  cx: number;
  cy: number;
  R: number;
  r: number;
  fly?: (k: number) => { p: number; from: [number, number] }; // fly-in progress per spot (k 1..15)
  gone?: number[]; // frame each spot (index k-1) leaves (Infinity = stays)
  xAt?: number[]; // frame each spot gets its red cross
  glow?: { spots: number[]; at: number };
  pulseAt?: number; // all spots pulse
  frames?: { a: number; b: number; at: number; end?: number }[];
  bridges?: { a: number; b: number; at: number }[];
  ptr?: { pos: number; o: number };
  arrow?: number; // frame of the clockwise arrow
  nums?: boolean;
  o?: number;
};
export const Ring: React.FC<RingP> = ({ word, cx, cy, R, r, fly, gone, xAt, glow, pulseAt, frames = [], bridges = [], ptr, arrow, nums = true, o = 1 }) => {
  const f = useCurrentFrame();
  const spots = Array.from({ length: 15 }, (_, k) => k + 1);
  return (
    <g opacity={o}>
      <circle cx={cx} cy={cy} r={R} fill="none" stroke="#dfe3ec" strokeWidth={6} />
      {bridges.map((b, i) => {
        const a = ease(f, b.at, 14);
        return a > 0 ? <path key={i} d={arcPath(cx, cy, R, b.a, b.b)} fill="none" stroke={AMB} strokeWidth={10} strokeLinecap="round" opacity={a * (1 - ease(f, b.at + 40, 16) * 0.65)} /> : null;
      })}
      {frames.map((fr, i) => {
        const a = ease(f, fr.at, 10) * (fr.end !== undefined ? fadeTo(f, fr.end, 0, 10) : 1);
        if (a <= 0.01) return null;
        const [x1, y1] = spotXY(cx, cy, R, fr.a);
        const [x2, y2] = spotXY(cx, cy, R, fr.b);
        return <line key={i} x1={x1} y1={y1} x2={x2} y2={y2} stroke={AMB} strokeWidth={r * 2 + 22} strokeLinecap="round" opacity={0.3 * a} />;
      })}
      {arrow !== undefined && (
        <g opacity={ease(f, arrow, 14)}>
          <path d={arcPath(cx, cy, R - r - 70, 1.2, 14.3)} fill="none" stroke="#b5bccb" strokeWidth={9} strokeLinecap="round" />
          {(() => {
            const [x, y] = spotXY(cx, cy, R - r - 70, 14.3);
            return <path d={`M${x - 16} ${y - 30} L${x + 2} ${y} L${x - 28} ${y + 6}`} transform={`rotate(0)`} fill="none" stroke="#b5bccb" strokeWidth={9} strokeLinecap="round" strokeLinejoin="round" />;
          })()}
        </g>
      )}
      {spots.map((k) => {
        const [tx, ty] = spotXY(cx, cy, R, k);
        const fl = fly ? fly(k) : { p: 1, from: [tx, ty] as [number, number] };
        const x = fl.from[0] + (tx - fl.from[0]) * fl.p;
        const y = fl.from[1] + (ty - fl.from[1]) * fl.p;
        const ch = word[k - 1];
        const left = gone ? gone[k - 1] : 1e9;
        const out = ease(f, left, 12);
        const lit = glow && glow.spots.includes(k) ? ease(f, glow.at, 12) : 0;
        const pul = pulseAt !== undefined ? 1 + 0.13 * bump(f, pulseAt + (k % 5) * 2, 22) : 1;
        const op = (0.05 + 0.95 * Math.min(1, fl.p * 3)) * (1 - 0.78 * out);
        const cross = xAt ? ease(f, xAt[k - 1] ?? 1e9, 8) : 0;
        const [nx, ny] = spotXY(cx, cy, R + r + 32, k);
        return (
          <g key={k}>
            {lit > 0 && <circle cx={x} cy={y} r={r + 14} fill="none" stroke={C.green} strokeWidth={9} opacity={lit} />}
            <g opacity={op} transform={`translate(${x} ${y}) scale(${pul * (1 + 0.1 * lit)})`}>
              <circle r={r} fill={ch === 'A' ? GRN : VIO} />
              <text y={2} textAnchor="middle" dominantBaseline="central" fontFamily={NUNITO} fontWeight={900} fontSize={r * 1.15} fill="#fff">
                {ch}
              </text>
            </g>
            {nums && fl.p > 0.9 && (
              <text x={nx} y={ny + 1} textAnchor="middle" dominantBaseline="central" fontFamily={NUNITO} fontWeight={800} fontSize={Math.max(26, r * 0.95)} fill={MUTED} opacity={1 - 0.6 * out}>
                {k}
              </text>
            )}
            {cross > 0 && (
              <g transform={`translate(${x + r * 0.8} ${y - r * 0.8}) scale(${cross})`}>
                <circle r={r * 0.5} fill={RED} />
                <path d={`M${-r * 0.2} ${-r * 0.2} L${r * 0.2} ${r * 0.2} M${r * 0.2} ${-r * 0.2} L${-r * 0.2} ${r * 0.2}`} stroke="#fff" strokeWidth={5} strokeLinecap="round" />
              </g>
            )}
            {lit > 0 && (
              <g transform={`translate(${x + r * 0.85} ${y - r * 0.85}) scale(${lit})`}>
                <circle r={r * 0.55} fill={C.green} />
                <path d={`M${-r * 0.28} 0 L${-r * 0.06} ${r * 0.24} L${r * 0.3} ${-r * 0.22}`} stroke="#fff" strokeWidth={6} fill="none" strokeLinecap="round" strokeLinejoin="round" />
              </g>
            )}
          </g>
        );
      })}
      {ptr && ptr.o > 0.01 &&
        (() => {
          const [x, y] = spotXY(cx, cy, R - r - 34, ptr.pos);
          const t = ((ptr.pos - 1) * 24 * Math.PI) / 180;
          return (
            <g opacity={ptr.o} transform={`translate(${x} ${y}) rotate(${(t * 180) / Math.PI + 180})`}>
              <path d="M0 -22 L22 18 L-22 18 Z" fill={AMB} stroke="#fff" strokeWidth={4} strokeLinejoin="round" />
            </g>
          );
        })()}
    </g>
  );
};

// ---------- question card ----------
export const Q1: React.FC<{ x: number; y: number; w: number; m: number[]; size?: number }> = ({ x, y, w, m, size = 40 }) => {
  const M = (i: number, c: React.ReactNode) => <Mark on={m[i] ?? 1e9}>{c}</Mark>;
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, boxSizing: 'border-box', background: C.card, borderRadius: 30, padding: '20px 34px', fontSize: size, fontWeight: 600, lineHeight: 1.35, boxShadow: '0 8px 30px rgba(30,40,80,0.07)', opacity: ease(f, 0, 10) }}>
      In an election, {M(0, 'candidate A gets 9 votes and candidate B gets 6')}. The 15 ballots are counted one at a time in a random order, with {M(1, 'every order equally likely')}. What is the probability that A is {M(2, 'strictly ahead')} of B {M(3, 'after every ballot')}?
    </div>
  );
};

const CH = ['1/5', '1/3', '2/5', '3/5', '7/10'];
export const ChoiceRow: React.FC<{ x: number; y: number; start: number; marks?: number[]; w?: number; scale?: number }> = ({ x, y, start, marks = [], w = 310, scale = 1 }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x, top: y, display: 'flex', gap: 20, opacity: ease(f, start, 10) }}>
      {CH.map((c, i) => {
        const b = marks[i] !== undefined ? bump(f, marks[i], 30) : 0;
        return (
          <div key={i} style={{ width: w * scale, boxSizing: 'border-box', background: C.card, borderRadius: 22, padding: '8px 10px', textAlign: 'center', boxShadow: b > 0.05 ? `0 0 0 ${3 + 5 * b}px ${AMB}` : '0 4px 14px rgba(30,40,80,0.07)', transform: `scale(${1 + 0.06 * b})` }}>
            <div style={{ fontSize: 38, fontWeight: 800, color: MUTED, background: '#eef0f5', borderRadius: 12, display: 'inline-block', padding: '0 16px' }}>Choice {'ABCDE'[i]}</div>
            <div style={{ fontSize: 62, fontWeight: 900, color: C.ink, lineHeight: 1.1 }}>{c}</div>
          </div>
        );
      })}
    </div>
  );
};
