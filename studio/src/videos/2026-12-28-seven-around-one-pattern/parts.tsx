import { Audio, Sequence, staticFile, useCurrentFrame } from 'remotion';
import { ease, range } from '../../lib/anim';
import { type Scene, at } from '../../lib/Explainer';
import { Tex } from '../../lib/Tex';
import WORDS from './words.json';
import { C } from '../../lib/theme';

export const SLUG = '2026-12-28-seven-around-one-pattern';
export const CHIME = staticFile(`${SLUG}/sfx/fs-541985.mp3`);
export const TICK = staticFile(`${SLUG}/sfx/fs-668355.mp3`);

// remainder colours: 0 gray, 1 green, 2 purple
export const COLF = ['#9ca3af', '#0cc281', '#7b61ff'];
export const COLS = ['#6b7280', '#0aa069', '#6247e0'];
export const COLT = ['#6b7280', '#0aa069', '#7b61ff']; // text-safe
export const RD = '#ef4343';
export const GN = '#21c45d';
export const GREY = '#b4bccb';
export const colName = ['gray', 'green', 'purple'];

export const tc = (col: string, t: string) => `\\textcolor{${col}}{${t}}`;

/** Window opacity: fades in at a (a < 0 = already there), fades out at b. */
export const win = (f: number, a: number, b?: number) => (a < 0 ? 1 : ease(f, a, 10)) * (b === undefined ? 1 : 1 - ease(f, b, 10));

type Words = Record<string, [string, number][]>;
const WS = (s: Scene, i: number): [string, number][] =>
  (WORDS as unknown as Words)[`${s.id}:${i}`].flatMap(([w, f]) => w.split('-').map((p): [string, number] => [p, f]));
const toks = (p: string) => p.toLowerCase().split(/[^a-z0-9']+/).filter(Boolean);

/** Frame where `phrase` starts (w = 0) or where its last word starts + 12 (w = 1) in line i, from word timing (words.json). nth = which occurrence. */
export const wt = (s: Scene, i: number, phrase: string, w = 0, nth = 0) => {
  const ws = WS(s, i);
  const t = toks(phrase);
  let seen = 0;
  for (let k = 0; k + t.length <= ws.length; k++) {
    if (t.every((x, j) => ws[k + j][0] === x)) {
      if (seen++ < nth) continue;
      return s.lines[i].from + (w === 0 ? ws[k][1] : ws[k + t.length - 1][1] + 12);
    }
  }
  throw new Error(`wt: "${phrase}" not in line ${i} of ${s.id}`);
};
/** Start frames of spoken words in order (other words in between are skipped). */
export const wq = (s: Scene, i: number, words: string) => {
  const ws = WS(s, i);
  let cur = 0;
  return toks(words).map((x) => {
    let k = cur;
    while (k < ws.length && ws[k][0] !== x) k++;
    if (k >= ws.length) throw new Error(`wq: "${x}" not found in line ${i} of ${s.id}`);
    cur = k + 1;
    return s.lines[i].from + ws[k][1];
  });
};
export const endOf = (s: Scene, i: number, before = 14) => s.lines[i].from + s.lines[i].frames - before;

export const Chime: React.FC<{ at: number; volume?: number }> = ({ at: a, volume = 0.3 }) => (
  <Sequence from={a} durationInFrames={60} layout="none">
    <Audio src={CHIME} volume={volume} />
  </Sequence>
);

export const Pos: React.FC<{ x: number; y: number; a: number; b?: number; anchor?: 'c' | 'l'; sc?: number; style?: React.CSSProperties; children?: React.ReactNode }> = ({ x, y, a, b, anchor = 'c', sc = 1, style, children }) => {
  const f = useCurrentFrame();
  const o = win(f, a, b);
  if (o < 0.01) return null;
  const rise = a < 0 ? 0 : (1 - ease(f, a, 12)) * 14;
  return (
    <div style={{ position: 'absolute', left: x, top: y, transform: `translate(${anchor === 'c' ? '-50%' : '0'}, calc(-50% + ${rise}px)) scale(${sc})`, opacity: o, whiteSpace: 'nowrap', ...style }}>
      {children}
    </div>
  );
};

export const Tx: React.FC<{ x: number; y: number; a: number; b?: number; size?: number; color?: string; weight?: number; anchor?: 'c' | 'l'; children: React.ReactNode }> = ({ x, y, a, b, size = 56, color = C.ink, weight = 800, anchor = 'c', children }) => (
  <Pos x={x} y={y} a={a} b={b} anchor={anchor} style={{ fontSize: size, fontWeight: weight, color, lineHeight: 1.2 }}>{children}</Pos>
);

export const Cd: React.FC<{ x: number; y: number; a: number; b?: number; w?: number; color?: string; bg?: string; sc?: number; style?: React.CSSProperties; children?: React.ReactNode }> = ({ x, y, a, b, w, color, bg = C.card, sc = 1, style, children }) => (
  <Pos x={x} y={y} a={a} b={b} sc={sc} style={{ width: w, boxSizing: 'border-box', background: bg, borderRadius: 28, padding: '16px 30px', boxShadow: '0 6px 24px rgba(30,40,80,0.08)', border: color ? `6px solid ${color}` : undefined, textAlign: 'center', ...style }}>
    {children}
  </Pos>
);

/** Tex in a window. */
export const TexAt: React.FC<{ x: number; y: number; a: number; b?: number; tex: string; size?: number; color?: string; anchor?: 'c' | 'l' }> = ({ x, y, a, b, tex, size = 56, color, anchor = 'c' }) => (
  <Pos x={x} y={y} a={a} b={b} anchor={anchor}>
    <Tex tex={tex} size={size} color={color} />
  </Pos>
);

// ---------- tokens and rings ----------
const hex = (h: string) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16));
const mix = (a: string, b: string, t: number) => {
  const x = hex(a), y = hex(b);
  return `rgb(${x.map((v, i) => Math.round(v + (y[i] - v) * t)).join(',')})`;
};

export type It = {
  c: number; // 0..2 colour; -1 neutral white; -2 empty dashed slot
  d?: string | number;
  dO?: number; // digit opacity
  tint?: number; // 0 neutral → 1 coloured (only for c >= 0)
  o?: number;
  sc?: number;
  ring?: string;
  dx?: number;
  dy?: number;
} | null;

export const Tok: React.FC<{ x: number; y: number; it: NonNullable<It>; r?: number }> = ({ x, y, it, r = 44 }) => {
  const o = it.o ?? 1;
  if (o < 0.01) return null;
  const empty = it.c === -2;
  const neutral = it.c === -1;
  const tint = neutral || empty ? 0 : (it.tint ?? 1);
  const col = it.c >= 0 ? COLF[it.c] : '#ffffff';
  const stroke = it.c >= 0 ? mix('#c4cad6', COLS[it.c], tint) : '#c4cad6';
  const dO = it.dO ?? 1;
  return (
    <div
      style={{
        position: 'absolute',
        left: x + (it.dx ?? 0) - r,
        top: y + (it.dy ?? 0) - r,
        width: 2 * r,
        height: 2 * r,
        boxSizing: 'border-box',
        borderRadius: '50%',
        background: empty ? 'transparent' : mix('#ffffff', col, tint),
        border: empty ? `${Math.max(3, r / 12)}px dashed ${GREY}` : `${Math.max(3, r / 11)}px solid ${stroke}`,
        boxShadow: empty ? 'none' : '0 3px 10px rgba(30,40,80,0.12)',
        opacity: o,
        transform: `scale(${it.sc ?? 1})`,
        outline: it.ring ? `${Math.max(4, r / 9)}px solid ${it.ring}` : undefined,
        outlineOffset: Math.max(3, r / 12),
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        fontSize: r * 1.18,
        fontWeight: 900,
        color: tint > 0.5 ? '#fff' : C.ink,
      }}
    >
      {it.d !== undefined && <span style={{ opacity: dO }}>{it.d}</span>}
    </div>
  );
};

export const spot = (cx: number, cy: number, R: number, k: number, n = 7, rot = 0, mx = 1) => {
  const a = ((-90 + (360 / n) * k + rot) * Math.PI) / 180;
  return { x: cx + mx * R * Math.cos(a), y: cy + R * Math.sin(a) };
};

export const MAIN = { cx: 560, cy: 470, R: 290, r: 44 };

/** A ring of tokens. items[k] = token at spot k (null = nothing there). */
export const Ring: React.FC<{ cx?: number; cy?: number; R?: number; r?: number; n?: number; items: It[]; rot?: number; mx?: number; line?: boolean; o?: number; lineO?: number; extra?: (p: (k: number) => { x: number; y: number }) => React.ReactNode }> = ({
  cx = MAIN.cx, cy = MAIN.cy, R = MAIN.R, r = MAIN.r, n = 7, items, rot = 0, mx = 1, line = true, o = 1, lineO = 1, extra,
}) => {
  const p = (k: number) => spot(cx, cy, R, k, n, rot, mx);
  return (
    <div style={{ position: 'absolute', inset: 0, opacity: o }}>
      {line && (
        <svg viewBox="0 0 1920 1080" style={{ position: 'absolute', inset: 0, width: '100%', height: '100%', opacity: lineO }}>
          <circle cx={cx} cy={cy} r={R} fill="none" stroke={C.line} strokeWidth={Math.max(3, r / 8)} />
        </svg>
      )}
      {extra && extra(p)}
      {items.map((it, k) => (it ? <Tok key={k} x={p(k).x} y={p(k).y} it={it} r={r} /> : null))}
    </div>
  );
};

/** Run arcs between consecutive grey spots: a thick translucent band along the ring from spot a+0.5 … b-0.5 (steps of 360/n). */
export const Arc: React.FC<{ cx?: number; cy?: number; R?: number; n?: number; from: number; to: number; color: string; w?: number; o?: number; dash?: boolean }> = ({
  cx = MAIN.cx, cy = MAIN.cy, R = MAIN.R, n = 7, from, to, color, w = 84, o = 1, dash,
}) => {
  if (o < 0.01) return null;
  const step = 360 / n;
  const a0 = (-90 + step * from) * (Math.PI / 180);
  const a1 = (-90 + step * to) * (Math.PI / 180);
  const x0 = cx + R * Math.cos(a0), y0 = cy + R * Math.sin(a0);
  const x1 = cx + R * Math.cos(a1), y1 = cy + R * Math.sin(a1);
  const large = (to - from) * step > 180 ? 1 : 0;
  return (
    <svg viewBox="0 0 1920 1080" style={{ position: 'absolute', inset: 0, width: '100%', height: '100%', opacity: o }}>
      <path d={`M ${x0} ${y0} A ${R} ${R} 0 ${large} 1 ${x1} ${y1}`} fill="none" stroke={color} strokeWidth={w} strokeLinecap="round" strokeDasharray={dash ? '2 22' : undefined} />
    </svg>
  );
};

/** Clockwise arrow along a circle of radius R from spot a to spot b. */
export const ArcArrow: React.FC<{ cx?: number; cy?: number; R: number; from: number; to: number; color: string; o?: number; w?: number; dash?: boolean; ccw?: boolean; n?: number }> = ({
  cx = MAIN.cx, cy = MAIN.cy, R, from, to, color, o = 1, w = 12, dash, ccw, n = 7,
}) => {
  if (o < 0.01) return null;
  const step = 360 / n;
  const aS = (-90 + step * from) * (Math.PI / 180);
  const aE = (-90 + step * to) * (Math.PI / 180);
  const sx = cx + R * Math.cos(aS), sy = cy + R * Math.sin(aS);
  const ex = cx + R * Math.cos(aE), ey = cy + R * Math.sin(aE);
  const large = Math.abs(to - from) * step > 180 ? 1 : 0;
  // tangent at the end for the arrow head
  const dir = ccw ? -1 : 1;
  const tx = -Math.sin(aE) * dir, ty = Math.cos(aE) * dir;
  const nx = -ty, ny = tx;
  const hl = 34;
  const hx = ex + tx * 4, hy = ey + ty * 4;
  return (
    <svg viewBox="0 0 1920 1080" style={{ position: 'absolute', inset: 0, width: '100%', height: '100%', opacity: o }}>
      <path d={`M ${sx} ${sy} A ${R} ${R} 0 ${large} ${ccw ? 0 : 1} ${ex} ${ey}`} fill="none" stroke={color} strokeWidth={w} strokeLinecap="round" strokeDasharray={dash ? '4 18' : undefined} />
      <path d={`M ${hx + tx * hl} ${hy + ty * hl} L ${hx + nx * hl * 0.75} ${hy + ny * hl * 0.75} L ${hx - nx * hl * 0.75} ${hy - ny * hl * 0.75} Z`} fill={color} />
    </svg>
  );
};

export const Pin: React.FC<{ x: number; y: number; o?: number; dy?: number; rot?: number }> = ({ x, y, o = 1, dy = 0, rot = 0 }) => (
  <svg width={70} height={90} viewBox="0 0 70 90" style={{ position: 'absolute', left: x - 35, top: y - 90 + dy, opacity: o, transform: `rotate(${rot}deg)`, transformOrigin: '35px 84px' }}>
    <circle cx={35} cy={26} r={22} fill={C.amber} stroke="#c47d00" strokeWidth={4} />
    <circle cx={28} cy={19} r={6} fill="#fff" opacity={0.7} />
    <path d="M35 46 L35 84" stroke="#6b7280" strokeWidth={6} strokeLinecap="round" />
  </svg>
);

export const Flag: React.FC<{ x: number; y: number; o?: number }> = ({ x, y, o = 1 }) => (
  <svg width={70} height={90} viewBox="0 0 70 90" style={{ position: 'absolute', left: x - 12, top: y - 90, opacity: o }}>
    <path d="M12 84 L12 6" stroke="#6b7280" strokeWidth={6} strokeLinecap="round" />
    <path d="M12 8 L62 22 L12 38 Z" fill={C.amber} stroke="#c47d00" strokeWidth={4} strokeLinejoin="round" />
  </svg>
);

export const XMark: React.FC<{ x: number; y: number; a: number; b?: number; size?: number }> = ({ x, y, a, b, size = 60 }) => (
  <Pos x={x} y={y} a={a} b={b}>
    <svg width={size} height={size} viewBox="0 0 60 60">
      <circle cx={30} cy={30} r={29} fill={RD} />
      <path d="M18 18 L42 42 M42 18 L18 42" stroke="#fff" strokeWidth={8} strokeLinecap="round" />
    </svg>
  </Pos>
);

export const OkMark: React.FC<{ x: number; y: number; a: number; b?: number; size?: number }> = ({ x, y, a, b, size = 60 }) => (
  <Pos x={x} y={y} a={a} b={b}>
    <svg width={size} height={size} viewBox="0 0 60 60">
      <circle cx={30} cy={30} r={29} fill={GN} />
      <path d="M16 31 L26 41 L45 19" stroke="#fff" strokeWidth={8} fill="none" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  </Pos>
);

/** Run-length strip, e.g. [1,2,3]: blocks proportional to length. */
export const Strip: React.FC<{ x: number; y: number; order: number[]; a: number; b?: number; color?: string; hi?: string; unit?: number; label?: string }> = ({ x, y, order, a, b, color = COLF[1], hi, unit = 64, label }) => (
  <Pos x={x} y={y} a={a} b={b} anchor="l">
    <div style={{ display: 'flex', gap: 6, padding: 6, borderRadius: 18, border: hi ? `6px solid ${hi}` : '6px solid transparent', background: hi ? 'rgba(255,255,255,0.9)' : 'transparent' }}>
      {order.map((n, i) => (
        <div key={i} style={{ width: n * unit - 6, height: unit, borderRadius: 14, background: color, color: '#fff', fontSize: 46, fontWeight: 900, display: 'flex', alignItems: 'center', justifyContent: 'center', opacity: 0.9 }}>
          {n}
        </div>
      ))}
      {label && <div style={{ marginLeft: 12, fontSize: 40, fontWeight: 800, color: hi, alignSelf: 'center' }}>{label}</div>}
    </div>
  </Pos>
);

export const EX = [3, 1, 4, 7, 6, 2, 5];
export const exCol = (n: number) => n % 3;

export const rng = range;

/** Pieces of an equation, each fading in at its own frame; strings are KaTeX. */
export const Eq: React.FC<{ x: number; y: number; parts: [string, number][]; size?: number; b?: number; anchor?: 'c' | 'l' }> = ({ x, y, parts, size = 72, b, anchor = 'c' }) => {
  const f = useCurrentFrame();
  return (
    <Pos x={x} y={y} a={parts[0][1]} b={b} anchor={anchor} style={{ display: 'flex', alignItems: 'center' }}>
      {parts.map(([t, a], i) => (
        <span key={i} style={{ opacity: i === 0 ? 1 : win(f, a), display: 'inline-block' }}>
          <Tex tex={t} size={size} />
        </span>
      ))}
    </Pos>
  );
};

/** A row of color-only dots (0 gray, 1 green, 2 purple). */
export const Dots: React.FC<{ x: number; y: number; cols: number[]; a: number; b?: number; r?: number; hi?: string }> = ({ x, y, cols, a, b, r = 24, hi }) => (
  <Pos x={x} y={y} a={a} b={b} anchor="l" style={{ display: 'flex', gap: 10, padding: 8, borderRadius: 20, border: hi ? `6px solid ${hi}` : '6px solid transparent' }}>
    {cols.map((c, i) => (
      <div key={i} style={{ width: 2 * r, height: 2 * r, borderRadius: '50%', background: COLF[c], border: `${r / 8}px solid ${COLS[c]}`, boxSizing: 'border-box' }} />
    ))}
  </Pos>
);
