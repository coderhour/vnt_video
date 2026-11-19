import { useCurrentFrame } from 'remotion';
import { ease, pop, range } from '../../lib/anim';
import { Tex } from '../../lib/Tex';
import { C } from '../../lib/theme';
import { AMB, ENDS, endText, ERR, GREY, GRN, VIO } from './parts';

// ---------- Figure A: giant number ----------
const FACTORS = ['3', '×', '3', '×', '3', '×', '3', '×', '⋯', '×', '3'];

/** Digit slots: ... [ ][ ][ ] ⋯ [tens ?][ones ?]. Left boxes fade grey and the last two glow green at `greenAt`. */
export const DigitRow: React.FC<{ y: number; greenAt?: number; pulseAt?: number; labelAt?: number; k?: number; tag?: boolean }> = ({ y, greenAt = 1e9, pulseAt = 1e9, labelAt = -100, k = 1, tag = true }) => {
  const f = useCurrentFrame();
  const g = ease(f, greenAt, 14);
  const pu = ease(f, pulseAt, 8) * (1 - ease(f, pulseAt + 10, 22));
  const lab = ease(f, labelAt, 10);
  const box = (i: number, last: boolean, tens: boolean) => (
    <div key={i} style={{ position: 'relative', width: 96, height: 118, boxSizing: 'border-box', borderRadius: 18, border: `6px solid ${tens ? VIO : last && g > 0.5 ? GRN : GREY}`, background: last && g > 0.5 ? C.primarySoft : C.card, opacity: last ? 1 : 1 - 0.55 * g, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 76, fontWeight: 900, color: last && g > 0.5 ? GRN : GREY, boxShadow: tens ? `0 0 ${34 * pu}px ${10 * pu}px rgba(123,97,255,${0.55 * pu})` : last && g > 0.01 ? `0 0 ${26 * g}px rgba(12,194,129,${0.4 * g})` : undefined, transform: tens ? `scale(${1 + 0.1 * pu})` : undefined }}>
      {last ? '?' : ''}
      {tens && tag && <div style={{ position: 'absolute', top: 132, left: '50%', transform: `translateX(-50%) translateY(${(1 - lab) * 12}px)`, opacity: lab, background: VIO, color: '#fff', borderRadius: 999, padding: '6px 24px', fontSize: 40, fontWeight: 800 }}>tens</div>}
    </div>
  );
  return (
    <div style={{ position: 'absolute', left: 0, width: 1920, top: y, display: 'flex', justifyContent: 'center', alignItems: 'center', gap: 16, transform: `scale(${k})`, transformOrigin: '50% 0' }}>
      {[0, 1, 2].map((i) => box(i, false, false))}
      <div style={{ fontSize: 76, fontWeight: 900, color: GREY, opacity: 1 - 0.55 * g, padding: '0 8px' }}>⋯</div>
      {box(3, true, true)}
      {box(4, true, false)}
    </div>
  );
};

/** Figure A: 3 × 3 × … × 3 with a brace, = 3^2026, and the digit slots. Everything is up unless `typeAt` is given. */
export const FigA: React.FC<{ y: number; k?: number; typeAt?: number; typeDur?: number; braceAt?: number; pulseAt?: number }> = ({ y, k = 1, typeAt = -100, typeDur = 40, braceAt = -100, pulseAt = 1e9 }) => {
  const f = useCurrentFrame();
  const b = ease(f, braceAt, 14);
  return (
    <div style={{ position: 'absolute', left: 0, top: y, width: 1920, height: 600, transform: `scale(${k})`, transformOrigin: '50% 0' }}>
      <div style={{ position: 'absolute', left: 476, top: 0, width: 968, display: 'flex' }}>
        {FACTORS.map((c, i) => {
          const o = ease(f, typeAt + (i * typeDur) / FACTORS.length, 6);
          return (
            <div key={i} style={{ width: 88, textAlign: 'center', fontSize: i % 2 ? 66 : 84, fontWeight: 900, lineHeight: '104px', color: i % 2 ? C.muted : C.ink, opacity: o, transform: `translateY(${(1 - o) * -16}px)` }}>
              {c}
            </div>
          );
        })}
      </div>
      <svg width={968} height={60} viewBox="0 0 968 60" style={{ position: 'absolute', left: 476, top: 104, opacity: b }}>
        <path d="M6 6 Q6 30 34 30 L452 30 Q484 30 484 52 Q484 30 516 30 L934 30 Q962 30 962 6" fill="none" stroke={VIO} strokeWidth={7} strokeLinecap="round" />
      </svg>
      <div style={{ position: 'absolute', left: 0, width: 1920, top: 152, textAlign: 'center', fontSize: 54, fontWeight: 800, color: VIO, opacity: b }}>2026 threes</div>
      <div style={{ position: 'absolute', left: 0, width: 1920, top: 222, textAlign: 'center' }}>
        <Tex tex="= 3^{2026}" size={130} />
      </div>
      <DigitRow y={420} pulseAt={pulseAt} labelAt={pulseAt - 6} />
    </div>
  );
};

// ---------- digits that can be dropped / kept / ringed ----------
export type Dg = { ch: string; mode?: 'drop' | 'keep' | 'ink'; color?: string; ring?: string; ringAt?: number; round?: boolean };

/** `lead` tex, then separate digits. At `markAt` the dropped digits grey out and lift away, the kept ones turn `keepColor`. */
export const CalcRow: React.FC<{ x: number; y: number; start: number; end?: number; lead?: string; digits: Dg[]; tail?: string; markAt?: number; size?: number; keepColor?: string; lift?: number; gap?: number }> = ({ x, y, start, end, lead, digits, tail, markAt = 1e9, size = 76, keepColor = GRN, lift = 26, gap = 22 }) => {
  const f = useCurrentFrame();
  const o = ease(f, start, 12) * (end === undefined ? 1 : 1 - ease(f, end, 10));
  const m = ease(f, markAt, 12);
  return (
    <div style={{ position: 'absolute', left: x, top: y, display: 'flex', alignItems: 'center', gap, whiteSpace: 'nowrap', opacity: o, transform: `translateY(${(1 - o) * 16}px)` }}>
      {lead && <Tex tex={lead} size={size} />}
      <div style={{ display: 'flex', alignItems: 'center' }}>
        {digits.map((d, i) => {
          const drop = d.mode === 'drop';
          const keep = d.mode === 'keep';
          const col = d.color ?? (m > 0.5 ? (drop ? GREY : keep ? keepColor : C.ink) : C.ink);
          const ra = d.ring ? ease(f, d.ringAt ?? start, 10) : 0;
          return (
            <div key={i} style={{ position: 'relative', padding: '0 1px', opacity: drop ? 1 - 0.55 * m : 1, transform: drop ? `translateY(${-lift * m}px)` : undefined }}>
              {d.ring && <div style={{ position: 'absolute', left: -2, right: -2, top: -2, bottom: -2, borderRadius: d.round ? '50%' : 18, border: `7px solid ${d.ring}`, opacity: ra, transform: `scale(${1.3 - 0.3 * ra})` }} />}
              <Tex tex={d.ch} size={size} color={col} />
            </div>
          );
        })}
      </div>
      {tail && <Tex tex={tail} size={size} />}
    </div>
  );
};

// ---------- Figure B: the ending table ----------
const PX = 240;
const PY = 118;
export const cellPos = (k: number) => {
  const c = (k - 1) % 4;
  const r = Math.floor((k - 1) / 4);
  return { x: c * PX, y: r * PY, cx: c * PX + 90, cy: r * PY + 54 };
};
export type CellMark = { k: number; color: string; at: number; end?: number };

export const Grid: React.FC<{
  x: number;
  y: number;
  s?: number;
  show?: number;
  fill: (k: number) => number;
  pulse?: (k: number) => number | undefined;
  labelPulse?: (k: number) => number;
  marks?: CellMark[];
  hops?: boolean;
  fadeAt?: number;
  children?: React.ReactNode;
}> = ({ x, y, s = 1, show = -100, fill, pulse, labelPulse, marks = [], hops = true, fadeAt = 1e9, children }) => {
  const f = useCurrentFrame();
  const o = ease(f, show, 12) * (1 - ease(f, fadeAt, 10));
  if (o < 0.005) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: 900, height: 600, transform: `scale(${s})`, transformOrigin: '0 0', opacity: o }}>
      {range(20).map((i) => {
        const k = i + 1;
        const p = cellPos(k);
        const fa = fill(k);
        const v = ease(f, fa, 10);
        const pl = pulse?.(k);
        const pu = pl === undefined ? 0 : ease(f, pl, 6) * (1 - ease(f, pl + 8, 18));
        const lp = labelPulse ? ease(f, labelPulse(k), 6) * (1 - ease(f, labelPulse(k) + 8, 16)) : 0;
        const mk = marks.find((m) => m.k === k);
        const mo = mk ? ease(f, mk.at, 8) * (mk.end === undefined ? 1 : 1 - ease(f, mk.end, 8)) : 0;
        const amber = ENDS[k - 1] === 1;
        const popv = k === 20 ? pop(f, fa) : 1;
        return (
          <div key={k}>
            <div style={{ position: 'absolute', left: p.x, top: p.y, width: 180, height: 112, boxSizing: 'border-box', borderRadius: 20, background: C.card, border: `5px solid ${mo > 0.02 ? mk!.color : pu > 0.02 ? `rgba(123,97,255,${pu})` : v > 0.5 && amber ? AMB : C.line}`, boxShadow: pu > 0.02 ? `0 0 ${26 * pu}px rgba(123,97,255,${0.5 * pu})` : '0 4px 14px rgba(30,40,80,0.06)', transform: `scale(${1 + 0.1 * pu + 0.05 * mo})`, textAlign: 'center' }}>
              <div style={{ marginTop: 2, color: lp > 0.05 ? VIO : GREY, transform: `scale(${1 + 0.25 * lp})`, lineHeight: 1 }}>
                <Tex tex={`3^{${k}}`} size={38} />
              </div>
              <div style={{ fontSize: 50, fontWeight: 900, lineHeight: 1.05, color: amber ? AMB : GRN, opacity: v, transform: `scale(${(0.6 + 0.4 * v) * (amber ? Math.max(0.6, popv) : 1)})` }}>{endText(k)}</div>
            </div>
            {hops && k % 4 !== 0 && k < 20 && (
              <div style={{ position: 'absolute', left: p.x + 178, top: p.y + 34, width: 64, textAlign: 'center', fontSize: 32, fontWeight: 900, color: VIO, opacity: ease(f, fill(k + 1), 8) * (1 - ease(f, fill(k + 1) + 40, 20) * 0.45), lineHeight: 1 }}>
                <div>×3</div>
                <svg width={44} height={20} viewBox="0 0 44 20"><path d="M2 10 H38 M28 2 L38 10 L28 18" fill="none" stroke={VIO} strokeWidth={5} strokeLinecap="round" strokeLinejoin="round" /></svg>
              </div>
            )}
          </div>
        );
      })}
      {children}
    </div>
  );
};

/** Curved arrow above the cells, from cell a to cell b (grid coordinates). */
export const CellArc: React.FC<{ a: number; b: number; color: string; start: number; end?: number; h?: number; flat?: boolean }> = ({ a, b, color, start, end, h = 46, flat }) => {
  const f = useCurrentFrame();
  const o = ease(f, start, 10) * (end === undefined ? 1 : 1 - ease(f, end, 8));
  const p = cellPos(a);
  const q = cellPos(b);
  const y = p.y - 6;
  const dir = q.cx > p.cx ? 1 : -1;
  const x1 = p.cx;
  const x2 = q.cx - dir * 24;
  if (flat) {
    const yy = p.cy;
    const xa = p.cx + dir * 94;
    const xb = q.cx - dir * 94;
    return (
      <svg width={900} height={600} viewBox="0 0 900 600" style={{ position: 'absolute', left: 0, top: 0, overflow: 'visible', opacity: o }}>
        <path d={`M ${xa} ${yy} L ${xb - dir * 10} ${yy}`} fill="none" stroke={color} strokeWidth={9} strokeDasharray="14 10" strokeLinecap="round" />
        <path d={`M ${xb - dir * 22} ${yy - 14} L ${xb} ${yy} L ${xb - dir * 22} ${yy + 14} Z`} fill={color} stroke={color} strokeWidth={6} strokeLinejoin="round" />
      </svg>
    );
  }
  return (
    <svg width={900} height={600} viewBox="0 0 900 600" style={{ position: 'absolute', left: 0, top: 0, overflow: 'visible', opacity: o }}>
      <path d={`M ${x1} ${y} Q ${(x1 + x2) / 2} ${y - h * 2} ${x2} ${y}`} fill="none" stroke={color} strokeWidth={9} strokeDasharray="14 10" strokeLinecap="round" />
      <path d={`M ${x2 - dir * 4} ${y - 22} L ${x2 + dir * 8} ${y + 2} L ${x2 - dir * 24} ${y - 2}`} fill={color} stroke={color} strokeWidth={6} strokeLinejoin="round" />
    </svg>
  );
};

// ---------- Figure C: the loop clock ----------
export const spot = (j: number, cx: number, cy: number, R: number) => {
  const a = ((-90 + 18 * j) * Math.PI) / 180;
  return { x: cx + R * Math.cos(a), y: cy + R * Math.sin(a) };
};

export const Clock: React.FC<{
  cx: number;
  cy: number;
  R: number;
  r?: number;
  appear: (j: number) => number;
  pos?: number | null;
  ghost?: boolean;
  glow?: { j: number; at: number };
  arrowAt?: number;
  fadeAt?: number;
  children?: React.ReactNode;
}> = ({ cx, cy, R, r = 33, appear, pos = null, ghost, glow, arrowAt = 1e9, fadeAt = 1e9, children }) => {
  const f = useCurrentFrame();
  const out = 1 - ease(f, fadeAt, 10);
  const ar = ease(f, arrowAt, 12);
  const a0 = (-90 + 4) * (Math.PI / 180);
  const a1 = (-90 + 18 - 4) * (Math.PI / 180);
  const Ri = R - 62;
  const gl = glow ? ease(f, glow.at, 10) : 0;
  return (
    <div style={{ position: 'absolute', inset: 0, opacity: out }}>
      <svg width={1920} height={1080} style={{ position: 'absolute', inset: 0 }}>
        <circle cx={cx} cy={cy} r={R} fill="none" stroke={C.line} strokeWidth={6} opacity={ease(f, appear(0) - 10, 14)} />
        {ar > 0.01 && (
          <g opacity={ar}>
            <path d={`M ${cx + Ri * Math.cos(a0)} ${cy + Ri * Math.sin(a0)} A ${Ri} ${Ri} 0 0 1 ${cx + Ri * Math.cos(a1)} ${cy + Ri * Math.sin(a1)}`} fill="none" stroke={AMB} strokeWidth={8} strokeLinecap="round" />
            <path d={`M ${cx + Ri * Math.cos(a1) - 18} ${cy + Ri * Math.sin(a1) - 22} L ${cx + Ri * Math.cos(a1) + 8} ${cy + Ri * Math.sin(a1) + 4} L ${cx + Ri * Math.cos(a1) - 22} ${cy + Ri * Math.sin(a1) + 8}`} fill="none" stroke={AMB} strokeWidth={8} strokeLinecap="round" strokeLinejoin="round" />
          </g>
        )}
      </svg>
      {range(20).map((j) => {
        const k = j === 0 ? 20 : j;
        const p = spot(j, cx, cy, R);
        const o = ease(f, appear(j), 8);
        const amber = j === 0;
        const g = glow && glow.j === j ? gl : 0;
        return (
          <div key={j} style={{ position: 'absolute', left: p.x - r, top: p.y - r, width: 2 * r, height: 2 * r, boxSizing: 'border-box', borderRadius: '50%', background: g > 0.3 ? C.primarySoft : C.card, border: `5px solid ${amber ? AMB : GRN}`, boxShadow: g > 0.02 ? `0 0 ${34 * g}px ${8 * g}px rgba(12,194,129,${0.55 * g})` : '0 3px 10px rgba(30,40,80,0.08)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 30, fontWeight: 900, color: amber ? AMB : GRN, opacity: o, transform: `scale(${(0.5 + 0.5 * o) * (1 + 0.18 * g)})` }}>
            {endText(k)}
          </div>
        );
      })}
      {pos !== null && (() => {
        const p = spot(pos, cx, cy, R);
        return <div style={{ position: 'absolute', left: p.x - r - 11, top: p.y - r - 11, width: 2 * r + 22, height: 2 * r + 22, boxSizing: 'border-box', borderRadius: '50%', border: `9px solid ${VIO}`, opacity: ghost ? 0.5 : 1, boxShadow: '0 0 18px rgba(123,97,255,0.45)' }} />;
      })()}
      <div style={{ position: 'absolute', left: cx - 200, top: cy - 110, width: 400, textAlign: 'center' }}>{children}</div>
    </div>
  );
};

/** Big number with a small label under it (clock centre). */
export const Counter: React.FC<{ n: number | string; label: string; color?: string }> = ({ n, label, color = C.ink }) => (
  <>
    <div style={{ fontSize: 150, fontWeight: 900, lineHeight: 1.05, color }}>{n}</div>
    <div style={{ fontSize: 46, fontWeight: 800, color: C.muted }}>{label}</div>
  </>
);

export { ERR };
