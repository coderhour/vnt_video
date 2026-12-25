import { staticFile, useCurrentFrame } from 'remotion';
import { ease, fadeUp } from '../../lib/anim';
import { Stage } from '../../lib/grid';
import { Tex } from '../../lib/Tex';
import { C } from '../../lib/theme';

export const SLUG = '2026-12-25-2x-3y-make-1000';
export const CHIME = staticFile(`${SLUG}/sfx/fs-541985.mp3`); // Freesound CC0, see sfx/FREESOUND-CREDITS.md
export const TICK = staticFile(`${SLUG}/sfx/fs-668355.mp3`);
export const NEVER = 1e9;
export const Svg = Stage;
export const SHORT = C.violet;
export const LONG = C.amber;
export const win = (f: number, a: number, b?: number) => ease(f, a, 8) * (b === undefined ? 1 : 1 - ease(f, b, 8));
export const CHOICES = ['33', '66', '67', '83', '166'];

/** Wrapper that fades a whole group of absolutely-positioned children in at `a` and out at `b`. */
export const Group: React.FC<{ a?: number; b?: number; children: React.ReactNode }> = ({ a = 0, b, children }) => {
  const f = useCurrentFrame();
  const o = a <= 0 ? (b === undefined ? 1 : 1 - ease(f, b, 8)) : win(f, a, b);
  if (o <= 0) return null;
  return <div style={{ position: 'absolute', inset: 0, opacity: o }}>{children}</div>;
};

export const Lbl: React.FC<{ x: number; y: number; start: number; end?: number; color?: string; size?: number; w?: number; align?: 'left' | 'center' | 'right'; weight?: number; children: React.ReactNode }> = ({ x, y, start, end, color = C.ink, size = 48, w = 800, align = 'left', weight = 800, children }) => {
  const f = useCurrentFrame();
  const o = win(f, start, end);
  if (o <= 0) return null;
  const l = align === 'center' ? x - w / 2 : align === 'right' ? x - w : x;
  return <div style={{ position: 'absolute', left: l, top: y, width: w, textAlign: align, fontSize: size, fontWeight: weight, color, opacity: o, transform: `translateY(${(1 - o) * 12}px)`, lineHeight: 1.2 }}>{children}</div>;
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

export const Chip: React.FC<{ x: number; y: number; start: number; end?: number; color: string; size?: number; solid?: boolean; align?: 'left' | 'center'; rot?: number; children: React.ReactNode }> = ({ x, y, start, end, color, size = 48, solid, align = 'left', rot = 0, children }) => {
  const f = useCurrentFrame();
  const o = win(f, start, end);
  if (o <= 0) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, opacity: o, transform: `translate(${align === 'center' ? '-50%' : '0'}, ${(1 - o) * 14}px) rotate(${rot}deg)`, whiteSpace: 'nowrap', background: solid ? color : '#fff', color: solid ? '#fff' : color, border: `4px solid ${color}`, borderRadius: 999, padding: '4px 26px', fontSize: size, fontWeight: 900 }}>
      {children}
    </div>
  );
};

export const Card: React.FC<{ x: number; y: number; w: number; h?: number; start: number; end?: number; border?: string; bg?: string; size?: number; rot?: number; children?: React.ReactNode }> = ({ x, y, w, h, start, end, border, bg = '#fff', size = 44, rot = 0, children }) => {
  const f = useCurrentFrame();
  const o = win(f, start, end);
  if (o <= 0) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, height: h, boxSizing: 'border-box', background: bg, borderRadius: 28, padding: '16px 34px', fontSize: size, fontWeight: 800, lineHeight: 1.3, border: border ? `5px solid ${border}` : undefined, boxShadow: '0 6px 24px rgba(30,40,80,0.08)', opacity: o, transform: `translateY(${(1 - o) * 14}px) rotate(${rot}deg)` }}>
      {children}
    </div>
  );
};

/** Green check or red cross mark (svg badge) at (x, y) = centre. */
export const Mark2: React.FC<{ x: number; y: number; start: number; end?: number; ok?: boolean; r?: number }> = ({ x, y, start, end, ok = true, r = 30 }) => {
  const f = useCurrentFrame();
  const o = win(f, start, end);
  if (o <= 0) return null;
  return (
    <svg style={{ position: 'absolute', left: x - r, top: y - r, opacity: o, transform: `scale(${0.7 + 0.3 * o})` }} width={2 * r} height={2 * r} viewBox="0 0 54 54">
      <circle cx={27} cy={27} r={27} fill={ok ? C.primary : C.red} />
      <path d={ok ? 'M15 28 L24 37 L40 19' : 'M17 17 L37 37 M37 17 L17 37'} stroke="#fff" strokeWidth={6} fill="none" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
};

/** Inline wrapper with an animated red strike line across its contents. */
export const Struck: React.FC<{ on: number; color?: string; children: React.ReactNode }> = ({ on, color = C.red, children }) => {
  const f = useCurrentFrame();
  const p = ease(f, on, 14);
  return (
    <span style={{ position: 'relative', display: 'inline-block' }}>
      {children}
      <span style={{ position: 'absolute', left: -8, top: '52%', height: 9, width: `calc(${p * 100}% + 16px)`, background: color, borderRadius: 5, transform: 'rotate(-3deg)' }} />
    </span>
  );
};

export const TP: React.FC = () => <span style={{ background: C.blue, color: C.ink, borderRadius: 999, padding: '0 20px', fontWeight: 900 }}>t</span>;

/** Small boxed `y = 2t, x = 500 - 3t` kept at the top right from sol1-trade L3 through sol2-count. */
export const TBox: React.FC = () => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', right: 30, top: 100, border: `4px solid ${C.blue}`, background: '#fff', borderRadius: 18, padding: '4px 22px', whiteSpace: 'nowrap', ...fadeUp(f, 0) }}>
      <Tex tex={'y=2t,\\ x=500-3t'} size={48} />
    </div>
  );
};

/** The question card. Children are the segments (use <Seg t>), M marks. Choice row sits below. */
export const M: React.FC<{ on: number; children: React.ReactNode }> = ({ on, children }) => {
  const f = useCurrentFrame();
  const p = ease(f, on, 18);
  return <span style={{ backgroundImage: `linear-gradient(${C.primarySoft}, ${C.primarySoft})`, backgroundSize: `${p * 100}% 100%`, backgroundRepeat: 'no-repeat', borderRadius: 8, padding: '0 4px', fontWeight: p > 0 ? 900 : 700 }}>{children}</span>;
};
export const Seg: React.FC<{ t: number; children: React.ReactNode }> = ({ t, children }) => {
  const f = useCurrentFrame();
  return <span style={{ opacity: ease(f, t, 12) }}>{children}</span>;
};
export const QCard: React.FC<{ x: number; y: number; w: number; size?: number; t?: number; children: React.ReactNode }> = ({ x, y, w, size = 56, t = 0, children }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, boxSizing: 'border-box', background: C.card, borderRadius: 28, padding: '20px 40px', fontSize: size, fontWeight: 700, lineHeight: 1.6, boxShadow: '0 6px 24px rgba(30,40,80,0.08)', ...fadeUp(f, t) }}>
      {children}
    </div>
  );
};
export const ChoiceRow: React.FC<{ x: number; y: number; size?: number; show?: (i: number) => number; light?: (i: number) => number }> = ({ x, y, size = 56, show = () => 0, light = () => NEVER }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x, top: y, display: 'flex', gap: 20 }}>
      {CHOICES.map((c, i) => {
        const lit = ease(f, light(i), 8);
        return (
          <div key={i} style={{ opacity: ease(f, show(i), 12), transform: `scale(${1 + 0.06 * lit})`, background: '#fff', border: `5px solid ${lit > 0 ? C.violet : C.line}`, borderRadius: 20, padding: '8px 26px', display: 'flex', alignItems: 'center', gap: 14, fontSize: size, fontWeight: 900, boxShadow: '0 4px 14px rgba(30,40,80,0.07)' }}>
            <span style={{ color: lit > 0 ? C.violet : C.muted, fontSize: 48 }}>{'ABCDE'[i]}</span>{c}
          </div>
        );
      })}
    </div>
  );
};

/** Equation 2x + 3y = 1000 as separate pieces at fixed centres so tags can sit under each. */
export const EQ_X = [480, 640, 800, 960, 1150];
export const EqPieces: React.FC<{ y: number; start: number; end?: number; size?: number }> = ({ y, start, end, size = 88 }) => (
  <>
    {['2x', '+', '3y', '=', '1000'].map((s, i) => <TexAt key={i} x={EQ_X[i]} y={y} w={300} size={size} start={start + i * 2} end={end} tex={s} color={i === 0 ? SHORT : i === 2 ? LONG : C.ink} />)}
  </>
);

// ---------------------------------------------------------------- the tile bar
const U = 40, TH = 110;
type TileP = { x: number; w: number; v: number; col: string; o: number; dy: number; pulse?: number };
const Tile: React.FC<TileP> = ({ x, w, v, col, o, dy, pulse = 0 }) => {
  if (o <= 0.01) return null;
  const y = 260 + dy;
  return (
    <g opacity={o} transform={`translate(${x + w / 2} ${y + TH / 2}) scale(${1 + 0.1 * pulse}) translate(${-(x + w / 2)} ${-(y + TH / 2)})`}>
      <rect x={x + 2} y={y} width={w - 4} height={TH} rx={14} fill={col} stroke={pulse > 0.5 ? C.ink : '#fff'} strokeWidth={pulse > 0.5 ? 6 : 4} />
      <text x={x + w / 2} y={y + TH / 2 + 2} fontSize={60} fontWeight={900} fill="#fff" textAnchor="middle" dominantBaseline="middle">{v}</text>
    </g>
  );
};

/** a, b, c in 0..1: trade A = x 1000-1240, B = x 760-1000, C = left x 360-600 (the 166th trade state). `pulse` 0..1 pulses the first short and the first long. oy shifts down. */
export const TileBar: React.FC<{ a: number; b: number; c: number; oy?: number; pulse?: number; note?: boolean }> = ({ a, b, c, oy = 0, pulse = 0, note = true }) => {
  const tiles: React.ReactNode[] = [];
  const grp = (x0: number, e: number, k: string, pk = false) => {
    for (let j = 0; j < 3; j++) tiles.push(<Tile key={`${k}s${j}`} x={x0 + 80 * j} w={80} v={2} col={SHORT} o={1 - e} dy={oy - 36 * e} />);
    for (let j = 0; j < 2; j++) tiles.push(<Tile key={`${k}l${j}`} x={x0 + 120 * j} w={120} v={3} col={LONG} o={e} dy={oy - 36 * (1 - e)} pulse={pk && j === 0 ? pulse : 0} />);
  };
  for (let j = 0; j < 2; j++) tiles.push(<Tile key={`ls${j}`} x={200 + 80 * j} w={80} v={2} col={SHORT} o={1} dy={oy} pulse={j === 0 ? pulse : 0} />);
  grp(360, c, 'c');
  grp(760, b, 'b', true);
  grp(1000, a, 'a');
  const by = 260 + oy;
  return (
    <>
      <path d={`M 200 ${by - 24} V ${by - 40} H 1240 V ${by - 24}`} stroke={C.ink} strokeWidth={6} fill="none" strokeLinecap="round" strokeLinejoin="round" />
      <text x={720} y={by - 58} fontSize={56} fontWeight={900} fill={C.ink} textAnchor="middle">1000</text>
      {tiles}
      <path d={`M 600 ${by} l 14 22 l -14 22 l 14 22 l -14 22 M 760 ${by} l -14 22 l 14 22 l -14 22 l 14 22`} stroke={C.muted} strokeWidth={5} fill="none" />
      <text x={680} y={by + 70} fontSize={72} fontWeight={900} fill={C.muted} textAnchor="middle">…</text>
      {note && <text x={680} y={by + TH + 50} fontSize={40} fontWeight={800} fill={C.muted} textAnchor="middle">not all tiles shown</text>}
    </>
  );
};
