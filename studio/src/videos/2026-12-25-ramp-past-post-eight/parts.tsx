import { staticFile, useCurrentFrame } from 'remotion';
import { ease } from '../../lib/anim';
import { Stage } from '../../lib/grid';
import { Tex } from '../../lib/Tex';
import { C } from '../../lib/theme';

export const SLUG = '2026-12-25-ramp-past-post-eight';
export const CHIME = staticFile(`${SLUG}/sfx/fs-541985.mp3`); // Freesound CC0, see sfx/FREESOUND-CREDITS.md
export const TICK = staticFile(`${SLUG}/sfx/fs-668355.mp3`);
export const NEVER = 1e9;
export const Svg = Stage;
export const P_ = C.violet; // p / post 3
export const Q_ = C.primary; // q / post 8
export const M_ = '#e08a00'; // post 13 / the middle
export const win = (f: number, a: number, b?: number) => ease(f, a, 8) * (b === undefined ? 1 : 1 - ease(f, b, 8));
export const lerp = (a: number, b: number, t: number) => a + (b - a) * t;
export const col = (c: string, t: string) => `\\textcolor{${c}}{${t}}`;

export const Lbl: React.FC<{ x: number; y: number; start: number; end?: number; color?: string; size?: number; w?: number; align?: 'left' | 'center' | 'right'; weight?: number; children: React.ReactNode }> = ({ x, y, start, end, color = C.ink, size = 48, w = 800, align = 'left', weight = 800, children }) => {
  const f = useCurrentFrame();
  const o = win(f, start, end);
  if (o <= 0) return null;
  const left = align === 'center' ? x - w / 2 : align === 'right' ? x - w : x;
  return <div style={{ position: 'absolute', left, top: y, width: w, textAlign: align, fontSize: size, fontWeight: weight, color, opacity: o, transform: `translateY(${(1 - o) * 12}px)`, whiteSpace: 'nowrap', lineHeight: 1.2 }}>{children}</div>;
};

export const TexAt: React.FC<{ x: number; y: number; start: number; end?: number; tex: string; size?: number; color?: string; w?: number; align?: 'left' | 'center' }> = ({ x, y, start, end, tex, size = 64, color = C.ink, w = 900, align = 'center' }) => {
  const f = useCurrentFrame();
  const o = win(f, start, end);
  if (o <= 0) return null;
  return (
    <div style={{ position: 'absolute', left: align === 'center' ? x - w / 2 : x, top: y, width: w, textAlign: align, opacity: o, transform: `translateY(${(1 - o) * 14}px)`, whiteSpace: 'nowrap' }}>
      <Tex tex={tex} size={size} color={color} />
    </div>
  );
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

export const Mk: React.FC<{ x: number; y: number; ok: boolean; start: number; size?: number }> = ({ x, y, ok, start, size = 56 }) => {
  const f = useCurrentFrame();
  const s = ease(f, start, 10);
  if (s <= 0.01) return null;
  const c = ok ? C.green : C.red;
  return (
    <svg style={{ position: 'absolute', left: x, top: y, transform: `scale(${s})` }} width={size} height={size} viewBox="0 0 54 54">
      <circle cx={27} cy={27} r={27} fill={c} />
      {ok ? <path d="M15 28 L24 37 L40 19" stroke="#fff" strokeWidth={6} fill="none" strokeLinecap="round" strokeLinejoin="round" /> : <path d="M16 16 L38 38 M38 16 L16 38" stroke="#fff" strokeWidth={6} fill="none" strokeLinecap="round" />}
    </svg>
  );
};

export const Card: React.FC<{ x: number; y: number; w: number; start: number; end?: number; border?: string; bg?: string; size?: number; children: React.ReactNode }> = ({ x, y, w, start, end, border, bg = '#fff', size = 44, children }) => {
  const f = useCurrentFrame();
  const o = win(f, start, end);
  if (o <= 0) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, boxSizing: 'border-box', background: bg, borderRadius: 28, padding: '8px 34px', fontSize: size, fontWeight: 800, lineHeight: 1.3, border: border ? `5px solid ${border}` : undefined, boxShadow: '0 6px 24px rgba(30,40,80,0.08)', opacity: o, transform: `translateY(${(1 - o) * 14}px)` }}>
      {children}
    </div>
  );
};

/** Arrow from (x1, y1) to (x2, y2) with a head. */
export const Arrow: React.FC<{ x1: number; y1: number; x2: number; y2: number; color?: string; w?: number; o?: number; head?: number }> = ({ x1, y1, x2, y2, color = C.ink, w = 7, o = 1, head = 22 }) => {
  const a = Math.atan2(y2 - y1, x2 - x1);
  const h = (d: number): string => `${x2 + head * Math.cos(a + d)} ${y2 + head * Math.sin(a + d)}`;
  return (
    <g opacity={o} stroke={color} strokeWidth={w} fill="none" strokeLinecap="round" strokeLinejoin="round">
      <path d={`M ${x1} ${y1} L ${x2} ${y2}`} />
      <path d={`M ${h(Math.PI - 0.5)} L ${x2} ${y2} L ${h(Math.PI + 0.5)}`} />
    </g>
  );
};

// ---------------------------------------------------------------- the ramp
export const GY = 640; // ground line
export const PXU = 36; // px per unit of height
export const X0 = 150;
export const DX = 105;
export const rx = (n: number) => X0 + DX * (n - 1);
export const ry = (h: number) => GY - PXU * h;
export const hN = (n: number) => 2 + 0.2 * (n - 3); // neutral: post 3 = 2, post 8 = 3
export const hF = (n: number) => -2 + 1.2 * (n - 3); // final: post 3 = -2, post 8 = 4, post 13 = 10

/** Posts as bars under a straight ramp; coordinates are the full-size screen ones, `sc`/`tx`/`ty` place a copy.
 * `col` colours chosen posts, `bar` overrides a bar's height (the ramp line keeps `h`). */
export const Ramp: React.FC<{ h: (n: number) => number; count?: number; sc?: number; tx?: number; ty?: number; col?: Record<number, string>; bar?: (n: number) => number; lineO?: number; o?: number; nums?: boolean; numsBelow?: boolean; numFs?: number; ext?: number; bw?: number; children?: React.ReactNode }> = ({ h, count = 16, sc = 1, tx = 0, ty = 0, col: cl = {}, bar, lineO = 1, o = 1, nums = true, numsBelow = false, numFs = 40, ext = 0.7, bw = 40, children }) => {
  const ns = Array.from({ length: count }, (_, i) => i + 1);
  return (
    <g transform={`translate(${tx} ${ty}) scale(${sc})`} opacity={o}>
      <line x1={X0 - 70} y1={GY} x2={rx(count) + 90} y2={GY} stroke={C.muted} strokeWidth={5} strokeLinecap="round" />
      {ns.map((n) => {
        const hh = bar ? bar(n) : h(n);
        const y1 = ry(hh);
        const c = cl[n];
        return (
          <g key={n}>
            <rect x={rx(n) - bw / 2} y={Math.min(GY, y1)} width={bw} height={Math.abs(GY - y1)} rx={6} fill={c ? `${c}55` : '#dfe3ee'} stroke={c ?? '#aab2c8'} strokeWidth={c ? 6 : 4} />
            {nums && <text x={rx(n)} y={hh < 0 && !numsBelow ? GY - 16 : GY + 46} textAnchor="middle" fontSize={numFs} fontWeight={800} fill={c ?? C.muted}>{n}</text>}
          </g>
        );
      })}
      <line x1={rx(1)} y1={ry(h(1))} x2={rx(count + ext)} y2={ry(h(count + ext))} stroke={C.ink} strokeWidth={8} strokeLinecap="round" opacity={lineO} />
      {ns.map((n) => <circle key={n} cx={rx(n)} cy={ry(h(n))} r={9} fill={cl[n] ?? C.ink} opacity={lineO} />)}
      {children}
    </g>
  );
};

/** A hop arc from the top of post a to the top of post b (in ramp coordinates). */
export const hopPath = (h: (n: number) => number, a: number, b: number, lift = 70) => {
  const x1 = rx(a), y1 = ry(h(a)), x2 = rx(b), y2 = ry(h(b));
  return `M ${x1} ${y1} Q ${(x1 + x2) / 2} ${Math.min(y1, y2) - lift * 2} ${x2} ${y2}`;
};

// ---------------------------------------------------------------- the map
export const CX = 480;
export const CY = 500;
export const U = 70;
export type PF = (p: number, q: number) => [number, number];

/** p across, q up, equal scales, the disk p^2 + q^2 <= r2. Children get the map->screen function. */
export const MapView: React.FC<{ cx?: number; cy?: number; u?: number; r2?: number; axes?: number; ticks?: number; circ?: number; shade?: number; o?: number; fs?: number; children?: (P: PF) => React.ReactNode }> = ({ cx = CX, cy = CY, u = U, r2 = 20, axes = 1, ticks = 0, circ = 1, shade = 0, o = 1, fs = 56, children }) => {
  const P: PF = (p, q) => [cx + u * p, cy - u * q];
  const R = u * Math.sqrt(r2);
  const half = R + 22;
  const tk = r2 === 20 ? [-4, -2, 2, 4] : [];
  return (
    <g opacity={o}>
      <defs>
        <clipPath id="mapclip">
          <rect x={cx - half - 30} y={cy - half - 20} width={2 * half + 60} height={2 * half + 40} />
        </clipPath>
      </defs>
      <circle cx={cx} cy={cy} r={R} fill={C.primarySoft} opacity={shade} />
      <g opacity={axes}>
        <Arrow x1={cx - half} y1={cy} x2={cx + half} y2={cy} color={C.ink} w={6} head={20} />
        <Arrow x1={cx} y1={cy + half} x2={cx} y2={cy - half} color={C.ink} w={6} head={20} />
        <text x={cx + half + 14} y={cy + 18} fontSize={fs} fontWeight={900} fill={P_}>p</text>
        <text x={cx + 26} y={cy - half + 10} fontSize={fs} fontWeight={900} fill={Q_}>q</text>
      </g>
      <g opacity={ticks}>
        {tk.map((t) => (
          <g key={t} fontSize={40} fontWeight={800} fill={C.muted}>
            <line x1={cx + u * t} y1={cy - 10} x2={cx + u * t} y2={cy + 10} stroke={C.ink} strokeWidth={5} />
            <text x={cx + u * t} y={cy + 52} textAnchor="middle">{t < 0 ? `−${-t}` : t}</text>
            <line x1={cx - 10} y1={cy - u * t} x2={cx + 10} y2={cy - u * t} stroke={C.ink} strokeWidth={5} />
            <text x={cx - 18} y={cy - u * t + 14} textAnchor="end">{t < 0 ? `−${-t}` : t}</text>
          </g>
        ))}
      </g>
      <circle cx={cx} cy={cy} r={R} fill="none" stroke={M_} strokeWidth={8} pathLength={1} strokeDasharray="1" strokeDashoffset={1 - circ} transform={`rotate(-90 ${cx} ${cy})`} opacity={circ > 0 ? 1 : 0} />
      <g clipPath="url(#mapclip)">{children?.(P)}</g>
    </g>
  );
};

/** Line of equal value k = 2q - p: q = (p + k) / 2. */
export const KLine: React.FC<{ P: PF; k: number; o?: number; w?: number; color?: string; p0?: number; p1?: number }> = ({ P, k, o = 1, w = 8, color = P_, p0 = -6, p1 = 6 }) => {
  const [x1, y1] = P(p0, (p0 + k) / 2);
  const [x2, y2] = P(p1, (p1 + k) / 2);
  return <line x1={x1} y1={y1} x2={x2} y2={y2} stroke={color} strokeWidth={w} strokeLinecap="round" opacity={o} />;
};

export const Dot: React.FC<{ x: number; y: number; r?: number; color?: string; o?: number }> = ({ x, y, r = 13, color = C.ink, o = 1 }) => <circle cx={x} cy={y} r={r} fill={color} stroke="#fff" strokeWidth={4} opacity={o} />;

// ---------------------------------------------------------------- choices and the question card
export const CHOICES = ['10', '35', '49', '63', '70'];

/** The five choices; each fades in at show(i) and lights at light(i); `markE` = frame the green mark lands on E. */
export const Choices5: React.FC<{ x: number; y: number; size?: number; w?: number; gap?: number; show: (i: number) => number; light: (i: number) => number; markE?: number; red?: number[] }> = ({ x, y, size = 64, w = 1700, gap = 22, show, light, markE = NEVER, red = [] }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, display: 'flex', flexWrap: 'wrap', gap }}>
      {CHOICES.map((c, i) => {
        const o = ease(f, show(i), 12);
        const lit = ease(f, light(i), 8);
        const mk = i === 4 ? ease(f, markE, 10) : 0;
        const isRed = red.includes(i) && lit > 0;
        const cc = mk > 0 ? C.green : isRed ? C.red : C.violet;
        return (
          <div key={i} style={{ opacity: (0.45 + 0.55 * Math.max(lit, mk)) * o, transform: `scale(${1 + 0.05 * lit + 0.05 * mk})`, background: mk > 0 ? 'rgba(33,196,93,0.14)' : '#fff', border: `5px solid ${lit > 0 || mk > 0 ? cc : C.line}`, borderRadius: 20, padding: '8px 26px', display: 'flex', alignItems: 'center', gap: 14, boxShadow: '0 4px 14px rgba(30,40,80,0.07)' }}>
            <span style={{ color: lit > 0 || mk > 0 ? cc : C.muted, fontSize: 44, fontWeight: 900 }}>{'ABCDE'[i]}</span>
            <Tex tex={c} size={size} />
          </div>
        );
      })}
    </div>
  );
};
