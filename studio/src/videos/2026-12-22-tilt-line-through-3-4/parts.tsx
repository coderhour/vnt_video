import { Audio, Sequence, staticFile, useCurrentFrame, useVideoConfig } from 'remotion';
import { ease, pop } from '../../lib/anim';
import { at, type Scene } from '../../lib/Explainer';
import { Tex } from '../../lib/Tex';
import { C } from '../../lib/theme';

export const SLUG = '2026-12-22-tilt-line-through-3-4';
export const CHIME = staticFile(`${SLUG}/sfx/fs-541985.mp3`); // Freesound CC0, see sfx/FREESOUND-CREDITS.md
export const TICK = staticFile(`${SLUG}/sfx/fs-668355.mp3`);

export const L = (scene: Scene, i: number, t = 0) => at(scene, i, t);
export const G = '#0cc281'; // p (horizontal extra)
export const PU = '#7b61ff'; // q (vertical extra)
export const RED = C.red;
export const OK = '#21c45d';
export const INK = '#333333';
export const GREY = '#8a91a0';
export const AMB = '#f59f0a';
export const BLUE = '#3c83f6';
export const tc = (c: string, s: string) => `{\\color{${c}}${s}}`;
export const win = (f: number, a: number, b?: number) => ease(f, a, 8) * (b === undefined ? 1 : 1 - ease(f, b, 8));

// ---------------------------------------------------------------- coordinates
export type Cs = { ox: number; oy: number; u: number; xm: number; ym: number };
export const CS1: Cs = { ox: 140, oy: 745, u: 50, xm: 15, ym: 12 };
export const CS2: Cs = { ox: 140, oy: 745, u: 36, xm: 15, ym: 16 };
export const CSS: Cs = { ox: 110, oy: 640, u: 32, xm: 14, ym: 13 };
export const sx = (c: Cs, x: number) => c.ox + c.u * x;
export const sy = (c: Cs, y: number) => c.oy - c.u * y;
export const bOf = (a: number) => (4 * a) / (a - 3); // line through (3, 4)

export const S3 = Math.sqrt(3);
export const A_BEST = 3 + 2 * S3;
export const B_BEST = 4 + 2 * S3;

const FULL: React.CSSProperties = { position: 'absolute', left: 0, top: 0, pointerEvents: 'none' };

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
    <div style={{ position: 'absolute', left: w ? x - w / 2 : x, top: y, width: w, display: 'flex', justifyContent: w ? 'center' : undefined, whiteSpace: 'nowrap', opacity: o, transform: `translateY(${(1 - o) * 14}px) scale(${1 + 0.06 * g})`, ...(box ? { border: `5px solid ${box}`, background: `${box}22`, borderRadius: 16, padding: '8px 18px' } : {}) }}>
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

// ---------------------------------------------------------------- the plane
export const Axes: React.FC<{ cs: Cs; start?: number; end?: number }> = ({ cs, start = -999, end }) => {
  const f = useCurrentFrame();
  const o = win(f, start, end);
  if (o <= 0) return null;
  const x0 = cs.ox, y0 = cs.oy, x1 = sx(cs, cs.xm), y1 = sy(cs, cs.ym);
  const ticks = [];
  for (let i = 1; i <= cs.xm; i++) ticks.push(<path key={`x${i}`} d={`M${sx(cs, i)} ${y0 - 6} L${sx(cs, i)} ${y0 + 6}`} stroke={GREY} strokeWidth={2} />);
  for (let i = 1; i <= cs.ym; i++) ticks.push(<path key={`y${i}`} d={`M${x0 - 6} ${sy(cs, i)} L${x0 + 6} ${sy(cs, i)}`} stroke={GREY} strokeWidth={2} />);
  return (
    <>
      <svg style={{ ...FULL, opacity: o }} width={1920} height={1080}>
        <path d={`M${x0 - 20} ${y0} L${x1} ${y0}`} stroke={INK} strokeWidth={4} strokeLinecap="round" />
        <path d={`M${x1 - 16} ${y0 - 10} L${x1} ${y0} L${x1 - 16} ${y0 + 10}`} stroke={INK} strokeWidth={4} fill="none" strokeLinecap="round" strokeLinejoin="round" />
        <path d={`M${x0} ${y0 + 20} L${x0} ${y1}`} stroke={INK} strokeWidth={4} strokeLinecap="round" />
        <path d={`M${x0 - 10} ${y1 + 16} L${x0} ${y1} L${x0 + 10} ${y1 + 16}`} stroke={INK} strokeWidth={4} fill="none" strokeLinecap="round" strokeLinejoin="round" />
        {ticks}
      </svg>
      <div style={{ position: 'absolute', left: x1 - 10, top: y0 + 14, fontSize: 40, fontWeight: 800, color: GREY, fontStyle: 'italic', opacity: o }}>x</div>
      <div style={{ position: 'absolute', left: x0 - 46, top: y1 - 8, fontSize: 40, fontWeight: 800, color: GREY, fontStyle: 'italic', opacity: o }}>y</div>
    </>
  );
};

/** Intercept line through (3, 4)-like points: (a, 0) to (0, b), drawn from the x-intercept to the y-intercept. */
export const Ln: React.FC<{ cs: Cs; a: number; b: number; color?: string; w?: number; start?: number; dur?: number; op?: number; end?: number; dash?: boolean; aText?: React.ReactNode; bText?: React.ReactNode; aSize?: number; lblColor?: string; dots?: boolean }> = ({ cs, a, b, color = INK, w = 7, start = -999, dur = 22, op = 1, end, dash, aText, bText, aSize = 48, lblColor, dots = true }) => {
  const f = useCurrentFrame();
  const p = ease(f, start, dur);
  const o = win(f, start, end) * op;
  if (o <= 0 && p <= 0) return null;
  const ax = sx(cs, a), ay = sy(cs, 0), bx = sx(cs, 0), by = sy(cs, b);
  const n = Math.hypot(a, b);
  const e = 0.45;
  const ex1 = ax + ((a / n) * e) * cs.u, ey1 = ay + ((b / n) * e) * cs.u; // beyond the x-intercept: down-right
  const ex2 = bx - ((a / n) * e) * cs.u, ey2 = by - ((b / n) * e) * cs.u; // beyond the y-intercept: up-left
  const cx = ax + (bx - ax) * p, cy = ay + (by - ay) * p;
  const lc = lblColor ?? color;
  return (
    <>
      <svg style={{ ...FULL, opacity: o }} width={1920} height={1080}>
        <path d={`M${ax} ${ay} L${cx} ${cy}`} stroke={color} strokeWidth={w} strokeLinecap="round" strokeDasharray={dash ? '4 14' : undefined} />
        {p >= 0.999 && <path d={`M${ax} ${ay} L${ex1} ${ey1} M${bx} ${by} L${ex2} ${ey2}`} stroke={color} strokeWidth={w * 0.6} strokeLinecap="round" strokeDasharray="3 10" opacity={0.7} />}
        {dots && p >= 0.999 && <circle cx={ax} cy={ay} r={9} fill={color} />}
        {dots && p >= 0.999 && <circle cx={bx} cy={by} r={9} fill={color} />}
      </svg>
      {aText !== undefined && p >= 0.999 && <div style={{ position: 'absolute', left: ax + 12, top: ay - 66, fontSize: aSize, fontWeight: 900, color: lc, opacity: o, whiteSpace: 'nowrap' }}>{aText}</div>}
      {bText !== undefined && p >= 0.999 && <div style={{ position: 'absolute', left: bx + 16, top: by - 64, fontSize: aSize, fontWeight: 900, color: lc, opacity: o, whiteSpace: 'nowrap' }}>{bText}</div>}
    </>
  );
};

/** The point P (3, 4) (or any (px, py)): dark dot, label top-right, optional pulse. */
export const Pt: React.FC<{ cs: Cs; px?: number; py?: number; label?: string; pulse?: number; start?: number }> = ({ cs, px = 3, py = 4, label = '(3,\\,4)', pulse, start = -999 }) => {
  const f = useCurrentFrame();
  const o = win(f, start);
  if (o <= 0) return null;
  const x = sx(cs, px), y = sy(cs, py);
  const g = pulse === undefined ? 0 : Math.sin(Math.min(1, Math.max(0, (f - pulse) / 40)) * Math.PI * 2);
  const r = 11 + 7 * Math.abs(g);
  return (
    <>
      <svg style={{ ...FULL, opacity: o }} width={1920} height={1080}>
        {pulse !== undefined && Math.abs(g) > 0.02 && <circle cx={x} cy={y} r={r + 14} fill="none" stroke={BLUE} strokeWidth={5} opacity={Math.abs(g)} />}
        <circle cx={x} cy={y} r={r} fill={INK} />
      </svg>
      <div style={{ position: 'absolute', left: x + 18, top: y - 78, opacity: o }}><Tex tex={label} size={48} /></div>
    </>
  );
};

/** Dashed drops from P to the axes. */
export const Drops: React.FC<{ cs: Cs; start: number; end?: number; px?: number; py?: number }> = ({ cs, start, end, px = 3, py = 4 }) => {
  const f = useCurrentFrame();
  const o = win(f, start, end);
  if (o <= 0) return null;
  const p = ease(f, start, 20);
  const x = sx(cs, px), y = sy(cs, py);
  return (
    <svg style={{ ...FULL, opacity: o }} width={1920} height={1080}>
      <path d={`M${x} ${y} L${x} ${y + (cs.oy - y) * p}`} stroke={GREY} strokeWidth={4} strokeDasharray="12 9" strokeLinecap="round" />
      <path d={`M${x} ${y} L${x - (x - cs.ox) * p} ${y}`} stroke={GREY} strokeWidth={4} strokeDasharray="12 9" strokeLinecap="round" />
    </svg>
  );
};

/** Thick coloured piece of an axis ('x' or 'y') from `from` to `to`, with a label below / left of it. */
export const Seg: React.FC<{ cs: Cs; axis: 'x' | 'y'; from: number; to: number; color: string; start: number; end?: number; label?: React.ReactNode; labelDx?: number }> = ({ cs, axis, from, to, color, start, end, label, labelDx = 0 }) => {
  const f = useCurrentFrame();
  const o = win(f, start, end);
  if (o <= 0) return null;
  const p = ease(f, start, 16);
  const mid = (from + to) / 2;
  if (axis === 'x') {
    const x1 = sx(cs, from), x2 = x1 + (sx(cs, to) - x1) * p, y = cs.oy;
    return (
      <>
        <svg style={{ ...FULL, opacity: o }} width={1920} height={1080}>
          <path d={`M${x1} ${y} L${x2} ${y}`} stroke={color} strokeWidth={14} strokeLinecap="butt" />
          <path d={`M${x1} ${y - 16} L${x1} ${y + 16} M${sx(cs, to)} ${y - 16} L${sx(cs, to)} ${y + 16}`} stroke={color} strokeWidth={5} opacity={p} />
        </svg>
        {label !== undefined && <div style={{ position: 'absolute', left: sx(cs, mid) - 50 + labelDx, top: y + 16, width: 100, textAlign: 'center', fontSize: 52, fontWeight: 900, color, opacity: o }}>{label}</div>}
      </>
    );
  }
  const y1 = sy(cs, from), y2 = y1 + (sy(cs, to) - y1) * p, x = cs.ox;
  return (
    <>
      <svg style={{ ...FULL, opacity: o }} width={1920} height={1080}>
        <path d={`M${x} ${y1} L${x} ${y2}`} stroke={color} strokeWidth={14} strokeLinecap="butt" />
        <path d={`M${x - 16} ${y1} L${x + 16} ${y1} M${x - 16} ${sy(cs, to)} L${x + 16} ${sy(cs, to)}`} stroke={color} strokeWidth={5} opacity={p} />
      </svg>
      {label !== undefined && <div style={{ position: 'absolute', left: x - 120, top: sy(cs, mid) - 30, width: 90, textAlign: 'right', fontSize: 52, fontWeight: 900, color, opacity: o }}>{label}</div>}
    </>
  );
};

/** Shaded polygon in plane coordinates. */
export const Poly: React.FC<{ cs: Cs; pts: [number, number][]; color: string; start: number; end?: number; fill?: number }> = ({ cs, pts, color, start, end, fill = 0.22 }) => {
  const f = useCurrentFrame();
  const o = win(f, start, end);
  if (o <= 0) return null;
  const d = pts.map(([x, y], i) => `${i ? 'L' : 'M'}${sx(cs, x)} ${sy(cs, y)}`).join(' ') + ' Z';
  return (
    <svg style={{ ...FULL, opacity: o }} width={1920} height={1080}>
      <path d={d} fill={color} fillOpacity={fill} stroke={color} strokeWidth={4} strokeLinejoin="round" />
    </svg>
  );
};

/** Equal-angle arc (same size and colour) at a vertex whose two arms point left and up-left along the line (a, b). */
export const Arc: React.FC<{ cs: Cs; vx: number; vy: number; a: number; b: number; start: number; end?: number; color?: string; r?: number }> = ({ cs, vx, vy, a, b, start, end, color = AMB, r = 46 }) => {
  const f = useCurrentFrame();
  const o = win(f, start, end);
  if (o <= 0) return null;
  const x = sx(cs, vx), y = sy(cs, vy);
  const th = Math.atan2(-b, -a); // screen angle of the arm going up-left along the line
  const x1 = x - r, y1 = y;
  const x2 = x + r * Math.cos(th), y2 = y + r * Math.sin(th);
  return (
    <svg style={{ ...FULL, opacity: o }} width={1920} height={1080}>
      <path d={`M${x1} ${y1} A${r} ${r} 0 0 1 ${x2} ${y2}`} stroke={color} strokeWidth={8} fill="none" strokeLinecap="round" />
    </svg>
  );
};

// ---------------------------------------------------------------- question card + choices
export const CH = ['7+2\\sqrt3', '12', '7+4\\sqrt3', '14', '7+4\\sqrt6'];

export const Choices: React.FC<{ x: number; y: number; w: number; rel?: boolean; cols: number; size?: number; start?: (i: number) => number; hi?: { i: number; at: number } }> = ({ x, y, w, cols, size = 48, start, hi, rel }) => {
  const f = useCurrentFrame();
  const gap = 18;
  const bw = (w - gap * (cols - 1)) / cols;
  return (
    <div style={{ position: rel ? 'relative' : 'absolute', left: x, top: y, width: w, display: 'flex', flexWrap: 'wrap', gap }}>
      {CH.map((t, i) => {
        const p = start ? ease(f, start(i), 10) : 1;
        const h = hi && hi.i === i ? ease(f, hi.at, 10) : 0;
        return (
          <div key={i} style={{ width: bw, boxSizing: 'border-box', whiteSpace: 'nowrap', opacity: 0.1 + 0.9 * p, transform: `scale(${1 + 0.06 * h})`, background: h > 0.01 ? `${OK}33` : C.card, border: `4px solid ${h > 0.5 ? OK : C.line}`, borderRadius: 20, padding: '6px 20px', display: 'flex', alignItems: 'center', gap: 14, boxShadow: '0 4px 14px rgba(30,40,80,0.07)' }}>
            <span style={{ color: h > 0.5 ? OK : C.muted, fontSize: size * 0.8, fontWeight: 900 }}>{'ABCDE'[i]}</span>
            <Tex tex={t} size={size} />
          </div>
        );
      })}
    </div>
  );
};

export const QCard: React.FC<{ x: number; y: number; w: number; size: number; cols: number; start?: (i: number) => number; hl?: number[] }> = ({ x, y, w, size, cols, start, hl = [] }) => {
  const f = useCurrentFrame();
  const g = (i: number) => (hl[i] === undefined ? 0 : ease(f, hl[i], 14));
  const hk = (i: number) => ({ background: `linear-gradient(${C.primarySoft}, ${C.primarySoft})`, backgroundSize: `${g(i) * 100}% 100%`, backgroundRepeat: 'no-repeat', borderRadius: 8, padding: '0 6px' } as React.CSSProperties);
  return (
    <>
      <div style={{ position: 'absolute', left: x, top: y, width: w, boxSizing: 'border-box', background: C.card, borderRadius: 28, padding: '20px 32px 22px', boxShadow: '0 6px 24px rgba(30,40,80,0.08)', fontSize: size, fontWeight: 800, lineHeight: 1.32 }}>
        <span>A line through the point </span>
        <span style={hk(0)}><Tex tex="(3,\,4)" size={size * 1.08} /></span>
        <span> crosses the positive x-axis at </span>
        <span style={{ ...hk(1), color: C.ink }}><Tex tex="a" size={size * 1.08} /></span>
        <span>, and the positive y-axis at </span>
        <span style={hk(1)}><Tex tex="b" size={size * 1.08} /></span>
        <span>. What is the smallest possible value of </span>
        <span style={hk(2)}><Tex tex="a+b" size={size * 1.08} /></span>
        <span>?</span>
        <div style={{ height: 22 }} />
        <Choices rel x={0} y={0} w={w - 64} cols={cols} size={size} start={start} />
      </div>
    </>
  );
};
