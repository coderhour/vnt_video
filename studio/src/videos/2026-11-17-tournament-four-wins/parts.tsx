import { Audio, Sequence, interpolateColors, staticFile, useCurrentFrame, useVideoConfig } from 'remotion';
import { ease, fadeUp, pop, range } from '../../lib/anim';
import { type Scene, at } from '../../lib/Explainer';
import { Stage } from '../../lib/grid';
import { C } from '../../lib/theme';

export const SLUG = '2026-11-17-tournament-four-wins';
export const CHIME = staticFile(`${SLUG}/sfx/fs-541985.mp3`); // Freesound CC0, see sfx/FREESOUND-CREDITS.md
export const TICK = staticFile(`${SLUG}/sfx/fs-668355.mp3`);

export const OK = C.green;
export const ERR = C.red;
export const VIO = C.violet;
export const GRN = C.primary;
export const GREYC = '#c3c9d4';

/** Frame (in the scene) where `word` is spoken, estimated from its position in the line's text. */
export const W = (scene: Scene, i: number, word: string, off = 0) => {
  const t = scene.lines[i].text;
  return at(scene, i, Math.min(0.97, Math.max(0, t.indexOf(word) / t.length + off)));
};

export const Vis: React.FC<{ a?: number; b?: number; children: React.ReactNode }> = ({ a = -1, b = 1e9, children }) => {
  const f = useCurrentFrame();
  const o = (a < 0 ? 1 : ease(f, a, 8)) * (1 - ease(f, b, 8));
  if (o < 0.002) return null;
  return <div style={{ position: 'absolute', inset: 0, opacity: o }}>{children}</div>;
};

export const Card: React.FC<{ x: number; y: number; w: number; start: number; end?: number; color?: string; style?: React.CSSProperties; children: React.ReactNode }> = ({ x, y, w, start, end, color, style, children }) => {
  const f = useCurrentFrame();
  const o = ease(f, start, 14) * (end === undefined ? 1 : 1 - ease(f, end, 10));
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, boxSizing: 'border-box', background: C.card, borderRadius: 28, padding: '20px 30px', boxShadow: '0 6px 24px rgba(30,40,80,0.08)', border: color ? `6px solid ${color}` : undefined, ...fadeUp(f, start), opacity: o, ...style }}>
      {children}
    </div>
  );
};

export const Tag: React.FC<{ x: number; y: number; start: number; end?: number; color?: string; size?: number; center?: boolean; children: React.ReactNode }> = ({ x, y, start, end, color = VIO, size = 44, center, children }) => {
  const f = useCurrentFrame();
  const o = ease(f, start, 12) * (end === undefined ? 1 : 1 - ease(f, end, 10));
  return (
    <div style={{ position: 'absolute', left: x, top: y, background: color, color: '#fff', borderRadius: 999, padding: '8px 28px', fontSize: size, fontWeight: 800, whiteSpace: 'nowrap', opacity: o, transform: `translate(${center ? '-50%' : '0'}, ${(1 - o) * 14}px)` }}>
      {children}
    </div>
  );
};

export const Say: React.FC<{ x: number; y: number; start: number; end?: number; size?: number; color?: string; weight?: number; center?: boolean; children: React.ReactNode }> = ({ x, y, start, end, size = 52, color = C.ink, weight = 800, center, children }) => {
  const f = useCurrentFrame();
  const o = ease(f, start, 12) * (end === undefined ? 1 : 1 - ease(f, end, 10));
  return (
    <div style={{ position: 'absolute', left: x, top: y, whiteSpace: 'nowrap', fontSize: size, fontWeight: weight, color, opacity: o, transform: `translate(${center ? '-50%' : '0'}, ${(1 - o) * 16}px)` }}>{children}</div>
  );
};

export const MarkIcon: React.FC<{ ok: boolean; size?: number; x?: number; y?: number; start?: number }> = ({ ok, size = 54, x, y, start = 0 }) => {
  const f = useCurrentFrame();
  const p = ease(f, start, 10);
  return (
    <svg width={size} height={size} viewBox="0 0 54 54" style={{ position: x !== undefined ? 'absolute' : undefined, left: x, top: y, opacity: p, flex: '0 0 auto' }}>
      <circle cx={27} cy={27} r={27} fill={ok ? OK : ERR} />
      {ok ? <path d="M15 28 L24 37 L40 19" stroke="#fff" strokeWidth={6} fill="none" strokeLinecap="round" strokeLinejoin="round" /> : <path d="M17 17 L37 37 M37 17 L17 37" stroke="#fff" strokeWidth={6} fill="none" strokeLinecap="round" />}
    </svg>
  );
};

export const Chime: React.FC<{ at: number; volume?: number }> = ({ at: a, volume = 0.3 }) => (
  <Sequence from={a} durationInFrames={60} layout="none">
    <Audio src={CHIME} volume={volume} />
  </Sequence>
);

/** Round answer badge (no sound: the chime is placed separately, at the end of the line). */
export const Badge: React.FC<{ x: number; y: number; value: string; start: number }> = ({ x, y, value, start }) => {
  const f = useCurrentFrame();
  const { fps } = useVideoConfig();
  const s = pop(f, start, fps);
  if (f < start) return null;
  return (
    <div style={{ position: 'absolute', left: x - 120, top: y - 120, width: 240, height: 240, borderRadius: '50%', background: C.green, color: '#fff', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 130, fontWeight: 900, transform: `scale(${s})`, boxShadow: '0 16px 40px rgba(33, 196, 93, 0.35)' }}>
      {value}
    </div>
  );
};

// ---------- tournament graph ----------
export type P = [number, number];
export const polyPts = (cx: number, cy: number, R: number, n: number, rot = -90): P[] =>
  range(n).map((i) => {
    const a = ((rot + (360 * i) / n) * Math.PI) / 180;
    return [cx + R * Math.cos(a), cy + R * Math.sin(a)];
  });
export const pairs = (n: number): [number, number][] => range(n).flatMap((i) => range(n - i - 1).map((k): [number, number] => [i, i + 1 + k]));

export type Kind = 'blank' | 'green' | 'grey' | 'red';
const FILL: Record<Kind, [string, string, string]> = {
  blank: ['#ffffff', GREYC, C.ink],
  green: [C.primary, C.primary, '#ffffff'],
  grey: ['#dfe3ec', GREYC, C.ink],
  red: ['#fde2e2', ERR, ERR],
};
const pick = <T,>(f: number, seq: [number, T][]): { cur: T; prev: T; at: number } => {
  let i = 0;
  for (let k = 0; k < seq.length; k++) if (seq[k][0] <= f) i = k;
  return { cur: seq[i][1], prev: seq[Math.max(0, i - 1)][1], at: seq[i][0] };
};

export const Disc: React.FC<{ p: P; r?: number; kinds?: [number, Kind][]; labels?: [number, string][]; s?: number; end?: number; ring?: [number, number, string]; size?: number }> = ({
  p, r = 50, kinds = [[-1000, 'blank']], labels = [[-1000, '']], s = -1000, end, ring, size,
}) => {
  const f = useCurrentFrame();
  const k = pick(f, kinds);
  const t = ease(f, k.at, 10);
  const c0 = FILL[k.prev];
  const c1 = FILL[k.cur];
  const fill = interpolateColors(t, [0, 1], [c0[0], c1[0]]);
  const stroke = interpolateColors(t, [0, 1], [c0[1], c1[1]]);
  const txt = interpolateColors(t, [0, 1], [c0[2], c1[2]]);
  const o = ease(f, s, 10) * (end === undefined ? 1 : 1 - ease(f, end, 8));
  if (o <= 0.002) return null;
  const ro = ring ? ease(f, ring[0], 8) * (1 - ease(f, ring[1], 8)) : 0;
  return (
    <g opacity={o}>
      {ro > 0.01 && <circle cx={p[0]} cy={p[1]} r={r + 12} fill="none" stroke={ring![2]} strokeWidth={8} opacity={ro} />}
      <circle cx={p[0]} cy={p[1]} r={r} fill={fill} stroke={stroke} strokeWidth={5} />
      <text x={p[0]} y={p[1]} fill={txt} fontSize={size ?? r * 1.2} fontWeight={900} textAnchor="middle" dominantBaseline="central" fontFamily="inherit">
        {pick(f, labels).cur}
      </text>
    </g>
  );
};

/** A game: a line from a to b (drawn on), with an arrowhead at b when `arrow` (the winner is a). */
export const Edge: React.FC<{ a: P; b: P; s?: number; dur?: number; color?: string; w?: number; o?: number; arrow?: boolean; r?: number; end?: number; dim?: [number, number] }> = ({
  a, b, s = -1000, dur = 12, color = GREYC, w = 5, o = 1, arrow = false, r = 50, end, dim,
}) => {
  const f = useCurrentFrame();
  const p = ease(f, s, dur);
  const op = o * (end === undefined ? 1 : 1 - ease(f, end, 8)) * (dim ? 1 - ease(f, dim[0], 10) * (1 - dim[1]) : 1);
  if (p <= 0.001 || op <= 0.004) return null;
  const dx = b[0] - a[0];
  const dy = b[1] - a[1];
  const L = Math.hypot(dx, dy);
  const ux = dx / L;
  const uy = dy / L;
  const gap = r + 5;
  const x1 = a[0] + ux * gap;
  const y1 = a[1] + uy * gap;
  const x2 = b[0] - ux * gap;
  const y2 = b[1] - uy * gap;
  const hs = w * 3.4;
  const bx = x2 - ux * hs;
  const by = y2 - uy * hs;
  const ex = arrow ? bx : x2;
  const ey = arrow ? by : y2;
  const hx = x1 + (ex - x1) * p;
  const hy = y1 + (ey - y1) * p;
  const hp = ease(f, s + dur * 0.7, 6);
  return (
    <g opacity={op}>
      <line x1={x1} y1={y1} x2={hx} y2={hy} stroke={color} strokeWidth={w} strokeLinecap="round" />
      {arrow && hp > 0 && <path d={`M ${x2} ${y2} L ${bx - uy * hs * 0.6} ${by + ux * hs * 0.6} L ${bx + uy * hs * 0.6} ${by - ux * hs * 0.6} Z`} fill={color} opacity={hp} />}
    </g>
  );
};

export const Jar: React.FC<{ x: number; y: number; w?: number; h?: number; level: (f: number) => number; start?: number }> = ({ x, y, w = 200, h = 340, level, start = -1000 }) => {
  const f = useCurrentFrame();
  const o = ease(f, start, 12);
  const lv = Math.max(0, Math.min(1, level(f)));
  if (o <= 0.002) return null;
  return (
    <g opacity={o}>
      <rect x={x} y={y + h * (1 - lv)} width={w} height={h * lv} rx={20} fill="#f2b705" opacity={0.85} />
      <rect x={x} y={y} width={w} height={h} rx={26} fill="none" stroke="#8a91a0" strokeWidth={8} />
    </g>
  );
};

export { Stage };
