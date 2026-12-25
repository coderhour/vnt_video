import { Easing, interpolate, staticFile, useCurrentFrame } from 'remotion';
import { clamp, ease, range } from '../../lib/anim';
import { Stage } from '../../lib/grid';
import { Tex } from '../../lib/Tex';
import { Mark } from '../../lib/ui';
import { C } from '../../lib/theme';

export const SLUG = '2026-12-25-both-roots-one-to-five';
export const CHIME = staticFile(`${SLUG}/sfx/fs-541985.mp3`); // Freesound CC0, see sfx/FREESOUND-CREDITS.md
export const TICK = staticFile(`${SLUG}/sfx/fs-668355.mp3`);
export const NEVER = 1e9;
export const GOLD = '#f2a900';
export const Svg = Stage;
export const keys = (f: number, k: [number, number][]) => interpolate(f, k.map((a) => a[0]), k.map((a) => a[1]), { ...clamp, easing: Easing.inOut(Easing.ease) });
export const win = (f: number, a: number, b?: number) => ease(f, a, 8) * (b === undefined ? 1 : 1 - ease(f, b, 8));

// ---------------------------------------------------------------- HTML helpers
export const Lbl: React.FC<{ x: number; y: number; start: number; end?: number; color?: string; size?: number; w?: number; align?: 'left' | 'center' | 'right'; weight?: number; children: React.ReactNode }> = ({ x, y, start, end, color = C.ink, size = 48, w = 800, align = 'left', weight = 800, children }) => {
  const f = useCurrentFrame();
  const o = win(f, start, end);
  if (o <= 0) return null;
  const left = align === 'center' ? x - w / 2 : align === 'right' ? x - w : x;
  return <div style={{ position: 'absolute', left, top: y, width: w, textAlign: align, fontSize: size, fontWeight: weight, color, opacity: o, transform: `translateY(${(1 - o) * 12}px)`, whiteSpace: 'nowrap', lineHeight: 1.2 }}>{children}</div>;
};

/** KaTeX row; default left-aligned at the right panel (x = 1240). */
export const TexAt: React.FC<{ x?: number; y: number; start: number; end?: number; tex: string; size?: number; color?: string; w?: number; align?: 'left' | 'center'; pop?: boolean }> = ({ x = 1240, y, start, end, tex, size = 48, color = C.ink, w = 640, align = 'left', pop }) => {
  const f = useCurrentFrame();
  const o = win(f, start, end);
  if (o <= 0) return null;
  return (
    <div style={{ position: 'absolute', left: align === 'center' ? x - w / 2 : x, top: y, width: w, textAlign: align, opacity: o, transform: `translateY(${(1 - o) * 14}px) scale(${pop ? 1 + 0.06 * Math.sin(Math.min(1, (f - start) / 14) * Math.PI) : 1})`, whiteSpace: 'nowrap' }}>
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

export const Card: React.FC<{ x: number; y: number; w: number; start: number; end?: number; border?: string; size?: number; children: React.ReactNode }> = ({ x, y, w, start, end, border, size = 44, children }) => {
  const f = useCurrentFrame();
  const o = win(f, start, end);
  if (o <= 0) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, boxSizing: 'border-box', background: '#fff', borderRadius: 28, padding: '16px 34px', fontSize: size, fontWeight: 800, lineHeight: 1.3, border: border ? `5px solid ${border}` : undefined, boxShadow: '0 6px 24px rgba(30,40,80,0.08)', opacity: o, transform: `translateY(${(1 - o) * 14}px)` }}>
      {children}
    </div>
  );
};

// ---------------------------------------------------------------- svg text
const T: React.FC<{ x: number; y: number; start: number; end?: number; color?: string; size?: number; anchor?: 'start' | 'middle' | 'end'; italic?: boolean; children: React.ReactNode }> = ({ x, y, start, end, color = C.ink, size = 52, anchor = 'middle', italic, children }) => {
  const f = useCurrentFrame();
  const o = win(f, start, end);
  if (o <= 0) return null;
  return <text x={x} y={y} textAnchor={anchor} fontSize={size} fontWeight={900} fontStyle={italic ? 'italic' : undefined} fill={color} opacity={o}>{children}</text>;
};
export { T };

// ---------------------------------------------------------------- the slide figure: number line, fences, two roots m -/+ d
export type FigP = {
  X0?: number; U?: number; AX?: number; max?: number;
  posts?: [number, number]; postAt?: number; glow?: [number, number]; postLabels?: boolean;
  m?: number; d?: number; dotAt?: number; dotEnd?: number; dots?: 'fill' | 'open'; dotColor?: string; dotR?: number;
  tickAt?: number; tickEnd?: number; arrowAt?: number; arrowEnd?: number; dLabel?: string;
  dist?: { at: number; end?: number; labels: [string, string]; glow?: 0 | 1 };
  rs?: { at: number; end?: number; names?: [string, string] };
  rootLabels?: { at: number; end?: number; texts: [string, string] };
  nums?: boolean; o?: number; mLabel?: boolean;
};
export const Fig: React.FC<FigP> = ({
  X0 = 120, U = 170, AX = 480, max = 6, posts = [1, 5], postAt = -30, glow = [NEVER, NEVER], postLabels = false,
  m = 3, d = 1, dotAt = -30, dotEnd, dots = 'fill', dotColor = C.primary, dotR = 24, tickAt = NEVER, tickEnd, arrowAt = NEVER, arrowEnd, dLabel = 'd',
  dist, rs, rootLabels, nums = true, o = 1, mLabel = true,
}) => {
  const f = useCurrentFrame();
  const px = (v: number) => X0 + U * v;
  const pe = ease(f, postAt, 16);
  const dop = win(f, dotAt, dotEnd);
  const stroke = dotColor;
  const r1 = m - d, r2 = m + d;
  const arrows = win(f, arrowAt, arrowEnd) * Math.min(1, d / 0.12);
  const top = AX - 190, bot = AX + 14;
  const head = (x: number, y: number, dir: 1 | -1, col: string) => <polygon points={`${x},${y} ${x - dir * 22},${y - 13} ${x - dir * 22},${y + 13}`} fill={col} />;
  const ARY = AX - 80;
  return (
    <g opacity={o}>
      <line x1={X0 - 24} y1={AX} x2={px(max) + 24} y2={AX} stroke={C.muted} strokeWidth={6} strokeLinecap="round" />
      {nums && range(max + 1).map((k) => (
        <g key={k}>
          <line x1={px(k)} y1={AX - 10} x2={px(k)} y2={AX + 10} stroke={C.muted} strokeWidth={4} />
          <text x={px(k)} y={AX + 60} textAnchor="middle" fontSize={40} fontWeight={800} fill={C.muted}>{k}</text>
        </g>
      ))}
      {pe > 0 && posts.map((p, i) => (
        <g key={i}>
          {ease(f, glow[i], 8) > 0 && <rect x={px(p) - 20} y={bot - (bot - top) * pe} width={40} height={(bot - top) * pe} rx={12} fill={GOLD} opacity={0.3 * ease(f, glow[i], 8)} />}
          <rect x={px(p) - 7} y={bot - (bot - top) * pe} width={14} height={(bot - top) * pe} rx={6} fill={GOLD} />
          {postLabels && <text x={px(p)} y={AX + 60} textAnchor="middle" fontSize={40} fontWeight={900} fill={GOLD}>{p}</text>}
        </g>
      ))}
      {ease(f, tickAt, 10) * win(f, tickAt, tickEnd) > 0 && (
        <g opacity={win(f, tickAt, tickEnd)}>
          <line x1={px(m)} y1={AX - 160} x2={px(m)} y2={AX + 14} stroke={C.violet} strokeWidth={6} strokeDasharray="12 10" strokeLinecap="round" />
          {mLabel && <text x={px(m)} y={AX - 176} textAnchor="middle" fontSize={56} fontWeight={900} fontStyle="italic" fill={C.violet}>m</text>}
        </g>
      )}
      {arrows > 0 && (
        <g opacity={arrows}>
          <line x1={px(m)} y1={ARY} x2={px(r1) + 26} y2={ARY} stroke={C.violet} strokeWidth={7} strokeLinecap="round" />
          <line x1={px(m)} y1={ARY} x2={px(r2) - 26} y2={ARY} stroke={C.violet} strokeWidth={7} strokeLinecap="round" />
          {head(px(r1) + 20, ARY, -1, C.violet)}
          {head(px(r2) - 20, ARY, 1, C.violet)}
          <text x={(px(m) + px(r1)) / 2} y={ARY - 22} textAnchor="middle" fontSize={52} fontWeight={900} fontStyle="italic" fill={C.violet}>{dLabel}</text>
          <text x={(px(m) + px(r2)) / 2} y={ARY - 22} textAnchor="middle" fontSize={52} fontWeight={900} fontStyle="italic" fill={C.violet}>{dLabel}</text>
        </g>
      )}
      {dist && win(f, dist.at, dist.end) > 0 && (
        <g opacity={win(f, dist.at, dist.end)}>
          {[0, 1].map((i) => {
            const tx = px(posts[i]), mx = px(m), dir = i === 0 ? -1 : 1, g = dist.glow === i ? 1 : 0;
            return (
              <g key={i}>
                <line x1={mx} y1={ARY} x2={tx - dir * 24} y2={ARY} stroke={g ? C.amber : GOLD} strokeWidth={g ? 11 : 7} strokeLinecap="round" />
                {head(tx - dir * 18, ARY, dir as 1 | -1, g ? C.amber : GOLD)}
                <text x={(mx + tx) / 2} y={ARY - 22} textAnchor="middle" fontSize={52} fontWeight={900} fill={g ? C.amber : '#b07f00'}>{dist.labels[i]}</text>
              </g>
            );
          })}
        </g>
      )}
      {dop > 0 && [r1, r2].map((r, i) => (
        <circle key={i} cx={px(r)} cy={AX} r={dotR * (0.5 + 0.5 * dop)} opacity={dop} fill={dots === 'open' ? '#fff' : stroke} stroke={dots === 'open' ? stroke : '#fff'} strokeWidth={dots === 'open' ? 8 : 4} />
      ))}
      {rs && win(f, rs.at, rs.end) > 0 && [r1, r2].map((r, i) => (
        <text key={i} x={px(r)} y={AX - 46} textAnchor="middle" fontSize={56} fontWeight={900} fontStyle="italic" fill={C.primary} opacity={win(f, rs.at, rs.end)}>{(rs.names ?? ['r', 's'])[i]}</text>
      ))}
      {rootLabels && win(f, rootLabels.at, rootLabels.end) > 0 && [r1, r2].map((r, i) => (
        <text key={i} x={i === 0 ? px(posts[0]) + 16 : px(r)} y={AX - 46} textAnchor={i === 0 ? 'start' : 'middle'} fontSize={50} fontWeight={900} fill={C.green} stroke={C.bg} strokeWidth={9} paintOrder="stroke" opacity={win(f, rootLabels.at, rootLabels.end)}>{rootLabels.texts[i]}</text>
      ))}
    </g>
  );
};

// ---------------------------------------------------------------- the c line (own scale)
export type CLineP = {
  lo: number; hi: number; a?: number; b?: number; start: number; end?: number; nums?: boolean;
  openA?: number; openB?: number; endLabels?: [string | null, string | null]; glow?: number;
  ints?: [number, number][]; marker?: number; markerColor?: string; CY?: number; red?: boolean;
};
export const CLine: React.FC<CLineP> = ({ lo, hi, a, b, start, end, nums = true, openA = NEVER, openB = NEVER, endLabels = [null, null], glow = NEVER, ints = [], marker, markerColor = C.violet, CY = 780, red }) => {
  const f = useCurrentFrame();
  const o = win(f, start, end);
  if (o <= 0) return null;
  const CX0 = 160, CX1 = 1100;
  const px = (v: number) => CX0 + ((CX1 - CX0) * (v - lo)) / (hi - lo);
  const col = red ? C.red : C.violet;
  const gl = ease(f, glow, 12);
  const first = Math.ceil(lo - 1e-9), last = Math.floor(hi + 1e-9);
  return (
    <g opacity={o}>
      <text x={CX0 - 20} y={CY - 30} textAnchor="end" fontSize={52} fontWeight={900} fontStyle="italic" fill={C.violet}>c</text>
      <line x1={CX0 - 14} y1={CY} x2={CX1 + 14} y2={CY} stroke={C.muted} strokeWidth={6} strokeLinecap="round" />
      {nums && range(Math.max(0, last - first + 1)).map((i) => (
        <g key={i}>
          <line x1={px(first + i)} y1={CY - 9} x2={px(first + i)} y2={CY + 9} stroke={C.muted} strokeWidth={4} />
          <text x={px(first + i)} y={CY + 48} textAnchor="middle" fontSize={40} fontWeight={800} fill={C.muted}>{first + i}</text>
        </g>
      ))}
      {a !== undefined && b !== undefined && gl > 0 && <line x1={px(a)} y1={CY} x2={px(b)} y2={CY} stroke={C.green} strokeWidth={22} strokeLinecap="round" opacity={0.45 * gl} />}
      {a !== undefined && ease(f, openA, 10) > 0 && <circle cx={px(a)} cy={CY} r={18 * (0.5 + 0.5 * ease(f, openA, 10))} fill="#fff" stroke={col} strokeWidth={8} opacity={ease(f, openA, 10)} />}
      {b !== undefined && ease(f, openB, 10) > 0 && <circle cx={px(b)} cy={CY} r={18 * (0.5 + 0.5 * ease(f, openB, 10))} fill="#fff" stroke={col} strokeWidth={8} opacity={ease(f, openB, 10)} />}
      {a !== undefined && endLabels[0] && <T x={px(a)} y={CY - 44} start={openA} size={48} color={col}>{endLabels[0]}</T>}
      {b !== undefined && endLabels[1] && <T x={px(b)} y={CY - 44} start={openB} size={48} color={col}>{endLabels[1]}</T>}
      {ints.map(([v, s]) => ease(f, s, 8) > 0 && <circle key={v} cx={px(v)} cy={CY} r={17 * (0.4 + 0.6 * ease(f, s, 8))} fill={C.green} stroke="#fff" strokeWidth={3} />)}
      {marker !== undefined && <circle cx={px(marker)} cy={CY} r={15} fill={markerColor} stroke="#fff" strokeWidth={4} />}
    </g>
  );
};

// ---------------------------------------------------------------- right panel: b chips and the table
export const BChips: React.FC<{ bs: number[]; start: number; act?: [number, number, number][]; done?: [number, number, number][]; y?: number }> = ({ bs, start, act = [], done = [], y = 110 }) => {
  const f = useCurrentFrame();
  const gap = 8, w = (640 - gap * (bs.length - 1)) / bs.length;
  return (
    <>
      {bs.map((b, i) => {
        const o = win(f, start + i * 2);
        const a = act.filter(([bb]) => bb === b).reduce((s, [, s0, e0]) => Math.max(s, win(f, s0, e0)), 0);
        const dn = done.find(([bb]) => bb === b);
        const dv = dn ? ease(f, dn[1], 10) : 0;
        return (
          <div key={b} style={{ position: 'absolute', left: 1240 + i * (w + gap), top: y, width: w, height: 72, boxSizing: 'border-box', opacity: o, borderRadius: 18, border: `5px solid ${a > 0 ? C.amber : dv > 0 ? C.green : C.line}`, background: dv > 0 ? 'rgba(33,196,93,0.14)' : a > 0 ? 'rgba(245,159,10,0.16)' : '#fff', fontSize: 46, fontWeight: 900, textAlign: 'center', lineHeight: '62px', transform: `scale(${1 + 0.1 * a})`, color: C.ink }}>
            {b}
            {dn && dv > 0 && <div style={{ position: 'absolute', right: -10, top: -20, minWidth: 38, height: 38, borderRadius: 19, background: dn[2] > 0 ? C.green : C.muted, color: '#fff', fontSize: 30, lineHeight: '38px', transform: `scale(${dv})` }}>{dn[2]}</div>}
          </div>
        );
      })}
    </>
  );
};

/** One table row: b | c range | pairs. */
export const TRow: React.FC<{ y: number; start: number; b: number; tex: string; n: number; size?: number; h?: number }> = ({ y, start, b, tex, n, size = 48, h = 66 }) => {
  const f = useCurrentFrame();
  const o = win(f, start);
  if (o <= 0) return null;
  return (
    <div style={{ position: 'absolute', left: 1240, top: y, width: 640, height: h, boxSizing: 'border-box', background: '#fff', borderRadius: 18, boxShadow: '0 3px 12px rgba(30,40,80,0.07)', opacity: o, transform: `translateY(${(1 - o) * 14}px)`, whiteSpace: 'nowrap' }}>
      <div style={{ position: 'absolute', left: 22, top: 0, lineHeight: `${h}px`, fontSize: 48, fontWeight: 900, color: C.violet }}>b={b}</div>
      <div style={{ position: 'absolute', left: b >= 10 ? 160 : 135, top: 0, lineHeight: `${h - 4}px`, display: 'flex', alignItems: 'center', height: h }}><Tex tex={tex} size={size} /></div>
      <div style={{ position: 'absolute', right: 10, top: 0, lineHeight: `${h}px`, fontSize: 48, fontWeight: 900, color: n > 0 ? C.green : C.muted }}>{n}<span style={{ fontSize: 26, marginLeft: 4, color: C.muted }}>pairs</span></div>
    </div>
  );
};

// ---------------------------------------------------------------- the question card
const CH = ['5', '6', '7', '9', '10'];
export const ChoiceRow: React.FC<{ x: number; y: number; start?: number; light?: (i: number) => number; mark?: number; lit?: number; w?: number; size?: number }> = ({ x, y, start = 0, light = () => NEVER, mark = NEVER, lit, w = 1000, size = 48 }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, display: 'flex', gap: 12, opacity: ease(f, start, 10) }}>
      {CH.map((c, i) => {
        const l = Math.max(ease(f, light(i), 8), lit === i ? 1 : 0);
        const ok = i === 2 && ease(f, mark, 10) > 0;
        const bad = lit === i && i !== 2;
        const col = ok ? C.green : bad ? C.red : C.violet;
        return (
          <div key={i} style={{ flex: 1, textAlign: 'center', background: ok ? 'rgba(33,196,93,0.14)' : bad ? 'rgba(239,67,67,0.1)' : '#fff', border: `5px solid ${l > 0 || ok ? col : C.line}`, borderRadius: 18, padding: '4px 0', transform: `scale(${1 + 0.05 * Math.max(l, ok ? 1 : 0)})`, fontSize: size, fontWeight: 900, color: l > 0 || ok ? col : C.ink }}>
            <span style={{ fontSize: size * 0.7, color: l > 0 || ok ? col : C.muted, marginRight: 8 }}>{'ABCDE'[i]}</span>{c}
          </div>
        );
      })}
    </div>
  );
};
export const QCard: React.FC<{ x?: number; y?: number; w?: number; variant?: boolean; marks?: [number, number, number]; light?: (i: number) => number; size?: number }> = ({ x = 170, y = 120, w = 1580, variant, marks = [NEVER, NEVER, NEVER], light, size = 52 }) => (
  <div style={{ position: 'absolute', left: x, top: y, width: w, boxSizing: 'border-box', background: C.card, borderRadius: 28, padding: '14px 36px 24px', fontSize: size, fontWeight: 600, lineHeight: 1.4, boxShadow: '0 6px 24px rgba(30,40,80,0.08)' }}>
    <div style={{ marginBottom: 6 }}><Tex tex={'x^2-bx+c=0'} size={size + 18} /></div>
    <div><i>b</i> and <i>c</i> are {variant ? <Mark on={marks[0]}>positive integers</Mark> : <>integers <Mark on={marks[0]}>from 1 to 20</Mark></>}.</div>
    <div>How many pairs (<i>b</i>, <i>c</i>) give <Mark on={marks[1]}>two different real roots</Mark>, {variant ? '' : 'both '}<Mark on={marks[2]}>strictly between 1 and {variant ? 6 : 5}</Mark>?</div>
    {!variant && <div style={{ position: 'relative', height: 84, marginTop: 14 }}><ChoiceRow x={0} y={0} w={w - 72} light={light} /></div>}
  </div>
);
