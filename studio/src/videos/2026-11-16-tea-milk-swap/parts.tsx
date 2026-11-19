import { Audio, Sequence, staticFile, useCurrentFrame } from 'remotion';
import { ease, fadeUp } from '../../lib/anim';
import { NUNITO } from '../../lib/fonts';
import { Tex } from '../../lib/Tex';
import { C } from '../../lib/theme';

export const SLUG = '2026-11-16-tea-milk-swap';
export const CHIME = staticFile(`${SLUG}/sfx/fs-541985.mp3`); // Freesound CC0, see sfx/FREESOUND-CREDITS.md
export const TICK = staticFile(`${SLUG}/sfx/fs-668355.mp3`);

export const TEA = '#b5703a';
export const MILK = '#f3e9d2';
export const MILKLN = '#c9b68e';
export const MILKTX = '#9a7b3f';
export const VIO = C.violet;
export const INK = C.ink;

/** Tween from a to b starting at frame `at`, over `dur` frames. */
export const tw = (f: number, at: number, a: number, b: number, dur = 26) => a + (b - a) * ease(f, at, dur);

// Geometry: 1 mL = 3 px of height; both cups share the same frame.
export const S = 3;
export const BOT = 800;
export const RIM = 360;
export const CW = 300;
export const XA = 260;
export const XB = 760;

const cupPath = (x: number) => `M ${x} ${RIM} L ${x} ${BOT - 22} Q ${x} ${BOT} ${x + 22} ${BOT} L ${x + CW - 22} ${BOT} Q ${x + CW} ${BOT} ${x + CW} ${BOT - 22} L ${x + CW} ${RIM}`;

type Lab = string[] | null | undefined;

const BandLabel: React.FC<{ x: number; y0: number; y1: number; lines: Lab; color: string; size?: number; o?: number }> = ({ x, y0, y1, lines, color, size = 46, o = 1 }) => {
  if (!lines || o <= 0.01) return null;
  const cy = (y0 + y1) / 2;
  const lh = size * 1.12;
  return (
    <text textAnchor="middle" fontFamily={NUNITO} fontWeight={900} fontSize={size} fill={color} opacity={o}>
      {lines.map((l, i) => (
        <tspan key={i} x={x + CW / 2} y={cy + (i - (lines.length - 1) / 2) * lh + size * 0.35}>
          {l}
        </tspan>
      ))}
    </text>
  );
};

/** One glass cup (inside a <Stage>): milk band at the bottom, tea on top, then an optional violet "extra" band. */
export const Cup: React.FC<{
  x: number;
  chip: string;
  milk: number;
  tea: number;
  extra?: number;
  milkLab?: Lab;
  teaLab?: Lab;
  extraLab?: Lab;
  labO?: number;
  total?: string | null;
  totalColor?: string;
  totalO?: number;
  hl?: string;
  dim?: number;
  swirl?: number;
  quarters?: number; // 0..1: horizontal dashed lines every 30 mL (4 quarters of 120 mL), top quarter highlighted
  vsplit?: number; // 0..1: vertical dashed lines
  vparts?: number;
  vpick?: number; // which vertical part to highlight
  vcol?: string;
}> = ({ x, chip, milk, tea, extra = 0, milkLab, teaLab, extraLab, labO = 1, total, totalColor = INK, totalO = 1, hl, dim = 1, swirl = 0, quarters = 0, vsplit = 0, vparts = 4, vpick = 0, vcol = VIO }) => {
  const id = `cl-${x}-${chip}`;
  const mh = milk * S;
  const th = tea * S;
  const eh = extra * S;
  const yM = BOT - mh;
  const yT = yM - th;
  const yE = yT - eh;
  const top = Math.min(yE, BOT);
  return (
    <g opacity={dim}>
      <defs>
        <clipPath id={id}>
          <path d={`${cupPath(x)} Z`} />
        </clipPath>
        <pattern id={`${id}-h`} width={16} height={16} patternUnits="userSpaceOnUse" patternTransform="rotate(45)">
          <rect width={16} height={16} fill="rgba(123,97,255,0.16)" />
          <rect width={5} height={16} fill="rgba(123,97,255,0.34)" />
        </pattern>
      </defs>
      <path d={`${cupPath(x)} Z`} fill="rgba(255,255,255,0.55)" />
      {hl && <path d={cupPath(x)} fill="none" stroke={hl} strokeWidth={22} opacity={0.3} strokeLinejoin="round" />}
      <g clipPath={`url(#${id})`}>
        {mh > 0.5 && <rect x={x} y={yM} width={CW} height={mh} fill={MILK} />}
        {th > 0.5 && <rect x={x} y={yT} width={CW} height={th} fill={TEA} />}
        {eh > 0.5 && <rect x={x} y={yE} width={CW} height={eh} fill={`url(#${id}-h)`} />}
        {mh > 0.5 && th > 0.5 && <rect x={x} y={yM - 2} width={CW} height={4} fill="#fff" />}
        {th > 0.5 && eh > 0.5 && <rect x={x} y={yT - 2} width={CW} height={4} fill="#fff" />}
        {swirl > 0 &&
          [0.2, 0.4, 0.6, 0.8].map((q, i) => {
            const y = top + (BOT - top) * q;
            const a = 10;
            return <path key={i} d={`M ${x + 14} ${y} q ${CW / 8} ${-a} ${CW / 4} 0 t ${CW / 4} 0 t ${CW / 4} 0 t ${CW / 4 - 14} 0`} stroke="rgba(255,255,255,0.8)" strokeWidth={5} fill="none" strokeLinecap="round" opacity={swirl} />;
          })}
        <BandLabel x={x} y0={yM} y1={BOT} lines={milkLab} color={MILKTX} o={labO} />
        <BandLabel x={x} y0={yT} y1={yM} lines={teaLab} color="#fff" o={labO} />
        <BandLabel x={x} y0={yE} y1={yT} lines={extraLab} color="#4b35c9" o={labO} />
        {quarters > 0 && (
          <g opacity={quarters}>
            <rect x={x} y={BOT - 120 * S} width={CW} height={30 * S} fill={VIO} opacity={0.2} />
            {[1, 2, 3].map((k) => (
              <line key={k} x1={x} x2={x + CW} y1={BOT - k * 30 * S} y2={BOT - k * 30 * S} stroke={VIO} strokeWidth={5} strokeDasharray="14 10" />
            ))}
            <rect x={x + 3} y={BOT - 120 * S + 3} width={CW - 6} height={30 * S - 6} fill="none" stroke={VIO} strokeWidth={7} />
          </g>
        )}
        {vsplit > 0 && (
          <g opacity={vsplit}>
            <rect x={x + (CW / vparts) * vpick} y={RIM} width={CW / vparts} height={BOT - RIM} fill={vcol} opacity={0.2} />
            {Array.from({ length: vparts - 1 }, (_, k) => (
              <line key={k} x1={x + (CW / vparts) * (k + 1)} x2={x + (CW / vparts) * (k + 1)} y1={top - 6} y2={BOT} stroke={vcol} strokeWidth={5} strokeDasharray="14 10" />
            ))}
            <rect x={x + (CW / vparts) * vpick + 3} y={top - 4} width={CW / vparts - 6} height={BOT - top + 1} fill="none" stroke={vcol} strokeWidth={7} />
          </g>
        )}
      </g>
      <path d={cupPath(x)} fill="none" stroke="#333" strokeWidth={6} opacity={0.6} strokeLinejoin="round" strokeLinecap="round" />
      <rect x={x} y={RIM - 84} width={72} height={72} rx={16} fill={INK} />
      <text x={x + 36} y={RIM - 84 + 54} textAnchor="middle" fontFamily={NUNITO} fontWeight={900} fontSize={52} fill="#fff">
        {chip}
      </text>
      {total && (
        <text x={x + CW / 2} y={254} textAnchor="middle" fontFamily={NUNITO} fontWeight={900} fontSize={46} fill={totalColor} opacity={totalO}>
          {total}
        </text>
      )}
    </g>
  );
};

/** Pour arrow in the gap between the cups (dir 1 = A to B, -1 = B to A), drawn on as p goes 0 to 1. */
export const PourArrow: React.FC<{ dir: 1 | -1; p: number; tag?: string; color?: string; y?: number; tagSize?: number }> = ({ dir, p, tag, color = VIO, y = 470, tagSize = 46 }) => {
  if (p <= 0.01) return null;
  const x0 = dir > 0 ? 590 : 730;
  const x1 = dir > 0 ? 730 : 590;
  const xe = x0 + (x1 - x0) * Math.min(1, p * 1.2);
  const head = (s: number) => `${xe - dir * 26 * Math.cos(s)} ${y - 26 * Math.sin(s)}`;
  return (
    <g opacity={Math.min(1, p * 3)}>
      <path d={`M ${x0} ${y} L ${xe} ${y}`} stroke={color} strokeWidth={12} strokeLinecap="round" />
      <path d={`M ${head(0.6)} L ${xe} ${y} L ${head(-0.6)}`} stroke={color} strokeWidth={12} strokeLinecap="round" strokeLinejoin="round" fill="none" />
      {tag && (
        <text x={660} y={y - 34} textAnchor="middle" fontFamily={NUNITO} fontWeight={900} fontSize={tagSize} fill={color}>
          {tag}
        </text>
      )}
    </g>
  );
};

/** A dashed horizontal level line across one cup, with a label. */
export const Level: React.FC<{ x: number; ml: number; label: string; color: string; o?: number; side?: 'l' | 'r' }> = ({ x, ml, label, color, o = 1, side = 'l' }) => {
  const y = BOT - ml * S;
  return (
    <g opacity={o}>
      <line x1={x - 20} x2={x + CW + 20} y1={y} y2={y} stroke={color} strokeWidth={6} strokeDasharray="16 10" />
      <text x={side === 'l' ? x - 30 : x + CW + 30} y={y + 16} textAnchor={side === 'l' ? 'end' : 'start'} fontFamily={NUNITO} fontWeight={900} fontSize={46} fill={color}>
        {label}
      </text>
    </g>
  );
};

/** HTML tag pill. */
export const Tag: React.FC<{ x: number; y: number; w?: number; color?: string; size?: number; start: number; o?: number; children: React.ReactNode }> = ({ x, y, w, color = VIO, size = 42, start, o = 1, children }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, background: color, color: '#fff', borderRadius: 999, padding: '8px 28px', fontSize: size, fontWeight: 900, lineHeight: 1.2, textAlign: 'center', ...fadeUp(f, start), opacity: ease(f, start, 12) * o }}>
      {children}
    </div>
  );
};

/** White card with a coloured outline. */
export const Card: React.FC<{ x: number; y: number; w: number; start: number; color?: string; o?: number; style?: React.CSSProperties; children: React.ReactNode }> = ({ x, y, w, start, color, o = 1, style, children }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, boxSizing: 'border-box', background: C.card, borderRadius: 28, padding: '20px 30px', boxShadow: '0 6px 24px rgba(30,40,80,0.08)', border: color ? `6px solid ${color}` : undefined, ...fadeUp(f, start), opacity: ease(f, start, 14) * o, ...style }}>
      {children}
    </div>
  );
};

/** Red or green tex colouring helpers. */
export const mk = (s: string) => `\\textcolor{${MILKTX}}{${s}}`;
export const te = (s: string) => `\\textcolor{${TEA}}{${s}}`;
export const rd = (s: string) => `\\textcolor{${C.red}}{${s}}`;
export const gr = (s: string) => `\\textcolor{${C.green}}{${s}}`;

/** A KaTeX line placed absolutely. */
export const TexAt: React.FC<{ x: number; y: number; tex: string; size?: number; color?: string; start: number; o?: number; w?: number; align?: 'left' | 'center'; style?: React.CSSProperties }> = ({ x, y, tex, size = 56, color = INK, start, o = 1, w, align = 'left', style }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: align === 'center' && w ? x - w / 2 : x, top: y, width: w, textAlign: align, whiteSpace: 'nowrap', ...fadeUp(f, start), opacity: ease(f, start, 12) * o, ...style }}>
      <Tex tex={tex} size={size} color={color} />
    </div>
  );
};

// ---- Table (Solution 1) ----
export type TRow = { label: string; cells: [string, string, string]; at: number };
const COLX = [1530, 1645, 1760];
const ROWH = 72;
const TY = 150;

export const Table: React.FC<{ start: number; rows: TRow[]; o?: number }> = ({ start, rows, o = 1 }) => {
  const f = useCurrentFrame();
  const colors = [MILKTX, TEA, INK];
  return (
    <div style={{ position: 'absolute', inset: 0, opacity: o }}>
      <div style={{ position: 'absolute', left: 1150, top: TY - 10, width: 710, height: ROWH * 7 + 20, borderRadius: 28, background: C.card, boxShadow: '0 6px 24px rgba(30,40,80,0.08)', opacity: ease(f, start, 14) }} />
      <div style={{ position: 'absolute', inset: 0, ...fadeUp(f, start) }}>
        {['milk', 'tea', 'total'].map((h, i) => (
          <div key={h} style={{ position: 'absolute', left: COLX[i] - 55, top: TY, width: 110, textAlign: 'center', fontSize: 40, fontWeight: 900, color: colors[i], lineHeight: `${ROWH}px` }}>
            {h}
          </div>
        ))}
        <div style={{ position: 'absolute', left: 1180, top: TY + ROWH - 2, width: 650, height: 4, background: C.line }} />
      </div>
      {rows.map((r, ri) => {
        const y = TY + ROWH * (ri + 1);
        return (
          <div key={ri} style={{ position: 'absolute', inset: 0, ...fadeUp(f, r.at) }}>
            <div style={{ position: 'absolute', left: 1180, top: y, width: 290, fontSize: 36, fontWeight: 800, color: INK, lineHeight: `${ROWH}px`, whiteSpace: 'nowrap' }}>{r.label}</div>
            {r.cells.map((c, i) => (
              <div key={i} style={{ position: 'absolute', left: COLX[i] - 55, top: y, width: 110, textAlign: 'center', fontSize: 50, fontWeight: 900, color: colors[i], lineHeight: `${ROWH}px` }}>
                {c}
              </div>
            ))}
          </div>
        );
      })}
    </div>
  );
};

// ---- Question cards ----
export const CHOICES = ['\\dfrac{1}{5}', '\\dfrac{5}{24}', '\\dfrac{5}{22}', '\\dfrac{1}{4}', '\\dfrac{3}{11}'];

/** The five choice chips, wrapped 3 + 2. `lit(i)` = frame when chip i lights up; `ring(i)` = outline colour. */
export const ChoiceChips: React.FC<{ x: number; y: number; w: number; show: number; lit?: (i: number) => number; ring?: (i: number) => string | undefined; ringAt?: number }> = ({ x, y, w, show, lit, ring, ringAt = 0 }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, display: 'flex', flexWrap: 'wrap', gap: 16, ...fadeUp(f, show) }}>
      {CHOICES.map((c, i) => {
        const on = lit ? ease(f, lit(i), 8) : 1;
        const rc = ring?.(i);
        const rp = rc ? ease(f, ringAt, 10) : 0;
        return (
          <div
            key={i}
            style={{
              boxSizing: 'border-box',
              background: C.card,
              borderRadius: 20,
              padding: '8px 22px',
              display: 'flex',
              alignItems: 'center',
              gap: 12,
              border: `6px solid ${rc && rp > 0.05 ? rc : on > 0.5 ? C.primary : 'transparent'}`,
              opacity: 0.45 + 0.55 * on,
              boxShadow: '0 4px 14px rgba(30,40,80,0.08)',
            }}
          >
            <span style={{ fontSize: 40, fontWeight: 900, color: C.muted }}>{'ABCDE'[i]}</span>
            <Tex tex={c} size={56} />
          </div>
        );
      })}
    </div>
  );
};

export const Chime: React.FC<{ at: number }> = ({ at }) => (
  <Sequence from={at} durationInFrames={60} layout="none">
    <Audio src={CHIME} volume={0.3} />
  </Sequence>
);
