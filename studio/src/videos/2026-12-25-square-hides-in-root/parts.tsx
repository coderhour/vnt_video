import { Audio, Easing, interpolate, Sequence, staticFile, useCurrentFrame, useVideoConfig } from 'remotion';
import { clamp, ease, pop } from '../../lib/anim';
import { Stage } from '../../lib/grid';
import { Tex } from '../../lib/Tex';
import { C } from '../../lib/theme';

export const SLUG = '2026-12-25-square-hides-in-root';
export const CHIME = staticFile(`${SLUG}/sfx/fs-541985.mp3`); // Freesound CC0, see sfx/FREESOUND-CREDITS.md
export const TICK = staticFile(`${SLUG}/sfx/fs-668355.mp3`);
export const NEVER = 1e9;
export const Svg = Stage;
export const G = C.primary; // first big root / distance to 2
export const O = C.amber; // second big root / distance to 3
export const V = C.violet; // t and the small root
export const tc = (c: string, s: string) => `\\textcolor{${c}}{${s}}`;
const BOX: Record<string, string> = { [G]: '#c9f2e3', [O]: '#fde8c2', [V]: '#e4defe' };
export const bx = (c: string, s: string) => `\\colorbox{${BOX[c]}}{$${s}$}`;

export const keys = (f: number, k: [number, number][]) => interpolate(f, k.map((a) => a[0]), k.map((a) => a[1]), { ...clamp, easing: Easing.inOut(Easing.ease) });
export const win = (f: number, a: number, b?: number) => ease(f, a, 8) * (b === undefined ? 1 : 1 - ease(f, b, 8));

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

export const Chip: React.FC<{ x: number; y: number; start: number; end?: number; color: string; size?: number; solid?: boolean; center?: boolean; children: React.ReactNode }> = ({ x, y, start, end, color, size = 48, solid, center, children }) => {
  const f = useCurrentFrame();
  const o = win(f, start, end);
  if (o <= 0) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, opacity: o, transform: `${center ? 'translateX(-50%) ' : ''}translateY(${(1 - o) * 14}px)`, whiteSpace: 'nowrap', background: solid ? color : '#fff', color: solid ? '#fff' : color, border: `4px solid ${color}`, borderRadius: 999, padding: '4px 26px', fontSize: size, fontWeight: 900 }}>
      {children}
    </div>
  );
};

export const Card: React.FC<{ x: number; y: number; w: number; h?: number; start: number; end?: number; border?: string; children?: React.ReactNode }> = ({ x, y, w, h, start, end, border, children }) => {
  const f = useCurrentFrame();
  const o = win(f, start, end);
  if (o <= 0) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, height: h, boxSizing: 'border-box', background: '#fff', borderRadius: 28, border: border ? `5px solid ${border}` : undefined, boxShadow: '0 6px 24px rgba(30,40,80,0.08)', opacity: o }}>
      {children}
    </div>
  );
};

/** Cross-fading stack of layers in one spot (same layout, different highlights / symbols). */
export const Morph: React.FC<{ x: number; y: number; w?: number; layers: { from: number; node: React.ReactNode }[]; end?: number }> = ({ x, y, w = 1700, layers, end }) => {
  const f = useCurrentFrame();
  const gone = end === undefined ? 1 : 1 - ease(f, end, 8);
  return (
    <div style={{ position: 'absolute', left: x - w / 2, top: y, width: w, textAlign: 'center', whiteSpace: 'nowrap', opacity: gone }}>
      {layers.map((l, i) => {
        const o = (i === 0 && l.from <= 0 ? 1 : ease(f, l.from, 8)) * (i + 1 < layers.length ? 1 - ease(f, layers[i + 1].from, 8) : 1);
        return o <= 0 ? null : <div key={i} style={{ position: i === 0 && l.from <= 0 ? 'relative' : 'absolute', left: 0, top: 0, width: '100%', opacity: o }}>{l.node}</div>;
      })}
    </div>
  );
};

export const tx = (tex: string, size: number, color?: string) => <Tex tex={tex} size={size} color={color} />;

/** The question's equation, optional highlight boxes on the big roots / "= 1", optional colours. */
export const EQ = (o: { a?: boolean; b?: boolean; c?: boolean; colour?: boolean; small?: boolean; t?: boolean } = {}) => {
  const s = (inner: string) => (o.small ? bx(V, tc(V, inner)) : tc(V, inner));
  const sq = o.t ? tc(V, 't') : s('\\sqrt{x-1}');
  const A = `x+3-4${sq}`, B = `x+8-6${sq}`;
  const ra = `\\sqrt{${A}}`, rb = `\\sqrt{${B}}`;
  const wrap = (c: string, r: string) => (o.colour ? tc(c, r) : r);
  const ia = o.a ? `\\sqrt{${bx(G, A)}}` : wrap(G, ra), ib = o.b ? `\\sqrt{${bx(O, B)}}` : wrap(O, rb);
  return `${ia}+${ib}${o.c ? bx(V, '=1') : '=1'}`;
};

/** Distance equation |t-2|+|t-3|=1 as separate pieces with optional labels under them. */
export const DistEq: React.FC<{ size?: number; labels?: boolean; a?: number; b?: number; total?: string }> = ({ size = 60, labels, a = 2, b = 3, total = '1' }) => (
  <div style={{ display: 'inline-flex', alignItems: 'center', gap: size * 0.3 }}>
    <div style={{ position: 'relative' }}>
      <Tex tex={`|t-${a}|`} size={size} color={G} />
      {labels && <div style={{ position: 'absolute', top: size * 1.3, left: '50%', transform: 'translateX(-50%)', fontSize: 44, fontWeight: 800, color: G }}>distance to {a}</div>}
    </div>
    <Tex tex="+" size={size} />
    <div style={{ position: 'relative' }}>
      <Tex tex={`|t-${b}|`} size={size} color={O} />
      {labels && <div style={{ position: 'absolute', top: size * 1.3, left: '50%', transform: 'translateX(-50%)', fontSize: 44, fontWeight: 800, color: O }}>distance to {b}</div>}
    </div>
    <Tex tex={`=${total}`} size={size} />
  </div>
);

/** Answer-style badge "C · 6", chime timed at `start`. */
export const Badge: React.FC<{ x: number; y: number; start: number; text: string; size?: number }> = ({ x, y, start, text, size = 96 }) => {
  const f = useCurrentFrame();
  const { fps } = useVideoConfig();
  const s = pop(f, start, fps);
  return (
    <>
      <Sequence from={start} durationInFrames={60} layout="none"><Audio src={CHIME} volume={0.3} /></Sequence>
      {s > 0 && <div style={{ position: 'absolute', left: x, top: y, transform: `translateX(-50%) scale(${s})`, background: C.green, color: '#fff', borderRadius: 999, padding: '4px 54px', fontSize: size, fontWeight: 900, whiteSpace: 'nowrap', boxShadow: '0 16px 40px rgba(33,196,93,0.35)' }}>{text}</div>}
    </>
  );
};

/** Row of numbered dots (x values). */
export const DotRow: React.FC<{ x0: number; y: number; step?: number; items: string[]; start: (i: number) => number; fade?: (i: number) => number; ring?: number }> = ({ x0, y, step = 160, items, start, fade = () => 1, ring = -1 }) => {
  const f = useCurrentFrame();
  return (
    <>
      {items.map((s, i) => {
        const o = ease(f, start(i), 8) * fade(i);
        if (o <= 0) return null;
        const red = i === ring;
        return <div key={i} style={{ position: 'absolute', left: x0 + step * i - 46, top: y, width: 92, height: 92, borderRadius: '50%', background: red ? 'rgba(239,67,67,0.12)' : C.violetSoft, border: `6px solid ${red ? C.red : V}`, boxSizing: 'border-box', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 50, fontWeight: 900, color: red ? C.red : C.ink, opacity: o }}>{s}</div>;
      })}
    </>
  );
};

// ------------------------------------------------------------------------ the Street (number line with two flags)
export type Mode = 'wide' | 'zoom' | 'var';
const MAP = { wide: { ox: 210, k: 300, y: 600 }, zoom: { ox: -1040, k: 800, y: 600 }, var: { ox: 360, k: 300, y: 740 } };
export const px = (m: Mode, t: number) => MAP[m].ox + MAP[m].k * t;
export const sy = (m: Mode) => MAP[m].y;

export const Street: React.FC<{
  mode: Mode; flags: [number, number]; y?: number; flagO?: number; t?: number; tO?: number; barO?: number; seg?: number; xa?: number; xb?: number;
}> = ({ mode, flags, y: yy, flagO = 1, t, tO = 1, barO = 0, seg = 0, xa = 60, xb = 1880 }) => {
  const y = yy ?? sy(mode);
  const p = (v: number) => px(mode, v);
  const cols = [G, O];
  const x0 = Math.max(p(0), xa);
  return (
    <g>
      <line x1={x0} y1={y} x2={xb} y2={y} stroke={C.muted} strokeWidth={8} strokeLinecap="round" />
      {seg > 0 && (
        <g opacity={seg}>
          <line x1={p(flags[0])} y1={y} x2={p(flags[1])} y2={y} stroke={V} strokeWidth={26} strokeLinecap="round" />
          <circle cx={p(flags[0])} cy={y} r={20} fill={V} stroke="#fff" strokeWidth={5} />
          <circle cx={p(flags[1])} cy={y} r={20} fill={V} stroke="#fff" strokeWidth={5} />
        </g>
      )}
      {flags.map((fl, i) => (
        <g key={i} opacity={flagO}>
          <line x1={p(fl)} y1={y} x2={p(fl)} y2={y - 92} stroke={cols[i]} strokeWidth={8} strokeLinecap="round" />
          <path d={`M${p(fl)} ${y - 92} l52 20 l-52 20 z`} fill={cols[i]} />
          <text x={p(fl)} y={y + 80} textAnchor="middle" fontSize={52} fontWeight={900} fill={cols[i]}>{fl}</text>
        </g>
      ))}
      {t !== undefined && barO > 0 && (
        <g opacity={barO} strokeLinecap="round" strokeWidth={16}>
          <line x1={p(flags[0])} y1={y - 100} x2={p(t)} y2={y - 100} stroke={G} />
          <line x1={p(flags[1])} y1={y - 160} x2={p(t)} y2={y - 160} stroke={O} />
        </g>
      )}
      {t !== undefined && (
        <g opacity={tO}>
          <circle cx={p(t)} cy={y} r={32} fill={V} stroke="#fff" strokeWidth={5} />
          <text x={p(t)} y={y + 17} textAnchor="middle" fontSize={50} fontWeight={900} fill="#fff" fontStyle="italic">t</text>
        </g>
      )}
    </g>
  );
};

/** A tick (an integer x) on the Street at t = sqrt(x-1), label under the line. */
export const XTick: React.FC<{ mode: Mode; x: number; y?: number; start: number; color?: string; dy?: number; pre?: string }> = ({ mode, x, y: yy, start, color = V, dy = 135, pre = '' }) => {
  const f = useCurrentFrame();
  const y = yy ?? sy(mode);
  const o = ease(f, start, 8);
  if (o <= 0) return null;
  const cx = px(mode, Math.sqrt(x - 1));
  return (
    <g opacity={o}>
      <circle cx={cx} cy={y} r={16 * (0.5 + 0.5 * o)} fill={color} stroke="#fff" strokeWidth={4} />
      <text x={cx} y={y + dy} textAnchor="middle" fontSize={52} fontWeight={900} fill={color}>{pre}{x}</text>
    </g>
  );
};

/** Neutral choice row A 2 / B 5 / C 6 / D 7 / E 10. */
export const ChoiceRow: React.FC<{ x: number; y: number; show: number; size?: number }> = ({ x, y, show, size = 64 }) => {
  const f = useCurrentFrame();
  const o = ease(f, show, 10);
  if (o <= 0) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, display: 'flex', gap: 28, opacity: o, transform: `translateY(${(1 - o) * 16}px)` }}>
      {['2', '5', '6', '7', '10'].map((c, i) => (
        <div key={i} style={{ background: '#fff', border: `5px solid ${C.line}`, borderRadius: 22, padding: '8px 30px', display: 'flex', alignItems: 'center', gap: 14, boxShadow: '0 4px 14px rgba(30,40,80,0.07)' }}>
          <span style={{ color: C.muted, fontSize: size * 0.7, fontWeight: 900 }}>{'ABCDE'[i]}</span>
          <span style={{ fontSize: size, fontWeight: 900 }}>{c}</span>
        </div>
      ))}
    </div>
  );
};

/** Row names at the left end of the zoomed Street: t above, x below. */
export const RowLabels: React.FC<{ y: number; x?: number; start: number; end?: number }> = ({ y, x = 110, start, end }) => (
  <>
    <Lbl x={x} y={y + 32} w={120} align="center" size={52} color={V} start={start} end={end}>t</Lbl>
    <Lbl x={x} y={y + 88} w={120} align="center" size={52} color={V} start={start} end={end}>x</Lbl>
  </>
);
