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

export const SLUG = '2026-12-24-mystery-middle-of-nine';
const CHIME = staticFile(`${SLUG}/sfx/fs-541985.mp3`); // Freesound CC0, see sfx/FREESOUND-CREDITS.md
const TICK = staticFile(`${SLUG}/sfx/fs-668355.mp3`);

const T = String.raw;
const INF = 1e9;
const GRN = C.primary;
const OK = C.green;
const VIO = C.violet;
const AMB = C.amber;
const RED = C.red;
const GREY = '#cfd4e2';
const INK = C.ink;

type Words = Record<string, [string, number][]>;
const WS = (s: Scene, i: number) => (WORDS as unknown as Words)[`${s.id}:${i}`];
const tok = (p: string) => p.toLowerCase().split(/[^a-z0-9'-]+/).filter(Boolean);

/** Scene-relative frame of a spoken phrase in line i (word timing from the WAV, words.json). */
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
    let found = false;
    for (let k = 0; k + toks.length <= ws.length; k++) {
      if (toks.every((t, j) => ws[k + j][0] === t)) { cur = k + toks.length; found = true; break; }
    }
    if (!found) throw new Error(`after "${after}" not in line ${i} of ${s.id}`);
  }
  return tok(words).map((w) => {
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
const ac = (s: string | number) => T`\textcolor{#e08a00}{${s}}`;
const cl = (v: number) => Math.min(1, Math.max(0, v));

// ---------- text building blocks ----------
type Part = [string | React.ReactNode, number];
/** Several parts on one baseline, each fading in at its own frame. Strings are KaTeX. */
const EqSplit: React.FC<{ x: number; y: number; parts: Part[]; size?: number; center?: boolean; color?: string; end?: number }> = ({
  x, y, parts, size = 60, center = false, color = INK, end = INF,
}) => {
  const f = useCurrentFrame();
  if (f < parts[0][1] || f >= end) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, whiteSpace: 'nowrap', display: 'flex', gap: 14, alignItems: 'center', transform: `translateX(${center ? '-50%' : '0'})`, opacity: 1 - ease(f, end - 7, 7) }}>
      {parts.map(([t, s], i) => (
        <span key={i} style={{ display: 'inline-block', opacity: ease(f, s, 8), transform: `translateY(${(1 - ease(f, s, 10)) * 14}px)`, fontSize: size * 0.8, fontWeight: 800, color: INK }}>
          {typeof t === 'string' ? <Tex tex={t} size={size} color={color} /> : t}
        </span>
      ))}
    </div>
  );
};
/** A KaTeX value that swaps from `a` to `b` (green, popping) at frame `at`. */
const Swap: React.FC<{ a: string; b: string; at: number; size: number }> = ({ a, b, at: t, size }) => {
  const f = useCurrentFrame();
  if (f < t) return <Tex tex={a} size={size} />;
  return <span style={{ display: 'inline-block', transform: `scale(${Math.min(1.25, pop(f, t))})` }}><Tex tex={b} size={size} color={OK} /></span>;
};

const Chip: React.FC<{ x: number; y: number; start: number; end?: number; color: string; size?: number; center?: boolean; soft?: boolean; children: React.ReactNode }> = ({
  x, y, start, end = INF, color, size = 48, center = false, soft = false, children,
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

const Label: React.FC<{ x: number; y: number; start: number; end?: number; size?: number; color?: string; weight?: number; center?: boolean; children: React.ReactNode }> = ({
  x, y, start, end = INF, size = 56, color = INK, weight = 800, center = true, children,
}) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, transform: `translateX(${center ? '-50%' : '0'})`, whiteSpace: 'nowrap', lineHeight: 1.2, fontSize: size, fontWeight: weight, color, opacity: ease(f, start, 10) * (1 - ease(f, end - 7, 7)) }}>{children}</div>
  );
};

const Card: React.FC<{ x: number; y: number; w: number; h: number; start: number; end?: number; color?: string }> = ({ x, y, w, h, start, end = INF, color = RED }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  return <div style={{ position: 'absolute', left: x, top: y, width: w, height: h, boxSizing: 'border-box', background: '#fff', border: `6px solid ${color}`, borderRadius: 30, boxShadow: '0 6px 24px rgba(30,40,80,0.08)', opacity: ease(f, start, 8) * (1 - ease(f, end - 7, 7)) }} />;
};

const Badge: React.FC<{ x: number; y: number; value: string; start: number }> = ({ x, y, value, start }) => {
  const f = useCurrentFrame();
  if (f < start) return null;
  const s = pop(f, start);
  return (
    <div style={{ position: 'absolute', left: x - 120, top: y - 120, width: 240, height: 240, borderRadius: '50%', background: OK, color: '#fff', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 120, fontWeight: 900, transform: `scale(${s})`, boxShadow: '0 16px 40px rgba(33, 196, 93, 0.35)' }}>
      {value}
    </div>
  );
};
const Chime: React.FC<{ start: number }> = ({ start }) => (
  <Sequence from={start} durationInFrames={60} layout="none">
    <Audio src={CHIME} volume={0.3} />
  </Sequence>
);

const Svg: React.FC<{ children: React.ReactNode }> = ({ children }) => (
  <svg width={1920} height={1080} style={{ position: 'absolute', left: 0, top: 0, overflow: 'visible' }}>{children}</svg>
);

// ---------- geometry ----------
type Geo = { X: number[]; Y: number[]; sc: number };
const CW = [130, 190, 240];
const RH = [110, 90, 140];
const VCW = [240, 190, 130];
const VRH = RH;
const mkGeo = (ox: number, oy: number, sc: number, cw = CW, rh = RH): Geo => {
  const X = [ox], Y = [oy];
  cw.forEach((w) => X.push(X[X.length - 1] + w * sc));
  rh.forEach((h) => Y.push(Y[Y.length - 1] + h * sc));
  return { X, Y, sc };
};
const lerp = (a: number, b: number, k: number) => a + (b - a) * k;
const lerpGeo = (a: Geo, b: Geo, k: number): Geo => ({ X: a.X.map((v, i) => lerp(v, b.X[i], k)), Y: a.Y.map((v, i) => lerp(v, b.Y[i], k)), sc: lerp(a.sc, b.sc, k) });

type Cell = { r: number; c: number; t: string; col: string; dk: string; at?: number; pulse?: number };
const DK = { g: '#067a55', v: '#4a33c4', a: '#a86500' };
const PIECES: Cell[] = [
  { r: 0, c: 0, t: '10', col: GRN, dk: DK.g },
  { r: 1, c: 1, t: '?', col: VIO, dk: DK.v },
  { r: 2, c: 2, t: '22', col: AMB, dk: DK.a },
];
const cx = (g: Geo, c: number) => (g.X[c] + g.X[c + 1]) / 2;
const cy = (g: Geo, r: number) => (g.Y[r] + g.Y[r + 1]) / 2;

const Grid: React.FC<{ g: Geo; cells?: Cell[]; start?: number; end?: number; outerW?: number; outerPulse?: number; outerColor?: string; ls?: number }> = ({
  g, cells = PIECES, start = -20, end = INF, outerW = 5, outerPulse, outerColor = INK, ls = 56,
}) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  const a = ease(f, start, 12) * (1 - ease(f, end - 8, 8));
  const { X, Y } = g;
  const pu = outerPulse === undefined ? 0 : Math.sin(Math.PI * cl((f - outerPulse) / 30));
  return (
    <g opacity={a}>
      <rect x={X[0]} y={Y[0]} width={X[3] - X[0]} height={Y[3] - Y[0]} fill="#fff" />
      {cells.map((c, i) => {
        const t = c.at ?? -20;
        return <rect key={i} x={X[c.c]} y={Y[c.r]} width={X[c.c + 1] - X[c.c]} height={Y[c.r + 1] - Y[c.r]} fill={c.col} opacity={t >= INF ? 0 : 0.25 * ease(f, t, 10)} />;
      })}
      {[1, 2].map((i) => <line key={`v${i}`} x1={X[i]} y1={Y[0]} x2={X[i]} y2={Y[3]} stroke="#b9c0d0" strokeWidth={3} />)}
      {[1, 2].map((i) => <line key={`h${i}`} x1={X[0]} y1={Y[i]} x2={X[3]} y2={Y[i]} stroke="#b9c0d0" strokeWidth={3} />)}
      <rect x={X[0]} y={Y[0]} width={X[3] - X[0]} height={Y[3] - Y[0]} fill="none" stroke={outerColor} strokeWidth={outerW + 9 * pu} />
      {cells.map((c, i) => {
        const t = c.at ?? -20;
        if (f < t) return null;
        const pl = c.pulse === undefined ? 0 : Math.sin(Math.PI * cl((f - c.pulse) / 24));
        const s = Math.min(1.3, pop(f, t)) * (1 + 0.28 * pl);
        return (
          <g key={i} transform={`translate(${cx(g, c.c)} ${cy(g, c.r)}) scale(${t < 0 ? 1 + 0.28 * pl : s})`}>
            <text x={0} y={0} fontSize={ls} fontWeight={900} textAnchor="middle" dominantBaseline="central" fill={c.dk}>{c.t}</text>
          </g>
        );
      })}
    </g>
  );
};

/** Line segment drawn only between frames. */
const Seg: React.FC<{ x1: number; y1: number; x2: number; y2: number; color: string; w?: number; start: number; end?: number; flash?: boolean }> = ({ x1, y1, x2, y2, color, w = 10, start, end = INF, flash = false }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  const o = flash ? Math.sin(Math.PI * cl((f - start) / 28)) : ease(f, start, 8) * (1 - ease(f, end - 7, 7));
  return <line x1={x1} y1={y1} x2={x2} y2={y2} stroke={color} strokeWidth={w} strokeLinecap="round" opacity={o} />;
};
/** Outline of one cell of the grid, between frames. */
const CellBox: React.FC<{ g: Geo; r: number; c: number; color: string; w?: number; start: number; end?: number }> = ({ g, r, c, color, w = 9, start, end = INF }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  return <rect x={g.X[c]} y={g.Y[r]} width={g.X[c + 1] - g.X[c]} height={g.Y[r + 1] - g.Y[r]} fill="none" stroke={color} strokeWidth={w} opacity={ease(f, start, 8) * (1 - ease(f, end - 7, 7))} />;
};
const CheckDot: React.FC<{ x: number; y: number; color: string; start: number; end?: number }> = ({ x, y, color, start, end = INF }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  return (
    <g transform={`translate(${x} ${y}) scale(${pop(f, start)})`} opacity={1 - ease(f, end - 7, 7)}>
      <circle r={26} fill={color} />
      <path d="M-11 1 L-3 10 L12 -9" stroke="#fff" strokeWidth={6} fill="none" strokeLinecap="round" strokeLinejoin="round" />
    </g>
  );
};
/** Row and column bands sweep over the grid; every piece gets one tick in its row and one in its column. */
const BandTicks: React.FC<{ g: Geo; cells?: Cell[]; rowAt: number; colAt: number; end?: number; ext?: number }> = ({ g, cells = PIECES, rowAt, colAt, end = INF, ext = 72 }) => {
  const f = useCurrentFrame();
  if (f >= end) return null;
  const o = 1 - ease(f, end - 8, 8);
  return (
    <g opacity={o}>
      {[0, 1, 2].map((r) => (
        <rect key={`r${r}`} x={g.X[0] - ext} y={g.Y[r] + 5} width={g.X[3] - g.X[0] + ext} height={g.Y[r + 1] - g.Y[r] - 10} rx={14} fill="rgba(60,131,246,0.14)" opacity={ease(f, rowAt + r * 8, 10)} />
      ))}
      {[0, 1, 2].map((c) => (
        <rect key={`c${c}`} x={g.X[c] + 5} y={g.Y[0] - ext} width={g.X[c + 1] - g.X[c] - 10} height={g.Y[3] - g.Y[0] + ext} rx={14} fill="rgba(138,145,160,0.20)" opacity={ease(f, colAt + c * 8, 10)} />
      ))}
      {cells.map((c, i) => <CheckDot key={`a${i}`} x={g.X[0] - ext / 2} y={cy(g, c.r)} color={c.col} start={rowAt + c.r * 8 + 12} />)}
      {cells.map((c, i) => <CheckDot key={`b${i}`} x={cx(g, c.c)} y={g.Y[0] - ext / 2} color={c.col} start={colAt + c.c * 8 + 12} />)}
    </g>
  );
};

// ---------- height / width bars ----------
type BS = { c: string; at: number } | null;
const Bars: React.FC<{ g: Geo; hs: BS[]; ws: BS[]; hStart?: number; wStart?: number; off?: number; merge?: number; mergeW?: number; labels?: boolean; hLab?: number; wLab?: number }> = ({
  g, hs, ws, hStart = -30, wStart = -30, off = 0, merge, mergeW = merge, labels = false, hLab = -30, wLab = -30,
}) => {
  const f = useCurrentFrame();
  const bw = 22;
  const bx = g.X[0] - 50 - off, by = g.Y[0] - 50 - off;
  const gapH = merge === undefined ? 6 : 6 * (1 - ease(f, merge, 14));
  const gapW = mergeW === undefined ? 6 : 6 * (1 - ease(f, mergeW, 14));
  const loH = merge === undefined ? 1 : 1 - ease(f, merge - 4, 8);
  const loW = mergeW === undefined ? 1 : 1 - ease(f, mergeW - 4, 8);
  const moH = merge === undefined ? 0 : ease(f, merge + 8, 10);
  const moW = mergeW === undefined ? 0 : ease(f, mergeW + 8, 10);
  const HN = ['top', 'middle', 'bottom'], WN = ['left', 'middle', 'right'];
  const H = g.Y[3] - g.Y[0], Wd = g.X[3] - g.X[0];
  return (
    <g>
      {[0, 1, 2].map((k) => {
        const p = ease(f, hStart + k * 6, 16);
        const s = hs[k];
        const y0 = g.Y[k] + gapH / 2, len = (g.Y[k + 1] - g.Y[k] - gapH) * p;
        return <rect key={`h${k}`} x={bx} y={y0} width={bw} height={Math.max(0, len)} rx={7} fill={s && f >= s.at ? s.c : GREY} />;
      })}
      {[0, 1, 2].map((k) => {
        const p = ease(f, wStart + k * 6, 16);
        const s = ws[k];
        const x0 = g.X[k] + gapW / 2, len = (g.X[k + 1] - g.X[k] - gapW) * p;
        return <rect key={`w${k}`} x={x0} y={by} width={Math.max(0, len)} height={bw} rx={7} fill={s && f >= s.at ? s.c : GREY} />;
      })}
      {labels && [0, 1, 2].map((k) => (
        <text key={`hl${k}`} x={bx - 16} y={cy(g, k)} fontSize={48} fontWeight={800} fill={INK} textAnchor="end" dominantBaseline="central" opacity={ease(f, hLab + k * 8, 10) * loH}>{HN[k]}</text>
      ))}
      {labels && [0, 1, 2].map((k) => (
        <text key={`wl${k}`} x={cx(g, k)} y={by - 16} fontSize={48} fontWeight={800} fill={INK} textAnchor="middle" opacity={ease(f, wLab + k * 8, 10) * loW}>{WN[k]}</text>
      ))}
      {merge !== undefined && (
        <g opacity={moH}>
          <rect x={bx - 4} y={g.Y[0] - 2} width={bw + 8} height={H + 4} rx={9} fill="none" stroke={INK} strokeWidth={4} />
          <text transform={`translate(${bx - 28} ${(g.Y[0] + g.Y[3]) / 2}) rotate(-90)`} fontSize={48} fontWeight={900} fill={INK} textAnchor="middle">big height</text>
        </g>
      )}
      {mergeW !== undefined && (
        <g opacity={moW}>
          <rect x={g.X[0] - 2} y={by - 4} width={Wd + 4} height={bw + 8} rx={9} fill="none" stroke={INK} strokeWidth={4} />
          <text x={(g.X[0] + g.X[3]) / 2} y={by - 20} fontSize={48} fontWeight={900} fill={INK} textAnchor="middle">big width</text>
        </g>
      )}
    </g>
  );
};

// ---------- question card and choices ----------
const mk = (on: number, children: React.ReactNode) => (on >= INF ? <span>{children}</span> : <Mark on={on}>{children}</Mark>);
const QCard: React.FC<{ x?: number; y?: number; w: number; sz?: number; start?: number; mA?: number; mB?: number; mC?: number; mD?: number; mE?: number; mF?: number }> = ({ x = 60, y = 150, w, sz = 48, start = 0, mA = INF, mB = INF, mC = INF, mD = INF, mE = INF, mF = INF }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, boxSizing: 'border-box', background: C.card, borderRadius: 28, padding: '16px 44px', boxShadow: '0 6px 24px rgba(30,40,80,0.08)', fontSize: sz, fontWeight: 700, lineHeight: 1.4, ...fadeUp(f, start, 8) }}>
      A rectangle with {mk(mA, 'perimeter 60')} is split into {mk(mB, 'nine smaller rectangles')} by {mk(mC, 'two vertical lines and two horizontal lines')}, as shown. The numbers are perimeters: the top-left piece has {mk(mD, 'perimeter 10')} and the bottom-right piece has {mk(mE, 'perimeter 22')}. What is {mk(mF, 'the perimeter of the middle piece')}?
    </div>
  );
};
const CHOICES = ['16', '24', '28', '32', '38'];
const ChoiceRow: React.FC<{ x: number; y: number; size?: number; pulses?: number[]; greenAt?: number; start?: number; end?: number; hot?: [number, number, number][] }> = ({ x, y, size = 48, pulses = [], greenAt = INF, start = 0, end = INF, hot = [] }) => {
  const f = useCurrentFrame();
  if (f >= end) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, display: 'flex', gap: 18, whiteSpace: 'nowrap', opacity: 1 - ease(f, end - 7, 7), ...fadeUp(f, start, 8) }}>
      {CHOICES.map((c, i) => {
        const p = pulses[i] === undefined ? 0 : Math.sin(Math.PI * cl((f - pulses[i]) / 26));
        const green = i === 2 && f >= greenAt;
        const gp = green ? pop(f, greenAt) : 1;
        const isHot = hot.some(([k, a, b]) => k === i && f >= a && f < b);
        return (
          <div key={i} style={{ background: green ? OK : isHot ? 'rgba(239,67,67,0.14)' : C.card, color: green ? '#fff' : INK, border: `4px solid ${green ? OK : isHot ? RED : p > 0.05 ? VIO : 'transparent'}`, borderRadius: 18, padding: '6px 22px', fontSize: size, fontWeight: 800, boxShadow: '0 4px 14px rgba(30,40,80,0.08)', transform: `scale(${(1 + 0.1 * p) * Math.min(1.12, gp)})` }}>
            <span style={{ opacity: green ? 0.9 : 0.55, marginRight: 12 }}>{'ABCDE'[i]}</span>{c}{green ? ' ✓' : ''}
          </div>
        );
      })}
    </div>
  );
};

const FIG_BIG = mkGeo(740, 190, 1.4);
const MUTED = C.muted;
/** "not to scale" note (the figures before the pause are drawn off-scale on purpose). */
const NTS: React.FC<{ x: number; y: number; start?: number; end?: number; center?: boolean }> = ({ x, y, start = -20, end = INF, center = true }) => (
  <Label x={x} y={y} start={start} end={end} size={48} weight={700} color={MUTED} center={center}>not drawn to scale</Label>
);
/** An svg group shown between two frames. */
const GW: React.FC<{ from?: number; to?: number; children: React.ReactNode }> = ({ from = 0, to = INF, children }) => {
  const f = useCurrentFrame();
  if (f < from || f >= to) return null;
  return <g opacity={ease(f, from, 8) * (1 - ease(f, to - 8, 8))}>{children}</g>;
};

// ---------- intro ----------
const Intro: SceneComponent = ({ scene }) => {
  const g = FIG_BIG;
  const mid = wf(scene, 0, 'middle'), myst = wf(scene, 0, 'mystery');
  const cells: Cell[] = [
    { ...PIECES[0], at: wf(scene, 0, 'corners') },
    { ...PIECES[1], at: mid, pulse: myst },
    { ...PIECES[2], at: wf(scene, 0, 'known') },
  ];
  return (
    <>
      <Svg><Grid g={g} cells={cells} outerW={6} /></Svg>
      <NTS x={(g.X[0] + g.X[3]) / 2} y={700} />
      <Chip x={350} y={400} center start={wf(scene, 0, 'crack')} color={VIO} size={52}>Can you crack it?</Chip>
    </>
  );
};

// ---------- question ----------
const FQ = mkGeo(1180, 530, 0.88);
const QX = FQ.X[0] - 300, QY = 632;
const Question: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const k = ease(f, 0, 16);
  const g = lerpGeo(FIG_BIG, FQ, k);
  const h1 = wf(scene, 1, 'horizontal'), v1 = wf(scene, 1, 'vertical');
  const sixty = wf(scene, 2, 'sixty'), mid = wf(scene, 4, 'middle');
  const cells: Cell[] = [
    { ...PIECES[0], pulse: wf(scene, 3, 'ten') },
    { ...PIECES[1], pulse: mid },
    { ...PIECES[2], pulse: wf(scene, 3, 'twenty-two') },
  ];
  const pulses = [wf(scene, 5, 'sixteen'), wf(scene, 5, 'twenty-four'), wf(scene, 5, 'twenty-eight'), wf(scene, 5, 'thirty-two'), wf(scene, 5, 'thirty-eight')];
  return (
    <>
      <Svg>
        <Grid g={g} cells={cells} outerW={5} outerPulse={sixty} ls={54} />
        <Seg x1={g.X[0]} y1={g.Y[1]} x2={g.X[3]} y2={g.Y[1]} color={AMB} w={12} start={h1} flash />
        <Seg x1={g.X[0]} y1={g.Y[2]} x2={g.X[3]} y2={g.Y[2]} color={AMB} w={12} start={h1 + 10} flash />
        <Seg x1={g.X[1]} y1={g.Y[0]} x2={g.X[1]} y2={g.Y[3]} color={AMB} w={12} start={v1} flash />
        <Seg x1={g.X[2]} y1={g.Y[0]} x2={g.X[2]} y2={g.Y[3]} color={AMB} w={12} start={v1 + 10} flash />
        <CellBox g={g} r={1} c={1} color={VIO} w={12} start={mid} />
      </Svg>
      <QCard w={1800} y={150} start={12} mA={sixty} mB={wf(scene, 2, 'nine')} mC={h1} mD={wf(scene, 3, 'ten')} mE={wf(scene, 3, 'twenty-two')} mF={mid} />
      <ChoiceRow x={60} y={490} size={52} start={16} pulses={pulses} />
      <Chip x={QX} y={QY} center start={sixty} color={INK} size={48}>perimeter 60</Chip>
      <NTS x={QX} y={QY + 100} />
    </>
  );
};

// ---------- asked ----------
const Asked: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const g = FQ;
  const q = [wf(scene, 0, 'single'), wf(scene, 0, 'side'), wf(scene, 0, 'length')];
  const pts: [number, number, number][] = [
    [cx(g, 0), g.Y[0] - 38, q[0]], [g.X[0] - 38, cy(g, 1), q[1]], [g.X[3] + 38, cy(g, 0), q[2]], [cx(g, 2), g.Y[0] - 38, q[2] + 8],
  ];
  const just = wf(scene, 0, 'just');
  const cells: Cell[] = [
    { ...PIECES[0], pulse: wf(scene, 0, 'ten') },
    PIECES[1],
    { ...PIECES[2], pulse: wf(scene, 0, 'twenty-two') },
  ];
  return (
    <>
      <QCard w={1800} y={150} />
      <ChoiceRow x={60} y={490} size={52} />
      <Svg>
        <Grid g={g} cells={cells} outerW={5} outerPulse={wf(scene, 0, 'sixty')} ls={54} />
        {pts.map(([x, y, s], i) => (
          <g key={i} opacity={ease(f, s, 8) * (1 - ease(f, at(scene, 1) - 8, 8))}>
            <circle cx={x} cy={y} r={30} fill="#fff" stroke={RED} strokeWidth={5} />
            <text x={x} y={y} fontSize={48} fontWeight={900} fill={RED} textAnchor="middle" dominantBaseline="central">?</text>
            <line x1={x - 26} y1={y + 26} x2={x + 26} y2={y - 26} stroke={RED} strokeWidth={7} strokeLinecap="round" opacity={ease(f, just + i * 4, 8)} />
          </g>
        ))}
        <BandTicks g={g} cells={cells} rowAt={wf(scene, 1, 'different')} colAt={wf(scene, 1, 'different', 0, 0, 1)} ext={56} />
      </Svg>
      <Chip x={QX} y={QY} center start={-20} color={INK} size={48}>perimeter 60</Chip>
      <NTS x={QX} y={QY + 100} />
      <Label x={100} y={640} center={false} size={64} weight={900} color={RED} start={wf(scene, 0, 'know')}>No side lengths!</Label>
      <Label x={100} y={725} center={false} size={56} weight={800} start={just}>Just 3 perimeters</Label>
    </>
  );
};

const FP = mkGeo(70, 620, 0.62);
const Pause: SceneComponent = ({ scene }) => (
  <>
    <QCard w={1300} y={140} />
    <Svg><Grid g={FP} outerW={5} ls={48} /></Svg>
    <Chip x={520} y={610} start={-20} color={INK} size={48}>perimeter 60</Chip>
    <ChoiceRow x={520} y={725} size={48} />
    <NTS x={905} y={622} center={false} />
    <Countdown scene={scene} seconds={5} x={1600} y={560} tick={TICK} />
  </>
);

// ---------- solution 1 ----------
const FIG1 = mkGeo(270, 300, 1.1);
const RX1 = 920;
const tx = (t: string) => <span style={{ fontSize: 54, fontWeight: 800, color: INK }}>{t}</span>;
const tv = (t: string) => <span style={{ fontSize: 54, fontWeight: 800, color: VIO }}>{t}</span>;
const Eqn = (n: number, col: string) => <span style={{ fontSize: 54, fontWeight: 800, color: INK }}>= <span style={{ color: col, fontWeight: 900 }}>{n}</span></span>;

const Sol1: SceneComponent = ({ scene }) => {
  const g = FIG1;
  const w = (i: number, p: string, sk = 0, off = 0, nth = 0) => wf(scene, i, p, sk, off, nth);
  const hs: BS[] = [{ c: GRN, at: w(4, 'top', 0, 0, 1) }, null, { c: AMB, at: w(5, 'bottom', 0, 0, 1) }];
  const ws: BS[] = [{ c: GRN, at: w(4, 'left', 0, 0, 1) }, null, { c: AMB, at: w(5, 'right', 0, 0, 1) }];
  const [h1, h2, h3, h4] = sq(scene, 2, 'height width height width');
  const L4 = at(scene, 3);
  const side = (a: number, b: number, c: number, d: number, t: number) => <Seg x1={a} y1={b} x2={c} y2={d} color={INK} w={14} start={t} flash />;
  return (
    <>
      <Svg>
        <Grid g={g} ls={50} />
        <Bars g={g} hs={hs} ws={ws} hStart={w(0, 'row')} wStart={w(0, 'column')} labels hLab={w(0, 'row')} wLab={w(0, 'column')} merge={w(1, 'stack')} mergeW={w(1, 'line')} />
        <CellBox g={g} r={0} c={0} color={GRN} start={w(4, 'top left')} />
        <CellBox g={g} r={2} c={2} color={AMB} start={w(5, 'bottom right')} />
        {side(g.X[0], g.Y[0], g.X[0], g.Y[3], h1)}
        {side(g.X[0], g.Y[3], g.X[3], g.Y[3], h2)}
        {side(g.X[3], g.Y[3], g.X[3], g.Y[0], h3)}
        {side(g.X[3], g.Y[0], g.X[0], g.Y[0], h4)}
      </Svg>
      <NTS x={(g.X[0] + g.X[3]) / 2} y={g.Y[3] + 40} />
      <EqSplit x={RX1} y={225} end={L4} parts={[[tx('perimeter ='), w(2, 'perimeter')], [tx('2 heights + 2 widths'), w(2, 'two')]]} />
      <EqSplit x={RX1} y={225} parts={[[T`60 \div 2 =`, w(3, 'sixty')], [T`30`, w(3, 'thirty')]]} />
      <EqSplit x={RX1} y={315} parts={[[tx('3 heights + 3 widths'), w(3, 'all')], [Eqn(30, INK), w(3, 'widths')]]} />
      <EqSplit x={RX1} y={435} parts={[[tx('top height'), w(4, 'top', 0, 0, 1)], [tx('+'), w(4, 'plus')], [tx('left width'), w(4, 'left', 0, 0, 1)], [Eqn(5, GRN), w(4, 'five')]]} />
      <EqSplit x={RX1} y={525} parts={[[T`10 \div 2 =`, w(4, 'ten')], [gc(5), w(4, 'five')]]} />
      <EqSplit x={RX1} y={645} parts={[[tx('bottom height'), w(5, 'bottom', 0, 0, 1)], [tx('+'), w(5, 'plus')], [tx('right width'), w(5, 'right', 0, 0, 1)], [Eqn(11, AMB), w(5, 'eleven')]]} />
      <EqSplit x={RX1} y={735} parts={[[T`22 \div 2 =`, w(5, 'twenty-two')], [ac(11), w(5, 'eleven')]]} />
    </>
  );
};

const Sol1Take: SceneComponent = ({ scene }) => {
  const g = FIG1;
  const w = (i: number, p: string, sk = 0, off = 0, nth = 0) => wf(scene, i, p, sk, off, nth);
  const hs: BS[] = [{ c: GRN, at: -30 }, { c: VIO, at: w(1, 'middle') }, { c: AMB, at: -30 }];
  const ws: BS[] = [{ c: GRN, at: -30 }, { c: VIO, at: w(1, 'middle', 0, 0, 1) }, { c: AMB, at: -30 }];
  const L4 = at(scene, 3);
  const reveal = w(4, 'twenty-eight');
  const end = lineEnd(scene, 4);
  return (
    <>
      <Svg>
        <Grid g={g} ls={50} />
        <Bars g={g} hs={hs} ws={ws} merge={-100} mergeW={-100} />
        <CellBox g={g} r={0} c={0} color={GRN} start={-20} />
        <CellBox g={g} r={2} c={2} color={AMB} start={-20} />
        <CellBox g={g} r={1} c={1} color={VIO} start={w(1, 'exactly')} />
      </Svg>
      <NTS x={(g.X[0] + g.X[3]) / 2} y={g.Y[3] + 30} />
      <EqSplit x={RX1} y={215} parts={[[gc(5), w(0, 'five')], [T`+`, w(0, 'plus')], [ac(11), w(0, 'eleven')], [T`= 16`, w(0, 'sixteen')], [T`\text{of } 30`, w(0, 'thirty')]]} />
      <EqSplit x={RX1} y={435} end={at(scene, 1)} parts={[[tx('top height + left width'), -20], [Eqn(5, GRN), -20]]} />
      <EqSplit x={RX1} y={525} end={at(scene, 1)} parts={[[T`10 \div 2 =`, -20], [gc(5), -20]]} />
      <EqSplit x={RX1} y={645} end={at(scene, 1)} parts={[[tx('bottom height + right width'), -20], [Eqn(11, AMB), -20]]} />
      <EqSplit x={RX1} y={735} end={at(scene, 1)} parts={[[T`22 \div 2 =`, -20], [ac(11), -20]]} />
      <EqSplit x={RX1} y={310} parts={[[tv('middle height'), w(1, 'middle')], [tx('+'), w(1, 'and')], [tv('middle width'), w(1, 'middle', 0, 0, 1)]]} />
      <EqSplit x={RX1} y={405} parts={[[T`30 - 16 =`, w(2, 'thirty')], [vc(14), w(2, 'fourteen')]]} />
      <EqSplit x={RX1} y={500} parts={[[T`\textcolor{#7b61ff}{14} = \text{height} + \text{width}`, w(2, 'height')]]} />
      <EqSplit x={RX1} y={595} size={64} parts={[[T`2 \times 14 =`, w(3, 'twice')], [<Swap key="s" a={T`?`} b={T`28`} at={reveal} size={72} />, w(3, 'which')]]} />
      <ChoiceRow x={60} y={775} start={L4} greenAt={reveal} />
      <Confetti x={1640} y={715} start={end} seed={4} />
      <Badge x={1640} y={715} value="28" start={end} />
      <Chime start={end} />
    </>
  );
};

// ---------- solution 1: does the shape matter (to scale) ----------
const UA = 29;
const G_A = mkGeo(250, 300, UA, [2, 9, 5], [3, 5, 6]);
const G_B = mkGeo(250, 300, UA, [1, 8, 3], [4, 6, 8]);
const NOLAB: Cell[] = PIECES.map((p) => ({ ...p, t: '' }));
const NumTxt: React.FC<{ x: number; y: number; t: string; start: number; end?: number; anchor?: 'start' | 'middle' | 'end'; color?: string }> = ({ x, y, t, start, end = INF, anchor = 'middle', color = INK }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  return <text x={x} y={y} fontSize={52} fontWeight={900} fill={color} textAnchor={anchor} dominantBaseline="central" opacity={ease(f, start, 8) * (1 - ease(f, end - 7, 7))}>{t}</text>;
};

const Sol1Check: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const w = (i: number, p: string, sk = 0, off = 0, nth = 0) => wf(scene, i, p, sk, off, nth);
  const gone = w(2, 'four'); // the first grid's sums stay readable for 2 s
  const mS = w(2, 'now');
  const g = lerpGeo(G_A, G_B, ease(f, mS, 26));
  const hA = sq(scene, 0, 'three five six', 'heights');
  const wA = sq(scene, 0, 'two nine five', 'widths');
  const hB = sq(scene, 2, 'four six eight', 'heights');
  const wB = sq(scene, 2, 'one eight three', 'widths');
  const col = (k: number) => (k === 1 ? VIO : INK);
  return (
    <>
      <Svg>
        <Grid g={g} cells={NOLAB} outerW={5} />
        <CellBox g={g} r={0} c={0} color={GRN} start={-20} />
        <CellBox g={g} r={1} c={1} color={VIO} start={-20} />
        <CellBox g={g} r={2} c={2} color={AMB} start={-20} />
        {[0, 1, 2].map((k) => <NumTxt key={`ha${k}`} x={G_A.X[0] - 26} y={cy(G_A, k)} t={['3', '5', '6'][k]} anchor="end" color={col(k)} start={hA[k]} end={mS} />)}
        {[0, 1, 2].map((k) => <NumTxt key={`wa${k}`} x={cx(G_A, k)} y={G_A.Y[0] - 32} t={['2', '9', '5'][k]} color={col(k)} start={wA[k]} end={mS} />)}
        {[0, 1, 2].map((k) => <NumTxt key={`hb${k}`} x={G_B.X[0] - 26} y={cy(G_B, k)} t={['4', '6', '8'][k]} anchor="end" color={col(k)} start={hB[k]} />)}
        {[0, 1, 2].map((k) => <NumTxt key={`wb${k}`} x={cx(G_B, k)} y={G_B.Y[0] - 32} t={['1', '8', '3'][k]} color={col(k)} start={wB[k]} />)}
      </Svg>
      <Chip x={900} y={225} start={-20} color={GRN} size={48}>top left: perimeter 10</Chip>
      <Chip x={900} y={330} start={-20} color={AMB} size={48}>bottom right: perimeter 22</Chip>
      <Chip x={900} y={435} start={-20} color={INK} size={48}>whole rectangle: perimeter 60</Chip>
      <EqSplit x={900} y={565} end={gone} parts={[[T`5 + 9 =`, w(1, 'five', 0, 0, 1)], [vc(14), w(1, 'fourteen')]]} />
      <EqSplit x={900} y={665} end={gone} parts={[[T`2 \times 14 =`, w(1, 'perimeter')], [gc(28), w(1, 'twenty-eight')]]} />
      <EqSplit x={900} y={565} parts={[[T`6 + 8 =`, w(2, 'six', 0, 0, 1)], [vc(14), w(2, 'fourteen')]]} />
      <EqSplit x={900} y={665} parts={[[T`2 \times 14 =`, w(2, 'again')], [gc(28), w(2, 'again')]]} />
      <ChoiceRow x={60} y={775} start={-20} greenAt={-20} end={w(0, 'try')} />
    </>
  );
};

// ---------- solution 2: slide the edges ----------
const FIG2 = mkGeo(596, 160, 1.3);
/** An edge of a piece sliding from one position to another (a colored stroke). */
const Edge: React.FC<{ x1: number; y1: number; x2: number; y2: number; dx?: number; dy?: number; color: string; start: number; lift: number }> = ({ x1, y1, x2, y2, dx = 0, dy = 0, color, start, lift }) => {
  const f = useCurrentFrame();
  const p = ease(f, start, 28);
  const L = ease(f, lift, 14);
  const ox = dx * p, oy = dy * p;
  return (
    <g>
      <line x1={x1 + ox} y1={y1 + oy} x2={x2 + ox} y2={y2 + oy} stroke={color} strokeWidth={18} strokeLinecap="round" opacity={0.22 * L} />
      <line x1={x1 + ox} y1={y1 + oy} x2={x2 + ox} y2={y2 + oy} stroke={color} strokeWidth={5 + 4 * L} strokeLinecap="round" />
    </g>
  );
};
/** A short arrow showing which way an edge will slide. */
const Arrow: React.FC<{ x: number; y: number; dx: number; dy: number; color: string; start: number; end: number }> = ({ x, y, dx, dy, color, start, end }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  const L = 50, x2 = x + dx * L, y2 = y + dy * L, nx = -dy, ny = dx;
  const hd = `${x2 + dx * 6},${y2 + dy * 6} ${x2 - dx * 18 + nx * 14},${y2 - dy * 18 + ny * 14} ${x2 - dx * 18 - nx * 14},${y2 - dy * 18 - ny * 14}`;
  return (
    <g opacity={ease(f, start, 8) * (1 - ease(f, end - 6, 6))}>
      <line x1={x} y1={y} x2={x2} y2={y2} stroke={color} strokeWidth={7} strokeLinecap="round" />
      <polygon points={hd} fill={color} />
    </g>
  );
};

const Sol2: SceneComponent = ({ scene }) => {
  const g = FIG2;
  const w = (i: number, p: string, sk = 0, off = 0, nth = 0) => wf(scene, i, p, sk, off, nth);
  const lift = w(0, 'outline');
  const aStart = w(0, 'slide');
  const tTop = w(1, 'slide'), tBot = w(1, 'slide', 0, 0, 1);
  const tL = w(2, 'left'), tR = w(2, 'right');
  const L2 = at(scene, 1);
  const { X, Y } = g;
  const E = (k: string, x1: number, y1: number, x2: number, y2: number, dx: number, dy: number, color: string, start: number) => (
    <Edge key={k} x1={x1} y1={y1} x2={x2} y2={y2} dx={dx} dy={dy} color={color} start={start} lift={lift} />
  );
  const A = (k: string, x: number, y: number, dx: number, dy: number, color: string) => <Arrow key={k} x={x} y={y} dx={dx} dy={dy} color={color} start={aStart} end={L2} />;
  return (
    <>
      <Svg>
        <Grid g={g} outerW={4} ls={50} />
        {/* top left: green */}
        {E('gt', X[0], Y[0], X[1], Y[0], 0, 0, GRN, 0)}
        {E('gb', X[0], Y[1], X[1], Y[1], 0, Y[3] - Y[1], GRN, tBot)}
        {E('gl', X[0], Y[0], X[0], Y[1], 0, 0, GRN, 0)}
        {E('gr', X[1], Y[0], X[1], Y[1], X[3] - X[1], 0, GRN, tR)}
        {/* middle: violet */}
        {E('vt', X[1], Y[1], X[2], Y[1], 0, Y[0] - Y[1], VIO, tTop)}
        {E('vb', X[1], Y[2], X[2], Y[2], 0, Y[3] - Y[2], VIO, tBot)}
        {E('vl', X[1], Y[1], X[1], Y[2], X[0] - X[1], 0, VIO, tL)}
        {E('vr', X[2], Y[1], X[2], Y[2], X[3] - X[2], 0, VIO, tR)}
        {/* bottom right: orange */}
        {E('at', X[2], Y[2], X[3], Y[2], 0, Y[0] - Y[2], AMB, tTop)}
        {E('ab', X[2], Y[3], X[3], Y[3], 0, 0, AMB, 0)}
        {E('al', X[2], Y[2], X[2], Y[3], X[0] - X[2], 0, AMB, tL)}
        {E('ar', X[3], Y[2], X[3], Y[3], 0, 0, AMB, 0)}
        {A('a1', cx(g, 0), Y[1], 0, 1, GRN)}
        {A('a2', X[1], cy(g, 0), 1, 0, GRN)}
        {A('a3', cx(g, 1), Y[1], 0, -1, VIO)}
        {A('a4', cx(g, 1), Y[2], 0, 1, VIO)}
        {A('a5', X[1], cy(g, 1), -1, 0, VIO)}
        {A('a6', X[2], cy(g, 1), 1, 0, VIO)}
        {A('a7', cx(g, 2), Y[2], 0, -1, AMB)}
        {A('a8', X[2], cy(g, 2), -1, 0, AMB)}
      </Svg>
      <NTS x={300} y={360} />
      <Chip x={960} y={740} center start={w(3, 'rebuild')} end={at(scene, 4)} color={OK} size={52}>border filled once ✓</Chip>
      <EqSplit x={560} y={635} center size={64} parts={[[gc(10), w(3, 'perimeters')], [T`+`, w(3, 'perimeters', 0, 6)], [vc('?'), w(3, 'perimeters', 0, 12)], [T`+`, w(3, 'perimeters', 0, 18)], [ac(22), w(3, 'perimeters', 0, 24)], [T`= 60`, w(3, 'sixty')]]} />
      <EqSplit x={1360} y={635} center size={64} parts={[[T`60 - 10 - 22 =`, w(4, 'sixty')], [gc(28), w(4, 'twenty-eight')]]} />
      <Chip x={960} y={735} center start={w(5, 'every')} color={VIO} soft size={52}>own row + own column → add them</Chip>
    </>
  );
};

// ---------- traps ----------
const Traps: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const w = (i: number, p: string, sk = 0, off = 0, nth = 0) => wf(scene, i, p, sk, off, nth);
  const L = (i: number) => at(scene, i);
  const g = mkGeo(1150, 250, 0.8);
  const cellsB: Cell[] = [PIECES[0], { r: 1, c: 1, t: '24', col: RED, dk: RED, at: w(3, 'twenty-four') }, PIECES[2]];
  const redTex = (s: string) => <Tex tex={s} size={64} color={RED} />;
  return (
    <>
      <Card x={60} y={160} w={1800} h={560} start={L(0)} end={L(1)} />
      <Card x={60} y={160} w={1800} h={560} start={L(1)} end={L(2)} />
      <Card x={60} y={160} w={1800} h={560} start={L(2)} end={L(3)} />
      <Card x={60} y={160} w={1800} h={560} start={L(3)} />
      <NTS x={(g.X[0] + g.X[3]) / 2} y={g.Y[3] + 25} />
      {/* A */}
      <Label x={110} y={190} center={false} size={56} weight={900} color={RED} start={L(0)} end={L(1)}>Choice A: 16</Label>
      <EqSplit x={110} y={290} size={72} end={L(1)} parts={[[T`16 =`, w(0, 'sixteen')], [gc(5), w(0, 'five')], [T`+`, w(0, 'plus')], [ac(11), w(0, 'eleven')]]} />
      <Label x={110} y={420} center={false} size={56} weight={900} color={RED} start={w(0, 'share')} end={L(1)}>the corners' share</Label>
      <Label x={110} y={510} center={false} size={56} weight={900} color={RED} start={w(0, "that's")} end={L(1)}>the part we take away</Label>
      <Svg>
        <Grid g={g} start={L(0)} end={L(1)} ls={48} />
        <GW from={L(0)} to={L(1)}>
          <Bars g={g} hs={[{ c: GRN, at: -30 }, null, { c: AMB, at: -30 }]} ws={[{ c: GRN, at: -30 }, null, { c: AMB, at: -30 }]} />
        </GW>
      </Svg>
      {/* D */}
      <Label x={110} y={190} center={false} size={56} weight={900} color={RED} start={w(1, 'd')} end={L(2)}>Choice D: 32</Label>
      <EqSplit x={110} y={290} size={72} end={L(2)} parts={[[T`32 =`, w(1, 'thirty-two')], [T`2 \times 16`, w(1, 'doubles')]]} />
      <EqSplit x={110} y={420} size={64} end={L(2)} parts={[[redTex(T`\text{never:}`), w(1, 'never')], [redTex(T`30 - 16`), w(1, 'subtracts')]]} />
      <Svg>
        <Grid g={g} start={L(1)} end={L(2)} ls={48} />
      </Svg>
      {/* E */}
      <Label x={110} y={190} center={false} size={56} weight={900} color={RED} start={w(2, 'e')} end={L(3)}>Choice E: 38</Label>
      <EqSplit x={110} y={290} size={72} end={L(3)} parts={[[T`38 =`, w(2, 'thirty-eight')], [T`2 \times (30 - 11)`, w(2, 'thirty')]]} />
      <Label x={110} y={420} center={false} size={56} weight={900} color={RED} start={w(2, 'corner')} end={L(3)}>forgot the top left corner</Label>
      <Svg>
        <Grid g={g} start={L(2)} end={L(3)} ls={48} />
        <CellBox g={g} r={2} c={2} color={AMB} start={w(2, 'bottom', 0, 0, 0)} end={L(3)} />
        <CellBox g={g} r={0} c={0} color={RED} start={w(2, 'corner')} end={L(3)} />
      </Svg>
      {/* B */}
      <Label x={110} y={190} center={false} size={56} weight={900} color={RED} start={w(3, 'b')}>Choice B: 24</Label>
      <EqSplit x={110} y={290} size={72} parts={[[T`10`, w(3, 'ten')], [T`+\;24`, w(3, 'twenty-four', 0, 0, 1)], [T`+\;22 =`, w(3, 'twenty-two')], [T`56`, w(3, 'fifty-six')]]} />
      <EqSplit x={110} y={420} size={72} parts={[[<Tex key="n" tex={T`56`} size={72} color={RED} />, w(3, 'not')], [<Tex key="m" tex={T`\ne 60`} size={72} color={RED} />, w(3, 'not')]]} />
      <Svg>
        <Grid g={g} cells={cellsB} start={L(3)} ls={48} />
      </Svg>
      <ChoiceRow x={60} y={745} hot={[[0, L(0), L(1)], [3, L(1), L(2)], [4, L(2), L(3)], [1, L(3), INF]]} />
    </>
  );
};

// ---------- variant ----------
const FIGV = mkGeo(596, 240, 1.3, VCW, VRH);
const vCells = (twelve: number, eighteen: number, q: number): Cell[] => [
  { r: 0, c: 2, t: '12', col: GRN, dk: DK.g, at: twelve },
  { r: 1, c: 1, t: '?', col: VIO, dk: DK.v, at: q },
  { r: 2, c: 0, t: '18', col: AMB, dk: DK.a, at: eighteen },
];
const Variant: SceneComponent = ({ scene }) => {
  const g = FIGV;
  const mid = wf(scene, 2, 'middle');
  return (
    <>
      <Chip x={60} y={175} start={0} color={GRN} size={56}>Your turn!</Chip>
      <Svg>
        <Grid g={g} cells={vCells(wf(scene, 1, 'twelve'), wf(scene, 1, 'eighteen'), mid)} start={0} outerW={9} />
        <CellBox g={g} r={1} c={1} color={VIO} w={12} start={mid} />
      </Svg>
      <Chip x={(g.X[0] + g.X[3]) / 2} y={g.Y[0] - 115} center start={wf(scene, 0, 'fifty')} color={INK} size={56}>perimeter 50</Chip>
      <NTS x={300} y={360} />
    </>
  );
};
const FIGV2 = mkGeo(420, 260, 1.1, VCW, VRH);
const Pause2: SceneComponent = ({ scene }) => {
  const g = FIGV2;
  return (
    <>
      <Chip x={60} y={175} start={0} color={GRN} size={56}>Your turn!</Chip>
      <Svg><Grid g={g} cells={vCells(-20, -20, -20)} outerW={9} /></Svg>
      <Chip x={(g.X[0] + g.X[3]) / 2} y={g.Y[0] - 115} center start={0} color={INK} size={52}>perimeter 50</Chip>
      <NTS x={(g.X[0] + g.X[3]) / 2} y={g.Y[3] + 25} />
      <Label x={(g.X[0] + g.X[3]) / 2} y={750} start={-20}>Perimeter of the middle piece?</Label>
      <Countdown scene={scene} seconds={5} x={1600} y={590} tick={TICK} />
    </>
  );
};

const VarAnswer: SceneComponent = ({ scene }) => {
  const g = mkGeo(150, 330, 1.1, VCW, VRH);
  const w = (i: number, p: string, sk = 0, off = 0, nth = 0) => wf(scene, i, p, sk, off, nth);
  const reveal = w(3, 'twenty');
  const end = lineEnd(scene, 3);
  const f = useCurrentFrame();
  const cells = vCells(-20, -20, -20);
  if (f >= reveal) cells[1] = { r: 1, c: 1, t: '20', col: OK, dk: '#13873a', at: reveal };
  return (
    <>
      <Svg>
        <Grid g={g} cells={cells} outerW={9} />
        <BandTicks g={g} cells={cells} rowAt={w(0, 'each')} colAt={w(0, 'each', 0, 0, 1)} end={at(scene, 2)} />
      </Svg>
      <Chip x={(g.X[0] + g.X[3]) / 2} y={g.Y[0] - 175} center start={-20} color={INK} size={48}>perimeter 50</Chip>
      <NTS x={(g.X[0] + g.X[3]) / 2} y={g.Y[3] + 25} />
      <EqSplit x={900} y={300} parts={[[T`12 + {?} + 18 =`, w(1, 'perimeters')], [T`50`, w(1, 'fifty')]]} />
      <EqSplit x={900} y={430} size={64} parts={[[T`50`, w(2, 'fifty')], [T`{} - 12`, w(2, 'twelve')], [T`{} - 18`, w(2, 'eighteen')], [T`=`, w(2, 'leaves')], [<Swap key="r" a={T`?`} b={T`20`} at={reveal} size={72} />, w(2, 'leaves')]]} />
      <Confetti x={1560} y={680} start={end} seed={9} />
      <Badge x={1560} y={680} value="20" start={end} />
      <Chime start={end} />
    </>
  );
};

// ---------- recap ----------
const Recap: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const g = mkGeo(190, 330, 0.8);
  const L2 = at(scene, 1);
  const slide = wf(scene, 0, 'height');
  const off = 80 * (1 - ease(f, slide, 24));
  const hs: BS[] = [{ c: GRN, at: slide }, { c: VIO, at: slide + 6 }, { c: AMB, at: slide + 12 }];
  const ws: BS[] = [{ c: GRN, at: slide }, { c: VIO, at: slide + 6 }, { c: AMB, at: slide + 12 }];
  return (
    <>
      <Svg>
        <Grid g={g} cells={PIECES.map((p) => (p.t === '?' ? { ...p, t: '28' } : p))} ls={50} />
        <Bars g={g} hs={hs} ws={ws} off={off} />
      </Svg>
      <NTS x={(g.X[0] + g.X[3]) / 2} y={g.Y[3] + 30} />
      <Card x={800} y={250} w={1060} h={420} start={0} end={L2} color={VIO} />
      <Label x={860} y={290} center={false} size={56} weight={900} start={wf(scene, 0, 'one piece')} end={L2}>one per row, one per column</Label>
      <Label x={860} y={400} center={false} size={56} weight={900} color={VIO} start={wf(scene, 0, 'uses')} end={L2}>→ each height and width once</Label>
      <Card x={800} y={250} w={1060} h={420} start={L2} color={GRN} />
      <Label x={860} y={290} center={false} size={56} weight={900} start={wf(scene, 1, 'perimeters')}>perimeters add up to</Label>
      <Label x={860} y={375} center={false} size={56} weight={900} color={GRN} start={wf(scene, 1, 'big')}>the big perimeter</Label>
      <EqSplit x={860} y={490} size={72} parts={[[T`10 + 28 + 22 = 60`, wf(scene, 1, 'add')]]} />
      <SignOff start={at(scene, 2, 0.1)} text="Happy puzzling!" />
    </>
  );
};

const SCENES: Record<string, SceneComponent> = {
  intro: Intro,
  question: Question,
  asked: Asked,
  try1: Pause,
  sol1: Sol1,
  'sol1-take': Sol1Take,
  'sol1-check': Sol1Check,
  sol2: Sol2,
  traps: Traps,
  variant: Variant,
  try2: Pause2,
  'variant-answer': VarAnswer,
  recap: Recap,
};

export const Video: React.FC<{ timeline: Timeline | null }> = ({ timeline }) =>
  timeline ? <Explainer timeline={timeline} scenes={SCENES} badge="AMC 8-style · Level 4" /> : null;

// YouTube thumbnail (`<slug>-thumb`, render.sh -> poster.jpg): the off-scale grid, 10 and 22 known, a big "?" in the middle, 60 on the border.
export const Thumb: React.FC = () => {
  const g = mkGeo(30, 90, 1.15);
  return (
    <ThumbFrame chip="AMC 8 Practice" lines={['Can You', <span key="u" style={{ color: RED }}>Crack It?</span>]}>
      <svg width={720} height={560} style={{ overflow: 'visible' }}>
        <Grid g={g} outerW={11} ls={90} />
        <circle cx={(g.X[0] + g.X[3]) / 2} cy={g.Y[0]} r={46} fill={INK} />
        <text x={(g.X[0] + g.X[3]) / 2} y={g.Y[0]} fontSize={60} fontWeight={900} fill="#fff" textAnchor="middle" dominantBaseline="central">60</text>
      </svg>
    </ThumbFrame>
  );
};

export type { Scene };
