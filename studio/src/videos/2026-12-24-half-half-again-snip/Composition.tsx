import { Audio, Sequence, staticFile, useCurrentFrame } from 'remotion';
import { ease, fadeUp, pop } from '../../lib/anim';
import { Explainer, at, type Scene, type SceneComponent, type Timeline } from '../../lib/Explainer';
import { Countdown } from '../../lib/PauseCard';
import { SignOff } from '../../lib/Brand';
import { Tex } from '../../lib/Tex';
import { Confetti } from '../../lib/ui';
import { C } from '../../lib/theme';
import { ThumbFrame } from '../../lib/Thumb';
import { MAIN, MAIN_CUT, MAIN_DOTS, ONE, THREE, VAR, VAR_CUT, VAR_DOTS, pose, type Chain } from './fold';
import WORDS from './words.json';

export const SLUG = '2026-12-24-half-half-again-snip';
const CHIME = staticFile(`${SLUG}/sfx/fs-541985.mp3`); // Freesound CC0, see sfx/FREESOUND-CREDITS.md
const TICK = staticFile(`${SLUG}/sfx/fs-668355.mp3`);

const T = String.raw;
const INF = 1e9;
const TEAL = C.primary;
const OK = C.green;
const VIO = C.violet;
const AMB = C.amber;
const RED = C.red;
const INK = C.ink;
const PAPER = '#fffaf0';
const BLUE = C.blue;

type Words = Record<string, [string, number][]>;
const WS = (s: Scene, i: number) => (WORDS as unknown as Words)[`${s.id}:${i}`];
/** Scene-relative frame of a spoken phrase in line i (word timing from whisper alignment, words.json). */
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

// ---------- building blocks (HTML) ----------
type Part = [string | React.ReactNode, number];
/** Several parts on one baseline, each fading in at its own frame. Strings are KaTeX. */
const EqSplit: React.FC<{ x: number; y: number; parts: Part[]; size?: number; center?: boolean; color?: string; lastColor?: string; end?: number }> = ({
  x, y, parts, size = 64, center = false, color = INK, lastColor, end = INF,
}) => {
  const f = useCurrentFrame();
  if (f < parts[0][1] || f >= end) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, whiteSpace: 'nowrap', display: 'flex', gap: 14, alignItems: 'center', transform: `translateX(${center ? '-50%' : '0'})`, opacity: 1 - ease(f, end - 7, 7) }}>
      {parts.map(([t, s], i) => (
        <span key={i} style={{ display: 'inline-block', opacity: ease(f, s, 8), transform: `translateY(${(1 - ease(f, s, 10)) * 14}px)`, fontSize: size * 0.78, fontWeight: 800, color: i === parts.length - 1 && lastColor ? lastColor : color }}>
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

const Label: React.FC<{ x: number; y: number; start: number; end?: number; size?: number; color?: string; weight?: number; center?: boolean; w?: number; children: React.ReactNode }> = ({
  x, y, start, end = INF, size = 52, color = INK, weight = 800, center = true, w, children,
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
  return <div style={{ position: 'absolute', left: x, top: y, width: w * ease(f, start, 12), height: 10, borderRadius: 5, background: RED, opacity: 1 - ease(f, end - 7, 7), transform: 'rotate(-2deg)', transformOrigin: '0 50%' }} />;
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

const Chime: React.FC<{ start: number }> = ({ start }) => (
  <Sequence from={start} durationInFrames={60} layout="none">
    <Audio src={CHIME} volume={0.3} />
  </Sequence>
);

// ---------- question card and choices ----------
/** Highlight sweep with one constant weight, so the text never reflows (lib Mark changes weight). */
const Mark: React.FC<{ on: number; children: React.ReactNode }> = ({ on, children }) => (
  <span style={{ backgroundImage: `linear-gradient(${C.primarySoft}, ${C.primarySoft})`, backgroundSize: `${ease(useCurrentFrame(), on, 18) * 100}% 100%`, backgroundRepeat: 'no-repeat', borderRadius: 8, boxDecorationBreak: 'clone', WebkitBoxDecorationBreak: 'clone' }}>{children}</span>
);
const mk = (on: number, children: React.ReactNode) => (on >= INF ? <span>{children}</span> : <Mark on={on}>{children}</Mark>);
const QCard: React.FC<{ x?: number; y?: number; w: number; sz: number; m1?: number; m2?: number; m3?: number; m4?: number }> = ({ x = 60, y = 130, w, sz, m1 = INF, m2 = INF, m3 = INF, m4 = INF }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, boxSizing: 'border-box', background: C.card, borderRadius: 28, padding: '14px 40px', boxShadow: '0 6px 24px rgba(30,40,80,0.08)', fontSize: sz, fontWeight: 700, lineHeight: 1.36, ...fadeUp(f, 0, 8) }}>
      A long strip of paper is {mk(m1, 'folded in half')}, and then {mk(m2, 'folded in half again')}. Then {mk(m3, 'one straight cut')} is made across the folded strip, {mk(m4, 'through all the layers')}. How many pieces are there after unfolding?
    </div>
  );
};
const CHOICES = ['4', '5', '6', '8', '9'];
const LET = ['A', 'B', 'C', 'D', 'E'];
const ChoiceRow: React.FC<{ x: number; y: number; size: number; pulses?: number[]; greenAt?: number; start?: number; end?: number }> = ({ x, y, size, pulses = [], greenAt = INF, start = 0, end = INF }) => {
  const f = useCurrentFrame();
  if (f >= end) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, display: 'flex', gap: 22, opacity: 1 - ease(f, end - 7, 7), ...fadeUp(f, start, 8) }}>
      {CHOICES.map((c, i) => {
        const p = pulses[i] === undefined ? 0 : Math.sin(Math.PI * Math.min(1, Math.max(0, (f - pulses[i]) / 26)));
        const green = i === 1 && f >= greenAt;
        const gp = green ? pop(f, greenAt) : 1;
        return (
          <div key={i} style={{ position: 'relative', whiteSpace: 'nowrap', background: green ? OK : C.card, color: green ? '#fff' : INK, border: `4px solid ${green ? OK : p > 0.05 ? VIO : 'transparent'}`, borderRadius: 18, padding: '8px 26px', fontSize: size, fontWeight: 800, boxShadow: '0 4px 14px rgba(30,40,80,0.08)', transform: `scale(${(1 + 0.1 * p) * Math.min(1.12, gp)})` }}>
            <span style={{ color: green ? '#fff' : VIO }}>{LET[i]}</span> {c}{green ? ' ✓' : ''}
          </div>
        );
      })}
    </div>
  );
};

// ---------- SVG pieces ----------
const Svg: React.FC<{ children: React.ReactNode; o?: number }> = ({ children, o = 1 }) => (
  <svg width={1920} height={1080} viewBox="0 0 1920 1080" style={{ position: 'absolute', left: 0, top: 0, opacity: o }}>{children}</svg>
);
const vis = (f: number, a: number, b = INF) => ease(f, a, 8) * (1 - ease(f, b - 7, 7));

/** Scissors pointing down: pivot at (x, y), handles above, tips 64·k below. */
const Scissors: React.FC<{ x: number; y: number; k?: number; open?: number; o?: number }> = ({ x, y, k = 1, open = 14, o = 1 }) => (
  <g transform={`translate(${x},${y}) scale(${k})`} opacity={o} fill="none" stroke={INK} strokeWidth={7} strokeLinecap="round">
    <g transform={`rotate(${open})`}><line x1={0} y1={-62} x2={0} y2={66} /><circle cx={0} cy={-80} r={17} /></g>
    <g transform={`rotate(${-open})`}><line x1={0} y1={-62} x2={0} y2={66} /><circle cx={0} cy={-80} r={17} /></g>
    <circle r={7} fill={INK} stroke="none" />
  </g>
);
/** Dashed cut line (screen coords) that grows downward from `start`, with scissors riding its end until `end`. */
const CutLine: React.FC<{ x: number; y1: number; y2: number; start: number; dur?: number; end?: number; k?: number; scissors?: boolean }> = ({ x, y1, y2, start, dur = 36, end = INF, k = 1, scissors = true }) => {
  const f = useCurrentFrame();
  if (f < start) return null;
  const p = ease(f, start, dur);
  const ye = y1 + (y2 - y1) * p;
  const o = 1 - ease(f, end - 7, 7);
  const snip = p < 1 ? 8 + 8 * Math.sin(f * 0.9) : 14;
  return (
    <Svg o={o}>
      <line x1={x} y1={y1} x2={x} y2={ye} stroke={INK} strokeWidth={6} strokeDasharray="14 10" strokeLinecap="round" />
      {scissors && <Scissors x={x} y={ye - 66 * k} k={k} open={snip} o={p < 1 ? 1 : 1 - ease(f, start + dur + 6, 10)} />}
    </Svg>
  );
};

const FoldBlock: React.FC<{ x: number; y: number; w: number; h: number; o?: number }> = ({ x, y, w, h, o = 1 }) => (
  <rect x={x} y={y} width={w} height={h} rx={10} fill={PAPER} stroke={INK} strokeWidth={5} opacity={o} />
);

// ---------- front view: a flat strip folded in half once per `ts` entry (a solid block, no layer lines) ----------
/** The packet stays centred on `cx`; `s` scales the 1500 x 90 strip. */
const FoldFront: React.FC<{ cx: number; y: number; s: number; ts?: number[]; dur?: number; start?: number; end?: number }> = ({ cx, y, s, ts = [], dur = 24, start = 0, end = INF }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  let W = 1500, mid = 750, p = 0;
  for (const t of ts) {
    p = ease(f, t, dur);
    mid -= (W / 4) * p;
    if (p < 1) break;
    W /= 2;
  }
  const turning = p > 0 && p < 1;
  const R = (w: number) => <rect x={0} y={0} width={w} height={90} rx={8} fill={PAPER} stroke={INK} strokeWidth={4} vectorEffect="non-scaling-stroke" />;
  return (
    <Svg o={(start > 0 ? ease(f, start, 8) : 1) * (1 - ease(f, end - 7, 7))}>
      <g transform={`translate(${cx - mid * s},${y}) scale(${s})`}>
        {R(turning ? W / 2 : W)}
        {turning && <g transform={`translate(${W / 2},0) scale(${Math.cos(Math.PI * p)},1)`}>{R(W / 2)}</g>}
      </g>
    </Svg>
  );
};
/** Screen x of the cut across a centred packet of `w` px: 0.3 of its length from the left. */
const cutAt = (cx: number, w: number) => cx - 0.2 * w;

// ---------- side-view stack ----------
const LCOL = [TEAL, VIO, AMB, BLUE];
const LTINT = ['rgba(12,194,129,0.24)', 'rgba(123,97,255,0.22)', 'rgba(245,159,10,0.26)', 'rgba(60,131,246,0.22)'];
type Dots = typeof MAIN_DOTS;
/** `red`: every layer breaks into two bits at the cut and lets go of its bends; `hold`: the bends come back, green, and the bits get their colours again. */
const SideStack: React.FC<{ ch: Chain; prog: number[]; tx?: number; ty: number; s?: number; colorAt?: number; dotU?: Dots; dotAt?: (k: number) => number; o?: number; bulge?: number; red?: number; hold?: number }> = ({
  ch, prog, tx = 0, ty, s = 1, colorAt = -INF, dotU = [], dotAt = () => INF, o = 1, bulge = 1, red = INF, hold = INF,
}) => {
  const f = useCurrentFrame();
  const segs = pose(ch, prog);
  const n = segs.length;
  const col = (i: number) => (n === 1 ? TEAL : LCOL[Math.floor((i * 4) / n)]);
  const split = ease(f, red, 14);
  const isRed = split * (1 - ease(f, hold, 12));
  const grey = 1 - ease(f, colorAt, 10);
  return (
    <Svg o={o}>
      <g transform={`translate(${tx},${ty}) scale(${s})`} fill="none" strokeLinecap="round">
        {segs.slice(0, -1).map((a, i) => {
          const b = segs[i + 1];
          const len = Math.hypot(a.x2 - a.x1, a.y2 - a.y1) || 1;
          const d = Math.hypot(b.x1 - a.x2, b.y1 - a.y2) * (2 / 3) * bulge;
          const ux = ((a.x2 - a.x1) / len) * d, uy = ((a.y2 - a.y1) / len) * d;
          const held = f >= hold;
          return <path key={i} d={`M ${a.x2} ${a.y2} C ${a.x2 + ux} ${a.y2 + uy} ${b.x1 + ux} ${b.y1 + uy} ${b.x1} ${b.y1}`} stroke={held ? OK : '#555'} strokeWidth={held ? 10 : 6} opacity={held ? ease(f, hold, 8) : 1 - split} />;
        })}
        {segs.map((a, i) => {
          const d = red < INF ? dotU.find((q) => q.i === i) : undefined;
          const bits: [number, number, number, number][] = [];
          if (d) {
            const mx = a.x1 + d.u * (a.x2 - a.x1), my = a.y1 + d.u * (a.y2 - a.y1);
            const len = Math.hypot(a.x2 - a.x1, a.y2 - a.y1) || 1;
            const gx = (13 * split * (a.x2 - a.x1)) / len, gy = (13 * split * (a.y2 - a.y1)) / len;
            bits.push([a.x1, a.y1, mx - gx, my - gy], [mx + gx, my + gy, a.x2, a.y2]);
          } else bits.push([a.x1, a.y1, a.x2, a.y2]);
          return bits.map(([x1, y1, x2, y2], j) => (
            <g key={`${i}-${j}`} strokeWidth={12}>
              <line x1={x1} y1={y1} x2={x2} y2={y2} stroke={col(i)} />
              {grey > 0 && <line x1={x1} y1={y1} x2={x2} y2={y2} stroke="#8d9ab3" opacity={grey} />}
              {isRed > 0 && <line x1={x1} y1={y1} x2={x2} y2={y2} stroke={RED} opacity={isRed} />}
            </g>
          ));
        })}
        {red === INF && dotU.map((d, k) => {
          if (f < dotAt(k)) return null;
          const a = segs[d.i];
          return <circle key={`d${k}`} cx={a.x1 + d.u * (a.x2 - a.x1)} cy={a.y1 + d.u * (a.y2 - a.y1)} r={10} fill={INK} stroke="#fff" strokeWidth={3} opacity={Math.min(1, pop(f, dotAt(k)))} />;
        })}
      </g>
    </Svg>
  );
};
/** Camera on the folded main packet: z = 0 leaves the strip where it is, z = 1 doubles it and centres the packet on `c`. */
const zoom = (z: number, c: number) => ({ s: 1 + z, tx: z * (c - 795) });

// ---------- open strip (front view): x 210..1710, y 430..520 ----------
const StripView: React.FC<{ s?: number; ox?: number; oy?: number; o?: number; children: React.ReactNode }> = ({ s = 1, ox = 210, oy = 430, o = 1, children }) => (
  <Svg o={o}>
    <g transform={`translate(${ox - 210 * s},${oy - 430 * s}) scale(${s})`}>{children}</g>
  </Svg>
);
const Base: React.FC = () => <rect x={210} y={430} width={1500} height={90} rx={10} fill={PAPER} stroke={INK} strokeWidth={4} vectorEffect="non-scaling-stroke" />;
const Panel: React.FC<{ i: number; n: number; start: number; end?: number }> = ({ i, n, start, end = INF }) => {
  const f = useCurrentFrame();
  if (f < start) return null;
  const w = 1500 / n;
  return <rect x={210 + i * w} y={430} width={w} height={90} fill={LTINT[Math.floor((i * 4) / n)]} opacity={ease(f, start, 8) * (1 - ease(f, end - 7, 7))} />;
};
const Tick: React.FC<{ x: number; start: number; end?: number; drop?: boolean; w?: number; dimAt?: number }> = ({ x, start, end = INF, drop = false, w = 6, dimAt = INF }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  const p = ease(f, start, 10);
  const dy = drop ? (1 - p) * 40 : 0;
  return <line x1={x} x2={x} y1={416 - dy} y2={534 - dy} stroke={INK} strokeWidth={w} strokeLinecap="round" opacity={p * (1 - 0.65 * ease(f, dimAt, 10))} />;
};
const Crease: React.FC<{ x: number; color: string; start: number; pulse?: number }> = ({ x, color, start, pulse = INF }) => {
  const f = useCurrentFrame();
  if (f < start) return null;
  const pl = Math.sin(Math.PI * Math.min(1, Math.max(0, (f - pulse) / 26)));
  return <line x1={x} x2={x} y1={405} y2={545} stroke={color} strokeWidth={8 + 10 * pl} strokeDasharray="16 10" opacity={ease(f, start, 8)} />;
};
const PNum: React.FC<{ x: number; n: number; start: number; end?: number; color?: string }> = ({ x, n, start, end = INF, color = INK }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  return <text x={x} y={392} textAnchor="middle" fontSize={56} fontWeight={900} fill={color} opacity={ease(f, start, 8) * (1 - ease(f, end - 7, 7))} fontFamily="inherit">{n}</text>;
};
const panelMid = (i: number) => 210 + (i + 0.5) * 375;
const MARKS4 = MAIN_DOTS.map((d) => d.x).sort((a, b) => a - b); // 322.5, 847.5, 1072.5, 1597.5
const MARKS16 = VAR_DOTS.map((d) => d.x).sort((a, b) => a - b);
const EDGES = [210, ...MARKS4, 1710];
const PIECES = EDGES.slice(1).map((b, i): [number, number] => [EDGES[i], b]);
const PIECE_COL = [AMB, TEAL, VIO, BLUE, AMB];
const SEP = 18; // px between neighbouring pieces once they drift apart
const pieceMid = (i: number) => (PIECES[i][0] + PIECES[i][1]) / 2 + (i - 2) * SEP;
/** The five pieces of the open strip; `sep` = frame they start to drift apart. */
const Pieces: React.FC<{ sep: number; endsAt?: number; midAt?: number; end?: number }> = ({ sep, endsAt = INF, midAt = INF, end = INF }) => {
  const f = useCurrentFrame();
  if (f < sep || f >= end) return null;
  const g = ease(f, sep, 18);
  return (
    <g opacity={1 - ease(f, end - 7, 7)}>
      {PIECES.map(([a, b], i) => {
        const isEnd = i === 0 || i === 4;
        const glow = ease(f, isEnd ? endsAt : midAt, 10);
        const hi = isEnd ? AMB : OK;
        const r = { x: a + (i - 2) * SEP * g + 3, y: 430, width: b - a - 6, height: 90, rx: 8 };
        return (
          <g key={i}>
            <rect {...r} fill={PAPER} stroke={INK} strokeWidth={4} vectorEffect="non-scaling-stroke" />
            <rect {...r} fill={PIECE_COL[i]} opacity={0.4 * g * (1 - glow)} />
            <rect {...r} fill={hi} fillOpacity={0.5} stroke={hi} strokeWidth={8} opacity={glow} />
          </g>
        );
      })}
    </g>
  );
};
const Bracket: React.FC<{ x0: number; x1: number; start: number }> = ({ x0, x1, start }) => {
  const f = useCurrentFrame();
  if (f < start) return null;
  return <path d={`M ${x0 + 8} 552 v 18 H ${x1 - 8} v -18`} fill="none" stroke={OK} strokeWidth={8} strokeLinecap="round" opacity={ease(f, start, 10)} />;
};

// ---------- misc icons ----------
/** A plain ribbon cut at `fracs` (left to right), each at its own frame; the pieces drift apart as the cuts happen. */
const Ribbon: React.FC<{ x: number; y: number; w: number; start: number; end: number; fracs: number[]; ats: number[] }> = ({ x, y, w, start, end, fracs, ats }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  const edges = [0, ...fracs, 1];
  let shift = 0;
  return (
    <Svg o={ease(f, start, 10) * (1 - ease(f, end - 7, 7))}>
      {edges.slice(0, -1).map((e0, i) => {
        if (i > 0) shift += 30 * ease(f, ats[i - 1], 12);
        return <rect key={i} x={x + e0 * w + shift} y={y} width={(edges[i + 1] - e0) * w + (i < fracs.length && f < ats[i] ? 1 : 0)} height={54} fill={TEAL} />;
      })}
    </Svg>
  );
};
const Magnifier: React.FC<{ x: number; y: number; start: number; end: number }> = ({ x, y, start, end }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  const k = ease(f, start, 12) * (1 - ease(f, end - 8, 8));
  return (
    <Svg o={k}>
      <g transform={`translate(${x + 40 * Math.sin((f - start) / 14)},${y})`} fill="rgba(255,255,255,0.35)" stroke={INK} strokeWidth={10} strokeLinecap="round">
        <circle r={86} />
        <line x1={62} y1={62} x2={138} y2={138} />
      </g>
    </Svg>
  );
};
const Arrow: React.FC<{ x1: number; x2: number; y: number }> = ({ x1, x2, y }) => (
  <g stroke={VIO} strokeWidth={12} strokeLinecap="round" fill="none">
    <line x1={x1} y1={y} x2={x2} y2={y} />
    <path d={`M ${x2 - 26} ${y - 24} L ${x2} ${y} L ${x2 - 26} ${y + 24}`} />
  </g>
);
/** Still picture of the cut: dashed line with open scissors above it. */
const StillCut: React.FC<{ x: number; y1: number; y2: number; k?: number }> = ({ x, y1, y2, k = 0.7 }) => (
  <g>
    <line x1={x} y1={y1} x2={x} y2={y2} stroke={INK} strokeWidth={6} strokeDasharray="14 10" strokeLinecap="round" />
    <Scissors x={x} y={y1 - 66 * k} k={k} />
  </g>
);

// ---------- scenes ----------
const Intro: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const snip = wf(scene, 0, 'snips');
  const what = wf(scene, 0, 'what', 0, -4);
  return (
    <>
      <FoldFront cx={960} y={470} s={1} ts={[wf(scene, 0, 'folds'), wf(scene, 0, 'folds', 0, 30)]} />
      {f < snip && <Svg><Scissors x={cutAt(960, 375)} y={350} k={1.1} open={11 + 5 * Math.sin(f / 7)} /></Svg>}
      <CutLine x={cutAt(960, 375)} y1={423} y2={600} start={snip} dur={30} k={1.1} />
      <Chip x={1010} y={280} start={0} color={TEAL} soft size={56}>Milo</Chip>
      <Chip x={960} y={660} center start={what} color={VIO} size={68}>What falls out?</Chip>
    </>
  );
};

const Question: SceneComponent = ({ scene }) => {
  const pulses = ['four', 'five', 'six', 'eight', 'nine'].map((w) => wf(scene, 3, w));
  const cx = cutAt(960, 375);
  return (
    <>
      <QCard w={1800} sz={52} y={130} m1={wf(scene, 1, 'folded in half')} m2={wf(scene, 1, 'folded in half again')} m3={wf(scene, 2, 'one straight')} m4={wf(scene, 2, 'through all')} />
      <ChoiceRow x={60} y={420} size={56} pulses={pulses} />
      <FoldFront cx={960} y={670} s={1} ts={[wf(scene, 1, 'folded'), wf(scene, 1, 'folded', 0, 0, 1)]} />
      <CutLine x={cx} y1={630} y2={800} start={wf(scene, 2, 'cut', 0, 4)} dur={44} k={0.9} />
    </>
  );
};

const Note: React.FC<{ y: number; start: number; color?: string; children: React.ReactNode }> = ({ y, start, color = TEAL, children }) => {
  const f = useCurrentFrame();
  if (f < start) return null;
  return (
    <div style={{ position: 'absolute', left: 960, top: y, width: 900, boxSizing: 'border-box', background: '#fff', borderLeft: `10px solid ${color}`, borderRadius: 20, padding: '12px 30px', fontSize: 48, fontWeight: 800, lineHeight: 1.2, whiteSpace: 'nowrap', boxShadow: '0 4px 14px rgba(30,40,80,0.08)', ...fadeUp(f, start, 10) }}>
      {children}
    </div>
  );
};
const Asked: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L2 = at(scene, 1);
  const goal = wf(scene, 1, 'open', 0, -4);
  const CX = 490, FY = 620, S = 0.5;
  return (
    <>
      <QCard w={1800} sz={48} y={120} />
      <ChoiceRow x={60} y={385} size={48} />
      <FoldFront cx={CX} y={FY} s={S} ts={[wf(scene, 0, 'folds'), wf(scene, 0, 'folds', 0, 28)]} end={goal + 7} />
      <CutLine x={cutAt(CX, 375 * S)} y1={FY - 25} y2={FY + 45 + 35} start={wf(scene, 0, 'straight', 0, -4)} dur={30} end={goal + 7} k={0.7} />
      {f >= goal && (
        <Svg o={ease(f, goal, 10)}>
          <FoldBlock x={CX - 750 * S} y={FY - 5} w={1500 * S} h={90 * S + 10} />
        </Svg>
      )}
      <Label x={CX} y={FY + 70} start={goal + 6} size={60} weight={900} color={VIO}>? pieces</Label>
      <Note y={520} start={wf(scene, 0, 'make', 0, -6)}>Both folds make the strip shorter</Note>
      <Note y={620} start={wf(scene, 0, 'cut runs', 0, -6)}>Cut: straight, from edge to edge</Note>
      <Note y={720} start={L2} color={VIO}>Goal: open it flat, count the pieces</Note>
    </>
  );
};

const Pause: SceneComponent = ({ scene }) => (
  <>
    <QCard w={1240} sz={48} y={120} />
    <ChoiceRow x={60} y={530} size={48} />
    <FoldFront cx={360} y={740} s={0.4} />
    <Svg>
      <Arrow x1={700} x2={780} y={758} />
      <FoldBlock x={840} y={740} w={150} h={36} />
      <StillCut x={cutAt(915, 150)} y1={722} y2={800} k={0.45} />
    </Svg>
    <Countdown scene={scene} seconds={5} x={1600} y={590} tick={TICK} />
  </>
);

// ----- solution 1: layers -----
const SY = 700; // y of the bottom layer in side view
const Counter: React.FC<{ x: number; y: number; vals: [number, string][] }> = ({ x, y, vals }) => {
  const f = useCurrentFrame();
  const cur = vals.filter(([s]) => f >= s).pop();
  return cur ? <Chip x={x} y={y} start={vals[0][0]} color={VIO} soft size={60}>layers: {cur[1]}</Chip> : null;
};

const Layers: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const p1 = ease(f, wf(scene, 1, 'lays', 0, -4), 44);
  const p2 = ease(f, wf(scene, 2, 'fold'), 36);
  const z = zoom(ease(f, wf(scene, 2, 'stack', 0, 4), 24), 700);
  const dotStart = wf(scene, 3, 'four');
  const cutX = MAIN_CUT * z.s + z.tx;
  return (
    <>
      <SideStack ch={MAIN} prog={[p1, p2]} ty={SY} {...z} colorAt={at(scene, 1)} dotU={MAIN_DOTS} dotAt={(k) => dotStart + k * 7} />
      <EqSplit x={1230} y={200} size={76} parts={[[T`2`, wf(scene, 2, 'two', 0, 0, 1)], [T`\times`, wf(scene, 2, 'times')], [T`2`, wf(scene, 2, 'two', 0, 0, 2)], [T`= 4`, wf(scene, 2, 'four')]]} lastColor={TEAL} />
      <Counter x={1230} y={320} vals={[[10, '1'], [wf(scene, 1, 'two layers'), '2'], [wf(scene, 2, 'four'), '4']]} />
      <CutLine x={cutX} y1={SY - 200} y2={SY + 40} start={wf(scene, 3, 'one snip', 0, -2)} dur={40} k={1} />
      <Label x={cutX} y={SY + 52} start={wf(scene, 3, 'one snip')} size={52}>one snip</Label>
    </>
  );
};

const Marks: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L2 = at(scene, 1), L3 = at(scene, 2), L5 = at(scene, 4);
  const w = (i: number, p: string, sk = 0, off = 0, nth = 0) => wf(scene, i, p, sk, off, nth);
  const u = w(0, 'unfold');
  const z = zoom(1 - ease(f, u, 18), 700);
  const flat = u + 80; // both folds open again
  const ty = SY - (SY - 475) * ease(f, flat, 22);
  const front = ease(f, flat + 24, 10);
  const lit = (k: number) => w(1, 'four', 0, k * 13, 1);
  const extra = w(3, 'extra');
  return (
    <>
      <ChoiceRow x={190} y={170} size={56} greenAt={L5 + 6} />
      {f < flat + 36 && <SideStack ch={MAIN} prog={[1 - ease(f, u + 48, 32), 1 - ease(f, u + 18, 28)]} ty={ty} {...z} dotU={MAIN_DOTS} dotAt={() => -30} o={1 - front} />}
      <StripView o={front}>
        {f < L5 + 2 && <Base />}
        {[0, 1, 2, 3].map((i) => <Panel key={i} i={i} n={4} start={lit(i)} end={L3} />)}
        <Pieces sep={L5 + 2} endsAt={w(5, 'two end')} midAt={w(5, 'three pieces')} />
        {MARKS4.map((x) => <Tick key={x} x={x} start={0} end={L5 + 2} />)}
        {[0, 1, 2, 3].map((i) => <PNum key={i} x={panelMid(i)} n={i + 1} start={lit(i) + 4} end={L3} />)}
        {[0, 1, 2, 3, 4].map((i) => <PNum key={`p${i}`} x={pieceMid(i)} n={i + 1} start={w(5, 'count', 0, 4 + i * 8)} color={VIO} />)}
      </StripView>
      <Label x={960} y={580} start={w(0, 'four')} end={L3} size={64} weight={900}>4 cut marks</Label>
      <Label x={960} y={680} start={w(1, 'one mark', 0, -4)} end={L3} size={56} color={C.muted}>one mark in each part</Label>
      <Ribbon x={630} y={575} w={600} start={L3} end={L5} fracs={[1 / 3, 2 / 3]} ats={[extra, w(2, 'one snip', 0, 4)]} />
      <EqSplit x={960} y={645} center size={68} end={L5} parts={[[T`1 \text{ cut} \to`, w(2, 'one snip')], [T`2 \text{ pieces}`, w(2, 'two pieces')]]} />
      <EqSplit x={960} y={745} center size={68} end={w(3, 'four cuts', 0, 4)} parts={[[T`{+1} \text{ cut} \to`, extra], [T`{+1} \text{ piece}`, w(3, 'one more', 0, -8)]]} />
      <EqSplit x={960} y={740} center size={76} end={L5} parts={[[T`4 \text{ cuts} \to`, w(3, 'four cuts')], [T`4`, w(3, 'four', 0, 0, 1)], [T`+ 1`, w(3, 'plus')]]} />
      <EqSplit x={960} y={710} center size={92} parts={[[T`4 + 1 =`, L5], [T`5`, L5 + 6]]} lastColor={OK} />
      <Label x={250} y={560} start={w(5, 'two end')} size={56} color="#c27c00" weight={900}>2 ends</Label>
      <Label x={960} y={560} start={w(5, 'three pieces')} size={56} color={OK} weight={900}>3 in between</Label>
      <Chime start={lineEnd(scene, 4)} />
    </>
  );
};

// ----- solution 2: creases -----
const MIDS = PIECES.slice(1, 4);
const Sol2: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L = (i: number) => at(scene, i);
  const w = (i: number, p: string, sk = 0, off = 0, nth = 0) => wf(scene, i, p, sk, off, nth);
  const lit = (k: number) => w(3, 'four', 0, k * 9);
  const second = w(2, 'two more');
  const parts = w(3, 'four', 0, -6); // the crease sum gives way to the parts
  const pick = w(6, 'when', 0, -6, 1);
  return (
    <>
      <StripView>
        <Base />
        {[0, 1, 2, 3].map((i) => <Panel key={i} i={i} n={4} start={lit(i)} end={w(4, 'every')} />)}
        {MIDS.map(([a, b], i) => <MidPulse key={i} a={a} b={b} start={w(4, 'every', 0, i * 6)} />)}
        <EndGlow start={w(5, 'two end')} />
        {[585, 1335].map((x) => <Crease key={x} x={x} color={TEAL} start={second} pulse={w(4, 'holds')} />)}
        <Crease x={960} color={VIO} start={w(1, 'one crease')} pulse={w(4, 'one crease')} />
        {[0, 1, 2, 3].map((i) => <PNum key={i} x={panelMid(i)} n={i + 1} start={lit(i) + 4} end={L(4)} />)}
        {MARKS4.map((x, i) => <Tick key={x} x={x} start={w(3, 'holds', 0, i * 6)} drop />)}
        <MidGlow start={w(4, 'between')} end={w(4, 'every')} />
        {MIDS.map(([a, b], i) => <Bracket key={i} x0={a} x1={b} start={w(4, 'every', 0, i * 6)} />)}
      </StripView>
      <Magnifier x={960} y={475} start={w(0, 'look')} end={L(1) + 10} />
      <Chip x={700} y={580} center start={w(1, 'one crease')} end={parts + 7} color={VIO} size={56}>1 crease</Chip>
      <Chip x={1160} y={580} center start={second} end={parts + 7} color="#0a9c68" size={56}>2 more creases</Chip>
      <Win from={L(2)} to={L(3) + 20}>
        <Svg><rect x={1420} y={130} width={440} height={220} rx={22} fill="#fff" stroke={C.line} strokeWidth={4} /></Svg>
        <SideStack ch={MAIN} prog={[1, ease(f, w(2, 'bends', 0, -4), 40)]} tx={1640 - 585 * 0.48} ty={310} s={0.48} />
      </Win>
      <EqSplit x={960} y={700} center size={76} end={parts + 7} parts={[[T`1 + 2 =`, w(2, 'makes')], [T`3 \text{ creases}`, w(2, 'three')]]} />
      <EqSplit x={960} y={620} center size={72} end={L(5)} parts={[[T`3 \text{ creases} \to`, parts + 7], [T`4 \text{ equal parts}`, parts + 9]]} />
      <EqSplit x={960} y={620} center size={72} end={pick} parts={[[T`3 \text{ creases} \to`, w(5, 'three')], [T`3 \text{ middle pieces}`, w(5, 'three middle')]]} />
      <EqSplit x={960} y={715} center size={76} end={pick} parts={[[T`3`, w(5, 'three plus')], [T`+\, 2`, w(5, 'plus')], [T`= 5`, w(5, 'five')]]} lastColor={OK} />
      <Win from={pick}>
        <div style={{ position: 'absolute', left: 960, top: 610, transform: 'translateX(-50%)', width: 1560, boxSizing: 'border-box', textAlign: 'center', background: '#fff', border: `6px solid ${VIO}`, borderRadius: 30, padding: '20px 40px', fontSize: 58, fontWeight: 800, lineHeight: 1.25, boxShadow: '0 6px 24px rgba(30,40,80,0.08)' }}>
          <span style={{ color: VIO }}>Pick it when:</span> the creases are easy to see, but the stack is hard to count
        </div>
      </Win>
    </>
  );
};
const MidGlow: React.FC<{ start: number; end: number }> = ({ start, end }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  return <rect x={MIDS[1][0]} y={426} width={MIDS[1][1] - MIDS[1][0]} height={98} fill="none" stroke={AMB} strokeWidth={10} opacity={ease(f, start, 8) * (1 - ease(f, end - 7, 7))} />;
};
const MidPulse: React.FC<{ a: number; b: number; start: number }> = ({ a, b, start }) => {
  const f = useCurrentFrame();
  return f < start ? null : <rect x={a} y={430} width={b - a} height={90} fill="rgba(33,196,93,0.24)" opacity={ease(f, start, 10)} />;
};
const EndGlow: React.FC<{ start: number }> = ({ start }) => {
  const f = useCurrentFrame();
  if (f < start) return null;
  return (
    <g opacity={ease(f, start, 10)} fill="rgba(245,159,10,0.4)" stroke={AMB} strokeWidth={7}>
      {[PIECES[0], PIECES[4]].map(([a, b]) => <rect key={a} x={a} y={430} width={b - a} height={90} rx={8} />)}
    </g>
  );
};

// ----- traps -----
const TS = 0.8, TOX = 360, TOY = 160; // reference strip, 1200 px wide
const CARD_Y = 340;
/** One wrong choice: its chip text (struck out at `strike`) and where the number would come from. */
const TrapCard: React.FC<{ from: number; to: number; letter: string; value: string; vAt: number; why: Part[]; strike: number }> = ({ from, to, letter, value, vAt, why, strike }) => (
  <>
    <EqSplit x={420} y={CARD_Y + 14} size={76} color={RED} end={to} parts={[[W(`${letter}:`), from - 8], [T`${value}`, vAt]]} />
    <EqSplit x={650} y={CARD_Y + (typeof why[0][0] === 'string' ? 14 : 30)} size={72} end={to} parts={why} />
    <Strike x={405} y={CARD_Y + 70} w={160} start={strike} end={to} />
  </>
);
const Stack3: React.FC<{ x: number; ch: Chain; label: string; start: number; end: number; labelAt: number; strikeAt?: number }> = ({ x, ch, label, start, end, labelAt, strikeAt = INF }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  const LV = ch.cuts.length - 1;
  return (
    <>
      <Svg o={vis(f, start, end)}>
        {Array.from({ length: LV }, (_, l) => <line key={l} x1={x - 130} x2={x + 130} y1={740 - l * 25} y2={740 - l * 25} stroke={LCOL[l % 4]} strokeWidth={12} strokeLinecap="round" />)}
      </Svg>
      <Label x={x} y={764} start={labelAt} end={end} size={52} weight={900} color={strikeAt < INF ? RED : OK}>{label}</Label>
      <Strike x={x - 170} y={650} w={340} start={strikeAt} end={end} />
    </>
  );
};
const Traps: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L = (i: number) => at(scene, i);
  const w = (i: number, p: string, sk = 0, off = 0, nth = 0) => wf(scene, i, p, sk, off, nth);
  const mx = (x: number) => TOX + (x - 210) * TS;
  const open = w(5, 'together', 0, 4);
  const z = zoom(1 - ease(f, open, 18), 960);
  const eEnd = w(8, 'stack', 0, -4); // trap E stays up until the habit card
  const nums = (at0: number, end: number) => [0, 1, 2, 3, 4].map((i) => <Label key={`${at0}-${i}`} x={mx(pieceMid(i))} y={246} start={at0 + i * 5} end={end} size={56} color={VIO} weight={900}>{i + 1}</Label>);
  const splitA = w(1, 'five pieces'), splitC = w(3, 'five');
  return (
    <>
      {/* reference strip for A and C */}
      {f < L(4) && (
        <StripView s={TS} ox={TOX} oy={TOY} o={vis(f, 0, L(4))}>
          {(f < splitA || (f >= L(2) && f < splitC)) && <Base />}
          {f < L(2) && <Pieces sep={splitA} />}
          {f >= L(2) && <Pieces sep={splitC} endsAt={w(3, 'ends', 0, 0, 1)} />}
          {MARKS4.map((x, i) => <Tick key={x} x={x} start={w(0, 'cut marks', 0, i * 4)} end={splitA} w={9} />)}
          {MARKS4.map((x) => <Tick key={`c${x}`} x={x} start={L(2) - 10} end={f < L(2) ? L(2) - 10 : splitC} w={9} />)}
        </StripView>
      )}
      {nums(splitA, L(2))}
      {nums(splitC, L(4))}
      <Card x={360} y={CARD_Y} w={1200} h={140} start={0} end={eEnd} />
      <TrapCard from={0} to={L(2)} letter="A" value="4" vAt={w(0, 'four')} strike={w(0, 'forgets')} why={[[W('= the cut marks only'), w(0, 'counts the', 0, 6)]]} />
      <EqSplit x={960} y={560} center size={76} end={L(2)} parts={[[T`4 \text{ marks} \to`, w(1, 'four marks')], [T`5 \text{ pieces}`, w(1, 'five pieces')]]} />
      <TrapCard from={L(2)} to={L(4)} letter="C" value="6" vAt={w(2, 'six')} strike={w(3, 'already')} why={[[T`= 4`, w(2, 'each layer')], [T`+\, 2 \text{ ends}`, w(2, 'two ends')]]} />
      <EqSplit x={960} y={560} center size={76} end={L(4)} parts={[[T`4 \text{ marks} \to`, w(3, 'four marks')], [T`5 \text{ pieces}`, w(3, 'five')]]} />
      <Chip x={960} y={690} center start={w(3, 'already')} end={L(4)} color={AMB} size={56}>ends already included</Chip>
      <TrapCard from={L(4)} to={L(6)} letter="D" value="8" vAt={w(4, 'eight')} strike={w(5, 'hold')} why={[[T`= 4 \text{ layers}`, w(4, 'four')], [T`\times\, 2`, w(4, 'two')]]} />
      {f >= L(4) - 8 && f < L(6) && (
        <SideStack ch={MAIN} prog={[1 - ease(f, open + 32, 24), 1 - ease(f, open + 10, 22)]} ty={760} {...z} dotU={MAIN_DOTS} red={w(4, 'fell apart')} hold={w(5, 'hold')} o={vis(f, L(4) - 8, L(6))} />
      )}
      <Chip x={1420} y={640} start={w(4, 'apart')} end={w(5, 'hold')} color={RED} size={56}>8 bits?</Chip>
      <Chip x={1420} y={640} start={w(5, 'hold')} end={open + 38} color={OK} size={56}>still joined</Chip>
      <Label x={960} y={560} start={open + 56} end={L(6)} size={60} weight={900} color={OK}>5 pieces</Label>
      <TrapCard from={L(6)} to={eEnd} letter="E" value="9" vAt={w(6, 'nine')} strike={w(7, 'only')} why={[[T`= 8 \text{ layers}`, w(6, 'eight')], [T`+\, 1`, w(6, 'eight', 0, 10)]]} />
      <FoldFront cx={440} y={640} s={0.7} ts={[-99, -99]} start={L(6) - 8} end={w(6, 'eight', 0, 7)} />
      <Stack3 x={440} ch={THREE} label="3 folds: 8 layers" start={w(6, 'eight')} end={eEnd} labelAt={w(6, 'three times')} strikeAt={w(7, 'only')} />
      <Stack3 x={960} ch={ONE} label="1 fold: 2 layers" start={w(7, 'two', 0, 0, 1)} end={eEnd} labelAt={w(7, 'two', 0, 0, 1)} />
      <Stack3 x={1440} ch={MAIN} label="2 folds: 4 layers" start={w(7, 'four')} end={eEnd} labelAt={w(7, 'four')} />
      {/* habit */}
      <Card x={300} y={330} w={1320} h={290} start={eEnd - 6} color={TEAL} />
      <Label x={960} y={365} start={eEnd - 6} size={68} weight={900}>1. Stack the layers</Label>
      <Label x={960} y={485} start={w(8, 'open')} size={68} weight={900} color="#0a9c68">2. Open the strip, then count</Label>
    </>
  );
};

// ----- variant -----
const VarCard: React.FC<{ w: number; sz: number; y: number; s1?: number; s2?: number; s3?: number }> = ({ w, sz, y, s1 = -INF, s2 = -INF, s3 = -INF }) => {
  const f = useCurrentFrame();
  const row = (s: number, c: React.ReactNode) => <div style={{ opacity: ease(f, s, 10), transform: `translateY(${(1 - ease(f, s, 12)) * 12}px)` }}>{c}</div>;
  return (
    <div style={{ position: 'absolute', left: 60, top: y, width: w, boxSizing: 'border-box', background: C.card, borderRadius: 28, padding: '16px 40px', boxShadow: '0 6px 24px rgba(30,40,80,0.08)', fontSize: sz, fontWeight: 700, lineHeight: 1.36 }}>
      {row(s1, <>Take a new strip. Fold it in half 4 times in a row.</>)}
      {row(s2, <>Make one straight cut across, through all the layers.</>)}
      {row(s3, <b style={{ color: VIO }}>How many pieces after unfolding?</b>)}
    </div>
  );
};
const Variant: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const t0 = wf(scene, 0, 'fold it');
  const ts = [0, 1, 2, 3].map((k) => t0 + k * 18);
  const n = ts.filter((t) => f >= t + 14).length;
  return (
    <>
      <Chip x={60} y={140} start={0} color={TEAL} size={56}>Your turn!</Chip>
      <VarCard w={1800} sz={58} y={250} s1={wf(scene, 0, 'take')} s2={wf(scene, 1, 'make')} s3={wf(scene, 1, 'how')} />
      <FoldFront cx={960} y={650} s={1} ts={ts} dur={17} />
      {n > 0 && <Label x={1400} y={660} center={false} start={ts[0] + 14} size={60} weight={900} color={VIO}>{n === 1 ? '1 fold' : `${n} folds`}</Label>}
      <CutLine x={cutAt(960, 93.75)} y1={620} y2={780} start={wf(scene, 1, 'cut')} dur={36} k={0.8} />
    </>
  );
};
const Pause2: SceneComponent = ({ scene }) => (
  <>
    <Chip x={60} y={140} start={-30} color={TEAL} size={56}>Your turn!</Chip>
    <VarCard w={1240} sz={52} y={250} />
    <FoldFront cx={390} y={740} s={0.4} />
    <Label x={800} y={665} start={-30} size={52} weight={900} color={VIO}>4 folds</Label>
    <Svg>
      <Arrow x1={730} x2={870} y={758} />
      <FoldBlock x={960} y={738} w={60} h={40} />
      <StillCut x={cutAt(990, 60)} y1={722} y2={804} k={0.45} />
    </Svg>
    <Countdown scene={scene} seconds={5} x={1600} y={590} tick={TICK} />
  </>
);

const VCREASE = [1, 2, 3, 4].map((g) => Array.from({ length: 2 ** (g - 1) }, (_, k) => 210 + (1500 * (2 * k + 1)) / 2 ** g)); // new creases of fold g
const VCOL = [VIO, '#0a9c68', '#c27c00', BLUE];
const VarAnswer: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L = (i: number) => at(scene, i);
  const w = (i: number, p: string, sk = 0, off = 0, nth = 0) => wf(scene, i, p, sk, off, nth);
  const DBL = ['two', 'four', 'eight', 'sixteen'].map((p, k) => w(0, p, 0, 0, k === 1 ? 1 : 0)); // the first "four" is "four folds"
  const folds = DBL.map((t, k) => ease(f, t - [30, 25, 20, 22][k], [30, 24, 19, 21][k]));
  const un = L(1) + 34; // unfold again, last fold first
  const back = [0, 1, 2, 3].map((k) => 1 - ease(f, un + (3 - k) * 11, 11));
  const flat = un + 44;
  const front = ease(f, flat + 12, 8);
  const tx = 480 * (ease(f, DBL[1] - 25, 60) - ease(f, un, 40));
  const ty = 700 - 225 * ease(f, flat - 6, 18);
  const cutTx = 480; // the packet stands still while it is cut
  const dotStart = L(1) + 6;
  const eqY = 580;
  return (
    <>
      <Confetti x={1500} y={620} start={lineEnd(scene, 3)} seed={4} />
      {f < flat + 22 && <SideStack ch={VAR} prog={f < L(1) ? folds : back} ty={ty} tx={tx} bulge={0.35} dotU={VAR_DOTS} dotAt={(k) => dotStart + k} o={1 - front} />}
      <CutLine x={VAR_CUT + cutTx} y1={300} y2={730} start={L(1)} dur={22} end={un + 6} k={0.8} />
      <Counter x={1230} y={200} vals={[[4, '1'], ...DBL.map((t, k): [number, string] => [t, String(2 ** (k + 1))])]} />
      <StripView o={front}>
        <Base />
        {Array.from({ length: 16 }, (_, i) => <Panel key={i} i={i} n={16} start={L(1)} end={L(4)} />)}
        {MARKS16.map((x) => <Tick key={x} x={x} start={0} dimAt={L(4)} />)}
        {VCREASE.map((xs, g) => xs.map((x) => <Crease key={x} x={x} color={VCOL[g]} start={w(4, ['one', 'two', 'four', 'eight'][g])} />))}
      </StripView>
      <Label x={960} y={eqY - 10} start={flat + 12} end={w(2, 'sixteen', 0, 0, 1)} size={64} weight={900}>16 cut marks</Label>
      <EqSplit x={960} y={eqY} center size={84} end={L(3)} parts={[[T`16`, w(2, 'sixteen', 0, 0, 1)], [T`+\, 1`, w(2, 'plus')]]} />
      <EqSplit x={960} y={eqY} center size={84} parts={[[T`16 + 1 =`, L(3)], [T`17 \text{ pieces}`, L(3) + 5]]} lastColor={OK} />
      <EqSplit x={960} y={eqY + 107} center size={68} parts={[[T`1`, w(4, 'one')], [T`+\, 2`, w(4, 'two')], [T`+\, 4`, w(4, 'four')], [T`+\, 8`, w(4, 'eight')], [T`= 15 \text{ creases}`, w(4, 'fifteen')]]} />
      <EqSplit x={960} y={eqY + 200} center size={68} parts={[[T`15 \text{ middles}`, w(5, 'fifteen')], [T`+\, 2 \text{ ends}`, w(5, 'two')], [T`= 17`, w(5, 'seventeen')]]} lastColor={OK} />
      <Chime start={lineEnd(scene, 3)} />
    </>
  );
};

// ----- recap -----
const Recap: SceneComponent = ({ scene }) => {
  const L2 = at(scene, 1);
  const dotStart = wf(scene, 0, 'crosses');
  const s = 2.4, tx = 960 - 397.5 * s;
  return (
    <>
      <Win from={0} to={L2}>
        <SideStack ch={MAIN} prog={[1, 1]} tx={tx} ty={640} s={s} dotU={MAIN_DOTS} dotAt={(k) => dotStart + k * 8} />
        <CutLine x={tx + MAIN_CUT * s} y1={380} y2={700} start={wf(scene, 0, 'one straight')} dur={40} k={1.3} />
      </Win>
      <Label x={960} y={260} start={L2} size={68}>One cut across a folded strip:</Label>
      <Chip x={960} y={400} center start={wf(scene, 1, 'pieces')} color="#0a9c68" size={110}>pieces = layers + 1</Chip>
      <SignOff start={wf(scene, 2, 'count')} text="See you soon!" />
    </>
  );
};

const SCENES: Record<string, SceneComponent> = {
  intro: Intro,
  question: Question,
  asked: Asked,
  try1: Pause,
  'sol1-layers': Layers,
  'sol1-marks': Marks,
  sol2: Sol2,
  traps: Traps,
  variant: Variant,
  try2: Pause2,
  'variant-answer': VarAnswer,
  recap: Recap,
};

export const Video: React.FC<{ timeline: Timeline | null }> = ({ timeline }) =>
  timeline ? <Explainer timeline={timeline} scenes={SCENES} badge="AMC 8-style · Level 4" /> : null;

// YouTube thumbnail (`<slug>-thumb`): the solid folded block in 3/4 view, a cut line and scissors. No layers, no pieces, no numbers.
export const Thumb: React.FC = () => (
  <ThumbFrame chip="AMC 8 Practice" lines={['What', 'Falls', <span key="o" style={{ color: RED }}>Out?</span>]}>
    <svg width={660} height={600} viewBox="0 0 660 600">
      <polygon points="60,350 160,270 620,270 520,350" fill="#fff6e0" stroke={INK} strokeWidth={8} strokeLinejoin="round" />
      <polygon points="520,350 620,270 620,360 520,440" fill="#f3e6c8" stroke={INK} strokeWidth={8} strokeLinejoin="round" />
      <rect x={60} y={350} width={460} height={90} fill={PAPER} stroke={INK} strokeWidth={8} strokeLinejoin="round" />
      <path d="M 298 270 L 198 350 V 490" fill="none" stroke={RED} strokeWidth={12} strokeDasharray="22 16" strokeLinecap="round" />
      <Scissors x={298} y={170} k={1.5} open={18} />
    </svg>
  </ThumbFrame>
);
