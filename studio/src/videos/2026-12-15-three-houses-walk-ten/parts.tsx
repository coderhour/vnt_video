import { Audio, Sequence, staticFile, useCurrentFrame, useVideoConfig } from 'remotion';
import { ease, fadeUp, pop } from '../../lib/anim';
import { type Scene, at } from '../../lib/Explainer';
import { Stage } from '../../lib/grid';
import { Tex } from '../../lib/Tex';
import { C } from '../../lib/theme';

export const SLUG = '2026-12-15-three-houses-walk-ten';
export const CHIME = staticFile(`${SLUG}/sfx/fs-541985.mp3`); // Freesound CC0, see sfx/FREESOUND-CREDITS.md
export const TICK = staticFile(`${SLUG}/sfx/fs-668355.mp3`);
export { Stage };

export const OK = C.green;
export const ERR = C.red;
export const VIO = C.violet; // house k
export const BLU = C.blue; // houses 1 and 5
export const INK = C.ink;
export const MINUS = '−';
export const PIECE = ['#3c83f6', '#14a3b8', '#f59f0a', '#e0408a'];

/** Frame (in the scene) where `word` is spoken, estimated from its position in the line's text. */
export const W = (scene: Scene, i: number, word: string, off = 0) => {
  const t = scene.lines[i].text;
  const k = t.indexOf(word);
  return at(scene, i, Math.min(0.97, Math.max(0, (k < 0 ? 0 : k) / t.length + off)));
};

const win = (f: number, a: number, b?: number, d = 8) => (a < 0 ? 1 : ease(f, a, d)) * (b === undefined ? 1 : 1 - ease(f, b, d));

export const Vis: React.FC<{ a?: number; b?: number; children: React.ReactNode }> = ({ a = -1, b, children }) => {
  const f = useCurrentFrame();
  const o = win(f, a, b);
  if (o < 0.002) return null;
  return <div style={{ position: 'absolute', inset: 0, opacity: o }}>{children}</div>;
};
export const SVis: React.FC<{ a?: number; b?: number; children: React.ReactNode }> = ({ a = -1, b, children }) => {
  const f = useCurrentFrame();
  const o = win(f, a, b);
  if (o < 0.002) return null;
  return <g opacity={o}>{children}</g>;
};

export const Card: React.FC<{ x: number; y: number; w?: number; start: number; end?: number; color?: string; style?: React.CSSProperties; children: React.ReactNode }> = ({ x, y, w, start, end, color, style, children }) => {
  const f = useCurrentFrame();
  const o = win(f, start, end, 12);
  if (o < 0.002) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, boxSizing: 'border-box', background: C.card, borderRadius: 28, padding: '16px 30px', boxShadow: '0 6px 24px rgba(30,40,80,0.08)', border: color ? `6px solid ${color}` : undefined, ...fadeUp(f, start), opacity: o, ...style }}>
      {children}
    </div>
  );
};

export const Tag: React.FC<{ x: number; y: number; start: number; end?: number; color?: string; size?: number; center?: boolean; children: React.ReactNode }> = ({ x, y, start, end, color = VIO, size = 48, center, children }) => {
  const f = useCurrentFrame();
  const o = win(f, start, end, 12);
  if (o < 0.002) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, background: color, color: '#fff', borderRadius: 999, padding: '6px 26px', fontSize: size, fontWeight: 800, whiteSpace: 'nowrap', opacity: o, transform: `translate(${center ? '-50%' : '0'}, ${(1 - o) * 14}px)` }}>
      {children}
    </div>
  );
};

export const Say: React.FC<{ x: number; y: number; start: number; end?: number; size?: number; color?: string; weight?: number; center?: boolean; children: React.ReactNode }> = ({ x, y, start, end, size = 52, color = C.ink, weight = 800, center, children }) => {
  const f = useCurrentFrame();
  const o = win(f, start, end, 12);
  if (o < 0.002) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, whiteSpace: 'nowrap', fontSize: size, fontWeight: weight, color, opacity: o, transform: `translate(${center ? '-50%' : '0'}, ${(1 - o) * 16}px)` }}>{children}</div>
  );
};

/** A row of maths centred (or left-aligned) at (x, y), fading in at `start` and out at `end`. */
export const Eq: React.FC<{ x: number; y: number; start: number; end?: number; tex: string; size?: number; color?: string; center?: boolean }> = ({ x, y, start, end, tex, size = 60, color = C.ink, center = true }) => {
  const f = useCurrentFrame();
  const o = win(f, start, end, 12);
  if (o < 0.002) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, whiteSpace: 'nowrap', opacity: o, transform: `translate(${center ? '-50%' : '0'}, ${(1 - o) * 14}px)` }}>
      <Tex tex={tex} size={size} color={color} />
    </div>
  );
};

export const Chime: React.FC<{ at: number; volume?: number }> = ({ at: a, volume = 0.3 }) => (
  <Sequence from={a} durationInFrames={60} layout="none">
    <Audio src={CHIME} volume={volume} />
  </Sequence>
);

/** Round answer badge (the chime is placed separately, at the end of the line). */
export const Badge: React.FC<{ x: number; y: number; value: string; start: number; size?: number }> = ({ x, y, value, start, size = 240 }) => {
  const f = useCurrentFrame();
  const { fps } = useVideoConfig();
  const s = pop(f, start, fps);
  if (f < start) return null;
  return (
    <div style={{ position: 'absolute', left: x - size / 2, top: y - size / 2, width: size, height: size, borderRadius: '50%', background: C.green, color: '#fff', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: size * 0.54, fontWeight: 900, transform: `scale(${s})`, boxShadow: '0 16px 40px rgba(33, 196, 93, 0.35)' }}>
      {value}
    </div>
  );
};

// ---------- geometry ----------
/** Linear map from a value range to pixels. */
export const mk = (lo: number, hi: number, x0: number, x1: number) => (v: number) => x0 + ((x1 - x0) * (v - lo)) / (hi - lo);

export type Terms = [number, number][]; // [centre, weight]
export const fval = (t: Terms, x: number) => t.reduce((s, [c, w]) => s + w * Math.abs(x - c), 0);

/** Breakpoints of the curve inside the window, clipped where it reaches yhi. */
export const curveX = (t: Terms, xlo: number, xhi: number, yhi = 16): number[] => {
  const S = t.reduce((s, [, w]) => s + w, 0);
  const A = t.reduce((s, [c, w]) => s + w * c, 0);
  const xl = Math.max(xlo, (A - yhi) / S);
  const xr = Math.min(xhi, (yhi + A) / S);
  const br = [...new Set(t.map(([c]) => c))].filter((c) => c > xl + 1e-9 && c < xr - 1e-9).sort((a, b) => a - b);
  return [xl, ...br, xr];
};

/** x values where the curve equals `lv` (a touch at a corner counts once). */
export const solveLevel = (t: Terms, xs: number[], lv: number): number[] => {
  const out: number[] = [];
  const push = (v: number) => {
    if (!out.some((o) => Math.abs(o - v) < 1e-6)) out.push(v);
  };
  for (let i = 0; i < xs.length; i++) {
    const fa = fval(t, xs[i]) - lv;
    if (Math.abs(fa) < 1e-9) push(xs[i]);
    else if (i + 1 < xs.length) {
      const fb = fval(t, xs[i + 1]) - lv;
      if (fa * fb < 0) push(xs[i] + ((xs[i + 1] - xs[i]) * fa) / (fa - fb));
    }
  }
  return out;
};

export type Geo = { X: (x: number) => number; Y: (y: number) => number; sx: number; sy: number; ay: number; x0: number; x1: number };
export const geo = (ox: number, ay: number, sx: number, sy: number, xlo: number, xhi: number): Geo => ({
  X: (x) => ox + sx * (x - xlo),
  Y: (y) => ay - sy * y,
  sx,
  sy,
  ay,
  x0: ox,
  x1: ox + sx * (xhi - xlo),
});

/** The curve, drawn piece by piece up to `to`, one colour per piece. */
export const Curve: React.FC<{ g: Geo; t: Terms; xs: number[]; to?: number; colors?: string[]; w?: number; opacity?: number }> = ({ g, t, xs, to = 1e9, colors = [C.ink], w = 7, opacity = 1 }) => (
  <g opacity={opacity} fill="none" strokeLinecap="round" strokeLinejoin="round">
    {xs.slice(0, -1).map((a, i) => {
      const b = Math.min(to, xs[i + 1]);
      if (b <= a + 1e-6) return null;
      return <line key={i} x1={g.X(a)} y1={g.Y(fval(t, a))} x2={g.X(b)} y2={g.Y(fval(t, b))} stroke={colors[i % colors.length]} strokeWidth={w} />;
    })}
  </g>
);

export const Axis: React.FC<{ g: Geo; xlo: number; xhi: number; color?: string }> = ({ g, xlo, xhi, color = C.muted }) => (
  <g>
    <line x1={g.X(xlo)} x2={g.X(xhi)} y1={g.ay} y2={g.ay} stroke={color} strokeWidth={5} strokeLinecap="round" />
    {Array.from({ length: Math.floor(xhi - xlo) + 1 }, (_, i) => Math.ceil(xlo) + i).map((v) => (
      <line key={v} x1={g.X(v)} x2={g.X(v)} y1={g.ay - 7} y2={g.ay + 7} stroke={color} strokeWidth={3} />
    ))}
  </g>
);

/** A house: body + roof, label inside, standing on `base`. */
export const House: React.FC<{ x: number; base: number; label: string; color: string; a?: number; b?: number; ring?: boolean; size?: number }> = ({ x, base, label, color, a = -1, b, ring, size = 1 }) => {
  const f = useCurrentFrame();
  const o = win(f, a, b);
  if (o < 0.002) return null;
  const w = 46 * size;
  const h = 58 * size;
  const r = 38 * size;
  return (
    <g opacity={o}>
      {ring && <circle cx={x} cy={base - (h + r) / 2} r={78 * size} fill="none" stroke={C.amber} strokeWidth={6} strokeDasharray="10 8" />}
      <rect x={x - w} y={base - h} width={2 * w} height={h} rx={6} fill={color} />
      <polygon points={`${x - w - 12},${base - h} ${x + w + 12},${base - h} ${x},${base - h - r}`} fill={color} stroke="#fff" strokeWidth={4} strokeLinejoin="round" />
      <text x={x} y={base - 12 * size} textAnchor="middle" fontSize={50} fontWeight={900} fill="#fff">
        {label}
      </text>
    </g>
  );
};

export const ArrowH: React.FC<{ x1: number; x2: number; y: number; color: string; a?: number; b?: number; w?: number }> = ({ x1, x2, y, color, a = -1, b, w = 8 }) => {
  const f = useCurrentFrame();
  const o = win(f, a, b);
  if (o < 0.002 || Math.abs(x2 - x1) < 2) return null;
  const d = Math.sign(x2 - x1);
  const hd = Math.min(24, Math.abs(x2 - x1) / 1.5);
  return (
    <g opacity={o}>
      <line x1={x1} y1={y} x2={x2 - d * hd * 0.6} y2={y} stroke={color} strokeWidth={w} strokeLinecap="round" />
      <polygon points={`${x2},${y} ${x2 - d * hd},${y - hd * 0.7} ${x2 - d * hd},${y + hd * 0.7}`} fill={color} />
    </g>
  );
};

/** A bracket with end ticks and a label (SVG text). */
export const Bracket: React.FC<{ x1: number; x2: number; y: number; color: string; a: number; b?: number; label?: string; labelDy?: number; size?: number; w?: number }> = ({ x1, x2, y, color, a, b, label, labelDy = 56, size = 52, w = 7 }) => {
  const f = useCurrentFrame();
  const o = win(f, a, b);
  if (o < 0.002) return null;
  const e = ease(f, a, 14);
  const xe = x1 + (x2 - x1) * e;
  return (
    <g opacity={o}>
      <line x1={x1} y1={y} x2={xe} y2={y} stroke={color} strokeWidth={w} strokeLinecap="round" />
      <line x1={x1} y1={y - 14} x2={x1} y2={y + 14} stroke={color} strokeWidth={w} strokeLinecap="round" />
      <line x1={xe} y1={y - 14} x2={xe} y2={y + 14} stroke={color} strokeWidth={w} strokeLinecap="round" opacity={e} />
      {label && (
        <text x={(x1 + x2) / 2} y={y + labelDy} textAnchor="middle" fontSize={size} fontWeight={800} fill={color} opacity={e}>
          {label}
        </text>
      )}
    </g>
  );
};

export const KDot: React.FC<{ x: number; y: number; start: number; end?: number; r?: number; color?: string; open?: boolean }> = ({ x, y, start, end, r = 17, color = VIO, open }) => {
  const f = useCurrentFrame();
  const { fps } = useVideoConfig();
  const s = pop(f, start, fps);
  if (f < start) return null;
  const o = end === undefined ? 1 : 1 - ease(f, end, 8);
  if (o < 0.002) return null;
  return open ? (
    <circle cx={x} cy={y} r={r * s} fill={C.bg} stroke={color} strokeWidth={6} opacity={o} />
  ) : (
    <circle cx={x} cy={y} r={r * s} fill={color} opacity={o} />
  );
};

export const MarkX: React.FC<{ x: number; y: number; start: number; end?: number; size?: number }> = ({ x, y, start, end, size = 13 }) => {
  const f = useCurrentFrame();
  const o = win(f, start, end);
  if (o < 0.002) return null;
  return (
    <g opacity={o} stroke={ERR} strokeWidth={7} strokeLinecap="round">
      <line x1={x - size} y1={y - size} x2={x + size} y2={y + size} />
      <line x1={x + size} y1={y - size} x2={x - size} y2={y + size} />
    </g>
  );
};

/** The answer-choice row. `act(i)` = [from, to) frames while choice i is highlighted; `green` turns choice i green from `greenAt`. */
export const ChRow: React.FC<{ x: number; y: number; start: number; size?: number; act?: (i: number) => [number, number]; green?: number; greenAt?: number; items?: string[]; gap?: number }> = ({ x, y, start, size = 56, act, green, greenAt = 1e9, items = ['11', '13', '14', '15', '16'], gap = 22 }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x, top: y, display: 'flex', gap, ...fadeUp(f, start, 10) }}>
      {items.map((c, i) => {
        const [a, b] = act ? act(i) : [1e9, 1e9];
        const on = f >= a && f < b;
        const isG = green === i && f >= greenAt;
        const pr = isG ? Math.min(1.12, 1 + 0.12 * ease(f, greenAt, 10)) : on ? 1.1 : 1;
        return (
          <div
            key={i}
            style={{
              background: isG ? C.green : on ? C.violetSoft : C.card,
              color: isG ? '#fff' : C.ink,
              border: `5px solid ${isG ? C.green : on ? VIO : 'transparent'}`,
              borderRadius: 20,
              padding: '8px 26px',
              fontSize: size,
              fontWeight: 800,
              boxShadow: '0 4px 14px rgba(30,40,80,0.07)',
              transform: `scale(${pr})`,
              whiteSpace: 'nowrap',
            }}
          >
            <span style={{ color: isG ? '#fff' : C.muted, fontSize: size * 0.7, marginRight: 12 }}>{'ABCDE'[i]}</span>
            {c}
          </div>
        );
      })}
    </div>
  );
};

/** Piecewise-linear value over frames: keys = [frame, value]. */
export const track = (f: number, keys: [number, number][]) => {
  if (f <= keys[0][0]) return keys[0][1];
  for (let j = 1; j < keys.length; j++) {
    if (f <= keys[j][0]) {
      const [f0, v0] = keys[j - 1];
      const [f1, v1] = keys[j];
      const p = f1 === f0 ? 1 : (f - f0) / (f1 - f0);
      const e = p * p * (3 - 2 * p);
      return v0 + (v1 - v0) * e;
    }
  }
  return keys[keys.length - 1][1];
};

/** Valley graph of terms, house street underneath and optional level line. */
export const GroundLine: React.FC<{ x0: number; x1: number; y: number }> = ({ x0, x1, y }) => <line x1={x0} x2={x1} y1={y} y2={y} stroke={C.line} strokeWidth={8} strokeLinecap="round" />;
