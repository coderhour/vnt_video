import { Audio, Sequence, staticFile, useCurrentFrame, useVideoConfig } from 'remotion';
import { ease, pop } from '../../lib/anim';
import { at, type Scene } from '../../lib/Explainer';
import { Tex } from '../../lib/Tex';
import { C } from '../../lib/theme';

export const SLUG = '2026-12-22-slopes-through-2-5';
export const CHIME = staticFile(`${SLUG}/sfx/fs-541985.mp3`); // Freesound CC0, see sfx/FREESOUND-CREDITS.md
export const TICK = staticFile(`${SLUG}/sfx/fs-668355.mp3`);

export const L = (scene: Scene, i: number, t = 0) => at(scene, i, t);
export const G = '#0cc281';
export const PU = '#7b61ff';
export const RED = C.red;
export const OK = '#21c45d';
export const INK = '#333333';
export const GREY = '#8a91a0';
export const AMB = '#f59f0a';
export const BLUE = '#3c83f6';
export const BROWN = '#8b5a2b';
export const tc = (c: string, s: string) => `{\\color{${c}}${s}}`;
export const win = (f: number, a: number, b?: number) => ease(f, a, 8) * (b === undefined ? 1 : 1 - ease(f, b, 8));
export const T = (s: string, size = 52, color?: string) => <Tex tex={s} size={size} color={color} />;

// ---------------------------------------------------------------- the plane: x -4..10, y -6..11, 40 px per unit
export const OX = 280, OY = 550, U = 40;
export const X = (x: number) => OX + U * x;
export const Y = (y: number) => OY - U * y;
export const WIN = { x0: X(-4), x1: X(10), y0: Y(11), y1: Y(-6) };
export const FULL: React.CSSProperties = { position: 'absolute', left: 0, top: 0, pointerEvents: 'none' };

export const area = (px: number, py: number, m: number) => Math.abs((px - py / m) * (py - px * m)) / 2;

const hex = (c: string) => [1, 3, 5].map((i) => parseInt(c.slice(i, i + 2), 16));
export const mix = (a: string, b: string, t: number) => {
  const A = hex(a), B = hex(b);
  return `rgb(${A.map((v, i) => Math.round(v + (B[i] - v) * t)).join(',')})`;
};

// ---------------------------------------------------------------- small text pieces
export const Lbl: React.FC<{ x: number; y: number; start: number; end?: number; color?: string; size?: number; w?: number; align?: 'left' | 'center' | 'right'; weight?: number; children: React.ReactNode }> = ({ x, y, start, end, color = INK, size = 48, w = 800, align = 'left', weight = 800, children }) => {
  const f = useCurrentFrame();
  const o = win(f, start, end);
  if (o <= 0) return null;
  const left = align === 'center' ? x - w / 2 : align === 'right' ? x - w : x;
  return <div style={{ position: 'absolute', left, top: y, width: w, textAlign: align, fontSize: size, fontWeight: weight, color, opacity: o, transform: `translateY(${(1 - o) * 12}px)`, whiteSpace: 'nowrap', lineHeight: 1.2 }}>{children}</div>;
};

export const Chip: React.FC<{ x: number; y: number; start: number; end?: number; color: string; size?: number; solid?: boolean; children: React.ReactNode }> = ({ x, y, start, end, color, size = 44, solid, children }) => {
  const f = useCurrentFrame();
  const o = win(f, start, end);
  if (o <= 0) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, opacity: o, transform: `translateY(${(1 - o) * 14}px)`, whiteSpace: 'nowrap', background: solid ? color : '#fff', color: solid ? '#fff' : color, border: `4px solid ${color}`, borderRadius: 999, padding: '4px 26px', fontSize: size, fontWeight: 900 }}>
      {children}
    </div>
  );
};

/** One KaTeX row that fades in (and out). `w` centres it on x; `box` outlines it. */
export const TexRow: React.FC<{ x: number; y: number; tex: string; start: number; end?: number; size?: number; color?: string; w?: number; box?: string; glow?: number }> = ({ x, y, tex, start, end, size = 56, color, w, box, glow }) => {
  const f = useCurrentFrame();
  const o = win(f, start, end);
  if (o <= 0) return null;
  const g = glow === undefined ? 0 : Math.sin(Math.min(1, Math.max(0, (f - glow) / 30)) * Math.PI);
  return (
    <div style={{ position: 'absolute', left: w ? x - w / 2 : x, top: y, width: w, display: 'flex', justifyContent: w ? 'center' : undefined, whiteSpace: 'nowrap', opacity: o, transform: `translateY(${(1 - o) * 14}px) scale(${1 + 0.06 * g})`, ...(box ? { border: `5px solid ${box}`, background: `${box}22`, borderRadius: 16, padding: '8px 18px', width: w ? undefined : undefined } : {}) }}>
      <Tex tex={tex} size={size} color={color} />
    </div>
  );
};

export const Card: React.FC<{ x: number; y: number; w: number; size?: number; start: number; end?: number; color?: string; children: React.ReactNode }> = ({ x, y, w, size = 48, start, end, color, children }) => {
  const f = useCurrentFrame();
  const o = win(f, start, end);
  if (o <= 0) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, boxSizing: 'border-box', background: C.card, borderRadius: 24, padding: '14px 32px', fontSize: size, fontWeight: 800, lineHeight: 1.3, opacity: o, transform: `translateY(${(1 - o) * 16}px)`, boxShadow: '0 6px 24px rgba(30,40,80,0.08)', ...(color ? { border: `5px solid ${color}` } : {}) }}>
      {children}
    </div>
  );
};

export const Mk: React.FC<{ x: number; y: number; ok: boolean; start: number; size?: number; end?: number }> = ({ x, y, ok, start, size = 56, end }) => {
  const f = useCurrentFrame();
  const { fps } = useVideoConfig();
  const s = pop(f, start, fps) * (end === undefined ? 1 : 1 - ease(f, end, 8));
  if (s <= 0.01) return null;
  const col = ok ? C.green : C.red;
  return (
    <svg style={{ position: 'absolute', left: x, top: y, transform: `scale(${s})` }} width={size} height={size} viewBox="0 0 54 54">
      <circle cx={27} cy={27} r={27} fill={col} />
      {ok ? <path d="M15 28 L24 37 L40 19" stroke="#fff" strokeWidth={6} fill="none" strokeLinecap="round" strokeLinejoin="round" /> : <path d="M16 16 L38 38 M38 16 L16 38" stroke="#fff" strokeWidth={6} fill="none" strokeLinecap="round" />}
    </svg>
  );
};

export const Chime: React.FC<{ at: number }> = ({ at: a }) => (
  <Sequence from={a} durationInFrames={60} layout="none">
    <Audio src={CHIME} volume={0.3} />
  </Sequence>
);

// ---------------------------------------------------------------- plane pieces
/** Axes (r = 0) or grey roads (r = 1). */
export const Axes: React.FC<{ r?: number; ticks?: boolean }> = ({ r = 0, ticks = true }) => {
  const { x0, x1, y0, y1 } = WIN;
  const sw = 4 + 34 * r;
  const col = mix('#333333', '#b3b9c6', r);
  const tk = [];
  for (let i = -3; i <= 9; i++) if (i) tk.push(<path key={`x${i}`} d={`M${X(i)} ${OY - 6} L${X(i)} ${OY + 6}`} stroke={GREY} strokeWidth={2} />);
  for (let i = -5; i <= 10; i++) if (i) tk.push(<path key={`y${i}`} d={`M${OX - 6} ${Y(i)} L${OX + 6} ${Y(i)}`} stroke={GREY} strokeWidth={2} />);
  return (
    <svg style={FULL} width={1920} height={1080}>
      <path d={`M${x0} ${OY} L${x1} ${OY}`} stroke={col} strokeWidth={sw} strokeLinecap="butt" />
      <path d={`M${OX} ${y1} L${OX} ${y0}`} stroke={col} strokeWidth={sw} strokeLinecap="butt" />
      {r > 0.02 && <path d={`M${x0} ${OY} L${x1} ${OY} M${OX} ${y1} L${OX} ${y0}`} stroke="#fff" strokeWidth={3} strokeDasharray="14 14" opacity={r} />}
      {r < 0.98 && (
        <g opacity={1 - r}>
          <path d={`M${x1 - 16} ${OY - 10} L${x1} ${OY} L${x1 - 16} ${OY + 10}`} stroke={INK} strokeWidth={4} fill="none" strokeLinecap="round" strokeLinejoin="round" />
          <path d={`M${OX - 10} ${y0 + 16} L${OX} ${y0} L${OX + 10} ${y0 + 16}`} stroke={INK} strokeWidth={4} fill="none" strokeLinecap="round" strokeLinejoin="round" />
          {ticks && tk}
          <text x={x1 - 6} y={OY + 54} fontSize={40} fontWeight={800} fill={GREY} fontStyle="italic">x</text>
          <text x={OX + 16} y={y0 + 24} fontSize={40} fontWeight={800} fill={GREY} fontStyle="italic">y</text>
        </g>
      )}
    </svg>
  );
};

/** Line through (px, py) with slope m, clipped to the window. */
export const Ln: React.FC<{ m: number; px?: number; py?: number; color?: string; w?: number; start?: number; end?: number; dur?: number; op?: number; dash?: string; id?: string }> = ({ m, px = 2, py = 5, color = PU, w = 8, start = -999, end, dur = 14, op = 1, dash, id = 'c' }) => {
  const f = useCurrentFrame();
  const o = win(f, start, end) * op;
  if (o <= 0) return null;
  const xa = -4, xb = 10;
  const ya = py + m * (xa - px), yb = py + m * (xb - px);
  const p = ease(f, start, dur);
  const cx = `clip-${id}-${Math.round(m * 100)}`;
  return (
    <svg style={{ ...FULL, opacity: o }} width={1920} height={1080}>
      <defs><clipPath id={cx}><rect x={WIN.x0} y={WIN.y0} width={WIN.x1 - WIN.x0} height={WIN.y1 - WIN.y0} /></clipPath></defs>
      <g clipPath={`url(#${cx})`}>
        <path d={`M${X(xa)} ${Y(ya)} L${X(xa + (xb - xa) * p)} ${Y(ya + (yb - ya) * p)}`} stroke={color} strokeWidth={w} strokeLinecap="round" strokeDasharray={dash} />
      </g>
    </svg>
  );
};

/** Triangle formed by the line (slope m through (px, py)) and the axes. */
export const Tri: React.FC<{ m: number; px?: number; py?: number; color?: string; start: number; end?: number; fill?: number }> = ({ m, px = 2, py = 5, color, start, end, fill = 0.25 }) => {
  const f = useCurrentFrame();
  const o = win(f, start, end);
  if (o <= 0) return null;
  const a = px - py / m, b = py - px * m;
  const col = color ?? (area(px, py, m) <= 20 ? G : RED);
  return (
    <svg style={{ ...FULL, opacity: o }} width={1920} height={1080}>
      <path d={`M${X(0)} ${Y(0)} L${X(a)} ${Y(0)} L${X(0)} ${Y(b)} Z`} fill={col} fillOpacity={fill} stroke={col} strokeWidth={3} strokeLinejoin="round" />
    </svg>
  );
};

export const Pt: React.FC<{ px?: number; py?: number; label?: string; start?: number; labelStart?: number; pulse?: number; fade?: number }> = ({ px = 2, py = 5, label = '(2,\\,5)', start = -999, labelStart = -999, pulse, fade = 1 }) => {
  const f = useCurrentFrame();
  const o = win(f, start) * fade;
  const x = X(px), y = Y(py);
  const g = pulse === undefined ? 0 : Math.sin(Math.min(1, Math.max(0, (f - pulse) / 40)) * Math.PI * 2);
  const r = 11 + 7 * Math.abs(g);
  const lo = win(f, labelStart);
  return (
    <>
      {o > 0 && (
        <svg style={{ ...FULL, opacity: o }} width={1920} height={1080}>
          {pulse !== undefined && Math.abs(g) > 0.02 && <circle cx={x} cy={y} r={r + 14} fill="none" stroke={BLUE} strokeWidth={5} opacity={Math.abs(g)} />}
          <circle cx={x} cy={y} r={r} fill={INK} />
        </svg>
      )}
      {lo > 0 && <div style={{ position: 'absolute', left: x + 18, top: y - 80, opacity: lo }}><Tex tex={label} size={48} /></div>}
    </>
  );
};

export const Dot: React.FC<{ px: number; py: number; color?: string; r?: number; start: number; end?: number }> = ({ px, py, color = PU, r = 11, start, end }) => {
  const f = useCurrentFrame();
  const o = win(f, start, end);
  if (o <= 0) return null;
  return (
    <svg style={{ ...FULL, opacity: o }} width={1920} height={1080}>
      <circle cx={X(px)} cy={Y(py)} r={r * (0.6 + 0.4 * o)} fill={color} />
    </svg>
  );
};

/** Thick piece of an axis from `from` to `to`. */
export const Leg: React.FC<{ axis: 'x' | 'y'; from: number; to: number; color: string; start: number; end?: number }> = ({ axis, from, to, color, start, end }) => {
  const f = useCurrentFrame();
  const o = win(f, start, end);
  if (o <= 0) return null;
  const p = ease(f, start, 16);
  const d = axis === 'x' ? `M${X(from)} ${OY} L${X(from + (to - from) * p)} ${OY}` : `M${OX} ${Y(from)} L${OX} ${Y(from + (to - from) * p)}`;
  return (
    <svg style={{ ...FULL, opacity: o }} width={1920} height={1080}>
      <path d={d} stroke={color} strokeWidth={14} strokeLinecap="butt" />
    </svg>
  );
};

// ---------------------------------------------------------------- question card + choices
export const CHS = ['13', '14', '15', '16', '28'];

export const Choices: React.FC<{ w: number; cols: number; size?: number; start?: (i: number) => number; hi?: { i: number; at: number } }> = ({ w, cols, size = 48, start, hi }) => {
  const f = useCurrentFrame();
  const gap = 14;
  const bw = (w - gap * (cols - 1)) / cols;
  return (
    <div style={{ position: 'relative', width: w, display: 'flex', flexWrap: 'wrap', gap }}>
      {CHS.map((t, i) => {
        const p = start ? ease(f, start(i), 10) : 1;
        const h = hi && hi.i === i ? ease(f, hi.at, 10) : 0;
        return (
          <div key={i} style={{ width: bw, boxSizing: 'border-box', whiteSpace: 'nowrap', opacity: 0.1 + 0.9 * p, transform: `scale(${1 + 0.06 * h})`, background: h > 0.01 ? `${OK}33` : C.card, border: `4px solid ${h > 0.5 ? OK : C.line}`, borderRadius: 20, padding: '6px 16px', display: 'flex', alignItems: 'center', gap: 12, fontSize: size, fontWeight: 900, boxShadow: '0 4px 14px rgba(30,40,80,0.07)' }}>
            <span style={{ color: h > 0.5 ? OK : C.muted, fontSize: size * 0.8 }}>{'ABCDE'[i]}</span>
            <span>{t}</span>
          </div>
        );
      })}
    </div>
  );
};

export const QCard: React.FC<{ x: number; y: number; w: number; size: number; cols: number; start?: number; cstart?: (i: number) => number; hl?: number[]; hi?: { i: number; at: number } }> = ({ x, y, w, size, cols, start = -999, cstart, hl = [], hi }) => {
  const f = useCurrentFrame();
  const o = win(f, start);
  if (o <= 0) return null;
  const g = (i: number) => (hl[i] === undefined ? 0 : ease(f, hl[i], 14));
  const hk = (i: number) => ({ background: `linear-gradient(${C.primarySoft}, ${C.primarySoft})`, backgroundSize: `${g(i) * 100}% 100%`, backgroundRepeat: 'no-repeat', borderRadius: 8, padding: '0 6px' } as React.CSSProperties);
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, boxSizing: 'border-box', background: C.card, borderRadius: 28, padding: '20px 32px 22px', boxShadow: '0 6px 24px rgba(30,40,80,0.08)', fontSize: size, fontWeight: 800, lineHeight: 1.32, opacity: o }}>
      <span>Consider every line through the point </span>
      <span style={hk(0)}><Tex tex="(2,\,5)" size={size * 1.08} /></span>
      <span> whose slope is a </span>
      <span style={hk(1)}>nonzero integer</span>
      <span>. For how many of these lines is the triangle it makes with the two axes </span>
      <span style={hk(2)}>at most <Tex tex="20" size={size * 1.08} /></span>
      <span> in area?</span>
      <div style={{ height: 22 }} />
      <Choices w={w - 64} cols={cols} size={size} start={cstart} hi={hi} />
    </div>
  );
};

export const Tree: React.FC<{ o: number }> = ({ o }) => {
  if (o <= 0.01) return null;
  const x = X(2), y = Y(5);
  return (
    <svg style={{ ...FULL, opacity: o }} width={1920} height={1080}>
      <rect x={x - 7} y={y - 6} width={14} height={34} fill={BROWN} rx={3} />
      <circle cx={x} cy={y - 22} r={30} fill="#2f9e5b" />
      <circle cx={x - 18} cy={y - 8} r={20} fill="#3bb26a" />
      <circle cx={x + 18} cy={y - 8} r={20} fill="#3bb26a" />
    </svg>
  );
};
