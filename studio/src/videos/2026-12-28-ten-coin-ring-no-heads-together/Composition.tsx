import { AbsoluteFill, Audio, Sequence, staticFile, useCurrentFrame } from 'remotion';
import { ease, fadeUp, pop } from '../../lib/anim';
import { SignOff } from '../../lib/Brand';
import { Explainer, at, type Scene, type SceneComponent, type Timeline } from '../../lib/Explainer';
import { Countdown } from '../../lib/PauseCard';
import { Tex } from '../../lib/Tex';
import { C } from '../../lib/theme';
import { ThumbFrame } from '../../lib/Thumb';
import { Confetti, Mark } from '../../lib/ui';
import WORDS from './words.json';

export const SLUG = '2026-12-28-ten-coin-ring-no-heads-together';
const CHIME = staticFile(`${SLUG}/sfx/fs-541985.mp3`); // Freesound CC0, see sfx/FREESOUND-CREDITS.md
const TICK = staticFile(`${SLUG}/sfx/fs-668355.mp3`);

const INF = 1e9;
const OK = C.green;
const VIO = C.violet;
const ERR = C.red;
const AMB = C.amber;
const GOLD = '#f6b72a';
const SILVER = '#cdd3de';

// ---------- word timing (words.json) ----------
type Words = Record<string, [string, number][]>;
const WS = (s: Scene, i: number): [string, number][] => (WORDS as unknown as Words)[`${s.id}:${i}`].flatMap(([w, f]) => w.split('-').map((p): [string, number] => [p, f]));
const toks = (p: string) => p.toLowerCase().split(/[^a-z0-9']+/).filter(Boolean);

/** Scene-relative frame of a spoken phrase in line i (`skip` = which word of the phrase, `nth` = which occurrence). Throws when not found. */
const wf = (s: Scene, i: number, phrase: string, skip = 0, off = 0, nth = 0) => {
  const ws = WS(s, i);
  const t = toks(phrase);
  let seen = 0;
  for (let k = 0; k + t.length <= ws.length; k++) {
    if (t.every((x, j) => ws[k + j][0] === x)) {
      if (seen++ < nth) continue;
      return s.lines[i].from + ws[k + skip][1] + off;
    }
  }
  throw new Error(`phrase "${phrase}" not in line ${i} of ${s.id}`);
};
/** Frames of a run of spoken words in order (other words between are skipped), optionally after a phrase. */
const sq = (s: Scene, i: number, words: string, after?: string) => {
  const ws = WS(s, i);
  let cur = 0;
  if (after) {
    const t = toks(after);
    let found = false;
    for (let k = 0; k + t.length <= ws.length; k++) {
      if (t.every((x, j) => ws[k + j][0] === x)) {
        cur = k + t.length;
        found = true;
        break;
      }
    }
    if (!found) throw new Error(`after "${after}" not in line ${i} of ${s.id}`);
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

// ---------- small building blocks ----------
const Sv: React.FC<{ children: React.ReactNode }> = ({ children }) => (
  <svg width={1920} height={1080} viewBox="0 0 1920 1080" style={{ position: 'absolute', left: 0, top: 0 }}>
    {children}
  </svg>
);
const Bg: React.FC<{ children: React.ReactNode }> = ({ children }) => <AbsoluteFill>{children}</AbsoluteFill>;
const Chime: React.FC<{ start: number }> = ({ start }) => (
  <Sequence from={start} durationInFrames={60} layout="none">
    <Audio src={CHIME} volume={0.3} />
  </Sequence>
);

/** Same for SVG content. */
const WinG: React.FC<{ from?: number; to?: number; children: React.ReactNode }> = ({ from = -1, to = INF, children }) => {
  const f = useCurrentFrame();
  if (f < from - 1 || f >= to) return null;
  return <g opacity={ease(f, from, 10) * (1 - ease(f, to - 8, 8))}>{children}</g>;
};

const Chip: React.FC<{ x: number; y: number; start: number; end?: number; color: string; size?: number; center?: boolean; children: React.ReactNode }> = ({ x, y, start, end = INF, color, size = 52, center = false, children }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  const p = pop(f, start);
  return (
    <div style={{ position: 'absolute', left: x, top: y, transform: `translateX(${center ? '-50%' : '0'}) scale(${p})`, transformOrigin: center ? '50% 50%' : '0 50%', opacity: ease(f, start, 6) * (1 - ease(f, end - 7, 7)), whiteSpace: 'nowrap', background: color, color: '#fff', borderRadius: 999, padding: '8px 30px', fontSize: Math.max(48, size), fontWeight: 800, boxShadow: '0 4px 14px rgba(30,40,80,0.10)' }}>
      {children}
    </div>
  );
};
const Label: React.FC<{ x: number; y: number; start: number; end?: number; size?: number; color?: string; weight?: number; center?: boolean; children: React.ReactNode }> = ({ x, y, start, end = INF, size = 52, color = C.ink, weight = 800, center = false, children }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, whiteSpace: 'nowrap', transform: `translateX(${center ? '-50%' : '0'}) translateY(${(1 - ease(f, start, 10)) * 12}px)`, fontSize: Math.max(48, size), fontWeight: weight, color, opacity: ease(f, start, 10) * (1 - ease(f, end - 7, 7)) }}>{children}</div>
  );
};
const Card: React.FC<{ x: number; y: number; w: number; start: number; end?: number; size?: number; color?: string; children?: React.ReactNode }> = ({ x, y, w, start, end = INF, size = 52, color, children }) => {
  const f = useCurrentFrame();
  if (f < start - 1 || f >= end) return null;
  const o = ease(f, start, 12) * (1 - ease(f, end - 8, 8));
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, boxSizing: 'border-box', background: C.card, borderRadius: 28, padding: '16px 32px', fontSize: Math.max(48, size), fontWeight: 800, boxShadow: '0 6px 24px rgba(30,40,80,0.08)', border: color ? `6px solid ${color}` : undefined, opacity: o, transform: `translateY(${(1 - o) * 20}px)` }}>
      {children}
    </div>
  );
};

type Part = [string | React.ReactNode, number];
/** Several parts on one baseline, each fading in at its own frame (KaTeX strings). */
const EqSplit: React.FC<{ x: number; y: number; parts: Part[]; size?: number; center?: boolean; color?: string; lastColor?: string; end?: number }> = ({ x, y, parts, size = 64, center = false, color = C.ink, lastColor, end = INF }) => {
  const f = useCurrentFrame();
  if (f < parts[0][1] || f >= end) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, whiteSpace: 'nowrap', display: 'flex', gap: 14, alignItems: 'center', transform: `translateX(${center ? '-50%' : '0'})`, opacity: 1 - ease(f, end - 7, 7) }}>
      {parts.map(([t, s], i) => {
        const col = i === parts.length - 1 && lastColor ? lastColor : color;
        return (
          <span key={i} style={{ display: 'inline-block', opacity: ease(f, s, 8), transform: `translateY(${(1 - ease(f, s, 10)) * 14}px)`, fontSize: Math.max(48, size * 0.78), fontWeight: 800, color: col }}>
            {typeof t === 'string' ? <Tex tex={t.replace(/^[+-]/, '$&\\:')} size={size} color={col} /> : t}
          </span>
        );
      })}
    </div>
  );
};

const CheckDot: React.FC<{ x: number; y: number; r?: number; start: number }> = ({ x, y, r = 32, start }) => {
  const f = useCurrentFrame();
  const o = ease(f, start, 8);
  if (o < 0.01) return null;
  return (
    <g opacity={o} transform={`translate(${x} ${y}) scale(${0.6 + 0.4 * o})`}>
      <circle r={r} fill={OK} />
      <path d={`M ${-r * 0.5} ${r * 0.02} L ${-r * 0.12} ${r * 0.4} L ${r * 0.52} ${-r * 0.38}`} stroke="#fff" strokeWidth={r * 0.22} fill="none" strokeLinecap="round" strokeLinejoin="round" />
    </g>
  );
};
const XMark: React.FC<{ x: number; y: number; s?: number; o?: number }> = ({ x, y, s = 22, o = 1 }) => (
  <g opacity={o}>
    <path d={`M ${x - s} ${y - s} L ${x + s} ${y + s} M ${x + s} ${y - s} L ${x - s} ${y + s}`} stroke={ERR} strokeWidth={11} strokeLinecap="round" />
  </g>
);
const Strike: React.FC<{ x1: number; x2: number; y: number; start: number }> = ({ x1, x2, y, start }) => {
  const f = useCurrentFrame();
  const p = ease(f, start, 12);
  if (p <= 0) return null;
  return <line x1={x1} y1={y} x2={x1 + (x2 - x1) * p} y2={y - 6} stroke={ERR} strokeWidth={10} strokeLinecap="round" />;
};
const Scissors: React.FC<{ x: number; y: number; open: number; rot: number; o?: number }> = ({ x, y, open, rot, o = 1 }) => (
  <g transform={`translate(${x} ${y}) rotate(${rot})`} opacity={o}>
    <g transform={`rotate(${-open})`}>
      <path d="M 0 0 L 110 -9 L 110 9 Z" fill="#9aa3b2" />
      <circle cx={-34} cy={-22} r={20} fill="none" stroke={VIO} strokeWidth={9} />
    </g>
    <g transform={`rotate(${open})`}>
      <path d="M 0 0 L 110 -9 L 110 9 Z" fill="#c4cad6" />
      <circle cx={-34} cy={22} r={20} fill="none" stroke={VIO} strokeWidth={9} />
    </g>
    <circle r={7} fill={C.ink} />
  </g>
);
const Tape: React.FC<{ x: number; y: number; rot: number; o?: number; len?: number }> = ({ x, y, rot, o = 1, len = 130 }) => (
  <g transform={`translate(${x} ${y}) rotate(${rot})`} opacity={o}>
    <rect x={-len / 2} y={-19} width={len} height={38} rx={4} fill="#f3d27a" opacity={0.92} />
    <rect x={-len / 2} y={-19} width={len} height={38} rx={4} fill="none" stroke="#d6a93a" strokeWidth={3} />
  </g>
);
const Lock: React.FC<{ x: number; y: number; o?: number }> = ({ x, y, o = 1 }) => (
  <g transform={`translate(${x} ${y})`} opacity={o}>
    <circle r={30} fill="#fff" />
    <path d="M -11 -4 V -11 a11 11 0 0 1 22 0 V -4" stroke={ERR} strokeWidth={6} fill="none" />
    <rect x={-17} y={-5} width={34} height={26} rx={6} fill={ERR} />
  </g>
);

// ---------- coins ----------
type Face = 'H' | 'T' | '.';
type Fs = { face: Face; prev: Face; t0?: number };
/** Face of a coin over time: [frame, face] changes; each change is a flip. */
const stage = (f: number, st: [number, Face][], init: Face = '.'): Fs => {
  let face = init;
  let prev = init;
  let t0: number | undefined;
  for (const [t, fc] of st) {
    if (f >= t) {
      prev = face;
      face = fc;
      t0 = t;
    }
  }
  return { face, prev, t0 };
};
const FILLS: Record<Face, string> = { H: GOLD, T: SILVER, '.': '#e6e9ef' };
const EDGES: Record<Face, string> = { H: '#c98a07', T: '#9aa3b5', '.': '#c4cad6' };
const INKS: Record<Face, string> = { H: '#5c3b00', T: '#394056', '.': '#394056' };

type CoinP = { x: number; y: number; r?: number; face: Face; prev?: Face; t0?: number; o?: number; dim?: number; ring?: string; glow?: number; q?: boolean };
const Coin: React.FC<CoinP> = ({ x, y, r = 62, face, prev = '.', t0, o = 1, dim = 0, ring, glow = 0, q = false }) => {
  const f = useCurrentFrame();
  if (o < 0.01) return null;
  let shown = face;
  let sx = 1;
  let lift = 0;
  if (t0 !== undefined) {
    const u = Math.max(0, Math.min(1, (f - t0) / 10));
    if (u < 1) {
      shown = u < 0.5 ? prev : face;
      sx = Math.max(0.06, Math.abs(Math.cos(Math.PI * u)));
      lift = Math.sin(Math.PI * u) * 22;
    }
  }
  const fs = r >= 56 ? 56 : 48;
  return (
    <g transform={`translate(${x} ${y - lift}) scale(${sx} 1)`} opacity={o * (1 - 0.6 * dim)}>
      {glow > 0.01 && <circle r={r + 15} fill="none" stroke={VIO} strokeWidth={9} opacity={glow} />}
      {ring && <circle r={r + 11} fill="none" stroke={ring} strokeWidth={9} />}
      <circle r={r} fill={FILLS[shown]} stroke={EDGES[shown]} strokeWidth={5} />
      <circle r={r * 0.78} fill="none" stroke={EDGES[shown]} strokeWidth={2.5} opacity={0.5} />
      {shown !== '.' && (
        <text y={fs * 0.35} textAnchor="middle" fontSize={fs} fontWeight={900} fill={INKS[shown]}>
          {shown}
        </text>
      )}
      {shown === '.' && q && (
        <text y={fs * 0.35} textAnchor="middle" fontSize={fs} fontWeight={900} fill={C.muted}>
          ?
        </text>
      )}
    </g>
  );
};

const rad = (d: number) => (d * Math.PI) / 180;
/** Centre of coin i (0-based) on a ring; coin 1 is at the top, numbers go clockwise. */
const rp = (i: number, n: number, cx: number, cy: number, R: number): [number, number] => {
  const a = rad(-90 + (i * 360) / n);
  return [cx + R * Math.cos(a), cy + R * Math.sin(a)];
};
const rowPos = (k: number, m: number, cx: number, y: number, step: number): [number, number] => [cx + (k - (m - 1) / 2) * step, y];
const lerp = (a: number, b: number, p: number) => a + (b - a) * p;

const Num: React.FC<{ x: number; y: number; n: number | string; o?: number; color?: string }> = ({ x, y, n, o = 1, color = C.muted }) =>
  o < 0.02 ? null : (
    <text x={x} y={y + 17} textAnchor="middle" fontSize={48} fontWeight={900} fill={color} opacity={o}>
      {n}
    </text>
  );

/** Capsule halo behind two coins (a clash ring, an arc between neighbours). */
const Halo: React.FC<{ a: [number, number]; b: [number, number]; r: number; color: string; o: number }> = ({ a, b, r, color, o }) =>
  o < 0.01 ? null : <line x1={a[0]} y1={a[1]} x2={b[0]} y2={b[1]} stroke={color} strokeWidth={2 * (r + 12)} strokeLinecap="round" opacity={o * 0.85} />;

type RowP = { cx: number; y: number; m: number; r?: number; step?: number; faces?: string; t0?: number[]; prev?: string; o?: number; nums?: number; numsAt?: number; rings?: Record<number, string>; dim?: number; qs?: boolean };
/** A straight row of m coins centred at cx. `faces` = "HT.", `t0[k]` = flip frame of coin k, `nums` = number of the first coin (shown under every coin from `numsAt`). */
const CoinRow: React.FC<RowP> = ({ cx, y, m, r = 50, step = 116, faces, t0, prev = '.', o = 1, nums, numsAt = -1, rings = {}, dim = 0, qs = false }) => {
  const f = useCurrentFrame();
  return (
    <g opacity={o}>
      {Array.from({ length: m }, (_, k) => {
        const [x, yy] = rowPos(k, m, cx, y, step);
        const fc = (faces?.[k] ?? '.') as Face;
        const pv = (prev[k] ?? '.') as Face;
        const t = t0?.[k];
        return (
          <g key={k}>
            <Coin x={x} y={yy} r={r} face={t === undefined || f >= t ? fc : pv} prev={pv} t0={t} ring={rings[k]} dim={dim} q={qs} />
            {nums !== undefined && <Num x={x} y={yy + r + 34} n={nums + k} o={ease(f, numsAt, 10)} />}
          </g>
        );
      })}
    </g>
  );
};

// ---------- the count chain ----------
const BW = 150, BH = 165, BY = 580, BX0 = 120, BSTEP = 170;
const bx = (n: number) => BX0 + (n - 1) * BSTEP;
type Box = { n: number; val?: number; valAt?: number; labelAt?: number; ring?: string; ringAt?: number; ringEnd?: number; ring2?: string; ring2At?: number; ring2End?: number; fadeAt?: number };
const Chain: React.FC<{ boxes: Box[]; start?: number; end?: number; dx?: number }> = ({ boxes, start = -1, end, dx = 0 }) => {
  const f = useCurrentFrame();
  const a = (start < 0 ? 1 : ease(f, start, 12)) * (end === undefined ? 1 : 1 - ease(f, end, 10));
  if (a < 0.01) return null;
  return (
    <svg width={1920} height={1080} viewBox="0 0 1920 1080" style={{ position: 'absolute', left: 0, top: 0, opacity: a }}>
      <text x={960} y={BY + BH + 56} textAnchor="middle" fontSize={48} fontWeight={800} fill={C.muted}>
        coins in the row
      </text>
      {boxes.map((b) => {
        const x = bx(b.n) + dx;
        const l = b.labelAt === undefined ? 1 : ease(f, b.labelAt, 10);
        const fade = b.fadeAt === undefined ? 1 : 1 - ease(f, b.fadeAt, 14);
        const o = l * fade;
        if (o < 0.01) return null;
        const v = b.val === undefined ? 0 : b.valAt === undefined ? 1 : ease(f, b.valAt, 10);
        const rg = b.ring ? (b.ringAt === undefined ? 1 : ease(f, b.ringAt, 8)) * (b.ringEnd === undefined ? 1 : 1 - ease(f, b.ringEnd, 10)) : 0;
        return (
          <g key={b.n} opacity={o}>
            <rect x={x} y={BY} width={BW} height={BH} rx={24} fill={C.card} stroke={v > 0.5 ? VIO : C.line} strokeWidth={4} strokeDasharray={v > 0.5 ? undefined : '12 10'} />
            <text x={x + BW / 2} y={BY + 52} textAnchor="middle" fontSize={48} fontWeight={800} fill={C.muted}>
              {b.n}
            </text>
            {b.val !== undefined && (
              <text x={x + BW / 2} y={BY + 130} textAnchor="middle" fontSize={72} fontWeight={900} fill={C.ink} opacity={v}>
                {b.val}
              </text>
            )}
            {rg > 0.01 && <rect x={x - 8} y={BY - 8} width={BW + 16} height={BH + 16} rx={30} fill="none" stroke={b.ring} strokeWidth={9} opacity={rg} />}
            {b.ring2 && <rect x={x - 8} y={BY - 8} width={BW + 16} height={BH + 16} rx={30} fill="none" stroke={b.ring2} strokeWidth={9} opacity={ease(f, b.ring2At ?? 0, 8) * (b.ring2End === undefined ? 1 : 1 - ease(f, b.ring2End, 10))} />}
          </g>
        );
      })}
    </svg>
  );
};
/** Two arcs from the tops of boxes a and b into the top of box c. */
const SumArcs: React.FC<{ a: number; b: number; c: number; start: number; end?: number; dx?: number }> = ({ a, b, c, start, end, dx = 0 }) => {
  const f = useCurrentFrame();
  const p = ease(f, start, 14) * (end === undefined ? 1 : 1 - ease(f, end, 10));
  if (p < 0.01) return null;
  const y = BY - 6;
  const cx = bx(c) + BW / 2 + dx;
  const arc = (n: number) => {
    const x = bx(n) + BW / 2 + dx;
    return `M ${x} ${y} C ${x} ${y - 90}, ${cx} ${y - 90}, ${cx} ${y}`;
  };
  return (
    <Sv>
      <g opacity={p}>
        <path d={arc(a)} fill="none" stroke={VIO} strokeWidth={8} strokeLinecap="round" strokeDasharray="14 12" />
        <path d={arc(b)} fill="none" stroke={VIO} strokeWidth={8} strokeLinecap="round" strokeDasharray="14 12" />
        <path d={`M ${cx - 16} ${y - 20} L ${cx} ${y} L ${cx + 16} ${y - 20}`} fill="none" stroke={VIO} strokeWidth={8} strokeLinecap="round" strokeLinejoin="round" />
      </g>
    </Sv>
  );
};
/** Dashed arcs from the two ends of a row that stop short of each other, with a red X. */
const GapMark: React.FC<{ x1: number; x2: number; y: number; start: number; end?: number }> = ({ x1, x2, y, start, end = INF }) => {
  const f = useCurrentFrame();
  const o = ease(f, start, 12) * (1 - ease(f, end - 8, 8));
  if (o < 0.01) return null;
  const mid = (x1 + x2) / 2;
  return (
    <g opacity={o}>
      <path d={`M ${x1} ${y} C ${x1} ${y - 70}, ${x1 + 110} ${y - 70}, ${mid - 40} ${y - 58}`} fill="none" stroke={C.muted} strokeWidth={7} strokeDasharray="12 10" strokeLinecap="round" />
      <path d={`M ${x2} ${y} C ${x2} ${y - 70}, ${x2 - 110} ${y - 70}, ${mid + 40} ${y - 58}`} fill="none" stroke={C.muted} strokeWidth={7} strokeDasharray="12 10" strokeLinecap="round" />
      <XMark x={mid} y={y - 58} s={20} />
    </g>
  );
};

// ---------- the question ----------
const CHOICES = ['\\dfrac{89}{1024}', '\\dfrac{123}{1024}', '\\dfrac{9}{64}', '\\dfrac{199}{1024}', '\\dfrac{233}{1024}'];
const QCard: React.FC<{ x: number; y: number; w: number; marks?: number[] }> = ({ x, y, w, marks }) => {
  const M = ({ k, children }: { k: number; children: React.ReactNode }) => (marks && marks[k] !== undefined ? <Mark on={marks[k]}>{children}</Mark> : <>{children}</>);
  return (
    <Card x={x} y={y} w={w} start={-10} size={48}>
      <div style={{ fontWeight: 600, lineHeight: 1.3 }}>
        <M k={0}>Ten fair coins are placed around a circle, so each coin has two neighbors.</M> <M k={1}>All ten are flipped.</M>{' '}
        <M k={2}>What is the probability that no two neighboring coins are both heads?</M>
      </div>
    </Card>
  );
};
const ChoiceRow: React.FC<{ x: number; y: number; start?: number; pulse?: number; hot?: number; hotAt?: number }> = ({ x, y, start = -5, pulse, hot, hotAt = INF }) => {
  const f = useCurrentFrame();
  const pu = pulse === undefined ? 0 : ease(f, pulse, 6) * (1 - ease(f, pulse + 10, 16));
  return (
    <div style={{ position: 'absolute', left: x, top: y, display: 'flex', gap: 20 }}>
      {CHOICES.map((c, i) => {
        const on = hot === i ? ease(f, hotAt, 10) : 0;
        return (
          <div key={i} style={{ ...fadeUp(f, start + i * 3, 10), display: 'flex', alignItems: 'center', gap: 12, background: on > 0.5 ? OK : C.card, borderRadius: 18, padding: '10px 22px', boxShadow: '0 4px 14px rgba(30,40,80,0.07)', border: pu > 0.02 ? `4px solid rgba(12,194,129,${pu})` : '4px solid transparent' }}>
            <span style={{ color: on > 0.5 ? '#fff' : C.muted, fontSize: 48, fontWeight: 800 }}>{'ABCDE'[i]}</span>
            <Tex tex={c} size={52} color={on > 0.5 ? '#fff' : C.ink} />
          </div>
        );
      })}
    </div>
  );
};
const ChoiceChip: React.FC<{ letter: string; tex: string; start: number; end?: number }> = ({ letter, tex, start, end = INF }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  return (
    <div style={{ position: 'absolute', left: 120, top: 126, display: 'flex', alignItems: 'center', gap: 16, background: ERR, color: '#fff', borderRadius: 24, padding: '14px 28px', fontWeight: 900, opacity: ease(f, start, 10) * (1 - ease(f, end - 7, 7)) }}>
      <span style={{ opacity: 0.85, fontSize: 48 }}>{letter}</span>
      <Tex tex={tex} size={56} color="#fff" />
    </div>
  );
};

const QX = 60, QY = 140, QW = 1120;
const SRING = { cx: 1590, cy: 430, R: 180, r: 48 };
const LAND = 'HTTHHTHTTT';

// ---------- intro ----------
const Intro: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const tF = wf(scene, 0, 'flipped');
  const tN = wf(scene, 0, 'neighbors');
  const pts = Array.from({ length: 10 }, (_, i) => rp(i, 10, 960, 500, 250));
  return (
    <Bg>
      <Sv>
        <Halo a={pts[3]} b={pts[4]} r={62} color={ERR} o={ease(f, tN, 8)} />
        {pts.map(([x, y], i) => (
          <Coin key={i} x={x} y={y} face={LAND[i] as Face} prev="." t0={tF + i * 5} o={ease(f, -6 + i, 12)} />
        ))}
      </Sv>
    </Bg>
  );
};

// ---------- question ----------
const Question: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const t1 = wf(scene, 0, 'two neighbors');
  const g = ease(f, t1, 10) * (1 - ease(f, at(scene, 1, 0), 10));
  const { cx, cy, R, r } = SRING;
  return (
    <Bg>
      <QCard x={QX} y={QY} w={QW} marks={[t1, wf(scene, 0, 'flipped'), wf(scene, 1, 'no two')]} />
      <ChoiceRow x={QX} y={500} pulse={wf(scene, 1, 'choices')} />
      <Sv>
        {Array.from({ length: 10 }, (_, i) => {
          const [x, y] = rp(i, 10, cx, cy, R);
          return <Coin key={i} x={x} y={y} r={r} face="." glow={i === 0 || i === 1 || i === 9 ? g : 0} />;
        })}
      </Sv>
    </Bg>
  );
};

// ---------- asked ----------
const Asked: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const { cx, cy, R, r } = SRING;
  const tn = wf(scene, 0, 'one to ten');
  const tH = wf(scene, 0, 'two neighbors');
  const tT = wf(scene, 0, 'tails next');
  const l1 = at(scene, 1, 0);
  const l2 = at(scene, 2, 0);
  const l3 = at(scene, 3, 0);
  const t10 = wf(scene, 1, 'coin ten');
  const pts = Array.from({ length: 10 }, (_, i) => rp(i, 10, cx, cy, R));
  const lab = Array.from({ length: 10 }, (_, i) => rp(i, 10, cx, cy, R + r + 44));
  const mid = rp(1.5, 10, cx, cy, R + r + 44);
  const clash = ease(f, tH, 8) * (1 - ease(f, tT - 4, 8));
  const arc = ease(f, t10, 10) * (1 - ease(f, l2, 10)) * (0.75 + 0.25 * Math.sin((f - t10) / 4));
  const face = (i: number): Fs => {
    if (i === 1 || i === 2) return stage(f, [[tH, 'H'], [tT, 'T'], [l1, '.']]);
    return { face: '.', prev: '.' };
  };
  return (
    <Bg>
      <QCard x={QX} y={QY} w={QW} />
      <ChoiceRow x={QX} y={500} />
      <Sv>
        <Halo a={pts[1]} b={pts[2]} r={r} color={ERR} o={clash} />
        <Halo a={pts[9]} b={pts[0]} r={r} color={VIO} o={arc} />
        {pts.map(([x, y], i) => (
          <g key={i}>
            <Coin x={x} y={y} r={r} {...face(i)} />
            <Num x={lab[i][0]} y={lab[i][1]} n={i + 1} o={ease(f, tn + i * 5, 8)} />
          </g>
        ))}
        <WinG from={tT} to={l1}><CheckDot x={mid[0]} y={mid[1]} r={28} start={tT} /></WinG>
      </Sv>
      <Chip x={QX} y={700} start={tH} end={tT - 4} color={ERR}>heads next to heads: not allowed</Chip>
      <Chip x={QX} y={700} start={tT} end={l1} color={OK}>tails next to tails: fine</Chip>
      <Chip x={QX} y={700} start={t10} end={l2} color={VIO}>coin 10 touches coin 1!</Chip>
      <EqSplit x={QX} y={690} parts={[['2^{10}', wf(scene, 2, 'two to the tenth')], ['=1024', wf(scene, 2, 'one thousand')]]} size={72} end={l3} />
      <Chip x={680} y={710} start={wf(scene, 2, 'all equally')} end={l3} color={VIO} size={50}>all equally likely</Chip>
      <Chip x={QX} y={700} start={at(scene, 3, 0.1)} color={OK} size={56}>Count the good patterns</Chip>
    </Bg>
  );
};

// ---------- try1 ----------
const Try1: SceneComponent = ({ scene }) => (
  <Bg>
    <QCard x={QX} y={QY} w={QW} />
    <ChoiceRow x={QX} y={500} />
    <Sv>
      {Array.from({ length: 10 }, (_, i) => {
        const [x, y] = rp(i, 10, 1590, 215, 85);
        return <Coin key={i} x={x} y={y} r={25} face="." />;
      })}
    </Sv>
    <Countdown scene={scene} seconds={5} x={1590} y={600} tick={TICK} />
  </Bg>
);

// ---------- solution 1: the cases ----------
const CARD = { y: 130, h: 700, w: 870, x1: 60, x2: 990 };
const CR = 130, Cr = 36, CCY = 430, ROWY = 660, RSTEP = 82;
const Cases: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const l1 = at(scene, 1, 0);
  const l3 = at(scene, 3, 0);
  const tT = wf(scene, 1, 'tails');
  const tAside = wf(scene, 1, 'aside');
  const tRow1 = wf(scene, 2, 'straight row');
  const tH = wf(scene, 3, 'heads');
  const tForce = wf(scene, 3, 'must be tails');
  const tRow2 = wf(scene, 4, 'straight row');
  const cx1 = CARD.x1 + CARD.w / 2;
  const cx2 = CARD.x2 + CARD.w / 2;
  const aside = ease(f, tAside, 22);
  const pos1 = (i: number): [number, number] => {
    const [x, y] = rp(i, 10, cx1, CCY, CR);
    if (i === 0) return [lerp(x, CARD.x1 + 100, aside), lerp(y, 330, aside)];
    const p = ease(f, tRow1 + i * 2, 26);
    const [rx, ry] = rowPos(i - 1, 9, cx1, ROWY, RSTEP);
    return [lerp(x, rx, p), lerp(y, ry, p)];
  };
  const pos2 = (i: number): [number, number] => {
    const [x, y] = rp(i, 10, cx2, CCY, CR);
    if (i >= 2 && i <= 8) {
      const p = ease(f, tRow2 + i * 2, 26);
      const [rx, ry] = rowPos(i - 2, 7, cx2, ROWY, RSTEP);
      return [lerp(x, rx, p), lerp(y, ry, p)];
    }
    return [x, y];
  };
  const dim1 = (i: number) => (i === 0 ? 0 : 0.55 * (1 - ease(f, l1, 10)));
  const f1 = (i: number): Fs => (i === 0 ? stage(f, [[tT, 'T']]) : { face: '.', prev: '.' });
  const f2 = (i: number): Fs => (i === 0 ? stage(f, [[tH, 'H']]) : i === 1 || i === 9 ? stage(f, [[tForce + (i === 9 ? 6 : 0), 'T']]) : { face: '.', prev: '.' });
  const x1a = rowPos(0, 9, cx1, ROWY, RSTEP)[0];
  const x1b = rowPos(8, 9, cx1, ROWY, RSTEP)[0];
  const x2a = rowPos(0, 7, cx2, ROWY, RSTEP)[0];
  const x2b = rowPos(6, 7, cx2, ROWY, RSTEP)[0];
  // Case 1 sits in the middle until case 2 comes in.
  const slide = 465 * (1 - ease(f, l3 - 16, 18));
  const tags = (cx: number) => [<Num key={2} x={cx + 150} y={288} n={2} />, <Num key={10} x={cx - 160} y={288} n={10} />];
  return (
    <Bg>
      <div style={{ position: 'absolute', left: slide, top: 0, width: 1920, height: 1080 }}>
      <Sv>
        <rect x={CARD.x1} y={CARD.y} width={CARD.w} height={CARD.h} rx={36} fill={C.card} stroke={C.line} strokeWidth={4} />
        <WinG from={at(scene, 2, 0)} to={tRow1}>{tags(cx1)}</WinG>
        {[1, 2, 3, 4, 5, 6, 7, 8, 9, 0].map((i) => {
          const [x, y] = pos1(i);
          return <Coin key={`a${i}`} x={x} y={y} r={Cr} {...f1(i)} glow={i === 0 && f < l1 ? ease(f, 4, 10) : 0} dim={dim1(i)} o={i === 0 ? 1 - 0.65 * ease(f, tAside + 22, 10) : 1} />;
        })}
        <GapMark x1={x1a} x2={x1b} y={ROWY - Cr - 6} start={tRow1 + 40} />
        <WinG from={tRow1 + 40}>
          <Num x={x1a} y={ROWY + Cr + 34} n={2} />
          <Num x={x1b} y={ROWY + Cr + 34} n={10} />
        </WinG>
      </Sv>
      <Chip x={CARD.x1 + 40} y={CARD.y + 16} start={at(scene, 0, 0.1)} end={tT} color={VIO} size={50}>look at coin 1</Chip>
      <Chip x={CARD.x1 + 40} y={CARD.y + 16} start={tT} color="#6b7385" size={50}>coin 1 = tails</Chip>
      <Label x={cx1} y={755} start={wf(scene, 2, 'of nine')} center size={50} color={VIO}>row of 9: ?</Label>
      </div>
      <Sv>
        <WinG from={l3 + 2}>
          <rect x={CARD.x2} y={CARD.y} width={CARD.w} height={CARD.h} rx={36} fill={C.card} stroke={C.line} strokeWidth={4} />
          {tags(cx2)}
          {[1, 2, 3, 4, 5, 6, 7, 8, 9, 0].map((i) => {
            const [x, y] = pos2(i);
            return <Coin key={`b${i}`} x={x} y={y} r={Cr} {...f2(i)} ring={(i === 1 || i === 9) && f > tForce + 10 ? AMB : undefined} />;
          })}
        </WinG>
        <GapMark x1={x2a} x2={x2b} y={ROWY - Cr - 6} start={tRow2 + 40} />
        <WinG from={tRow2 + 40}>
          <Num x={x2a} y={ROWY + Cr + 34} n={3} />
          <Num x={x2b} y={ROWY + Cr + 34} n={9} />
        </WinG>
      </Sv>
      <Chip x={CARD.x2 + 40} y={CARD.y + 16} start={tH} color={AMB} size={50}>coin 1 = heads</Chip>
      <Label x={cx2} y={755} start={wf(scene, 4, 'of seven')} center size={50} color={VIO}>row of 7: ?</Label>
    </Bg>
  );
};

// ---------- solution 1: small rows ----------
const RowScene: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const l1 = at(scene, 1, 0), l2 = at(scene, 2, 0), l3 = at(scene, 3, 0), l4 = at(scene, 4, 0);
  const [tTT, tTH, tHT] = [wf(scene, 2, 'tails tails'), wf(scene, 2, 'tails heads'), wf(scene, 2, 'heads tails')];
  const tHH = wf(scene, 2, 'three ways');
  const tEnds = wf(scene, 3, 'if it ends');
  const tOneH = wf(scene, 1, 'heads');
  const tOneT = wf(scene, 1, 'or tails', 1);
  const boxes: Box[] = Array.from({ length: 9 }, (_, k): Box => ({ n: k + 1, labelAt: at(scene, 0, 0.4) }));
  boxes[0] = { ...boxes[0], val: 2, valAt: wf(scene, 1, 'two ways') };
  boxes[1] = { ...boxes[1], val: 3, valAt: tHH };
  const pair = (cx: number, s: string, t: number, struck = false) => (
    <g opacity={ease(f, t, 10) * (struck ? 1 - 0.55 * ease(f, tHH + 14, 10) : 1)}>
      <CoinRow cx={cx} y={270} m={2} r={46} step={104} faces={s} />
      {struck && <Strike x1={cx - 120} x2={cx + 120} y={272} start={tHH + 10} />}
    </g>
  );
  return (
    <Bg>
      <Chain boxes={boxes} />
      <Sv>
        <WinG from={l1 - 1} to={l2}>
          <CoinRow cx={900} y={270} m={1} r={46} faces="H" t0={[tOneH]} prev="." o={ease(f, tOneH, 8)} />
          <CoinRow cx={1020} y={270} m={1} r={46} faces="T" t0={[tOneT]} prev="." o={ease(f, tOneT, 8)} />
        </WinG>
        <WinG from={l2 - 1} to={tEnds}>
          {pair(510, 'TT', tTT)}
          {pair(810, 'TH', tTH)}
          {pair(1110, 'HT', tHT)}
          {pair(1410, 'HH', tHH, true)}
        </WinG>
        <WinG from={tEnds}>
          <rect x={440} y={218} width={430} height={104} rx={26} fill={C.violetSoft} stroke={VIO} strokeWidth={5} strokeDasharray="14 10" />
          <text x={655} y={286} textAnchor="middle" fontSize={50} fontWeight={800} fill={VIO}>any good row</text>
          <text x={925} y={286} textAnchor="middle" fontSize={64} fontWeight={900} fill={C.muted}>+</text>
        </WinG>
        <WinG from={tEnds} to={l4}>
          <Coin x={1040} y={270} r={46} face="T" prev="." t0={wf(scene, 3, 'ends in tails')} />
        </WinG>
        <WinG from={l4 - 1}>
          <Coin x={1040} y={270} r={46} face="T" prev="." t0={wf(scene, 4, 'must be tails')} ring={AMB} o={ease(f, wf(scene, 4, 'must be tails') - 2, 8)} />
          <Coin x={1150} y={270} r={46} face="H" prev="." t0={wf(scene, 4, 'ends in heads')} o={ease(f, wf(scene, 4, 'ends in heads') - 2, 8)} />
        </WinG>
      </Sv>
      <Label x={120} y={238} start={l1} end={l2} size={50} color={C.muted}>row of 1</Label>
      <Label x={120} y={238} start={l2} end={tEnds} size={50} color={C.muted}>row of 2</Label>
      <Label x={1280} y={240} start={wf(scene, 4, 'must be tails')} size={50} color={AMB}>T is forced</Label>
      <Label x={655} y={345} start={wf(scene, 3, 'any good row')} end={l4} center size={50} color={VIO}>1 coin shorter</Label>
      <Label x={655} y={345} start={wf(scene, 4, 'any good row')} center size={50} color={VIO}>2 coins shorter</Label>
    </Bg>
  );
};

// ---------- solution 1: building up ----------
const VALS = [2, 3, 5, 8, 13, 21, 34, 55, 89, 144, 233];
const BuildScene: SceneComponent = ({ scene }) => {
  const l1 = at(scene, 1, 0), l2 = at(scene, 2, 0), l3 = at(scene, 3, 0), l4 = at(scene, 4, 0);
  const e0 = sq(scene, 0, 'two three five', 'before it');
  const e1 = sq(scene, 1, 'three five eight');
  const e2 = sq(scene, 1, 'five eight thirteen', 'is eight');
  const e3 = sq(scene, 1, 'eight thirteen twenty', 'is thirteen');
  const e4 = sq(scene, 2, 'thirteen twenty thirty', 'seven');
  const e5 = sq(scene, 3, 'twenty thirty fifty');
  const e6 = sq(scene, 4, 'thirty fifty eighty');
  const at9 = e6[2];
  const vAt: Record<number, number> = { 3: e0[2], 4: e1[2], 5: e2[2], 6: e3[2], 7: e4[2], 8: e5[2], 9: e6[2] };
  const boxes: Box[] = Array.from({ length: 9 }, (_, k): Box => {
    const n = k + 1;
    return { n, val: VALS[k], valAt: n > 2 ? vAt[n] : undefined, ring: n === 7 || n === 9 ? VIO : undefined, ringAt: at9 + 16 };
  });
  const eq = (v: number[], [a, b, s]: [number, number, number], end?: number): React.ReactNode => (
    <EqSplit x={960} y={330} center size={84} end={end} parts={[[`${a}`, v[0]], [`+${b}`, v[1]], [`=${s}`, v[2]]]} />
  );
  return (
    <Bg>
      <Card x={420} y={150} w={1080} start={at(scene, 0, 0.05)} size={52}><div style={{ textAlign: 'center' }}>new count = sum of the two before it</div></Card>
      <Chain boxes={boxes} />
      <SumArcs a={1} b={2} c={3} start={e0[0]} end={e1[0] - 6} />
      <SumArcs a={2} b={3} c={4} start={e1[0]} end={e2[0] - 6} />
      <SumArcs a={3} b={4} c={5} start={e2[0]} end={e3[0] - 6} />
      <SumArcs a={4} b={5} c={6} start={e3[0]} end={l2} />
      <SumArcs a={5} b={6} c={7} start={e4[0]} end={l3} />
      <SumArcs a={6} b={7} c={8} start={e5[0]} end={l4} />
      <SumArcs a={7} b={8} c={9} start={e6[0]} end={e6[2] + 90} />
      {eq(e0, [2, 3, 5], l1)}
      {eq(e1, [3, 5, 8], e2[0] - 4)}
      {eq(e2, [5, 8, 13], e3[0] - 4)}
      {eq(e3, [8, 13, 21], l2)}
      {eq(e4, [13, 21, 34], l3)}
      {eq(e5, [21, 34, 55], l4)}
      {eq(e6, [34, 55, 89])}
    </Bg>
  );
};

// ---------- solution 1: finish ----------
const Finish: SceneComponent = ({ scene }) => {
  const l2 = at(scene, 2, 0);
  const t89 = wf(scene, 0, 'eighty nine');
  const t34 = wf(scene, 0, 'thirty four');
  const tFrac = wf(scene, 2, 'one hundred');
  const end2 = lineEnd(scene, 2);
  const caseCard = (x: number, coin: Face, label: string, rowN: number, v: number, t: number) => (
    <Card x={x} y={150} w={860} start={at(scene, 0, 0.05)} size={54}>
      <div style={{ display: 'flex', alignItems: 'center', gap: 28, height: 180 }}>
        <svg width={100} height={100}><Coin x={50} y={50} r={46} face={coin} /></svg>
        <div>
          <div>{label}</div>
          <div style={{ color: VIO }}>row of {rowN}: <span style={{ opacity: ease(useCurrentFrame(), t, 10), color: C.ink }}>{v}</span></div>
        </div>
      </div>
    </Card>
  );
  return (
    <Bg>
      {caseCard(60, 'T', 'coin 1 = tails', 9, 89, t89)}
      {caseCard(990, 'H', 'coin 1 = heads', 7, 34, t34)}
      <EqSplit x={960} y={440} center size={80} end={l2} parts={[['89', t89], ['+34', wf(scene, 1, 'thirty four')], ['=123', wf(scene, 1, 'one hundred')]]} />
      <EqSplit x={440} y={400} center size={96} lastColor={OK} parts={[['\\dfrac{123}{1024}', tFrac]]} />
      <ChoiceRow x={60} y={672} start={l2} hot={1} hotAt={wf(scene, 2, 'choice b')} />
      <Chime start={end2} />
      <Sv>
        <CheckDot x={640} y={500} r={36} start={end2 - 2} />
      </Sv>
      <Confetti x={440} y={480} start={end2 - 2} seed={11} />
      <EqSplit x={760} y={400} size={64} parts={[['1024=2\\times2\\times\\cdots\\times2', wf(scene, 3, 'bottom')]]} />
      <Label x={760} y={500} start={wf(scene, 3, 'ten twos')} size={52} color={C.muted}>ten 2s multiplied</Label>
      <Label x={760} y={575} start={wf(scene, 3, 'odd')} size={52} color={VIO}>123 is odd</Label>
    </Bg>
  );
};

// ---------- solution 2: cut it open ----------
const S2Y = 300, S2R = 50, S2STEP = 116;
const Sol2: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const l1 = at(scene, 1, 0), l2 = at(scene, 2, 0), l3 = at(scene, 3, 0), l4 = at(scene, 4, 0), l5 = at(scene, 5, 0), l6 = at(scene, 6, 0);
  const tSnip = wf(scene, 0, 'snip');
  const tFlat = wf(scene, 0, 'lay it flat');
  const tTape = wf(scene, 2, 'tape');
  const tBoth = wf(scene, 3, 'both ends');
  const tTwoNine = wf(scene, 3, 'two and nine');
  const tSix = wf(scene, 4, 'row of six');
  const tDrop = wf(scene, 4, 'to drop');
  const tA = wf(scene, 5, 'one hundred forty four');
  const tB = wf(scene, 5, 'is one hundred', 1);
  const cut = ease(f, tSnip + 10, 14);
  const open = f > tSnip && f < tFlat ? 22 - 18 * Math.abs(Math.sin((f - tSnip) / 4)) : 4;
  const sc = ease(f, tSnip - 14, 10) * (1 - ease(f, tFlat - 6, 8));
  const th = rad(252);
  const jx = 960 + 250 * Math.cos(th), jy = 500 + 250 * Math.sin(th);
  const ex = Math.cos(th), ey = Math.sin(th);
  const FACES = 'HTHTTTHTTH';
  const faceOf = (i: number): Fs => {
    if (i === 0 || i === 9) return stage(f, [[tBoth + (i === 9 ? 6 : 0), 'H'], [l6, '.']]);
    if (i === 1 || i === 8) return stage(f, [[tTwoNine + (i === 8 ? 6 : 0), 'T'], [l6, '.']]);
    if (i >= 2 && i <= 7) return stage(f, [[tSix + (i - 2) * 4, FACES[i] as Face], [l6, '.']]);
    return { face: '.', prev: '.' };
  };
  const pts = Array.from({ length: 10 }, (_, i) => {
    const [x0, y0] = rp(i, 10, 960, 500, 250);
    const p = ease(f, tFlat + i * 3, 30);
    const [x1, y1] = rowPos(i, 10, 960, S2Y, S2STEP);
    return { x: lerp(x0, x1, p), y: lerp(y0, y1, p), r: lerp(62, S2R, p), p };
  });
  const rowOn = f > tFlat + 40;
  const x1 = rowPos(0, 10, 960, S2Y, S2STEP)[0], x10 = rowPos(9, 10, 960, S2Y, S2STEP)[0];
  const boxes: Box[] = VALS.slice(0, 10).map((v, k): Box => {
    const n = k + 1;
    return {
      n,
      labelAt: l1 - 2,
      val: v,
      valAt: n === 10 ? wf(scene, 1, 'one hundred') : undefined,
      ring: n === 10 ? AMB : n === 6 ? AMB : undefined,
      ringAt: n === 10 ? wf(scene, 1, 'one hundred') + 10 : tSix + 10,
      ringEnd: n === 10 ? l2 : l6,
    };
  });
  return (
    <Bg>
      <Sv>
        <WinG from={-1} to={tFlat + 6}>
          <line x1={jx - ex * 90} y1={jy - ey * 90} x2={jx + ex * 90 * cut} y2={jy + ey * 90 * cut} stroke={ERR} strokeWidth={8} strokeDasharray="14 10" opacity={ease(f, tSnip + 8, 8)} />
        </WinG>
        {pts.map((p, i) => (
          <Coin key={i} x={p.x} y={p.y} r={p.r} {...faceOf(i)} glow={rowOn && f >= tTape && f < l4 && (i === 0 || i === 9) ? ease(f, tTape + 30, 10) : 0} />
        ))}
        <WinG to={tFlat}>
          {pts.map((_, i) => {
            const [x, y] = rp(i, 10, 960, 500, 155);
            return <Num key={i} x={x} y={y} n={i + 1} />;
          })}
        </WinG>
        <Scissors x={jx + ex * 100} y={jy + ey * 100} open={open} rot={252 + 180} o={sc} />
        {rowOn && Array.from({ length: 10 }, (_, i) => <Num key={i} x={rowPos(i, 10, 960, S2Y, S2STEP)[0]} y={S2Y + S2R + 42} n={i + 1} o={ease(f, tFlat + 40, 10)} />)}
        <WinG from={tTape} to={l4}>
          <path d={`M ${x1} ${S2Y - S2R - 6} C ${x1} 150, ${x10} 150, ${x10} ${S2Y - S2R - 6}`} fill="none" stroke={C.ink} strokeWidth={9} strokeLinecap="round" strokeDasharray={f < tTape + 30 ? '16 12' : undefined} />
          <Tape x={960} y={187} rot={0} len={140} o={ease(f, tTape + 26, 10)} />
        </WinG>
        <WinG from={tSix} to={l6}>
          <rect x={rowPos(2, 10, 960, S2Y, S2STEP)[0] - S2R - 8} y={S2Y - S2R - 12} width={5 * S2STEP + 2 * S2R + 16} height={2 * S2R + 24} rx={30} fill="none" stroke={VIO} strokeWidth={8} />
        </WinG>
        <WinG from={tDrop} to={l6}>
          <Strike x1={x1 - S2R} x2={x10 + S2R} y={S2Y} start={tDrop} />
        </WinG>
        <WinG from={wf(scene, 5, 'same answer')} to={l6}><CheckDot x={1100} y={508} r={34} start={wf(scene, 5, 'same answer')} /></WinG>
      </Sv>
      <Label x={rowPos(5, 10, 960, S2Y, S2STEP)[0] - S2STEP / 2} y={140} start={tSix} end={l6} center size={50} color={VIO}>row of 6</Label>
      <SumArcs a={8} b={9} c={10} start={wf(scene, 1, 'fifty five')} end={l2} />
      <EqSplit x={120} y={460} size={72} end={l2} parts={[['55', wf(scene, 1, 'fifty five')], ['+89', wf(scene, 1, 'eighty nine')], ['=144', wf(scene, 1, 'one hundred')]]} />
      <Label x={960} y={440} start={tTape + 30} end={l3} center size={50} color={VIO}>10 and 1 are neighbors again</Label>
      <Label x={960} y={440} start={wf(scene, 3, 'drop')} end={l4} center size={50} color={ERR}>both ends heads: drop</Label>
      <Label x={960} y={440} start={wf(scene, 4, 'twenty one')} end={l5} center size={50} color={VIO}>21 rows to drop</Label>
      <EqSplit x={120} y={460} size={72} end={l6} parts={[['144', tA - 6], ['-21', wf(scene, 5, 'minus')], ['=123', tB]]} lastColor={OK} />
      <Label x={1150} y={474} start={wf(scene, 5, 'same answer')} end={l6} size={52} color={OK}>Same answer!</Label>
      <Chip x={960} y={440} start={l6 + 6} center color={VIO} size={50}>know the straight-row count? cut and tape</Chip>
      <Chain boxes={boxes} start={l1 - 2} />
    </Bg>
  );
};

// ---------- traps ----------
const Traps: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const l = Array.from({ length: 9 }, (_, i) => at(scene, i, 0));
  const tShift = wf(scene, 6, 'one step');
  const dx = -170 * ease(f, tShift, 26);
  const t0 = wf(scene, 0, 'one hundred');
  const tNineSeven = wf(scene, 5, 'nine and seven');
  const tEight = wf(scene, 5, 'ten and eight');
  const boxes: Box[] = VALS.slice(0, 10).map((v, k): Box => {
    const n = k + 1;
    const b: Box = { n, val: v, fadeAt: n === 1 ? tShift : undefined };
    if (n === 10) return { ...b, ring: ERR, ringAt: t0, ringEnd: l[2], ring2: ERR, ring2At: tEight, ring2End: tNineSeven };
    if (n === 9) return { ...b, ring: ERR, ringAt: wf(scene, 2, 'eighty nine'), ringEnd: l[4], ring2: OK, ring2At: tNineSeven, ring2End: l[6] };
    if (n === 8) return { ...b, ring: ERR, ringAt: tEight, ringEnd: tNineSeven };
    if (n === 7) return { ...b, ring: VIO, ringAt: wf(scene, 3, 'thirty four'), ringEnd: l[4], ring2: OK, ring2At: tNineSeven, ring2End: l[6] };
    return b;
  });
  boxes.push({ n: 11, val: 233, valAt: wf(scene, 7, 'two hundred'), labelAt: tShift + 12, ring: ERR, ringAt: tShift + 14 });
  const ringC = { cx: 900, cy: 375, R: 130, r: 36 };
  const tFlip = wf(scene, 3, 'heads');
  const tToo = wf(scene, 4, 'too long');
  const tNeed = wf(scene, 5, 'we needed');
  const ring8 = Array.from({ length: 10 }, (_, i) => rp(i, 10, ringC.cx, ringC.cy, ringC.R));
  const hab = { cx: 1500, cy: 490, R: 200, r: 52 };
  const tapePos = rp(9.5, 10, hab.cx, hab.cy, hab.R);
  const arrowX1 = bx(10) + dx + BW / 2, arrowX2 = bx(11) + dx + BW / 2;
  const tArrow = wf(scene, 6, 'too far');
  return (
    <Bg>
      <ChoiceChip letter="C" tex="\dfrac{9}{64}" start={l[0] + 4} end={l[2]} />
      <ChoiceChip letter="A" tex="\dfrac{89}{1024}" start={l[2] + 4} end={l[4]} />
      <ChoiceChip letter="D" tex="\dfrac{199}{1024}" start={l[4] + 4} end={l[6]} />
      <ChoiceChip letter="E" tex="\dfrac{233}{1024}" start={l[6] + 4} end={l[8]} />
      <Chain boxes={boxes} dx={dx} end={l[8] - 4} />
      {/* L0 */}
      <EqSplit x={420} y={140} size={64} end={l[1]} parts={[['\\dfrac{144}{1024}', wf(scene, 0, 'is one hundred', 1)], ['=\\dfrac{9}{64}', wf(scene, 0, 'simplified')]]} />
      {/* L1: the straight row of ten, no joint */}
      <Sv>
        <WinG from={l[1]} to={l[2]}>
          <CoinRow cx={960} y={350} m={10} r={44} step={104} />
          <Num x={rowPos(0, 10, 960, 350, 104)[0]} y={428} n={1} />
          <Num x={rowPos(9, 10, 960, 350, 104)[0]} y={428} n={10} />
          <GapMark x1={rowPos(0, 10, 960, 350, 104)[0]} x2={rowPos(9, 10, 960, 350, 104)[0]} y={350 - 50} start={wf(scene, 1, 'forgets')} />
        </WinG>
        {/* L2-L3: coin 1 locked on tails, then heads */}
        <WinG from={l[2]} to={l[4]}>
          {ring8.map(([x, y], i) => (
            <Coin key={i} x={x} y={y} r={ringC.r} {...(i === 0 ? stage(f, [[wf(scene, 2, 'tails'), 'T'], [tFlip, 'H']]) : { face: '.' as Face, prev: '.' as Face })} />
          ))}
          <Lock x={ring8[0][0] + 44} y={ring8[0][1] - 40} o={ease(f, wf(scene, 2, 'tails'), 8) * (1 - ease(f, tFlip, 8))} />
        </WinG>
        {/* L4-L5: two rows one coin too long */}
        <WinG from={l[4]} to={l[6]}>
          <CoinRow cx={120 + 4.5 * 76 + 32} y={340} m={10} r={32} step={76} rings={f >= tToo ? { 9: AMB } : {}} />
          <CoinRow cx={120 + 3.5 * 76 + 32} y={420} m={8} r={32} step={76} rings={f >= tToo ? { 7: AMB } : {}} />
          <Strike x1={930} x2={1365} y={342} start={tNeed} />
        </WinG>
        {/* L6-L7: one step too far */}
        <WinG from={tArrow} to={l[7]}>
          <path d={`M ${arrowX1} ${BY - 12} C ${arrowX1} ${BY - 110}, ${arrowX2} ${BY - 110}, ${arrowX2} ${BY - 14}`} fill="none" stroke={ERR} strokeWidth={9} strokeLinecap="round" strokeDasharray="14 12" />
          <path d={`M ${arrowX2 - 16} ${BY - 34} L ${arrowX2} ${BY - 12} L ${arrowX2 + 16} ${BY - 34}`} fill="none" stroke={ERR} strokeWidth={9} strokeLinecap="round" strokeLinejoin="round" />
        </WinG>
        {/* L8: habit */}
        <WinG from={l[8]}>
          {Array.from({ length: 10 }, (_, i) => {
            const [x, y] = rp(i, 10, hab.cx, hab.cy, hab.R);
            return <Coin key={i} x={x} y={y} r={hab.r} face="." />;
          })}
          <Tape x={tapePos[0]} y={tapePos[1]} rot={-18} len={76} />
          {[0, 9].map((i) => {
            const [x, y] = rp(i, 10, hab.cx, hab.cy, hab.R + hab.r + 40);
            return <Num key={i} x={x} y={y} n={i + 1} />;
          })}
        </WinG>
      </Sv>
      <Label x={960} y={460} start={wf(scene, 1, 'forgets')} end={l[2]} center size={50} color={ERR}>no joint: 10 doesn&apos;t touch 1</Label>
      <Label x={1090} y={340} start={wf(scene, 2, 'only counted')} end={l[3]} size={52} color={VIO}>coin 1 = tails only</Label>
      <Label x={1090} y={340} start={wf(scene, 3, 'thirty four')} end={l[4]} size={52} color={VIO}>+ 34 more</Label>
      <Label x={940} y={350} start={tToo} end={l[5]} size={52} color={ERR}>one coin too long</Label>
      <Label x={940} y={300} start={wf(scene, 5, 'rows of ten')} end={l[6]} size={52} color={C.ink}>rows of 10 and 8</Label>
      <Label x={940} y={380} start={tNineSeven} end={l[6]} size={52} color={OK}>rows of 9 and 7</Label>
      <EqSplit x={120} y={470} size={64} end={l[6]} parts={[['144', wf(scene, 5, 'one hundred forty four')], ['+55', wf(scene, 5, 'fifty five')], ['=199', wf(scene, 5, 'fifty five', 0, 8)]]} />
      <EqSplit x={120} y={400} size={72} end={l[8] - 4} parts={[['89', wf(scene, 7, 'eighty nine')], ['+144', wf(scene, 7, 'one hundred forty four')], ['=233', wf(scene, 7, 'two hundred')]]} />
      <SumArcs a={9} b={10} c={11} start={wf(scene, 7, 'eighty nine')} end={l[8] - 4} dx={dx} />
      <Label x={120} y={490} start={wf(scene, 7, 'eleven')} end={l[8] - 4} size={52} color={VIO}>a straight row of 11</Label>
      <Card x={120} y={400} w={1000} start={l[8]} size={58}>On a circle, check where the two ends meet</Card>
    </Bg>
  );
};

// ---------- variant ----------
const Ring8: React.FC<{ cx: number; cy: number; R: number; r: number; numR: number; t0: number; o?: number }> = ({ cx, cy, R, r, numR, t0, o = 1 }) => {
  const f = useCurrentFrame();
  return (
    <g opacity={o}>
      {Array.from({ length: 8 }, (_, i) => {
        const [x, y] = rp(i, 8, cx, cy, R);
        const [nx, ny] = rp(i, 8, cx, cy, numR);
        return (
          <g key={i}>
            <Coin x={x} y={y} r={r} face="." />
            <Num x={nx} y={ny} n={i + 1} o={ease(f, t0 + i * 8, 8)} />
          </g>
        );
      })}
    </g>
  );
};
const VQ = 'Eight fair coins are placed around a circle, and all eight are flipped. What is the probability that no two neighboring coins are both heads?';
const Variant: SceneComponent = ({ scene }) => (
  <Bg>
    <Sv>
      <Ring8 cx={560} cy={500} R={250} r={62} numR={155} t0={at(scene, 0, 0.1)} />
    </Sv>
    <Chip x={1100} y={190} start={-5} color={VIO} size={84}>Your turn!</Chip>
    <Card x={1000} y={360} w={840} start={wf(scene, 0, 'eight fair')} size={50}>{VQ}</Card>
  </Bg>
);
const Try2: SceneComponent = ({ scene }) => (
  <Bg>
    <Sv>
      <Ring8 cx={620} cy={588} R={188} r={50} numR={108} t0={-20} />
    </Sv>
    <Card x={60} y={130} w={1800} start={-5} size={50}>{VQ}</Card>
    <Countdown scene={scene} seconds={5} x={1400} y={610} tick={TICK} />
  </Bg>
);

// ---------- variant answer ----------
const VCX = 330, VCY = 380, VR = 130, Vr = 36, VROW = 440, VSTEP = 82, VRX = 1000;
const VA: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const l1 = at(scene, 1, 0), l2 = at(scene, 2, 0), l3 = at(scene, 3, 0), l4 = at(scene, 4, 0), l6 = at(scene, 6, 0);
  const tCoin = wf(scene, 0, 'coin one');
  const tT = wf(scene, 1, 'tails');
  const tRowA = wf(scene, 1, 'straight row');
  const tH = wf(scene, 2, 'heads');
  const tF2 = wf(scene, 2, 'tails');
  const tRowB = wf(scene, 2, 'row of five');
  const tRowC = wf(scene, 4, 'cutting');
  const t5 = wf(scene, 5, 'both ends');
  const tFrac = wf(scene, 3, 'forty seven', 0, 0, 1);
  const end3 = lineEnd(scene, 3);
  const pos = (i: number): [number, number] => {
    let [x, y] = rp(i, 8, VCX, VCY, VR);
    const ring: [number, number] = [x, y];
    if (i >= 1 && i <= 7) {
      const [rx, ry] = rowPos(i - 1, 7, VRX, VROW, VSTEP);
      const p = ease(f, tRowA + i * 2, 26);
      x = lerp(x, rx, p);
      y = lerp(y, ry, p);
      const b = ease(f, l2, 14);
      x = lerp(x, ring[0], b);
      y = lerp(y, ring[1], b);
    }
    if (i >= 2 && i <= 6) {
      const [rx, ry] = rowPos(i - 2, 5, VRX, VROW, VSTEP);
      const p = ease(f, tRowB + i * 2, 26);
      x = lerp(x, rx, p);
      y = lerp(y, ry, p);
    }
    const [cx8, cy8] = rowPos(i, 8, VRX, VROW, VSTEP);
    const p3 = ease(f, tRowC + i * 2, 30);
    return [lerp(x, cx8, p3), lerp(y, cy8, p3)];
  };
  const face = (i: number): Fs => {
    if (i === 0) return stage(f, [[tT, 'T'], [tH, 'H'], [l4, '.'], [t5, 'H']]);
    if (i === 1) return stage(f, [[tF2, 'T'], [l4, '.'], [t5 + 8, 'T']]);
    if (i === 7) return stage(f, [[tF2 + 6, 'T'], [l4, '.'], [t5 + 4, 'H']]);
    if (i === 6) return stage(f, [[l4, '.'], [t5 + 12, 'T']]);
    return { face: '.', prev: '.' };
  };
  const boxes: Box[] = [2, 3, 5, 8, 13, 21, 34, 55].map((v, k): Box => {
    const n = k + 1;
    const b: Box = { n, val: v };
    if (n === 4) return { ...b, ring: AMB, ringAt: wf(scene, 5, 'eight ways') + 10 };
    if (n === 5) return { ...b, ring: VIO, ringAt: wf(scene, 2, 'thirteen'), ringEnd: l4 };
    if (n === 7) return { ...b, ring: VIO, ringAt: wf(scene, 1, 'thirty four'), ringEnd: l4 };
    if (n === 8) return { ...b, ring: VIO, ringAt: wf(scene, 4, 'fifty five') + 10 };
    return b;
  });
  const bx3 = rowPos(2, 8, VRX, VROW, VSTEP)[0];
  const num = (i: number, show: number): React.ReactNode => {
    const [x, y] = pos(i);
    return <Num key={i} x={x} y={y + Vr + 41} n={i + 1} o={show} />;
  };
  const showA = ease(f, tRowA + 30, 10) * (1 - ease(f, l2, 8));
  const showB = ease(f, tRowB + 30, 10) * (1 - ease(f, l4 - 6, 8));
  const showC = ease(f, tRowC + 40, 10);
  return (
    <Bg>
      <Chain boxes={boxes} start={l1} />
      <Sv>
        <WinG from={wf(scene, 5, 'middle four')} to={l6}>
          <rect x={bx3 - Vr - 8} y={VROW - Vr - 10} width={3 * VSTEP + 2 * Vr + 16} height={2 * Vr + 20} rx={26} fill="none" stroke={VIO} strokeWidth={8} />
        </WinG>
        {Array.from({ length: 8 }, (_, i) => {
          const [x, y] = pos(i);
          return <Coin key={i} x={x} y={y} r={Vr} {...face(i)} glow={i === 0 ? ease(f, tCoin, 10) * (1 - ease(f, tT, 10)) : 0} />;
        })}
        {[1, 2, 3, 4, 5, 6, 7].map((i) => num(i, showA))}
        {[2, 3, 4, 5, 6].map((i) => num(i + 0, showB))}
        {Array.from({ length: 8 }, (_, i) => num(i, showC))}
        <CheckDot x={1380} y={225} r={34} start={wf(scene, 6, 'it matches')} />
      </Sv>
      <EqSplit x={640} y={160} size={80} end={l3} parts={[['2^8', wf(scene, 0, 'two to the eighth')], ['=256', wf(scene, 0, 'two hundred')]]} />
      <EqSplit x={640} y={160} size={80} end={l4} parts={[['34', wf(scene, 3, 'thirty four')], ['+13', wf(scene, 3, 'plus thirteen')], ['=47', wf(scene, 3, 'forty seven')]]} />
      <EqSplit x={1560} y={150} center size={110} lastColor={OK} parts={[['\\dfrac{47}{256}', tFrac]]} />
      <Chime start={end3} />
      <Confetti x={1560} y={260} start={end3 - 2} seed={5} />
      <EqSplit x={640} y={160} size={80} parts={[['55', wf(scene, 6, 'fifty five')], ['-8', wf(scene, 6, 'minus')], ['=47', wf(scene, 6, 'forty seven')]]} lastColor={OK} end={INF} />
      <Label x={bx3 + 1.5 * VSTEP} y={312} start={wf(scene, 5, 'middle four')} end={l6} center size={50} color={VIO}>row of 4</Label>
    </Bg>
  );
};

// ---------- recap ----------
const Recap: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const tCases = wf(scene, 0, 'two cases');
  const tRows = wf(scene, 1, 'straight row');
  const tStep = wf(scene, 1, 'step by step');
  const g = ease(f, at(scene, 0, 0.15), 10);
  return (
    <Bg>
      <Sv>
        {Array.from({ length: 10 }, (_, i) => {
          const [x, y] = rp(i, 10, 420, 480, 200);
          return <Coin key={i} x={x} y={y} r={52} face="." glow={i === 0 ? g : 0} />;
        })}
        <WinG from={tRows}>
          <CoinRow cx={1560} y={232} m={9} r={24} step={56} />
          <CoinRow cx={1560} y={452} m={7} r={24} step={56} />
        </WinG>
        {Array.from({ length: 9 }, (_, k) => {
          const o = ease(f, tStep + k * 8, 8);
          const x = 830 + k * 108;
          return (
            <g key={k} opacity={o}>
              <rect x={x} y={640} width={96} height={110} rx={18} fill={C.card} stroke={VIO} strokeWidth={4} />
              <text x={x + 48} y={715} textAnchor="middle" fontSize={56} fontWeight={900} fill={C.ink}>{VALS[k]}</text>
            </g>
          );
        })}
      </Sv>
      <Chip x={830} y={190} start={tCases} color="#6b7385" size={52}>coin 1 = tails</Chip>
      <Chip x={830} y={410} start={tCases + 12} color={AMB} size={52}>coin 1 = heads</Chip>
      <Label x={1560} y={284} start={tRows} center size={48} color={VIO}>row of 9</Label>
      <Label x={1560} y={504} start={tRows + 8} center size={48} color={VIO}>row of 7</Label>
      <SignOff start={at(scene, 2, 0.1)} text="Keep that pencil moving!" />
    </Bg>
  );
};

const SCENES: Record<string, SceneComponent> = {
  intro: Intro,
  question: Question,
  asked: Asked,
  try1: Try1,
  'sol1-cases': Cases,
  'sol1-row': RowScene,
  'sol1-build': BuildScene,
  'sol1-finish': Finish,
  sol2: Sol2,
  traps: Traps,
  variant: Variant,
  try2: Try2,
  'variant-answer': VA,
  recap: Recap,
};

export const Video: React.FC<{ timeline: Timeline | null }> = ({ timeline }) => (timeline ? <Explainer timeline={timeline} scenes={SCENES} badge="AMC 10-style · Level 4" /> : null);

// ---------- thumbnail: the big ring, a few coins landed, two neighbours still spinning ----------
const THUMB = 'HTHTTH??TT';
export const Thumb: React.FC = () => (
  <ThumbFrame chip="AMC 10 Practice" lines={[<span key="a">Mind the</span>, <span key="b"><span style={{ color: ERR }}>Neighbors</span></span>]}>
    <svg viewBox="0 0 680 600" style={{ width: '100%', height: '100%' }}>
      {Array.from({ length: 10 }, (_, i) => {
        const [x, y] = rp(i, 10, 340, 300, 215);
        const c = THUMB[i];
        return <Coin key={i} x={x} y={y} r={58} face={c === '?' ? '.' : (c as Face)} q={c === '?'} ring={c === '?' ? ERR : undefined} />;
      })}
    </svg>
  </ThumbFrame>
);
