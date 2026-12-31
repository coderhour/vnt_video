import { useCurrentFrame } from 'remotion';
import { ease, fadeUp, pop } from '../../lib/anim';
import { NUNITO } from '../../lib/fonts';
import { Tex } from '../../lib/Tex';
import { C } from '../../lib/theme';

// One colour per role, the whole video: target = purple, pushed = green, wall = grey dashed, what's left = amber.
export const PUR = C.violet;
export const GRN = C.primary;
export const GRN_D = '#089a66';
export const AMB = C.amber;
export const RED = C.red;
export const OK = C.green;
export const WALL = 'rgba(51,51,51,0.6)';

// ---------- a number slot (chip) ----------
export const SlotChip: React.FC<{ x: number; y: number; v?: React.ReactNode; start?: number; color?: string; size?: number; ring?: string; o?: number; dy?: number; strike?: boolean; font?: number }> = ({
  x, y, v, start = 0, color, size = 120, ring, o = 1, dy = 0, strike, font,
}) => {
  const f = useCurrentFrame();
  if (o <= 0) return null;
  const has = v !== undefined && v !== null && f >= start; // empty slot until its number is said
  const p = has ? pop(f, start) : 1;
  const filled = has && color;
  return (
    <div
      style={{
        position: 'absolute', left: x, top: y + dy, width: size, height: size, boxSizing: 'border-box', opacity: o, transform: `scale(${has ? Math.max(0.01, p) : 1})`,
        background: filled ? color : '#fff', border: `${size > 100 ? 6 : 5}px ${has ? 'solid' : 'dashed'} ${ring ?? (filled ? 'rgba(0,0,0,0.12)' : C.line)}`, borderRadius: size * 0.2,
        display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: font ?? size * 0.58, fontWeight: 900, color: filled ? '#fff' : C.ink, fontFamily: NUNITO,
        boxShadow: has ? '0 6px 16px rgba(30,40,80,0.12)' : undefined,
      }}
    >
      {has && v}
      {strike && <div style={{ position: 'absolute', left: -6, right: -6, top: '50%', height: 8, background: RED, borderRadius: 4, transform: 'rotate(-12deg)' }} />}
    </div>
  );
};

/** x of slot i when n slots of `size` sit `step` apart, centred on the stage */
export const slotX = (i: number, n = 7, step = 200, size = 120) => 960 - ((n - 1) * step + size) / 2 + i * step;

// ---------- dashed wall ----------
export const WallLine: React.FC<{ x1: number; y1: number; x2: number; y2: number; o?: number; w?: number }> = ({ x1, y1, x2, y2, o = 1, w = 8 }) =>
  o <= 0 ? null : <line x1={x1} y1={y1} x2={x2} y2={y2} stroke={WALL} strokeWidth={w} strokeDasharray="22 14" strokeLinecap="round" opacity={o} />;

// ---------- check stamp ----------
export const Stamp: React.FC<{ x: number; y: number; ok: boolean; start: number; text?: string; size?: number; out?: number }> = ({ x, y, ok, start, text, size = 96, out }) => {
  const f = useCurrentFrame();
  const p = ease(f, start, 10);
  const o = p * (out === undefined ? 1 : 1 - ease(f, out, 10));
  if (o <= 0) return null;
  const c = ok ? OK : RED;
  return (
    <div style={{ position: 'absolute', left: x, top: y, display: 'flex', alignItems: 'center', gap: 16, opacity: o, transform: `scale(${1.4 - 0.4 * p})`, transformOrigin: 'left center', whiteSpace: 'nowrap' }}>
      <svg width={size} height={size} viewBox="0 0 54 54">
        <circle cx={27} cy={27} r={27} fill={c} />
        {ok ? <path d="M15 28 L24 37 L40 19" stroke="#fff" strokeWidth={6} fill="none" strokeLinecap="round" strokeLinejoin="round" /> : <path d="M17 17 L37 37 M37 17 L17 37" stroke="#fff" strokeWidth={6} fill="none" strokeLinecap="round" />}
      </svg>
      {text && <span style={{ fontSize: 56, fontWeight: 900, color: c }}>{text}</span>}
    </div>
  );
};

/** red rule pill */
export const Rule: React.FC<{ x: number; y: number; start: number; out?: number; children: React.ReactNode; size?: number; center?: boolean }> = ({ x, y, start, out, children, size = 52, center }) => {
  const f = useCurrentFrame();
  const o = ease(f, start, 10) * (out === undefined ? 1 : 1 - ease(f, out, 10));
  if (o <= 0) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, transform: `${center ? 'translateX(-50%) ' : ''}scale(${0.85 + 0.15 * o})`, opacity: o, background: RED, color: '#fff', borderRadius: 999, padding: '4px 34px', fontSize: size, fontWeight: 900, whiteSpace: 'nowrap', boxShadow: '0 6px 16px rgba(239,67,67,0.3)' }}>{children}</div>
  );
};

// ---------- a brace over/under a run of x ----------
export const Brace: React.FC<{ x1: number; x2: number; y: number; up?: boolean; o?: number; color?: string }> = ({ x1, x2, y, up = true, o = 1, color = C.ink }) => {
  if (o <= 0) return null;
  const m = (x1 + x2) / 2;
  const d = up ? -1 : 1;
  const h = 24;
  return (
    <path d={`M ${x1} ${y} q 0 ${d * h} ${h} ${d * h} H ${m - h} q ${h} 0 ${h} ${d * h} q 0 ${-d * h} ${h} ${-d * h} H ${x2 - h} q ${h} 0 ${h} ${-d * h}`} fill="none" stroke={color} strokeWidth={7} strokeLinecap="round" opacity={o} />
  );
};

// ---------- steps ----------
export const STEPS = ['Name your target', 'Push the rest to their limits', 'Work out what\u2019s left', 'Check it can happen'];
export const StepsCard: React.FC<{ x: number; y: number; w: number; size?: number; starts: number[]; o?: number }> = ({ x, y, w, size = 64, starts, o = 1 }) => {
  const f = useCurrentFrame();
  const circ = size * 1.15;
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, opacity: o, background: C.card, borderRadius: size * 0.5, padding: `${size * 0.35}px ${size * 0.5}px`, boxShadow: '0 8px 28px rgba(30,40,80,0.1)' }}>
      <div style={{ fontSize: size * 0.8, fontWeight: 900, color: PUR, marginBottom: size * 0.2 }}>Push to the Extreme</div>
      {STEPS.map((s, i) => (
        <div key={i} style={{ ...fadeUp(f, starts[i], 12), display: 'flex', alignItems: 'center', gap: size * 0.4, minHeight: size * 1.6 }}>
          <div style={{ flex: 'none', width: circ, height: circ, borderRadius: '50%', background: i === 0 ? PUR : i === 1 ? GRN : i === 2 ? AMB : OK, color: '#fff', fontSize: size * 0.72, fontWeight: 900, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>{i + 1}</div>
          <div style={{ fontSize: size, fontWeight: 800, lineHeight: 1.15 }}>{s}</div>
        </div>
      ))}
    </div>
  );
};

/** four numbered dots, top right; the step in use is lit (starts[i] = frame it lights) */
export const StepDots: React.FC<{ x: number; y: number; starts: number[] }> = ({ x, y, starts }) => {
  const f = useCurrentFrame();
  const cols = [PUR, GRN, AMB, OK];
  const cur = starts.reduce((a, s, i) => (f >= s ? i : a), -1);
  return (
    <div style={{ position: 'absolute', left: x, top: y, display: 'flex', gap: 14, ...fadeUp(f, 0, 10) }}>
      {cols.map((c, i) => (
        <div key={i} style={{ width: 80, height: 80, borderRadius: '50%', background: i === cur ? c : '#e8eaf1', color: i === cur ? '#fff' : '#9aa1b2', fontSize: 52, fontWeight: 900, display: 'flex', alignItems: 'center', justifyContent: 'center', transform: `scale(${i === cur ? 1.12 : 1})`, boxShadow: i === cur ? `0 6px 16px ${c}66` : undefined }}>{i + 1}</div>
      ))}
    </div>
  );
};

// ---------- pizza / tacos strip: 100 cells, 10 rows of 10 ----------
export const PIZ = '#f97316';
export const TAC = C.blue;
export const PizzaGrid: React.FC<{ x: number; y: number; cell: number; ps: number; te: number; pn?: number; tn?: number; both?: number; o?: number }> = ({ x, y, cell, ps, te, pn = 70, tn = 80, both = 100, o = 1 }) => {
  // pizza = cells ps .. ps+69, tacos = cells te-79 .. te (reading order); `both` = how many overlap cells are striped yet, bottom up
  const last = Math.min(ps + pn - 1, te);
  if (o <= 0) return null;
  return (
    <g opacity={o}>
      <defs>
        <pattern id="stripe" width={cell * 0.5} height={cell * 0.5} patternUnits="userSpaceOnUse" patternTransform="rotate(45)">
          <rect width={cell * 0.25} height={cell * 0.5} fill={PIZ} />
          <rect x={cell * 0.25} width={cell * 0.25} height={cell * 0.5} fill={TAC} />
        </pattern>
      </defs>
      {Array.from({ length: 100 }, (_, k) => {
        const piz = k >= ps && k < ps + pn;
        const tac = k > te - tn && k <= te;
        const fill = piz && tac ? (last - k < both ? 'url(#stripe)' : PIZ) : piz ? PIZ : tac ? TAC : '#fff';
        return <rect key={k} x={x + (k % 10) * cell + 2} y={y + Math.floor(k / 10) * cell + 2} width={cell - 4} height={cell - 4} rx={cell * 0.16} fill={fill} stroke={piz || tac ? 'rgba(0,0,0,0.08)' : C.line} strokeWidth={2} />;
      })}
    </g>
  );
};

export { Tex };
