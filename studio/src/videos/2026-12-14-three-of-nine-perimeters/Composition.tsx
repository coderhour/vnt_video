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

export const SLUG = '2026-12-14-three-of-nine-perimeters';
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
const W = (t: string) => <span>{t}</span>;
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
const CW = [224, 211, 125];
const RH = [95, 145, 100];
const VCW = [230, 205, 125];
const VRH = [130, 110, 100];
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
  { r: 0, c: 1, t: '14', col: GRN, dk: DK.g },
  { r: 1, c: 2, t: '12', col: VIO, dk: DK.v },
  { r: 2, c: 0, t: '8', col: AMB, dk: DK.a },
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
/** A lap drawn around the outer rectangle. */
const Trace: React.FC<{ g: Geo; start: number; dur: number; color: string; w?: number; end?: number }> = ({ g, start, dur, color, w = 12, end = INF }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  const Wd = g.X[3] - g.X[0], H = g.Y[3] - g.Y[0];
  const per = 2 * (Wd + H);
  const p = cl((f - start) / dur);
  return <rect x={g.X[0]} y={g.Y[0]} width={Wd} height={H} fill="none" stroke={color} strokeWidth={w} strokeDasharray={`${per * p} ${per}`} opacity={1 - ease(f, end - 7, 7)} />;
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
const BandTicks: React.FC<{ g: Geo; cells?: Cell[]; rowAt: number; colAt: number; end?: number }> = ({ g, cells = PIECES, rowAt, colAt, end = INF }) => {
  const f = useCurrentFrame();
  if (f >= end) return null;
  const o = 1 - ease(f, end - 8, 8);
  return (
    <g opacity={o}>
      {[0, 1, 2].map((r) => (
        <rect key={`r${r}`} x={g.X[0] - 72} y={g.Y[r] + 5} width={g.X[3] - g.X[0] + 72} height={g.Y[r + 1] - g.Y[r] - 10} rx={14} fill="rgba(60,131,246,0.14)" opacity={ease(f, rowAt + r * 8, 10)} />
      ))}
      {[0, 1, 2].map((c) => (
        <rect key={`c${c}`} x={g.X[c] + 5} y={g.Y[0] - 72} width={g.X[c + 1] - g.X[c] - 10} height={g.Y[3] - g.Y[0] + 72} rx={14} fill="rgba(138,145,160,0.20)" opacity={ease(f, colAt + c * 8, 10)} />
      ))}
      {cells.map((c, i) => <CheckDot key={`a${i}`} x={g.X[0] - 36} y={cy(g, c.r)} color={c.col} start={rowAt + c.r * 8 + 12} />)}
      {cells.map((c, i) => <CheckDot key={`b${i}`} x={cx(g, c.c)} y={g.Y[0] - 36} color={c.col} start={colAt + c.c * 8 + 12} />)}
    </g>
  );
};

// ---------- height / width bars ----------
type BS = { c: string; at: number } | null;
const Bars: React.FC<{ g: Geo; hs: BS[]; ws: BS[]; hStart?: number; wStart?: number; off?: number; merge?: number; labels?: boolean; hLab?: number; wLab?: number }> = ({
  g, hs, ws, hStart = -30, wStart = -30, off = 0, merge, labels = false, hLab = -30, wLab = -30,
}) => {
  const f = useCurrentFrame();
  const bw = 22;
  const bx = g.X[0] - 50 - off, by = g.Y[0] - 50 - off;
  const gap = merge === undefined ? 6 : 6 * (1 - ease(f, merge, 14));
  const lo = merge === undefined ? 1 : 1 - ease(f, merge - 4, 8);
  const mo = merge === undefined ? 0 : ease(f, merge + 8, 10);
  const HN = ['top', 'middle', 'bottom'], WN = ['left', 'middle', 'right'];
  const H = g.Y[3] - g.Y[0], Wd = g.X[3] - g.X[0];
  return (
    <g>
      {[0, 1, 2].map((k) => {
        const p = ease(f, hStart + k * 6, 16);
        const s = hs[k];
        const y0 = g.Y[k] + gap / 2, len = (g.Y[k + 1] - g.Y[k] - gap) * p;
        return <rect key={`h${k}`} x={bx} y={y0} width={bw} height={Math.max(0, len)} rx={7} fill={s && f >= s.at ? s.c : GREY} />;
      })}
      {[0, 1, 2].map((k) => {
        const p = ease(f, wStart + k * 6, 16);
        const s = ws[k];
        const x0 = g.X[k] + gap / 2, len = (g.X[k + 1] - g.X[k] - gap) * p;
        return <rect key={`w${k}`} x={x0} y={by} width={Math.max(0, len)} height={bw} rx={7} fill={s && f >= s.at ? s.c : GREY} />;
      })}
      {labels && [0, 1, 2].map((k) => (
        <text key={`hl${k}`} x={bx - 16} y={cy(g, k)} fontSize={48} fontWeight={800} fill={INK} textAnchor="end" dominantBaseline="central" opacity={ease(f, hLab + k * 8, 10) * lo}>{HN[k]}</text>
      ))}
      {labels && [0, 1, 2].map((k) => (
        <text key={`wl${k}`} x={cx(g, k)} y={by - 16} fontSize={48} fontWeight={800} fill={INK} textAnchor="middle" opacity={ease(f, wLab + k * 8, 10) * lo}>{WN[k]}</text>
      ))}
      {merge !== undefined && (
        <g opacity={mo}>
          <rect x={bx - 4} y={g.Y[0] - 2} width={bw + 8} height={H + 4} rx={9} fill="none" stroke={INK} strokeWidth={4} />
          <rect x={g.X[0] - 2} y={by - 4} width={Wd + 4} height={bw + 8} rx={9} fill="none" stroke={INK} strokeWidth={4} />
          <text transform={`translate(${bx - 28} ${cy({ ...g, Y: [g.Y[0], g.Y[3]] }, 0)}) rotate(-90)`} fontSize={48} fontWeight={900} fill={INK} textAnchor="middle">big height</text>
          <text x={(g.X[0] + g.X[3]) / 2} y={by - 20} fontSize={48} fontWeight={900} fill={INK} textAnchor="middle">big width</text>
        </g>
      )}
    </g>
  );
};

// ---------- question card and choices ----------
const mk = (on: number, children: React.ReactNode) => (on >= INF ? <span>{children}</span> : <Mark on={on}>{children}</Mark>);
const QCard: React.FC<{ x?: number; y?: number; w: number; sz?: number; m1?: number; m2?: number; m3?: number; m4?: number }> = ({ x = 60, y = 150, w, sz = 48, m1 = INF, m2 = INF, m3 = INF, m4 = INF }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, boxSizing: 'border-box', background: C.card, borderRadius: 28, padding: '16px 44px', boxShadow: '0 6px 24px rgba(30,40,80,0.08)', fontSize: sz, fontWeight: 700, lineHeight: 1.4, ...fadeUp(f, 0, 8) }}>
      A rectangle is cut into {mk(m2, 'nine smaller rectangles')} by {mk(m1, 'two horizontal and two vertical lines')}. The numbers are {mk(m3, 'the perimeters of three of them')}. What is {mk(m4, 'the perimeter of the large rectangle')}?
    </div>
  );
};
const CHOICES = ['17', '24', '34', '40', '68'];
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

const FIG_BIG = mkGeo(568, 190, 1.4);

// ---------- intro ----------
const Intro: SceneComponent = ({ scene }) => {
  const g = FIG_BIG;
  const perim = wf(scene, 0, 'perimeter');
  return (
    <>
      <Svg><Grid g={g} outerW={6} outerPulse={perim} /></Svg>
      <Chip x={g.X[3] + 14} y={g.Y[0] - 56} start={perim} color={RED} size={60}>?</Chip>
      <Chip x={1560} y={440} center start={wf(scene, 0, 'three')} color={GRN} soft size={52}>3 of 9 known</Chip>
      <Chip x={330} y={440} center start={wf(scene, 0, 'guess first')} color={VIO} size={56}>Guess first!</Chip>
    </>
  );
};

// ---------- question ----------
const Question: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const k = ease(f, 0, 26);
  const g = lerpGeo(FIG_BIG, mkGeo(1040, 200, 1.1), k);
  const h1 = wf(scene, 1, 'horizontal'), v1 = wf(scene, 1, 'vertical');
  const out = wf(scene, 3, 'large');
  const pulses = [wf(scene, 4, 'seventeen'), wf(scene, 4, 'twenty-four'), wf(scene, 4, 'thirty-four'), wf(scene, 4, 'forty'), wf(scene, 4, 'sixty-eight')];
  return (
    <>
      <Svg>
        <Grid g={g} outerW={5} />
        <Seg x1={g.X[0]} y1={g.Y[1]} x2={g.X[3]} y2={g.Y[1]} color={AMB} w={12} start={h1} flash />
        <Seg x1={g.X[0]} y1={g.Y[2]} x2={g.X[3]} y2={g.Y[2]} color={AMB} w={12} start={h1 + 10} flash />
        <Seg x1={g.X[1]} y1={g.Y[0]} x2={g.X[1]} y2={g.Y[3]} color={AMB} w={12} start={v1} flash />
        <Seg x1={g.X[2]} y1={g.Y[0]} x2={g.X[2]} y2={g.Y[3]} color={AMB} w={12} start={v1 + 10} flash />
        {f >= out && <rect x={g.X[0]} y={g.Y[0]} width={g.X[3] - g.X[0]} height={g.Y[3] - g.Y[0]} fill="none" stroke={VIO} strokeWidth={14} opacity={ease(f, out, 10) * (0.45 + 0.35 * Math.sin((f - out) / 6))} />}
      </Svg>
      <QCard x={60} y={170} w={940} m1={h1} m2={wf(scene, 2, 'nine smaller')} m3={wf(scene, 2, 'perimeters')} m4={out} />
      <ChoiceRow x={60} y={650} size={52} pulses={pulses} />
    </>
  );
};

// ---------- asked ----------
const Asked: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const g = mkGeo(1100, 520, 0.8);
  const q = [wf(scene, 0, 'single'), wf(scene, 0, 'side'), wf(scene, 0, 'length')];
  const pts: [number, number, number][] = [
    [cx(g, 0), g.Y[0], q[0]], [g.X[0], cy(g, 1), q[1]], [cx(g, 1), g.Y[3], q[2]], [g.X[3], cy(g, 0), q[2] + 8], [g.X[2], cy(g, 2), q[2] + 16],
  ];
  const just = wf(scene, 0, 'just');
  const cells: Cell[] = PIECES.map((p, i) => ({ ...p, pulse: [wf(scene, 0, 'fourteen'), wf(scene, 0, 'twelve'), wf(scene, 0, 'eight')][i] }));
  return (
    <>
      <QCard w={1800} y={150} />
      <ChoiceRow x={60} y={410} />
      <Svg>
        <Grid g={g} cells={cells} />
        {pts.map(([x, y, s], i) => (
          <g key={i} opacity={ease(f, s, 8) * (1 - ease(f, at(scene, 1) - 8, 8))}>
            <circle cx={x} cy={y} r={32} fill="#fff" stroke={RED} strokeWidth={5} />
            <text x={x} y={y} fontSize={48} fontWeight={900} fill={RED} textAnchor="middle" dominantBaseline="central">?</text>
            <line x1={x - 28} y1={y + 28} x2={x + 28} y2={y - 28} stroke={RED} strokeWidth={7} strokeLinecap="round" opacity={ease(f, just + i * 4, 8)} />
          </g>
        ))}
        <BandTicks g={g} rowAt={wf(scene, 1, 'row')} colAt={wf(scene, 1, 'different', 0, 0, 1)} />
      </Svg>
      <Label x={100} y={580} center={false} size={64} weight={900} color={RED} start={wf(scene, 0, 'know')}>No side lengths!</Label>
      <Label x={100} y={680} center={false} size={56} weight={800} start={wf(scene, 0, 'just')}>Just 3 perimeters</Label>
    </>
  );
};

const Pause: SceneComponent = ({ scene }) => {
  const g = mkGeo(60, 585, 0.7);
  return (
    <>
      <QCard w={1240} y={150} />
      <ChoiceRow x={60} y={470} />
      <Svg><Grid g={g} /></Svg>
      <Countdown scene={scene} seconds={5} x={1600} y={590} tick={TICK} />
    </>
  );
};

// ---------- solution 1 ----------
const FIG1 = mkGeo(250, 300, 1.1);
const RX1 = 905;
const tx = (t: string) => <span style={{ fontSize: 54, fontWeight: 800, color: INK }}>{t}</span>;
const Eqn = (n: number, col: string) => <span style={{ fontSize: 54, fontWeight: 800, color: INK }}>= <span style={{ color: col, fontWeight: 900 }}>{n}</span></span>;
const hsFor = (a: number, b: number, c: number): BS[] => [{ c: GRN, at: a }, { c: VIO, at: b }, { c: AMB, at: c }];

const Sol1: SceneComponent = ({ scene }) => {
  const g = FIG1;
  const w = (i: number, p: string, sk = 0, off = 0, nth = 0) => wf(scene, i, p, sk, off, nth);
  const hs: BS[] = [{ c: GRN, at: w(1, 'top') }, { c: VIO, at: w(4, 'middle') }, { c: AMB, at: w(5, 'bottom') }];
  const ws: BS[] = [{ c: AMB, at: w(5, 'left') }, { c: GRN, at: w(1, 'middle') }, { c: VIO, at: w(4, 'right') }];
  const [h1, h2, h3, h4] = sq(scene, 2, 'height width height width');
  const L4 = at(scene, 3), L6 = at(scene, 5);
  const side = (a: number, b: number, c: number, d: number, t: number) => <Seg x1={a} y1={b} x2={c} y2={d} color={INK} w={14} start={t} flash />;
  return (
    <>
      <Svg>
        <Grid g={g} />
        <Bars g={g} hs={hs} ws={ws} hStart={w(0, 'row')} wStart={w(0, 'column')} labels hLab={w(0, 'row')} wLab={w(0, 'column')} />
        <CellBox g={g} r={0} c={1} color={GRN} start={w(1, 'fourteen')} end={L4 + 30} />
        <CellBox g={g} r={1} c={2} color={VIO} start={w(4, 'twelve')} end={L6} />
        <CellBox g={g} r={2} c={0} color={AMB} start={w(5, 'eight')} />
        {side(g.X[1], g.Y[0], g.X[1], g.Y[1], h1)}
        {side(g.X[1], g.Y[0], g.X[2], g.Y[0], h2)}
        {side(g.X[2], g.Y[0], g.X[2], g.Y[1], h3)}
        {side(g.X[1], g.Y[1], g.X[2], g.Y[1], h4)}
      </Svg>
      <EqSplit x={RX1} y={225} end={L4} parts={[[tx('perimeter ='), w(2, 'perimeter')], [tx('2 heights + 2 widths'), w(2, 'two')]]} />
      <EqSplit x={RX1} y={225} parts={[[tx('top height'), w(3, 'top')], [tx('+'), w(3, 'plus')], [tx('middle width'), w(3, 'middle')], [Eqn(7, GRN), w(3, 'seven')]]} />
      <EqSplit x={RX1} y={315} parts={[[T`14 \div 2 =`, w(3, 'fourteen')], [gc(7), w(3, 'seven')]]} />
      <EqSplit x={RX1} y={435} parts={[[tx('middle height'), w(4, 'middle')], [tx('+'), w(4, 'plus')], [tx('right width'), w(4, 'right')], [Eqn(6, VIO), w(4, 'six')]]} />
      <EqSplit x={RX1} y={525} parts={[[T`12 \div 2 =`, w(4, 'twelve', 0, 0, 1)], [vc(6), w(4, 'six')]]} />
      <EqSplit x={RX1} y={645} parts={[[tx('bottom height'), w(5, 'bottom')], [tx('+'), w(5, 'plus')], [tx('left width'), w(5, 'left')], [Eqn(4, AMB), w(5, 'four')]]} />
      <EqSplit x={RX1} y={735} parts={[[T`8 \div 2 =`, w(5, 'eight', 0, 0, 1)], [ac(4), w(5, 'four')]]} />
    </>
  );
};

const Sol1Add: SceneComponent = ({ scene }) => {
  const g = FIG1;
  const w = (i: number, p: string, sk = 0, off = 0, nth = 0) => wf(scene, i, p, sk, off, nth);
  const hs = hsFor(0, 0, 0);
  const ws: BS[] = [{ c: AMB, at: 0 }, { c: GRN, at: 0 }, { c: VIO, at: 0 }];
  const f = useCurrentFrame();
  const merge = w(2, 'stack');
  const L4 = at(scene, 3), L5 = at(scene, 4);
  const [s7, p1, s6, p2, s4] = sq(scene, 0, 'seven plus six plus four');
  const seventeen = w(0, 'seventeen');
  const reveal = w(4, 'thirty-four');
  const end = lineEnd(scene, 4);
  return (
    <>
      <Svg>
        <Grid g={g} />
        <Bars g={g} hs={hs} ws={ws} labels hLab={-30} wLab={-30} merge={merge} />
        {[0, 1, 2].map((k) => (
          <rect key={`a${k}`} x={g.X[0] - 54} y={g.Y[k]} width={30} height={g.Y[k + 1] - g.Y[k]} rx={8} fill="none" stroke={INK} strokeWidth={5} opacity={Math.sin(Math.PI * cl((f - (w(1, 'heights') + k * 8)) / 24))} />
        ))}
        {[0, 1, 2].map((k) => (
          <rect key={`b${k}`} x={g.X[k]} y={g.Y[0] - 54} width={g.X[k + 1] - g.X[k]} height={30} rx={8} fill="none" stroke={INK} strokeWidth={5} opacity={Math.sin(Math.PI * cl((f - (w(1, 'widths') + k * 8)) / 24))} />
        ))}
      </Svg>
      <EqSplit x={RX1} y={235} size={72} parts={[[gc(7), s7], [T`+`, p1], [vc(6), s6], [T`+`, p2], [ac(4), s4], [T`= 17`, seventeen]]} />
      <Chip x={RX1} y={380} start={w(1, 'each')} end={L4} color={OK} size={52}>each bar once ✓</Chip>
      <EqSplit x={RX1} y={440} parts={[[T`\text{big height}`, w(3, 'big')], [T`+`, w(3, 'plus')], [T`\text{big width}`, w(3, 'big', 0, 0, 1)], [T`= 17`, w(3, 'seventeen')]]} />
      <EqSplit x={RX1} y={540} size={64} parts={[[T`\text{perimeter} =`, w(3, 'perimeter')], [T`2 \times 17 =`, w(3, 'twice')], [<Swap key="s" a={T`?`} b={T`34`} at={reveal} size={72} />, w(3, 'which')]]} />
      <ChoiceRow x={60} y={745} start={L4} greenAt={reveal} />
      <Confetti x={1600} y={720} start={end} seed={4} />
      <Badge x={1600} y={720} value="34" start={end} />
      <Chime start={end} />
    </>
  );
};

// ---------- solution 1: does the shape matter ----------
const G_A = mkGeo(250, 300, 60, [3, 5, 3], [2, 3, 1]);
const G_B = mkGeo(250, 300, 56, [3, 6, 5], [1, 1, 1]);
const Brace: React.FC<{ x1: number; y1: number; x2: number; y2: number; start: number; end?: number }> = ({ x1, y1, x2, y2, start, end = INF }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  return <line x1={x1} y1={y1} x2={x2} y2={y2} stroke={INK} strokeWidth={8} strokeLinecap="round" opacity={ease(f, start, 8) * (1 - ease(f, end - 7, 7))} />;
};
const NumTxt: React.FC<{ x: number; y: number; t: string; start: number; end?: number; anchor?: 'start' | 'middle' | 'end'; color?: string }> = ({ x, y, t, start, end = INF, anchor = 'middle', color = INK }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  return <text x={x} y={y} fontSize={52} fontWeight={900} fill={color} textAnchor={anchor} dominantBaseline="central" opacity={ease(f, start, 8) * (1 - ease(f, end - 7, 7))}>{t}</text>;
};

const Sol1Check: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const w = (i: number, p: string, sk = 0, off = 0, nth = 0) => wf(scene, i, p, sk, off, nth);
  const L3 = at(scene, 2);
  const mS = w(2, 'now');
  const m = ease(f, mS, 26);
  const g = lerpGeo(G_A, G_B, m);
  const hA = sq(scene, 0, 'two three one', 'heights');
  const wA = sq(scene, 0, 'three five three', 'widths');
  wA[2] = Math.min(wA[2], w(0, 'three', 0, -14, 2));
  const hB = sq(scene, 2, 'one one one', 'heights');
  const gA = G_A, gB = G_B;
  const six = sq(scene, 1, 'six six'), eleven = sq(scene, 1, 'eleven eleven');
  const mid = (gg: Geo) => (gg.Y[0] + gg.Y[3]) / 2;
  return (
    <>
      <Svg>
        <Grid g={g} outerW={5} ls={52} />
        {[0, 1, 2].map((k) => (
          <NumTxt key={`ha${k}`} x={gA.X[0] - 26} y={cy(gA, k)} t={['2', '3', '1'][k]} anchor="end" start={hA[k]} end={mS} />
        ))}
        {[0, 1, 2].map((k) => (
          <NumTxt key={`wa${k}`} x={cx(gA, k)} y={gA.Y[0] - 32} t={['3', '5', '3'][k]} start={wA[k]} end={mS} />
        ))}
        {[0, 1, 2].map((k) => (
          <NumTxt key={`hb${k}`} x={gB.X[0] - 26} y={cy(gB, k)} t="1" anchor="end" start={hB[k]} />
        ))}
        {[0, 1, 2].map((k) => (
          <NumTxt key={`wb${k}`} x={cx(gB, k)} y={gB.Y[0] - 32} t={['3', '6', '5'][k]} start={hB[2] + 6} />
        ))}
        <Brace x1={gA.X[3] + 30} y1={gA.Y[0]} x2={gA.X[3] + 30} y2={gA.Y[3]} start={six[0]} end={mS} />
        <Brace x1={gA.X[0]} y1={gA.Y[3] + 30} x2={gA.X[3]} y2={gA.Y[3] + 30} start={eleven[0]} end={mS} />
        <Brace x1={gB.X[3] + 30} y1={gB.Y[0]} x2={gB.X[3] + 30} y2={gB.Y[3]} start={w(2, 'three tall')} />
        <Brace x1={gB.X[0]} y1={gB.Y[3] + 30} x2={gB.X[3]} y2={gB.Y[3] + 30} start={w(2, 'fourteen wide')} />
      </Svg>
      <Label x={gA.X[3] + 60} y={mid(gA) - 34} center={false} size={56} weight={900} start={six[0]} end={mS}>6 tall</Label>
      <Label x={(gA.X[0] + gA.X[3]) / 2} y={gA.Y[3] + 50} size={56} weight={900} start={eleven[0]} end={mS}>11 wide</Label>
      <Label x={gB.X[3] + 60} y={mid(gB) - 34} center={false} size={56} weight={900} start={w(2, 'three tall')}>3 tall</Label>
      <Label x={(gB.X[0] + gB.X[3]) / 2} y={gB.Y[3] + 50} size={56} weight={900} start={w(2, 'fourteen wide')}>14 wide</Label>
      <EqSplit x={1300} y={330} end={L3} parts={[[T`6`, six[1]], [T`{}+ 11 =`, eleven[1]], [T`17`, w(1, 'seventeen')]]} />
      <EqSplit x={1300} y={430} end={L3} parts={[[T`2 \times 17 =`, w(1, 'perimeter')], [T`34`, w(1, 'thirty-four')]]} />
      <EqSplit x={1300} y={330} parts={[[T`3`, w(2, 'three tall')], [T`{}+ 14 =`, w(2, 'fourteen')], [T`17`, w(2, 'seventeen')]]} />
      <EqSplit x={1300} y={430} parts={[[T`2 \times 17 =`, w(2, 'again')], [T`34`, w(2, 'thirty-four')]]} />
    </>
  );
};

// ---------- solution 2: slide the edges ----------
const FIG2 = mkGeo(596, 200, 1.3);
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

const Sol2: SceneComponent = ({ scene }) => {
  const g = FIG2;
  const f = useCurrentFrame();
  const w = (i: number, p: string, sk = 0, off = 0, nth = 0) => wf(scene, i, p, sk, off, nth);
  const lift = w(0, 'outlines');
  const tB14 = w(1, 'bottom edge');
  const t8 = w(2, 'do the same'), t12 = t8 + 14;
  const [sL14, sL12, sL8] = [w(4, 'left'), w(4, 'each piece'), w(4, 'own row')];
  const L6 = at(scene, 5), L7 = at(scene, 6);
  const { X, Y } = g;
  const flash = w(3, 'filled');
  const fb = (y: number) => <line x1={X[0]} y1={y} x2={X[3]} y2={y} stroke={AMB} strokeWidth={16} opacity={Math.sin(Math.PI * cl((f - flash) / 32))} />;
  const E = (k: string, x1: number, y1: number, x2: number, y2: number, dx: number, dy: number, color: string, start: number) => (
    <Edge key={k} x1={x1} y1={y1} x2={x2} y2={y2} dx={dx} dy={dy} color={color} start={start} lift={lift} />
  );
  return (
    <>
      <Svg>
        <Grid g={g} outerW={4} />
        {E('14t', X[1], Y[0], X[2], Y[0], 0, 0, GRN, 0)}
        {E('14b', X[1], Y[1], X[2], Y[1], 0, Y[3] - Y[1], GRN, tB14)}
        {E('14l', X[1], Y[0], X[1], Y[1], X[0] - X[1], 0, GRN, sL14)}
        {E('14r', X[2], Y[0], X[2], Y[1], X[3] - X[2], 0, GRN, sL14 + 9)}
        {E('12t', X[2], Y[1], X[3], Y[1], 0, Y[0] - Y[1], VIO, t12)}
        {E('12b', X[2], Y[2], X[3], Y[2], 0, Y[3] - Y[2], VIO, t12)}
        {E('12l', X[2], Y[1], X[2], Y[2], X[0] - X[2], 0, VIO, sL12)}
        {E('12r', X[3], Y[1], X[3], Y[2], 0, 0, VIO, 0)}
        {E('8t', X[0], Y[2], X[1], Y[2], 0, Y[0] - Y[2], AMB, t8)}
        {E('8b', X[0], Y[3], X[1], Y[3], 0, 0, AMB, 0)}
        {E('8l', X[0], Y[2], X[0], Y[3], 0, 0, AMB, 0)}
        {E('8r', X[1], Y[2], X[1], Y[3], X[3] - X[1], 0, AMB, sL8)}
        {fb(Y[0])}{fb(Y[3])}
      </Svg>
      <Chip x={960} y={700} center start={flash} end={L6} color={OK} size={56}>filled once ✓</Chip>
      <EqSplit x={960} y={715} center size={64} end={L7} parts={[[gc(14), w(5, 'fourteen')], [T`+`, w(5, 'plus')], [vc(12), w(5, 'twelve')], [T`+`, sq(scene, 5, 'plus', 'twelve')[0]], [ac(8), w(5, 'eight')], [T`= 34`, w(5, 'thirty-four')]]} />
      <Chip x={960} y={715} center start={L7 + 6} color={VIO} soft size={52}>own row + own column → add them</Chip>
    </>
  );
};

// ---------- traps ----------
const Traps: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const w = (i: number, p: string, sk = 0, off = 0, nth = 0) => wf(scene, i, p, sk, off, nth);
  const L = (i: number) => at(scene, i);
  const g = mkGeo(1150, 250, 0.8);
  const half = w(0, 'half the trip');
  const cop = L(2) + 6;
  const real = w(3, 'these pieces');
  const dots = (cells: [number, number][], x0: number, y0: number, col: string[], start: number) =>
    cells.map(([r, c], i) => <circle key={i} cx={x0 + c * 110 + 55} cy={y0 + r * 110 + 55} r={30} fill={col[i]} opacity={ease(f, start + i * 6, 8)} />);
  const gridLines = (x0: number, y0: number, start: number) => (
    <g opacity={ease(f, start, 10)}>
      <rect x={x0} y={y0} width={330} height={330} fill="#fff" stroke={INK} strokeWidth={5} />
      {[1, 2].map((i) => <line key={`a${i}`} x1={x0 + i * 110} y1={y0} x2={x0 + i * 110} y2={y0 + 330} stroke="#b9c0d0" strokeWidth={3} />)}
      {[1, 2].map((i) => <line key={`b${i}`} x1={x0} y1={y0 + i * 110} x2={x0 + 330} y2={y0 + i * 110} stroke="#b9c0d0" strokeWidth={3} />)}
    </g>
  );
  const rule = w(5, 'only'), exact = w(5, 'exactly');
  return (
    <>
      <Card x={60} y={160} w={1800} h={560} start={L(0)} end={L(1)} />
      <Card x={60} y={160} w={1800} h={560} start={L(1)} end={L(2)} />
      <Card x={60} y={160} w={1800} h={560} start={L(2)} end={L(4)} />
      <Card x={60} y={160} w={1800} h={560} start={L(4)} end={L(5)} />
      <Card x={60} y={160} w={1800} h={576} start={L(5)} color={VIO} />
      {/* A */}
      <Label x={110} y={190} center={false} size={56} weight={900} color={RED} start={L(0)} end={L(1)}>Choice A: 17</Label>
      <EqSplit x={110} y={290} size={72} end={L(1)} parts={[[T`34 \div 2 =`, w(0, 'seventeen', 0, -10)], [T`17`, w(0, 'seventeen')]]} />
      <Label x={110} y={420} center={false} size={56} weight={900} color={RED} start={half} end={L(1)}>half the trip</Label>
      <Svg>
        <Grid g={g} start={L(0)} end={L(1)} />
        <Seg x1={g.X[0]} y1={g.Y[0]} x2={g.X[3]} y2={g.Y[0]} color={RED} w={14} start={half} end={L(1)} />
        <Seg x1={g.X[0]} y1={g.Y[0]} x2={g.X[0]} y2={g.Y[3]} color={RED} w={14} start={half + 8} end={L(1)} />
      </Svg>
      {/* E */}
      <Label x={110} y={190} center={false} size={56} weight={900} color={RED} start={w(1, 'sixty-eight')} end={L(2)}>Choice E: 68</Label>
      <EqSplit x={110} y={290} size={72} end={L(2)} parts={[[T`2 \times 34 = 68`, w(1, 'doubles')]]} />
      <Svg>
        <Grid g={g} start={L(1)} end={L(2)} />
        <Trace g={g} start={w(1, 'doubles')} dur={40} color={INK} end={L(2)} />
        <Trace g={g} start={w(1, 'already')} dur={36} color={RED} w={16} end={L(2)} />
        <Seg x1={g.X[0] - 20} y1={g.Y[0] - 20} x2={g.X[3] + 20} y2={g.Y[3] + 20} color={RED} w={12} start={w(1, 'around')} end={L(2)} />
        <Seg x1={g.X[3] + 20} y1={g.Y[0] - 20} x2={g.X[0] - 20} y2={g.Y[3] + 20} color={RED} w={12} start={w(1, 'around') + 6} end={L(2)} />
      </Svg>
      {/* B */}
      <Label x={110} y={190} center={false} size={56} weight={900} color={RED} start={w(2, 'twenty-four')} end={L(4)}>Choice B: 24</Label>
      <EqSplit x={110} y={400} size={72} end={L(4)} parts={[[T`3`, w(3, 'three times')], [T`{}\times 8 =`, w(3, 'eight')], [T`24`, w(3, 'eight', 0, 8)]]} />
      <Svg>
        {f >= cop && f < real + 14 && [0, 1, 2].map((r) => [0, 1, 2].map((c) => {
          const t = cop + (r * 3 + c) * 4;
          const o = ease(f, t, 8) * (1 - ease(f, real, 14));
          return (
            <g key={`${r}${c}`} opacity={o}>
              <rect x={g.X[0] + c * 150} y={g.Y[0] + r * 90.7} width={148} height={89} fill="rgba(245,159,10,0.25)" stroke={AMB} strokeWidth={4} />
              <text x={g.X[0] + c * 150 + 74} y={g.Y[0] + r * 90.7 + 45} fontSize={56} fontWeight={900} fill={DK.a} textAnchor="middle" dominantBaseline="central" opacity={ease(f, w(2, 'eight'), 8)}>8</text>
            </g>
          );
        }))}
        <Grid g={g} start={real} end={L(4)} />
      </Svg>
      {/* D */}
      <Label x={110} y={190} center={false} size={56} weight={900} color={RED} start={L(4)} end={L(5)}>Choice D: 40</Label>
      <EqSplit x={110} y={270} size={64} end={L(5)} parts={[[T`40 \div 2 =`, w(4, 'forty')], [T`20`, w(4, 'twenty')]]} />
      <EqSplit x={110} y={370} size={64} end={L(5)} parts={[[T`\text{height} + \text{width} =`, w(4, 'height')], [T`17`, w(4, 'seventeen')]]} />
      <EqSplit x={110} y={490} size={72} end={L(5)} parts={[[<Tex key="n" tex={T`17 \ne 20`} size={72} color={RED} />, w(4, 'whatever')]]} />
      {/* rule */}
      <Label x={960} y={176} size={56} weight={900} color={VIO} start={rule - 10}>One piece in every row and every column</Label>
      <Svg>
        {gridLines(330, 266, rule)}
        {dots([[0, 1], [1, 2], [2, 0]], 330, 266, [GRN, VIO, AMB], rule + 8)}
        {gridLines(1250, 266, rule)}
        {dots([[0, 1], [0, 2], [2, 0]], 1250, 266, [GRN, VIO, AMB], rule + 8)}
        <CheckDot x={495} y={641} color={OK} start={exact} />
        <g opacity={ease(f, exact + 10, 8)}>
          <circle cx={1415} cy={641} r={30} fill={RED} />
          <path d="M-12 -12 L12 12 M12 -12 L-12 12" transform="translate(1415 641)" stroke="#fff" strokeWidth={7} strokeLinecap="round" />
        </g>
      </Svg>
      <Label x={560} y={666} size={48} weight={800} color={GRN} start={exact}>works</Label>
      <Label x={1415} y={666} size={48} weight={800} color={RED} start={exact + 10}>two in one row</Label>
      <ChoiceRow x={60} y={745} hot={[[0, L(0), L(1)], [4, L(1), L(2)], [1, L(2), L(4)], [3, L(4), L(5)]]} />
    </>
  );
};

// ---------- variant ----------
const FIGV = mkGeo(596, 200, 1.3, VCW, VRH);
const vCells = (ten: number, fourteen: number, q: number): Cell[] => [
  { r: 0, c: 0, t: '10', col: GRN, dk: DK.g, at: ten },
  { r: 1, c: 1, t: '14', col: VIO, dk: DK.v, at: fourteen },
  { r: 2, c: 2, t: '?', col: AMB, dk: DK.a, at: q },
];
const Variant: SceneComponent = ({ scene }) => {
  const g = FIGV;
  const ten = wf(scene, 1, 'ten'), fourteen = wf(scene, 1, 'fourteen');
  const forty = wf(scene, 0, 'forty');
  return (
    <>
      <Chip x={60} y={175} start={0} color={GRN} size={56}>Your turn!</Chip>
      <Svg><Grid g={g} cells={vCells(ten, fourteen, wf(scene, 2, 'bottom'))} start={0} outerW={9} /></Svg>
      <Chip x={960} y={g.Y[0] - 100} center start={forty} color={INK} size={56}>perimeter 40</Chip>
      <Chip x={1500} y={430} center start={wf(scene, 0, 'nine-piece')} color={VIO} soft size={52}>9 pieces</Chip>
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
      <Chip x={(g.X[0] + g.X[3]) / 2} y={g.Y[0] - 100} center start={0} color={INK} size={52}>perimeter 40</Chip>
      <Countdown scene={scene} seconds={5} x={1600} y={590} tick={TICK} />
    </>
  );
};

const VarAnswer: SceneComponent = ({ scene }) => {
  const g = mkGeo(150, 300, 1.1, VCW, VRH);
  const w = (i: number, p: string, sk = 0, off = 0, nth = 0) => wf(scene, i, p, sk, off, nth);
  const reveal = w(3, 'sixteen');
  const end = lineEnd(scene, 3);
  const f = useCurrentFrame();
  const cells = vCells(-20, -20, -20);
  if (f >= reveal) cells[2] = { r: 2, c: 2, t: '16', col: OK, dk: '#13873a', at: reveal };
  return (
    <>
      <Svg>
        <Grid g={g} cells={cells} outerW={9} />
        <BandTicks g={g} cells={cells} rowAt={w(0, 'top')} colAt={w(0, 'one')} end={at(scene, 1)} />
      </Svg>
      <Chip x={(g.X[0] + g.X[3]) / 2} y={g.Y[0] - 175} center start={0} color={INK} size={48}>perimeter 40</Chip>
      <EqSplit x={900} y={300} parts={[[T`10 + 14 + {?} =`, w(1, 'add')], [T`40`, w(1, 'forty')]]} />
      <EqSplit x={900} y={430} size={64} parts={[[T`40 - 10 - 14 =`, w(2, 'forty')], [<Swap key="r" a={T`?`} b={T`16`} at={reveal} size={72} />, w(2, 'leaves')]]} />
      <Confetti x={1560} y={680} start={end} seed={9} />
      <Badge x={1560} y={680} value="16" start={end} />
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
  const hs = hsFor(slide, slide + 6, slide + 12);
  const ws: BS[] = [{ c: AMB, at: slide + 12 }, { c: GRN, at: slide }, { c: VIO, at: slide + 6 }];
  return (
    <>
      <Svg>
        <Grid g={g} />
        <Bars g={g} hs={hs} ws={ws} off={off} />
      </Svg>
      <Card x={800} y={250} w={1060} h={420} start={0} end={L2} color={VIO} />
      <Label x={860} y={290} center={false} size={56} weight={900} start={wf(scene, 0, 'one piece')} end={L2}>one per row, one per column</Label>
      <Label x={860} y={400} center={false} size={56} weight={900} color={VIO} start={wf(scene, 0, 'uses each')} end={L2}>→ each height and width once</Label>
      <Card x={800} y={250} w={1060} h={420} start={L2} color={GRN} />
      <Label x={860} y={290} center={false} size={56} weight={900} start={wf(scene, 1, 'perimeters')}>perimeters add up to</Label>
      <Label x={860} y={375} center={false} size={56} weight={900} color={GRN} start={wf(scene, 1, 'big')}>the big perimeter</Label>
      <EqSplit x={860} y={490} size={72} parts={[[T`14 + 12 + 8 = 34`, wf(scene, 1, 'perimeter')]]} />
      <SignOff start={at(scene, 2, 0.1)} text="Try it on a waffle tonight. Happy cutting!" />
    </>
  );
};

const SCENES: Record<string, SceneComponent> = {
  intro: Intro,
  question: Question,
  asked: Asked,
  try1: Pause,
  sol1: Sol1,
  'sol1-add': Sol1Add,
  'sol1-check': Sol1Check,
  sol2: Sol2,
  traps: Traps,
  variant: Variant,
  try2: Pause2,
  'variant-answer': VarAnswer,
  recap: Recap,
};

export const Video: React.FC<{ timeline: Timeline | null }> = ({ timeline }) =>
  timeline ? <Explainer timeline={timeline} scenes={SCENES} badge="AMC 8-style · Level 5" /> : null;

// YouTube thumbnail (`<slug>-thumb`, render.sh -> poster.jpg): the off-scale grid, three known perimeters, a "?" on the border.
export const Thumb: React.FC = () => {
  const g = mkGeo(30, 90, 1.15);
  return (
    <ThumbFrame chip="AMC 8 Practice" lines={['Enough', <span key="u" style={{ color: RED }}>to Solve?</span>]}>
      <svg width={720} height={560} style={{ overflow: 'visible' }}>
        <Grid g={g} outerW={11} ls={84} />
        <circle cx={g.X[3]} cy={g.Y[0]} r={50} fill={RED} />
        <text x={g.X[3]} y={g.Y[0]} fontSize={80} fontWeight={900} fill="#fff" textAnchor="middle" dominantBaseline="central">?</text>
      </svg>
    </ThumbFrame>
  );
};

export type { Scene };
