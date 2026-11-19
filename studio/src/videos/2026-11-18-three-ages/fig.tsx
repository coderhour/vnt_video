import { useCurrentFrame } from 'remotion';
import { ease, pop } from '../../lib/anim';
import { Tex } from '../../lib/Tex';
import { C } from '../../lib/theme';
import { ERR, GRN, VIO } from './parts';

export const ORG = '#f5a524';
export const XL = 520;
export const XM = 1020;
export const XR = 1520;
export const AY = 590; // timeline arrow y
export const SY = { P: 300, Q: 380, R: 460 }; // stack chip tops
export const HY = 242; // column header y
export const CW = 160; // chip width
export const CH_ = 72; // chip height

const COL: Record<string, string> = { P: GRN, Q: VIO, R: ORG };
const BLUE = '#3c83f6';
const PINK = '#ec4899';
export const VCOL: Record<string, string> = { Ann: BLUE, Ben: PINK, Cal: ORG };

/** Opacity window: fades in at a, out at b. */
export const op = (f: number, a: number, b?: number) => ease(f, a, 10) * (b === undefined ? 1 : 1 - ease(f, b, 10));

/** A person's age chip: initial + value. `vals` = [frame, text] keyframes (the last one reached shows, with a small pop). */
export const Chip: React.FC<{
  x: number; y: number; who: string; vals: [number, string][]; start: number; end?: number; w?: number; size?: number; dy?: number; ring?: string; ghost?: boolean; label?: string; center?: boolean;
}> = ({ x, y, who, vals, start, end, w = CW, size = 48, dy = 0, ring, ghost, label, center = true }) => {
  const f = useCurrentFrame();
  const o = op(f, start, end);
  if (o < 0.01) return null;
  let cur = vals[0];
  for (const v of vals) if (f >= v[0]) cur = v;
  const bump = cur === vals[0] ? 0 : Math.max(0, 1 - (f - cur[0]) / 14);
  const color = VCOL[who] ?? COL[who] ?? C.muted;
  const text = label ?? who;
  return (
    <div
      style={{
        position: 'absolute', left: center ? x - w / 2 : x, top: y + dy + (1 - o) * 14, width: w, height: CH_, boxSizing: 'border-box', borderRadius: 22,
        background: ghost ? 'rgba(255,255,255,0.8)' : color, color: ghost ? color : '#fff', border: `${ring ? 6 : ghost ? 4 : 0}px ${ghost ? 'dashed' : 'solid'} ${ring ?? color}`,
        display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 14, fontSize: size, fontWeight: 900, whiteSpace: 'nowrap', opacity: o,
        transform: `scale(${1 + 0.14 * bump})`, boxShadow: ghost ? undefined : '0 4px 12px rgba(30,40,80,0.14)',
      }}
    >
      <span style={{ fontSize: size * 0.8, opacity: 0.78 }}>{text}</span>
      <span>{cur[1]}</span>
    </div>
  );
};

/** The time arrow (draws in from the left). */
export const TLine: React.FC<{ y?: number; x0?: number; x1?: number; start: number; end?: number; label?: boolean }> = ({ y = AY, x0 = 250, x1 = 1800, start, end, label = true }) => {
  const f = useCurrentFrame();
  const p = ease(f, start, 20);
  const o = op(f, start, end);
  if (o < 0.01) return null;
  const xe = x0 + (x1 - x0) * p;
  return (
    <svg width={1920} height={1080} style={{ position: 'absolute', left: 0, top: 0, opacity: o }}>
      <line x1={x0} y1={y} x2={xe} y2={y} stroke="#9aa3b5" strokeWidth={8} strokeLinecap="round" />
      {p > 0.98 && <path d={`M ${x1 - 26} ${y - 20} L ${x1 + 6} ${y} L ${x1 - 26} ${y + 20}`} fill="none" stroke="#9aa3b5" strokeWidth={8} strokeLinecap="round" strokeLinejoin="round" />}
      {label && p > 0.98 && <text x={x1 - 6} y={y - 40} textAnchor="end" fontSize={40} fontWeight={800} fill={C.muted}>time</text>}
    </svg>
  );
};

/** A tick mark on the arrow with a header text above the stack. `ghost` = dashed, muted. */
export const Tick: React.FC<{ x: number; label?: string; start: number; end?: number; ghost?: boolean; y?: number; hy?: number; size?: number; color?: string; hw?: number }> = ({
  x, label, start, end, ghost, y = AY, hy = HY, size = 40, color, hw = 420,
}) => {
  const f = useCurrentFrame();
  const o = op(f, start, end);
  if (o < 0.01) return null;
  return (
    <>
      <div style={{ position: 'absolute', left: x - 4, top: y - 26, width: 8, height: 52, borderRadius: 4, background: color ?? (ghost ? '#c4cad6' : C.ink), opacity: o }} />
      {label && (
        <div style={{ position: 'absolute', left: x - hw / 2, top: hy, width: hw, textAlign: 'center', fontSize: size, fontWeight: 800, color: ghost ? C.muted : C.ink, opacity: o, whiteSpace: 'nowrap' }}>{label}</div>
      )}
    </>
  );
};

/** Rounded bracket under the arrow from xa to xb with a label below. `label2` replaces `label` at `swapAt`. */
export const Bracket: React.FC<{
  xa: number; xb: number; y?: number; start: number; end?: number; label?: React.ReactNode; label2?: React.ReactNode; swapAt?: number; color?: string; glow?: [number, number]; up?: boolean; size?: number;
}> = ({ xa, xb, y = AY + 52, start, end, label, label2, swapAt = 1e9, color = '#7b8499', glow, up, size = 48 }) => {
  const f = useCurrentFrame();
  const o = op(f, start, end);
  if (o < 0.01) return null;
  const p = ease(f, start, 18);
  const g = glow ? ease(f, glow[0], 8) * (1 - ease(f, glow[1], 12)) : 0;
  const sg = up ? -1 : 1;
  const d = `M ${xa} ${y} v ${sg * 14} q 0 ${sg * 30} 30 ${sg * 30} H ${xb - 30} q 30 0 30 ${-sg * 30} v ${-sg * 14}`;
  const sw = ease(f, swapAt, 10);
  const lab = (n: React.ReactNode, a: number) => (
    <div style={{ position: 'absolute', left: (xa + xb) / 2 - 300, width: 600, top: up ? y - 44 - 62 : y + 52, textAlign: 'center', fontSize: size, fontWeight: 900, color: g > 0.05 ? C.violet : color === '#7b8499' ? C.ink : color, whiteSpace: 'nowrap', opacity: a * p }}>{n}</div>
  );
  return (
    <div style={{ opacity: o }}>
      <svg width={1920} height={1080} style={{ position: 'absolute', left: 0, top: 0 }}>
        <path d={d} pathLength={1} strokeDasharray={1} strokeDashoffset={1 - p} fill="none" stroke={g > 0.05 ? C.violet : color} strokeWidth={7 + 5 * g} strokeLinecap="round" strokeLinejoin="round" />
      </svg>
      {lab(label, 1 - sw)}
      {label2 !== undefined && lab(label2, sw)}
    </div>
  );
};

/** Small coloured tag. */
export const Pillt: React.FC<{ x: number; y: number; start: number; end?: number; color?: string; size?: number; center?: boolean; children: React.ReactNode }> = ({ x, y, start, end, color = VIO, size = 44, center = true, children }) => {
  const f = useCurrentFrame();
  const o = op(f, start, end);
  if (o < 0.01) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y + (1 - o) * 12, background: color, color: '#fff', borderRadius: 999, padding: '6px 26px', fontSize: size, fontWeight: 800, whiteSpace: 'nowrap', opacity: o, transform: `translateX(${center ? '-50%' : '0'})` }}>{children}</div>
  );
};

/** A KaTeX line built from parts that appear one by one (each part's tex must be self-contained). Layout never shifts. */
export const EqSeq: React.FC<{ x: number; y: number; parts: [string, number][]; end?: number; size?: number; center?: boolean; color?: string; lastColor?: string }> = ({ x, y, parts, end, size = 60, center, color = C.ink, lastColor }) => {
  const f = useCurrentFrame();
  const o = end === undefined ? 1 : 1 - ease(f, end, 10);
  const first = parts[0][1];
  if (f < first - 1 || o < 0.01) return null;
  const phantom = (arr: [string, number][]) => (arr.length ? `\\phantom{${arr.map((p) => p[0]).join(' ')}}` : '');
  return (
    <div style={{ position: 'absolute', left: x, top: y, whiteSpace: 'nowrap', opacity: o, transform: center ? 'translateX(-50%)' : undefined }}>
      {parts.map((p, k) => {
        const a = ease(f, p[1], 10);
        const tex = `${phantom(parts.slice(0, k))} ${p[0]} ${phantom(parts.slice(k + 1))}`;
        return (
          <div key={k} style={{ position: k === 0 ? 'relative' : 'absolute', left: 0, top: k === 0 ? 0 : (1 - a) * 0, opacity: a, transform: `translateY(${(1 - a) * 12}px)` }}>
            <Tex tex={tex} size={size} color={k === parts.length - 1 && lastColor ? lastColor : color} />
          </div>
        );
      })}
    </div>
  );
};

/** Green check badge. */
export const Tick2: React.FC<{ x: number; y: number; start: number; end?: number; size?: number }> = ({ x, y, start, end, size = 54 }) => {
  const f = useCurrentFrame();
  const s = pop(f, start) * (end === undefined ? 1 : 1 - ease(f, end, 8));
  if (s <= 0.01) return null;
  return (
    <svg width={size} height={size} viewBox="0 0 54 54" style={{ position: 'absolute', left: x, top: y, transform: `scale(${s})` }}>
      <circle cx={27} cy={27} r={27} fill={C.green} />
      <path d="M15 28 L24 37 L40 19" stroke="#fff" strokeWidth={6} fill="none" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
};

/** Straight link between two points with a small "=" disc in the middle. */
export const Link: React.FC<{ x1: number; y1: number; x2: number; y2: number; start: number; end?: number }> = ({ x1, y1, x2, y2, start, end }) => {
  const f = useCurrentFrame();
  const o = op(f, start, end);
  if (o < 0.01) return null;
  const p = ease(f, start, 16);
  const mx = (x1 + x2) / 2;
  const my = (y1 + y2) / 2;
  return (
    <div style={{ position: 'absolute', left: 0, top: 0, opacity: o }}>
      <svg width={1920} height={1080} style={{ position: 'absolute', left: 0, top: 0 }}>
        <line x1={x1} y1={y1} x2={x1 + (x2 - x1) * p} y2={y1 + (y2 - y1) * p} stroke={C.green} strokeWidth={7} strokeLinecap="round" strokeDasharray="4 14" />
      </svg>
      <div style={{ position: 'absolute', left: mx - 28, top: my - 28, width: 56, height: 56, borderRadius: 28, background: C.green, color: '#fff', fontSize: 44, fontWeight: 900, display: 'flex', alignItems: 'center', justifyContent: 'center', transform: `scale(${p})` }}>=</div>
    </div>
  );
};
