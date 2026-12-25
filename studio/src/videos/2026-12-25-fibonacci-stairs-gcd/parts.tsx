import { Audio, Sequence, staticFile, useCurrentFrame } from 'remotion';
import { ease, fadeUp, pop } from '../../lib/anim';
import { at, type Scene } from '../../lib/Explainer';
import { Tex } from '../../lib/Tex';
import { C } from '../../lib/theme';

export const SLUG = '2026-12-25-fibonacci-stairs-gcd';
export const CHIME = staticFile(`${SLUG}/sfx/fs-541985.mp3`); // Freesound CC0, see sfx/FREESOUND-CREDITS.md
export const TICK = staticFile(`${SLUG}/sfx/fs-668355.mp3`);

export const T = String.raw;
export const INK = C.ink;
export const VIO = C.violet; // places
export const LAND = C.primary; // land on it
export const HOP = '#f59e0b'; // hop over it
export const RED = C.red;
export const OK = C.green;
export const GREY = '#9aa1b2';
export const L = (scene: Scene, i: number, t = 0) => at(scene, i, t);
export const win = (f: number, a: number, b?: number) => ease(f, a, 8) * (b === undefined ? 1 : 1 - ease(f, b, 8));
export const endOf = (scene: Scene, i: number) => scene.lines[i].from + scene.lines[i].frames - 8;

export const tv = (s: string | number) => T`{\color{#7b61ff}${s}}`;
export const tg = (s: string) => T`{\color{#0cc281}${s}}`;
export const tr = (s: string) => T`{\color{#ef4343}${s}}`;
export const ta = (s: string) => T`{\color{#d98200}${s}}`;
/** F with a purple place subscript. */
export const Fp = (p: string | number) => T`F_{${tv(p)}}`;

export const Lbl: React.FC<{ x: number; y: number; start: number; end?: number; color?: string; size?: number; w?: number; center?: boolean; weight?: number; children: React.ReactNode }> = ({
  x, y, start, end, color = INK, size = 50, w, center = false, weight = 800, children,
}) => {
  const f = useCurrentFrame();
  const o = win(f, start, end);
  if (o <= 0) return null;
  return <div style={{ position: 'absolute', left: center && w ? x - w / 2 : x, top: y, width: w, textAlign: center ? 'center' : 'left', fontSize: size, fontWeight: weight, color, opacity: o, transform: `translateY(${(1 - o) * 12}px)`, whiteSpace: 'nowrap', lineHeight: 1.2 }}>{children}</div>;
};
export const Chip: React.FC<{ x: number; y: number; start: number; end?: number; color: string; size?: number; solid?: boolean; children: React.ReactNode }> = ({ x, y, start, end, color, size = 48, solid, children }) => {
  const f = useCurrentFrame();
  const o = win(f, start, end);
  if (o <= 0) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, opacity: o, transform: `scale(${Math.min(1.12, pop(f, start))})`, transformOrigin: '0 50%', whiteSpace: 'nowrap', background: solid ? color : '#fff', color: solid ? '#fff' : color, border: `5px solid ${color}`, borderRadius: 999, padding: '4px 28px', fontSize: size, fontWeight: 900 }}>
      {children}
    </div>
  );
};
export const Card: React.FC<{ x: number; y: number; w: number; start: number; end?: number; color?: string; size?: number; children: React.ReactNode }> = ({ x, y, w, start, end, color = C.line, size = 48, children }) => {
  const f = useCurrentFrame();
  const o = win(f, start, end);
  if (o <= 0) return null;
  return <div style={{ position: 'absolute', left: x, top: y, width: w, boxSizing: 'border-box', background: '#fff', border: `6px solid ${color}`, borderRadius: 26, padding: '12px 30px', fontSize: size, fontWeight: 800, lineHeight: 1.25, opacity: o, transform: `translateY(${(1 - o) * 16}px)`, boxShadow: '0 6px 24px rgba(30,40,80,0.08)' }}>{children}</div>;
};
export const Row: React.FC<{ x: number; y: number; tex: string; start: number; end?: number; size?: number; color?: string; box?: string }> = ({ x, y, tex, start, end, size = 56, color, box }) => {
  const f = useCurrentFrame();
  const o = win(f, start, end);
  if (o <= 0) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, whiteSpace: 'nowrap', opacity: o, transform: `translateY(${(1 - o) * 14}px)`, ...(box ? { border: `6px solid ${box}`, borderRadius: 22, padding: '6px 24px', background: '#fff' } : {}) }}>
      <Tex tex={tex} size={size} color={color} />
    </div>
  );
};
export const Hl: React.FC<{ on: number; children: React.ReactNode }> = ({ on, children }) => {
  const f = useCurrentFrame();
  const p = ease(f, on, 18);
  return <span style={{ backgroundImage: `linear-gradient(${C.primarySoft}, ${C.primarySoft})`, backgroundSize: `${p * 100}% 100%`, backgroundRepeat: 'no-repeat', borderRadius: 8, padding: '0 4px', fontWeight: 900 }}>{children}</span>;
};
export const Chime: React.FC<{ start: number }> = ({ start }) => (
  <Sequence from={start} durationInFrames={60} layout="none">
    <Audio src={CHIME} volume={0.3} />
  </Sequence>
);
export const Badge: React.FC<{ x: number; y: number; value: string; start: number; size?: number }> = ({ x, y, value, start, size = 80 }) => {
  const f = useCurrentFrame();
  const s = pop(f, start);
  if (f < start) return null;
  return (
    <div style={{ position: 'absolute', left: x - 170, top: y - 90, width: 340, height: 180, borderRadius: 50, background: OK, color: '#fff', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: size, fontWeight: 900, transform: `scale(${s})`, boxShadow: '0 16px 40px rgba(33, 196, 93, 0.35)' }}>
      {value}
    </div>
  );
};
export const SvgFull: React.FC<{ children: React.ReactNode }> = ({ children }) => (
  <svg style={{ position: 'absolute', left: 0, top: 0 }} width={1920} height={1080}>{children}</svg>
);

// ---------------------------------------------------------------- Fibonacci list
export type Item = { p: number | string; v: string; start: number; end?: number; hl?: [number, string?]; color?: string; dim?: [number, number?]; blank?: boolean; red?: boolean };
export const PITCH = 116;
/** Value tiles (dark text, square) with round purple place tags above. `at` x = left of first tile. */
export const Strip: React.FC<{ x: number; y: number; items: Item[]; tile?: number }> = ({ x, y, items, tile = 100 }) => {
  const f = useCurrentFrame();
  return (
    <>
      {items.map((it, i) => {
        const o = win(f, it.start, it.end);
        if (o <= 0) return null;
        const hl = it.hl ? ease(f, it.hl[0], 8) : 0;
        const hc = it.hl?.[1] ?? OK;
        const dim = it.dim ? 1 - 0.7 * ease(f, it.dim[0], 10) * (it.dim[1] === undefined ? 1 : 1 - ease(f, it.dim[1], 10)) : 1;
        const cx = x + i * PITCH;
        const s = 1 + 0.08 * Math.sin(hl * Math.PI);
        return (
          <div key={i} style={{ position: 'absolute', left: cx, top: y, width: tile, opacity: o * dim, transform: `translateY(${(1 - o) * 12}px)` }}>
            <div style={{ margin: '0 auto 8px', width: 62, height: 62, borderRadius: '50%', background: VIO, color: '#fff', fontSize: 38, fontWeight: 900, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>{it.p}</div>
            <div style={{ height: tile, boxSizing: 'border-box', borderRadius: 18, background: it.blank ? 'transparent' : '#fff', border: `${5 + 3 * hl}px ${it.blank ? 'dashed' : 'solid'} ${hl > 0.1 ? hc : it.red ? RED : it.blank ? C.line : C.line}`, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: it.v.length > 2 ? 44 : 58, fontWeight: 900, color: it.color ?? (it.red ? RED : INK), transform: `scale(${s})`, boxShadow: hl > 0.1 ? `0 0 ${30 * hl}px ${hc}` : '0 4px 12px rgba(30,40,80,0.07)' }}>{it.v}</div>
          </div>
        );
      })}
    </>
  );
};
export const cxOf = (x: number, i: number, tile = 100) => x + i * PITCH + tile / 2;

/** A round tag with a letter (d). */
export const DTag: React.FC<{ x: number; y: number; start: number; end?: number; t?: string; color?: string }> = ({ x, y, start, end, t = 'd', color = HOP }) => {
  const f = useCurrentFrame();
  const o = win(f, start, end);
  if (o <= 0) return null;
  return <div style={{ position: 'absolute', left: x - 30, top: y - 30, width: 60, height: 60, borderRadius: '50%', background: color, color: '#fff', fontSize: 40, fontWeight: 900, fontStyle: 'italic', display: 'flex', alignItems: 'center', justifyContent: 'center', opacity: o, transform: `scale(${Math.min(1.1, pop(f, start))})` }}>{t}</div>;
};

// ---------------------------------------------------------------- stairs
export type View = { tx: number; ty: number; s: number };
export const fx = (k: number) => 152.5 + 95 * k;
export const fy = (k: number) => 780 - 60 * k;
export type Arc = { a: number; b: number; color: string; start: number; end?: number; w?: number };
const arcD = (a: number, b: number) => {
  const x1 = fx(a), y1 = fy(a), x2 = fx(b), y2 = fy(b);
  const peak = Math.min(y1, y2) - (b - a === 2 ? 110 : 62);
  return `M${x1} ${y1} Q${(x1 + x2) / 2} ${peak * 2 - (y1 + y2) / 2 + 0} ${x2} ${y2}`;
};
export const ArcPath: React.FC<Arc> = ({ a, b, color, start, end, w = 9 }) => {
  const f = useCurrentFrame();
  if (f < start || (end !== undefined && f >= end + 10)) return null;
  const p = ease(f, start, 14);
  const o = end === undefined ? 1 : 1 - ease(f, end, 8);
  return (
    <g opacity={o}>
      <path d={arcD(a, b)} fill="none" stroke={color} strokeWidth={w} strokeLinecap="round" pathLength={1} strokeDasharray="1 1" strokeDashoffset={1 - p} />
      {p > 0.95 && <circle cx={fx(b)} cy={fy(b)} r={w * 1.1} fill={color} />}
    </g>
  );
};
export const Climber: React.FC<{ k: number }> = ({ k }) => (
  <g transform={`translate(${fx(k)} ${fy(k) - 28})`}>
    <circle r={24} fill={C.primary} stroke="#fff" strokeWidth={5} />
    <circle cx={-8} cy={-5} r={4} fill="#fff" /><circle cx={8} cy={-5} r={4} fill="#fff" />
    <path d="M-9 7 Q0 15 9 7" stroke="#fff" strokeWidth={4} fill="none" strokeLinecap="round" />
  </g>
);
/** n stairs; children are drawn in stairs coordinates (on top). */
export const Stairs: React.FC<{ n: number; v: View; hl?: [number, number?, string?][]; nums?: boolean; arcs?: Arc[]; children?: React.ReactNode }> = ({ n, v, hl = [], nums = true, arcs = [], children }) => {
  const f = useCurrentFrame();
  return (
    <svg style={{ position: 'absolute', left: 0, top: 0 }} width={1920} height={1080}>
      <g transform={`translate(${v.tx} ${v.ty}) scale(${v.s})`}>
        <rect x={60} y={780} width={140} height={20} rx={6} fill="#cfd5e3" />
        {Array.from({ length: n }, (_, i) => i + 1).map((k) => {
          const h = hl.filter(([kk]) => kk === k).map(([, a, c]) => ({ a: a as number, c: c ?? LAND }))[0];
          const g = h ? ease(f, h.a, 10) : 0;
          return (
            <g key={k}>
              <rect x={105 + 95 * k} y={fy(k)} width={95} height={60 * k} fill={g > 0 ? h.c : '#e9edf6'} fillOpacity={g > 0 ? 0.35 : 1} stroke="#b7bfd2" strokeWidth={4} />
              <rect x={105 + 95 * k} y={fy(k)} width={95} height={12} fill={g > 0 ? h.c : '#b7bfd2'} />
              {nums && <text x={fx(k)} y={fy(k) + 52} textAnchor="middle" fontSize={34} fontWeight={800} fill={GREY}>{k}</text>}
            </g>
          );
        })}
        {arcs.map((a, i) => <ArcPath key={i} {...a} />)}
        {children}
      </g>
    </svg>
  );
};
/** SVG text in stairs coordinates, pops in. */
export const STx: React.FC<{ x: number; y: number; t: string; size?: number; color?: string; start: number; end?: number }> = ({ x, y, t, size = 46, color = INK, start, end }) => {
  const f = useCurrentFrame();
  const o = win(f, start, end);
  if (o <= 0) return null;
  const s = Math.min(1.15, pop(f, start));
  return <text transform={`translate(${x} ${y}) scale(${s})`} textAnchor="middle" fontSize={size} fontWeight={900} fill={color} opacity={o} stroke="#f6f7fb" strokeWidth={8} paintOrder="stroke">{t}</text>;
};
export const Bracket: React.FC<{ x1: number; x2: number; y: number; color: string; start: number; end?: number }> = ({ x1, x2, y, color, start, end }) => {
  const f = useCurrentFrame();
  const o = win(f, start, end);
  if (o <= 0) return null;
  return <path d={`M${x1} ${y + 22} V${y} H${x2} V${y + 22}`} stroke={color} strokeWidth={8} fill="none" strokeLinecap="round" opacity={o} />;
};
export const PlaceTag: React.FC<{ x: number; y: number; t: string | number; start: number; end?: number; r?: number }> = ({ x, y, t, start, end, r = 28 }) => {
  const f = useCurrentFrame();
  const o = win(f, start, end);
  if (o <= 0) return null;
  return (
    <g opacity={o} transform={`translate(${x} ${y}) scale(${Math.min(1.1, pop(f, start))})`}>
      <circle r={r} fill={VIO} /><text y={1} textAnchor="middle" dominantBaseline="central" fontSize={r * 1.25} fontWeight={900} fill="#fff">{t}</text>
    </g>
  );
};

// ---------------------------------------------------------------- bars (the place chain)
export const UNIT = 14;
export const Bar: React.FC<{ x: number; y: number; from: number; steps: { to: number; start: number }[]; label?: string; color?: string }> = ({ x, y, from, steps, label, color = VIO }) => {
  const f = useCurrentFrame();
  let n = from;
  let last = steps[0].start;
  for (const st of steps) { n = n + (st.to - n) * ease(f, st.start, 22); last = st.start; }
  void last;
  return (
    <div style={{ position: 'absolute', left: x, top: y, height: 76, width: from * UNIT }}>
      <div style={{ width: n * UNIT, height: 76, borderRadius: 14, background: color, color: '#fff', fontSize: 50, fontWeight: 900, display: 'flex', alignItems: 'center', justifyContent: 'center', whiteSpace: 'nowrap', overflow: 'hidden' }}>{Math.round(n)}</div>
      {label && <div style={{ position: 'absolute', left: -170, top: 8, width: 150, textAlign: 'right', fontSize: 48, fontWeight: 900 }}>{label}</div>}
    </div>
  );
};
export const Opaque: React.FC<{ start: number; end?: number; children: React.ReactNode }> = ({ start, end, children }) => {
  const f = useCurrentFrame();
  const o = win(f, start, end);
  if (o <= 0) return null;
  return <div style={{ position: 'absolute', left: 0, top: 0, width: 1920, height: 1080, opacity: o }}>{children}</div>;
};
export { fadeUp };
