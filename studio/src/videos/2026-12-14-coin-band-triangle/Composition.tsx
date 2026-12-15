import { createContext, useContext } from 'react';
import { Audio, Sequence, interpolate, staticFile, useCurrentFrame } from 'remotion';
import { clamp, ease, fadeUp, pop } from '../../lib/anim';
import { Explainer, at, type Scene, type SceneComponent, type Timeline } from '../../lib/Explainer';
import { Countdown } from '../../lib/PauseCard';
import { SignOff } from '../../lib/Brand';
import { Tex } from '../../lib/Tex';
import { Mark } from '../../lib/ui';
import { C } from '../../lib/theme';
import { ThumbFrame } from '../../lib/Thumb';
import WORDS from './words.json';

export const SLUG = '2026-12-14-coin-band-triangle';
const CHIME = staticFile(`${SLUG}/sfx/fs-541985.mp3`); // Freesound CC0, see sfx/FREESOUND-CREDITS.md
const TICK = staticFile(`${SLUG}/sfx/fs-668355.mp3`);

const T = String.raw;
const INF = 1e9;
const GRN = C.primary;
const OK = C.green;
const VIO = C.violet;
const AMB = '#f5a623';
const RED = C.red;
const GREY = '#d9d9d9';
const INK = '#333333';

// ---------- word timing (words.json: spoken words with frames relative to the line start) ----------
type Words = Record<string, [string, number][]>;
const WCACHE = new Map<string, [string, number][]>();
const WS = (s: Scene, i: number) => {
  const key = `${s.id}:${i}`;
  let r = WCACHE.get(key);
  if (!r) {
    r = [];
    for (const [w, t] of (WORDS as unknown as Words)[key]) for (const p of w.split('-')) if (p) r.push([p, t]);
    WCACHE.set(key, r);
  }
  return r;
};
const toks = (p: string) => p.toLowerCase().split(/[^a-z0-9']+/).filter(Boolean);
/** Scene-relative frame of a spoken phrase in line i (`skip` = word offset inside the phrase, `nth` = which occurrence). */
const wf = (s: Scene, i: number, phrase: string, skip = 0, off = 0, nth = 0) => {
  const ws = WS(s, i);
  const tk = toks(phrase);
  let seen = 0;
  for (let k = 0; k + tk.length <= ws.length; k++) {
    if (tk.every((t, j) => ws[k + j][0] === t)) {
      if (seen++ < nth) continue;
      return s.lines[i].from + ws[k + skip][1] + off;
    }
  }
  throw new Error(`phrase "${phrase}" not in line ${i} of ${s.id}`);
};
/** Frames of a run of spoken words in order, optionally starting behind a phrase. */
const sq = (s: Scene, i: number, words: string, after?: string) => {
  const ws = WS(s, i);
  let cur = 0;
  if (after) {
    const tk = toks(after);
    for (let k = 0; k + tk.length <= ws.length; k++) {
      if (tk.every((t, j) => ws[k + j][0] === t)) { cur = k + tk.length; break; }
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

const Label: React.FC<{ x: number; y: number; start: number; end?: number; size?: number; color?: string; weight?: number; center?: boolean; w?: number; children: React.ReactNode }> = ({
  x, y, start, end = INF, size = 48, color = C.ink, weight = 800, center = true, w, children,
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


// ---------- geometry (figure-local px, y down; the figure is drawn OFF-SCALE on purpose, see brief.md) ----------
type V2 = [number, number];
type Piece = { t: 'L'; x0: number; y0: number; x1: number; y1: number; len: number; head: number } | { t: 'A'; cx: number; cy: number; a0: number; sweep: number; len: number };
const rad = (d: number) => (d * Math.PI) / 180;
const deg = (r: number) => (r * 180) / Math.PI;
const r2 = (n: number) => Math.round(n * 100) / 100;

/** The outline `r` px outside a convex polygon (counter-clockwise on screen): straight pieces + circular arcs at the corners. */
function mkRound(verts: V2[], r: number) {
  const n = verts.length;
  const ed = verts.map((a, i) => {
    const b = verts[(i + 1) % n];
    const dx = b[0] - a[0], dy = b[1] - a[1], L = Math.hypot(dx, dy);
    const nx = -dy / L, ny = dx / L;
    return { a, b, L, nx, ny, ang: Math.atan2(ny, nx), hx: dx / L, hy: dy / L };
  });
  const pcs: Piece[] = [];
  let d = '';
  ed.forEach((e, i) => {
    const nx = ed[(i + 1) % n];
    const sx = e.a[0] + r * e.nx, sy = e.a[1] + r * e.ny, ex = e.b[0] + r * e.nx, ey = e.b[1] + r * e.ny;
    if (i === 0) d += `M ${r2(sx)} ${r2(sy)}`;
    d += ` L ${r2(ex)} ${r2(ey)}`;
    pcs.push({ t: 'L', x0: sx, y0: sy, x1: ex, y1: ey, len: e.L, head: Math.atan2(e.hy, e.hx) });
    const sweep = (((e.ang - nx.ang) % (2 * Math.PI)) + 2 * Math.PI) % (2 * Math.PI);
    d += ` A ${r} ${r} 0 0 0 ${r2(e.b[0] + r * nx.nx)} ${r2(e.b[1] + r * nx.ny)}`;
    pcs.push({ t: 'A', cx: e.b[0], cy: e.b[1], a0: e.ang, sweep, len: r * sweep });
  });
  d += ' Z';
  const total = pcs.reduce((a, p) => a + p.len, 0);
  const arcs = pcs.filter((p): p is Extract<Piece, { t: 'A' }> => p.t === 'A');
  const lines = pcs.filter((p): p is Extract<Piece, { t: 'L' }> => p.t === 'L');
  /** Point at fraction u of the way round, plus the travel direction (radians). */
  const pt = (u: number) => {
    let s = Math.max(0, Math.min(1, u)) * total;
    for (const p of pcs) {
      if (s <= p.len + 1e-9) {
        const k = p.len ? s / p.len : 0;
        if (p.t === 'L') return { x: p.x0 + (p.x1 - p.x0) * k, y: p.y0 + (p.y1 - p.y0) * k, h: p.head, s: u * total };
        const th = p.a0 - p.sweep * k;
        return { x: p.cx + r * Math.cos(th), y: p.cy + r * Math.sin(th), h: th - Math.PI / 2, s: u * total };
      }
      s -= p.len;
    }
    const q = pcs[0] as Extract<Piece, { t: 'L' }>;
    return { x: q.x0, y: q.y0, h: q.head, s: total };
  };
  return { d, total, pcs, arcs, lines, pt, r, ed };
}

const TRI: V2[] = [[0, 0], [320, 0], [0, -210]];
const SQV: V2[] = [[0, 0], [260, 0], [260, -260], [0, -260]];
const CP = mkRound(TRI, 45); // the coin's center path (radius 1 = 45 px)
const OUT = mkRound(TRI, 90).d; // outer edge of the track
const CPV = mkRound(SQV, 70); // variant: coin radius 2 drawn 70 px
const TRI_PTS = '0,0 320,0 0,-210';
const HN = { x: CP.ed[1].nx, y: CP.ed[1].ny }; // hypotenuse outward normal
const STRIPS = {
  bottom: '0,0 320,0 320,90 0,90',
  left: '-90,-210 0,-210 0,0 -90,0',
  hyp: `320,0 0,-210 ${r2(90 * HN.x)},${r2(-210 + 90 * HN.y)} ${r2(320 + 90 * HN.x)},${r2(90 * HN.y)}`,
};
const secG = (cx: number, cy: number, r: number, a0: number, a1: number) =>
  `M ${r2(cx)} ${r2(cy)} L ${r2(cx + r * Math.cos(a0))} ${r2(cy + r * Math.sin(a0))} A ${r} ${r} 0 ${Math.abs(a1 - a0) > Math.PI ? 1 : 0} ${a1 > a0 ? 1 : 0} ${r2(cx + r * Math.cos(a1))} ${r2(cy + r * Math.sin(a1))} Z`;
const arcG = (cx: number, cy: number, r: number, a0: number, a1: number) =>
  `M ${r2(cx + r * Math.cos(a0))} ${r2(cy + r * Math.sin(a0))} A ${r} ${r} 0 0 ${a1 > a0 ? 1 : 0} ${r2(cx + r * Math.cos(a1))} ${r2(cy + r * Math.sin(a1))}`;

type Wd = { col: string; cx: number; cy: number; a0: number; sweep: number; phi: number };
/** The corner wedges in the order they sit round the finished disc, starting at the top. */
const mkWedges = (arcs: Extract<Piece, { t: 'A' }>[], order: number[], cols: string[]): Wd[] => {
  let phi = -Math.PI / 2;
  return order.map((k, i) => {
    const a = arcs[k];
    const w = { col: cols[i], cx: a.cx, cy: a.cy, a0: a.a0, sweep: a.sweep, phi };
    phi += a.sweep;
    return w;
  });
};
const WT = mkWedges(CP.arcs, [0, 1, 2], [AMB, VIO, GRN]); // P amber, Q purple, O teal
const WSQ = mkWedges(mkRound(SQV, 140).arcs, [0, 1, 2, 3], [AMB, VIO, GRN, '#3c83f6']);
const normA = (a: number) => ((((a + Math.PI) % (2 * Math.PI)) + 2 * Math.PI) % (2 * Math.PI)) - Math.PI;

// ---------- SVG building blocks ----------
const SCtx = createContext(1);
const Fig: React.FC<{ tx: number; ty: number; s: number; children: React.ReactNode }> = ({ tx, ty, s, children }) => (
  <svg style={{ position: 'absolute', left: 0, top: 0, overflow: 'visible' }} width={1920} height={1080} viewBox="0 0 1920 1080">
    <SCtx.Provider value={s}>
      <g transform={`translate(${tx} ${ty}) scale(${s})`}>{children}</g>
    </SCtx.Provider>
  </svg>
);
const Lbl: React.FC<{ x: number; y: number; size?: number; color?: string; anchor?: 'start' | 'middle' | 'end'; start?: number; end?: number; children: React.ReactNode }> = ({
  x, y, size = 54, color = INK, anchor = 'middle', start = 0, end = INF, children,
}) => {
  const f = useCurrentFrame();
  const s = useContext(SCtx);
  if (f < start || f >= end) return null;
  return (
    <text x={x} y={y} fontSize={size / s} fontWeight={900} fill={color} textAnchor={anchor} dominantBaseline="central" opacity={ease(f, start, 8) * (1 - ease(f, end - 7, 7))}>
      {children}
    </text>
  );
};
const Tri: React.FC<{ fill?: string; opacity?: number }> = ({ fill = '#fff', opacity = 1 }) => (
  <polygon points={TRI_PTS} fill={fill} stroke={INK} strokeWidth={5} strokeLinejoin="round" opacity={opacity} />
);
const TriLabels: React.FC<{ start?: number }> = ({ start = 0 }) => (
  <>
    <Lbl x={38} y={-100} start={start}>3</Lbl>
    <Lbl x={215} y={-30} start={start}>4</Lbl>
    <Lbl x={122} y={-84} start={start}>5</Lbl>
  </>
);
/** The grey track, painted along the coin's center path up to fraction p (a 2r-wide stroke). */
const Track: React.FC<{ path?: typeof CP; p?: number; color?: string; opacity?: number; w?: number }> = ({ path = CP, p = 1, color = GREY, opacity = 1, w }) =>
  p <= 0 ? null : <path d={path.d} fill="none" stroke={color} strokeWidth={w ?? path.r * 2} pathLength={1000} strokeDasharray={p >= 1 ? undefined : 1000} strokeDashoffset={p >= 1 ? undefined : 1000 * (1 - p)} opacity={opacity} />;
const Coin: React.FC<{ u: number; path?: typeof CP; fade?: number }> = ({ u, path = CP, fade = 1 }) => {
  const q = path.pt(u);
  const rot = deg(q.s / path.r);
  return (
    <g transform={`translate(${q.x} ${q.y})`} opacity={fade}>
      <circle r={path.r} fill="rgba(12,194,129,0.20)" stroke={GRN} strokeWidth={6} />
      <g transform={`rotate(${rot})`}>
        <line x1={0} y1={0} x2={path.r * 0.78} y2={0} stroke={GRN} strokeWidth={6} strokeLinecap="round" />
      </g>
      <circle r={5} fill={GRN} />
    </g>
  );
};
/** Wedges (or just their arcs) sliding from the corners into one disc whose center is (dx, dy) in figure coordinates. */
const Assemble: React.FC<{ wedges: Wd[]; r: number; p: number; dx: number; dy: number; k?: number; arc?: boolean; opacity?: number; sw?: number }> = ({
  wedges, r, p, dx, dy, k = 1, arc = false, opacity = 0.62, sw = 3,
}) => (
  <>
    {wedges.map((w, i) => {
      const a1 = w.a0 - w.sweep;
      const dA = normA(w.phi - a1);
      // stage A (first 65%): fly and turn into place, held a little apart; stage B: close the gap
      const pa = Math.min(1, p / 0.65), pb = Math.max(0, (p - 0.65) / 0.35);
      const gap = 0.6 * r * (1 - pb) * (p > 0 ? 1 : 0);
      const mid = w.phi + w.sweep / 2;
      const tX = dx + gap * Math.cos(mid), tY = dy + gap * Math.sin(mid);
      const tr = `translate(${w.cx + (tX - w.cx) * pa} ${w.cy + (tY - w.cy) * pa}) rotate(${deg(dA) * pa}) scale(${1 + (k - 1) * p}) translate(${-w.cx} ${-w.cy})`;
      return arc ? (
        <path key={i} d={arcG(w.cx, w.cy, r, w.a0, a1)} transform={tr} fill="none" stroke={w.col} strokeWidth={10} strokeLinecap="round" />
      ) : (
        <path key={i} d={secG(w.cx, w.cy, r, w.a0, a1)} transform={tr} fill={w.col} fillOpacity={opacity} stroke="#fff" strokeWidth={sw} strokeLinejoin="round" />
      );
    })}
  </>
);
const Strips: React.FC<{ fill?: string; stroke?: string; lift?: number; opacity?: number }> = ({ fill = '#c9cedb', stroke = '#9aa1b3', lift = 0, opacity = 1 }) => (
  <g opacity={opacity} fill={fill} stroke={stroke} strokeWidth={3} strokeLinejoin="round">
    <polygon points={STRIPS.bottom} transform={`translate(0 ${lift})`} />
    <polygon points={STRIPS.left} transform={`translate(${-lift} 0)`} />
    <polygon points={STRIPS.hyp} transform={`translate(${r2(lift * HN.x)} ${r2(lift * HN.y)})`} />
  </g>
);
const GapOutlines: React.FC<{ color?: string; opacity?: number; dash?: string }> = ({ color = INK, opacity = 1, dash = '12 9' }) => (
  <g fill="none" stroke={color} strokeWidth={5} strokeDasharray={dash} opacity={opacity}>
    {WT.map((w, i) => <path key={i} d={secG(w.cx, w.cy, 90, w.a0, w.a0 - w.sweep)} />)}
  </g>
);

// ---------- cards and choices (HTML) ----------
const CHOICES = ['24', '24 + π', '36', '24 + 4π', '48 + 4π'];
const Hi: React.FC<{ on: number; children: React.ReactNode }> = ({ on, children }) => (on >= INF ? <span>{children}</span> : <Mark on={on}>{children}</Mark>);
const QCard: React.FC<{ sz?: number; m?: number[] }> = ({ sz = 48, m = [] }) => {
  const f = useCurrentFrame();
  const g = (i: number) => m[i] ?? INF;
  return (
    <div style={{ background: C.card, borderRadius: 28, padding: '14px 36px', boxShadow: '0 6px 24px rgba(30,40,80,0.08)', fontSize: sz, fontWeight: 700, lineHeight: 1.36, ...fadeUp(f, 0, 8) }}>
      A <Hi on={g(0)}>coin with radius 1</Hi> rolls <Hi on={g(2)}>all the way around</Hi> the <Hi on={g(1)}>outside</Hi> of a triangle with sides 3, 4 and 5, <Hi on={g(3)}>always touching</Hi> it. What is the <Hi on={g(4)}>area of the shaded region</Hi> the coin passes over?
    </div>
  );
};
const ChoiceGrid: React.FC<{ size?: number; lights?: number[]; start?: number }> = ({ size = 48, lights = [], start = 0 }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ display: 'flex', flexWrap: 'wrap', gap: 16, marginTop: 20, ...fadeUp(f, start, 8) }}>
      {CHOICES.map((c, i) => {
        const l = lights[i] === undefined ? 0 : ease(f, lights[i], 8);
        return (
          <div key={i} style={{ whiteSpace: 'nowrap', background: l > 0.5 ? 'rgba(123,97,255,0.14)' : C.card, border: `4px solid ${l > 0.5 ? VIO : 'transparent'}`, borderRadius: 18, padding: '6px 24px', fontSize: size, fontWeight: 800, boxShadow: '0 4px 14px rgba(30,40,80,0.08)' }}>
            <span style={{ color: VIO }}>{'ABCDE'[i]}</span>&nbsp;&nbsp;{c}
          </div>
        );
      })}
    </div>
  );
};
const QBox: React.FC<{ x: number; y: number; w: number; m?: number[]; lights?: number[] }> = ({ x, y, w, m, lights }) => (
  <div style={{ position: 'absolute', left: x, top: y, width: w }}>
    <QCard m={m} />
    <ChoiceGrid lights={lights} />
  </div>
);
/** The variant card (no choices). */
const VCard: React.FC<{ x: number; y: number; w: number }> = ({ x, y, w }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, boxSizing: 'border-box', background: C.card, borderRadius: 28, padding: '14px 36px', boxShadow: '0 6px 24px rgba(30,40,80,0.08)', fontSize: 48, fontWeight: 700, lineHeight: 1.36, ...fadeUp(f, 0, 8) }}>
      A coin with radius 2 rolls all the way around the outside of a square with side 5. What is the area of the region it passes over?
    </div>
  );
};

/** A phrase-timed overlay row: parts appear at their own frames. */
const Row: React.FC<{ x: number; y: number; parts: [string, number][]; size?: number; color?: string; end?: number; center?: boolean }> = ({ x, y, parts, size = 60, color = C.ink, end = INF, center = false }) => (
  <EqSplit x={x} y={y} parts={parts} size={size} color={color} end={end} center={center} />
);

const lerp = (a: number, b: number, t: number) => a + (b - a) * t;
const cl01 = (x: number) => Math.max(0, Math.min(1, x));
/** Coin's lap progress: 0 until `from`, 1 at `from + dur`. */
const lap = (f: number, from: number, dur: number) => cl01((f - from) / dur);

// ---------- intro ----------
const Intro: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const u = lap(f, 0, 150);
  return (
    <>
      <Fig tx={778} ty={575} s={1.3}>
        <Track p={u} />
        <Tri />
        <TriLabels />
        <Coin u={u} />
      </Fig>
      <Chip x={1300} y={330} start={wf(scene, 0, 'twenty four')} color={RED} size={72}>Nell: 24</Chip>
      <Chip x={960} y={700} center start={wf(scene, 0, 'spot her')} color={VIO} size={64}>Spot her mistake!</Chip>
    </>
  );
};

// ---------- question ----------
const FIG1 = { tx: 560, ty: 560, s: 1 };
const Question: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L3 = at(scene, 2), L3n = scene.lines[2].frames;
  const L4 = wf(scene, 3, 'area');
  const u = lap(f, L3, L3n - 20);
  const pulse = Math.sin(Math.PI * cl01((f - L4) / 45));
  const lights = [wf(scene, 4, 'twenty four'), wf(scene, 4, 'twenty four', 0, 0, 1), wf(scene, 4, 'thirty six'), wf(scene, 4, 'twenty four', 0, 0, 2), wf(scene, 4, 'forty eight')];
  const m = [wf(scene, 1, 'coin with radius'), wf(scene, 1, 'outside'), wf(scene, 2, 'all the way'), wf(scene, 2, 'always touches'), L4];
  return (
    <>
      <Fig {...FIG1}>
        <Track />
        <Track color="#8f97aa" opacity={pulse * 0.8} />
        <Tri />
        <TriLabels />
        <Coin u={u} />
      </Fig>
      <Chip x={560} y={690} center start={wf(scene, 1, 'radius one')} end={L3} color={GRN} soft size={52}>r = 1</Chip>
      <QBox x={1000} y={160} w={880} m={m} lights={lights} />
    </>
  );
};

// ---------- asked ----------
const Asked: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L2 = at(scene, 1);
  const u = lap(f, 6, 130);
  const glow = ease(f, L2, 14);
  return (
    <>
      <Fig {...FIG1}>
        <Track />
        <Track color={VIO} opacity={glow * 0.35} w={104} />
        <Tri />
        <TriLabels />
        <Coin u={u} fade={1 - glow} />
      </Fig>
      <Chip x={130} y={225} start={wf(scene, 1, 'area')} color={VIO} size={60}>area = ?</Chip>
      <QBox x={1000} y={160} w={880} />
    </>
  );
};

// ---------- pause (try1) ----------
const Pause: SceneComponent = ({ scene }) => (
  <>
    <Fig tx={300} ty={600} s={0.8}>
      <Track />
      <Tri />
      <TriLabels />
      <Coin u={0} />
    </Fig>
    <QBox x={640} y={150} w={760} />
    <Countdown scene={scene} seconds={5} x={1650} y={590} tick={TICK} />
  </>
);

// ---------- sol1: strips ----------
const Sol1Strips: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L2 = at(scene, 1), L3 = at(scene, 2), L4 = at(scene, 3), L5 = at(scene, 4);
  const cut = wf(scene, 0, 'pieces');
  const fade = ease(f, cut - 6, 20);
  const lift = 14 * ease(f, cut + 6, 22);
  const coinOn = ease(f, L2, 10) * (1 - ease(f, L3, 8));
  const [w3, w4, w5] = [wf(scene, 2, 'three by two'), wf(scene, 2, 'four by two'), wf(scene, 2, 'five by two')];
  const blink = f >= L5 ? 0.25 + 0.75 * Math.abs(Math.sin((f - L5) / 11)) : 0;
  const eq2 = sq(scene, 1, 'two times radius two', 'wide');
  const eq4 = [wf(scene, 3, 'six'), wf(scene, 3, 'eight'), wf(scene, 3, 'ten'), wf(scene, 3, 'twenty four')];
  return (
    <>
      <Fig {...FIG1}>
        <Track opacity={1 - fade} />
        <path d={OUT} fill="none" stroke="#c4cad8" strokeWidth={4} strokeDasharray="10 8" opacity={fade} />
        <Strips lift={lift} opacity={ease(f, cut, 10)} />
        <Tri />
        <TriLabels />
        <g transform={`translate(0 ${lift})`} opacity={coinOn}>
          <circle cx={160} cy={45} r={45} fill="rgba(12,194,129,0.20)" stroke={GRN} strokeWidth={6} />
          <line x1={160} y1={0} x2={160} y2={90} stroke={INK} strokeWidth={5} />
          <polygon points="160,0 150,16 170,16" fill={INK} />
          <polygon points="160,90 150,74 170,74" fill={INK} />
          <Lbl x={236} y={45} color={INK} size={60} start={L2 + 20}>2</Lbl>
        </g>
        <Lbl x={160} y={r2(45 + 14)} size={54} start={w4} color={INK}>4 × 2</Lbl>
        <Lbl x={-114} y={-105} anchor="end" size={54} start={w3}>3 × 2</Lbl>
        <Lbl x={262} y={-215} anchor="start" size={54} start={w5}>5 × 2</Lbl>
        <g opacity={blink}>
          <GapOutlines color={RED} />
        </g>
      </Fig>
      <Row x={1000} y={190} end={L4} parts={[[T`\text{width} =`, eq2[0] - 12], [T`2 \times \text{radius} =`, eq2[0]], [T`2`, eq2[3]]]} />
      <Row x={1000} y={300} parts={[[T`6`, eq4[0]], [T`{}+8`, eq4[1]], [T`{}+10`, eq4[2]], [T`{}=24`, eq4[3]]]} />
      <Chip x={1000} y={420} start={wf(scene, 3, "nell's")} color={RED} size={60}>Nell: 24</Chip>
    </>
  );
};

// ---------- sol1: corners ----------
const PX = 320;
const Sol1Corners: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const [L2, L3, L4, L6] = [1, 2, 3, 5].map((i) => at(scene, i));
  const zin = ease(f, 0, 24), zout = ease(f, L6, 26);
  const k = zin * (1 - zout);
  const s = lerp(1, 1.4, k);
  const tx = lerp(560, 860 - 1.4 * PX, k);
  const ty = lerp(560, 610, k);
  const wP = WT[0];
  const swing = lap(f, 14, L2 - 24);
  const aNow = wP.a0 - wP.sweep * swing;
  const cc = { x: PX + 45 * Math.cos(aNow), y: 45 * Math.sin(aNow) };
  const ring = ease(f, wf(scene, 2, 'all the way'), 50);
  const triAng = { a0: Math.PI, a1: Math.PI + Math.atan2(210, 320) };
  const hx = CP.ed[1].hx, hy = CP.ed[1].hy; // direction P -> Q
  const sqm = (ux: number, uy: number, vx: number, vy: number, z: number) =>
    `${PX},0 ${PX + ux * z},${uy * z} ${PX + (ux + vx) * z},${(uy + vy) * z} ${PX + vx * z},${vy * z}`;
  const a2 = rad(20);
  const slide = ease(f, wf(scene, 6, 'fit'), 52);
  const DX = 1320 - 560, DY = 500 - 560; // disc center in figure coordinates (base camera)
  const [p6b, p6c] = [wf(scene, 5, 'times'), wf(scene, 5, 'five hundred forty', 2)];
  const [m1, m2] = [wf(scene, 5, 'minus'), wf(scene, 6, 'three hundred sixty', 2)];
  return (
    <>
      <Fig tx={tx} ty={ty} s={s}>
        <path d={OUT} fill="none" stroke="#c4cad8" strokeWidth={4} strokeDasharray="10 8" />
        <Strips fill="#e6e9f0" stroke="#c4cad8" />
        <Tri />
        {slide === 0 ? (
          <>
            <path d={secG(PX, 0, 90, wP.a0, aNow)} fill={AMB} fillOpacity={0.62} />
            <path d={secG(WT[1].cx, WT[1].cy, 90, WT[1].a0, WT[1].a0 - WT[1].sweep)} fill={VIO} fillOpacity={0.62 * ease(f, L6 + 12, 14)} />
            <path d={secG(WT[2].cx, WT[2].cy, 90, WT[2].a0, WT[2].a0 - WT[2].sweep)} fill={GRN} fillOpacity={0.62 * ease(f, L6 + 30, 14)} />
          </>
        ) : (
          <Assemble wedges={WT} r={90} p={slide} dx={DX} dy={DY} k={104 / 90} />
        )}
        {/* L2: radius 2 vs the ghost 1 */}
        <g opacity={ease(f, L2, 10) * (1 - ease(f, L3, 8))}>
          <line x1={PX} y1={0} x2={PX + 90 * Math.cos(a2)} y2={90 * Math.sin(a2)} stroke={INK} strokeWidth={5} />
          <circle cx={PX + 90 * Math.cos(a2)} cy={90 * Math.sin(a2)} r={6} fill={INK} />
          <line x1={PX} y1={0} x2={PX + 45 * Math.cos(wP.a0 - wP.sweep)} y2={45 * Math.sin(wP.a0 - wP.sweep)} stroke={RED} strokeWidth={5} strokeDasharray="8 6" />
        </g>
        <Lbl x={PX + 62 * Math.cos(a2) + 34} y={62 * Math.sin(a2) + 36} size={64} start={wf(scene, 1, 'two')} end={L3}>2</Lbl>
        <Lbl x={PX + 12} y={-60} size={64} color={RED} start={wf(scene, 1, 'not one')} end={L3}>1</Lbl>
        <line x1={PX - 12} y1={-76} x2={PX + 14} y2={-36} stroke={RED} strokeWidth={5} opacity={ease(f, wf(scene, 1, 'not one'), 10) * (1 - ease(f, L3, 8))} />
        {/* L3: the full turn */}
        <circle cx={PX} cy={0} r={104} fill="none" stroke={VIO} strokeWidth={6} strokeDasharray={653} strokeDashoffset={653 * (1 - ring)} transform={`rotate(-90 ${PX} 0)`} opacity={1 - ease(f, L4, 10)} />
        {/* L4: the triangle's angle and the two right angles */}
        <g opacity={ease(f, wf(scene, 3, 'take away'), 10) * (1 - ease(f, L6 - 10, 12))}>
          <path d={secG(PX, 0, 58, triAng.a0, triAng.a1)} fill="rgba(123,97,255,0.25)" stroke={VIO} strokeWidth={4} />
          <polygon points={sqm(-1, 0, 0, 1, 34)} fill="none" stroke={INK} strokeWidth={4} opacity={ease(f, wf(scene, 3, 'right angles'), 8)} />
          <polygon points={sqm(hx, hy, HN.x, HN.y, 34)} fill="none" stroke={INK} strokeWidth={4} opacity={ease(f, wf(scene, 3, 'right angles'), 8)} />
        </g>
        <g transform={`translate(${cc.x} ${cc.y})`} opacity={ease(f, 4, 8) * (1 - ease(f, L4, 12))}>
          <circle r={45} fill="rgba(12,194,129,0.20)" stroke={GRN} strokeWidth={6} />
          <circle r={5} fill={GRN} />
        </g>
      </Fig>
      <Label x={1100} y={330} center={false} size={64} weight={900} color={VIO} start={wf(scene, 2, 'three hundred sixty')} end={L4}>360°</Label>
      <Label x={1090} y={600} center={false} size={56} color={AMB} start={wf(scene, 4, 'one hundred eighty')} end={L6}>
        <Tex tex={T`180^\circ - \text{angle}`} size={64} color={AMB} />
      </Label>
      <Row x={1000} y={190} parts={[[T`3 \times 180^\circ =`, p6b], [T`540^\circ`, p6c]]} />
      <Row x={1000} y={280} parts={[[T`540^\circ - 180^\circ =`, m1], [T`360^\circ`, m2]]} />
      <Chip x={1320} y={655} center soft color={INK} size={56} start={wf(scene, 6, 'fit') + 40}>360°</Chip>
    </>
  );
};

// ---------- sol1: total ----------
const Sol1Total: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L2 = at(scene, 1), L3 = at(scene, 2);
  const end = lineEnd(scene, 2);
  const row = sq(scene, 0, 'pi times two times two four pi', 'area');
  const ans = sq(scene, 2, 'twenty four plus four pi');
  return (
    <>
      <Fig {...FIG1}>
        <Assemble wedges={WT} r={90} p={1} dx={1320 - 560} dy={500 - 560} k={104 / 90} />
        <line x1={760} y1={-60} x2={760 + 104} y2={-60} stroke={INK} strokeWidth={5} />
        <Lbl x={812} y={-90} size={56} start={wf(scene, 0, 'radius two', 1)}>2</Lbl>
      </Fig>
      <Row x={1320} y={625} center parts={[[T`\pi \times 2 \times 2 =`, row[0]], [T`4\pi`, wf(scene, 0, 'four pi')]]} />
      {/* L2: strips + circle */}
      <Fig tx={470} ty={560} s={0.75}>
        <g opacity={ease(f, L2, 12)}>
          <Strips />
          <Tri />
          <TriLabels />
        </g>
      </Fig>
      <Label x={575} y={290} size={60} start={L2 + 6}>strips</Label>
      <Label x={960} y={470} size={96} start={L2 + 6}>+</Label>
      <Label x={1320} y={290} size={60} start={L2 + 6}>circle</Label>
      {/* L3: the total */}
      <Row x={960} y={165} center size={96} color={OK} parts={[[T`24`, ans[0]], [T`+`, ans[2]], [T`4\pi`, ans[3]]]} />
      <Chip x={960} y={770} center start={wf(scene, 2, 'choice d')} color={OK} size={60}>D&nbsp;&nbsp;24 + 4π ✓</Chip>
      <Chime start={end} />
    </>
  );
};

// ---------- sol2: follow the center ----------
const DashPath: React.FC<{ id: string; p: number; color?: string; w?: number }> = ({ id, p, color = VIO, w = 8 }) => (
  <>
    <mask id={id} maskUnits="userSpaceOnUse" x={-300} y={-400} width={900} height={700}>
      <path d={CP.d} fill="none" stroke="#fff" strokeWidth={30} pathLength={1000} strokeDasharray={1000} strokeDashoffset={1000 * (1 - p)} />
    </mask>
    <path d={CP.d} fill="none" stroke={color} strokeWidth={w} strokeDasharray="16 12" mask={`url(#${id})`} />
  </>
);
const Sol2: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L2 = at(scene, 1), L3 = at(scene, 2), L4 = at(scene, 3), L5 = at(scene, 4), L6 = at(scene, 5), L7 = at(scene, 6);
  const trav = lap(f, 14, scene.lines[0].frames - 40);
  const dotU = f < L5 ? trav : 1;
  const hi = ease(f, L2, 10);
  const slide = ease(f, wf(scene, 2, 'full circle'), 50);
  const arcOn = ease(f, wf(scene, 2, 'swings'), 10);
  const roll = lap(f, wf(scene, 4, 'paints'), wf(scene, 4, 'roller') - wf(scene, 4, 'paints') + 30);
  const rq = CP.pt(roll);
  const nx = -Math.sin(rq.h), ny = Math.cos(rq.h);
  const e3 = sq(scene, 1, 'three four five twelve', 'travels');
  const e4 = sq(scene, 3, 'twelve plus two pi');
  const p4 = wf(scene, 3, 'twelve');
  const e6 = [wf(scene, 5, 'twelve'), wf(scene, 5, 'times'), wf(scene, 5, 'twenty four')];
  const CIRC = { x: 1640 - 560, y: 250 - 560 };
  return (
    <>
      <Fig {...FIG1}>
        <Track opacity={0.3} />
        {f >= L5 && <Track p={roll} color="#b7bfd0" />}
        <Tri />
        <TriLabels />
        <DashPath id="cpm" p={trav} />
        {/* L2: straight parts */}
        <g stroke={VIO} strokeWidth={12} strokeLinecap="round" opacity={hi * (1 - ease(f, L3, 8))}>
          {CP.lines.map((l, i) => <line key={i} x1={l.x0} y1={l.y0} x2={l.x1} y2={l.y1} />)}
        </g>
        {/* L3: the arcs, then one small circle */}
        {f >= wf(scene, 2, 'swings') && (
          <g opacity={arcOn}>
            <Assemble wedges={WT} r={45} p={slide} dx={CIRC.x} dy={CIRC.y} arc />
          </g>
        )}
        {/* the coin as a dot with a faint outline */}
        {f < L5 && (
          <g transform={`translate(${CP.pt(dotU).x} ${CP.pt(dotU).y})`}>
            <circle r={45} fill="none" stroke={GRN} strokeWidth={4} opacity={0.35} />
            <circle r={10} fill={GRN} />
          </g>
        )}
        {/* L1: the gap between side and path */}
        <g opacity={ease(f, wf(scene, 0, 'one away'), 10)}>
          <line x1={275} y1={2} x2={275} y2={43} stroke={INK} strokeWidth={4} />
          <polygon points="275,0 268,12 282,12" fill={INK} />
          <polygon points="275,45 268,33 282,33" fill={INK} />
        </g>
        <Lbl x={308} y={22} size={54} start={wf(scene, 0, 'one away')}>1</Lbl>
        {/* L5: the roller */}
        {f >= L5 && f < L6 && (
          <line x1={rq.x - 45 * nx} y1={rq.y - 45 * ny} x2={rq.x + 45 * nx} y2={rq.y + 45 * ny} stroke={VIO} strokeWidth={16} strokeLinecap="round" />
        )}
      </Fig>
      <Row x={1000} y={170} parts={[[T`3`, e3[0]], [T`{}+4`, e3[1]], [T`{}+5`, e3[2]], [T`{}=12`, e3[3]]]} />
      <Label x={1696} y={238} center={false} size={50} color={VIO} start={wf(scene, 2, 'two pi', 0, 0, 0)}>2π long</Label>
      <Row x={1000} y={300} parts={[[T`\text{path} =`, p4 - 6], [T`12`, e4[0]], [T`{}+2\pi`, e4[2]]]} />
      <Chip x={1000} y={420} start={wf(scene, 4, 'two wide')} color={VIO} soft size={56}>width 2</Chip>
      <Row x={1000} y={510} parts={[[T`\text{length} \times \text{width}`, wf(scene, 4, 'length')]]} />
      <Row x={980} y={620} color={OK} parts={[[T`(12 + 2\pi)`, e6[0]], [T`\times 2 =`, e6[1]], [T`24 + 4\pi`, e6[2]]]} />
      <Chip x={960} y={715} center start={L7} color={VIO} soft size={52}>Pick it when you know the center's path</Chip>
    </>
  );
};

// ---------- traps ----------
const TCard: React.FC<{ start: number; end?: number; text: string }> = ({ start, end = INF, text }) => (
  <>
    <Card x={80} y={170} w={560} h={120} start={start} end={end} />
    <Label x={110} y={190} center={false} size={72} color={RED} weight={900} start={start + 4} end={end}>{text}</Label>
  </>
);
const INNER = ['0,0 320,0 320,-90 0,-90', '0,0 90,0 90,-210 0,-210', `0,0 ${r2(-90 * HN.x + 320)},${r2(-90 * HN.y)} 320,0`];
const Traps: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const [L2, L3, L4, L5, L6] = [1, 2, 3, 4, 5].map((i) => at(scene, i));
  const grow = ease(f, wf(scene, 2, 'two'), 30);
  const rr = lerp(45, 90, grow);
  const r4 = [wf(scene, 3, 'four pi'), wf(scene, 3, 'twelve'), wf(scene, 3, 'took pi'), wf(scene, 3, 'as three', 1)];
  const e6 = [wf(scene, 5, 'twelve'), wf(scene, 5, 'four'), wf(scene, 5, 'forty eight')];
  const both = f >= L5;
  return (
    <>
      <Fig tx={760} ty={600} s={1}>
        <Track opacity={f >= L4 ? 1 : 0} />
        <Strips opacity={f >= L4 ? 0 : 1} />
        <GapOutlines color={RED} opacity={f < L4 ? 1 : 0} />
        <Tri />
        {both && (
          <g>
            <clipPath id="tclip"><polygon points={TRI_PTS} /></clipPath>
            <g clipPath="url(#tclip)" fill={RED} fillOpacity={0.4 * ease(f, L5 + 10, 14)} stroke={RED} strokeWidth={3}>
              {INNER.map((p, i) => <polygon key={i} points={p} />)}
            </g>
          </g>
        )}
        <TriLabels />
        {both && (
          <g stroke={RED} strokeWidth={12} strokeLinecap="round" opacity={ease(f, wf(scene, 5, 'never'), 10)}>
            <line x1={15} y1={-75} x2={75} y2={-15} />
            <line x1={75} y1={-75} x2={15} y2={-15} />
          </g>
        )}
      </Fig>
      <TCard start={0} end={L2} text="A  24" />
      <TCard start={L2} end={L4} text="B  24 + π" />
      <TCard start={L4} end={L5} text="C  36" />
      <TCard start={L5} text="E  48 + 4π" />
      {/* B: the corner disc */}
      <svg style={{ position: 'absolute', left: 0, top: 0 }} width={1920} height={1080}>
        {f >= L2 && f < L4 && (
          <g opacity={ease(f, L2, 10) * (1 - ease(f, L4 - 8, 8))}>
            <circle cx={1560} cy={470} r={rr} fill={grow > 0.5 ? 'rgba(33,196,93,0.22)' : 'rgba(239,67,67,0.18)'} stroke={grow > 0.5 ? OK : RED} strokeWidth={8} />
            <circle cx={1560} cy={470} r={6} fill={INK} />
          </g>
        )}
      </svg>
      <Label x={1560} y={600} size={60} color={RED} start={wf(scene, 1, 'radius one')} end={wf(scene, 2, 'two')}>radius 1</Label>
      <Label x={1560} y={600} size={60} color={OK} start={wf(scene, 2, 'two')} end={L4}>radius 2</Label>
      {/* C */}
      <Row x={1180} y={330} end={L5} parts={[[T`24 + 4 \times`, r4[2]], [rc('3'), r4[3]], [T`{}= 36`, r4[3] + 8]]} />
      <Row x={1180} y={440} end={L5} parts={[[T`4\pi > 12`, r4[0]]]} />
      {/* E */}
      <Row x={1200} y={330} parts={[[T`12 \times 4 =`, e6[0]], [T`48`, e6[2]]]} />
      <Label x={1200} y={450} center={false} size={56} color={RED} start={wf(scene, 5, 'never')}>never inside ✗</Label>
    </>
  );
};

// ---------- variant ----------
const VFIG = { tx: 600, ty: 620, s: 1 };
const SqFig: React.FC<{ u: number; track?: number; five?: boolean; wedges?: boolean }> = ({ u, track = 1, five = true }) => (
  <>
    <Track path={CPV} p={track} />
    <polygon points="0,0 260,0 260,-260 0,-260" fill="#fff" stroke={INK} strokeWidth={5} strokeLinejoin="round" />
    {five && <Lbl x={130} y={-130} size={64}>5</Lbl>}
    <Coin u={u} path={CPV} />
  </>
);
const Variant: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const u = lap(f, 20, 200);
  return (
    <>
      <Chip x={60} y={175} start={0} color={GRN} size={56}>Your turn!</Chip>
      <Fig {...VFIG}>
        <SqFig u={u} track={u} />
      </Fig>
      <VCard x={1060} y={250} w={800} />
    </>
  );
};
const Pause2: SceneComponent = ({ scene }) => (
  <>
    <Chip x={60} y={175} start={0} color={GRN} size={56}>Your turn!</Chip>
    <Fig tx={340} ty={600} s={0.8}>
      <SqFig u={0} track={1} />
    </Fig>
    <VCard x={700} y={190} w={700} />
    <Countdown scene={scene} seconds={5} x={1670} y={590} tick={TICK} />
  </>
);

// ---------- variant answer ----------
const VarAnswer: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const [L2, L3, L4, L5] = [1, 2, 3, 4].map((i) => at(scene, i));
  const end = lineEnd(scene, 4);
  const slide = ease(f, wf(scene, 1, 'together'), 50);
  const DX = (1100 - 520) / 0.9, DY = (600 - 560) / 0.9;
  const sd = sq(scene, 0, 'twenty twenty four eighty', 'add');
  const wide = wf(scene, 0, 'four wide');
  return (
    <>
      <Fig tx={520} ty={560} s={0.9}>
        <Track path={CPV} p={1} />
        <polygon points="0,0 260,0 260,-260 0,-260" fill="#fff" stroke={INK} strokeWidth={5} strokeLinejoin="round" />
        <g opacity={ease(f, wide, 10) * (1 - ease(f, L2, 8))}>
          <line x1={130} y1={3} x2={130} y2={137} stroke={INK} strokeWidth={5} />
          <polygon points="130,0 120,18 140,18" fill={INK} />
          <polygon points="130,140 120,122 140,122" fill={INK} />
          <Lbl x={176} y={70} size={64} start={wide}>4</Lbl>
        </g>
        {f >= wf(scene, 1, 'corners') && (
          <Assemble wedges={WSQ} r={140} p={slide} dx={DX} dy={DY} />
        )}
        {f >= wf(scene, 1, 'radius four') && (
          <>
            <line x1={DX} y1={DY} x2={DX + 140} y2={DY} stroke={INK} strokeWidth={5} opacity={slide} />
            <Lbl x={DX + 70} y={DY - 34} size={64} start={wf(scene, 1, 'radius four', 1)}>4</Lbl>
          </>
        )}
      </Fig>
      <Row x={1300} y={125} end={INF} parts={[[T`\text{sides} =`, sd[0] - 14], [T`20`, sd[0]]]} />
      <Row x={1300} y={210} parts={[[T`20 \times 4 =`, sd[1]], [T`80`, sd[3]]]} />
      <Row x={1100} y={790} center parts={[[T`\pi \times 4 \times 4 =`, wf(scene, 2, 'pi')], [T`16\pi`, wf(scene, 2, 'sixteen pi')]]} />
      <Row x={1300} y={310} size={56} parts={[[T`\text{strips} + \text{circle}`, L4 + 14]]} end={L5} />
      <Row x={1300} y={300} size={84} color={OK} parts={[[T`80`, wf(scene, 4, 'eighty')], [T`{}+`, wf(scene, 4, 'plus')], [T`16\pi`, wf(scene, 4, 'sixteen pi')]]} />
      <Chime start={end} />
    </>
  );
};

// ---------- recap ----------
const RFIG = { tx: 560, ty: 620, s: 1.2 };
const Recap: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L2 = at(scene, 1), L3 = at(scene, 2);
  const slide = ease(f, wf(scene, 1, 'full circle'), 50);
  const DX = (1450 - 560) / 1.2, DY = (420 - 620) / 1.2;
  const st = wf(scene, 0, 'strips'), co = wf(scene, 0, 'wedges');
  return (
    <>
      <Fig {...RFIG}>
        <Track opacity={0.35} />
        <Strips />
        <Tri />
        <Assemble wedges={WT} r={90} p={slide} dx={DX} dy={DY} opacity={0.7 * ease(f, co, 14)} />
      </Fig>
      <svg style={{ position: 'absolute', left: 0, top: 0 }} width={1920} height={1080}>
        <g stroke={INK} strokeWidth={4} opacity={1 - ease(f, L2, 8)}>
          <line x1={1240} y1={380} x2={1038} y2={470} opacity={ease(f, st, 10)} />
          <line x1={1240} y1={640} x2={1020} y2={580} opacity={ease(f, co, 10)} />
        </g>
      </svg>
      <Chip x={1250} y={330} start={st} end={L2} color={GRN} soft size={64}>strips</Chip>
      <Chip x={1250} y={640} start={co} end={L2} color={AMB} soft size={64}>corners</Chip>
      <Label x={1450} y={580} size={60} weight={900} start={wf(scene, 1, 'full circle') + 40} end={L3 + 300}>no dents → one full circle</Label>
      <Label x={1450} y={670} size={60} weight={900} color={VIO} start={wf(scene, 1, 'its radius') + 10} end={L3 + 300}>radius = coin's width</Label>
      <SignOff start={at(scene, 2, 0.1)} text="Keep those coins rolling!" />
    </>
  );
};

const SCENES: Record<string, SceneComponent> = {
  intro: Intro,
  question: Question,
  asked: Asked,
  try1: Pause,
  'sol1-strips': Sol1Strips,
  'sol1-corners': Sol1Corners,
  'sol1-total': Sol1Total,
  sol2: Sol2,
  traps: Traps,
  variant: Variant,
  try2: Pause2,
  'variant-answer': VarAnswer,
  recap: Recap,
};

export const Video: React.FC<{ timeline: Timeline | null }> = ({ timeline }) =>
  timeline ? <Explainer timeline={timeline} scenes={SCENES} badge="AMC 8-style · Level 5" /> : null;

// YouTube thumbnail (`<slug>-thumb`, render.sh -> poster.jpg): the triangle, its grey track and the coin mid-roll. No answer, no choices.
export const Thumb: React.FC = () => {
  const u = 0.52;
  return (
    <ThumbFrame chip="AMC 8 Practice" lines={['Think', <span key="u">It's <span style={{ color: RED }}>24?</span></span>]}>
      <svg width={640} height={540} viewBox="-100 -300 480 405" style={{ overflow: 'visible' }}>
        <Track />
        <Tri />
        <text x={38} y={-100} fontSize={48} fontWeight={900} fill={INK} textAnchor="middle" dominantBaseline="central">3</text>
        <text x={215} y={-30} fontSize={48} fontWeight={900} fill={INK} textAnchor="middle" dominantBaseline="central">4</text>
        <text x={122} y={-84} fontSize={48} fontWeight={900} fill={INK} textAnchor="middle" dominantBaseline="central">5</text>
        <Coin u={u} />
      </svg>
    </ThumbFrame>
  );
};

export type { Scene };
void Sequence;
void interpolate;
void clamp;
