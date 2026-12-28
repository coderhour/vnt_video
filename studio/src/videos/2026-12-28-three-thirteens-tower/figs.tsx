import { useCurrentFrame } from 'remotion';
import { ease, pop, range } from '../../lib/anim';
import { Tex } from '../../lib/Tex';
import { C } from '../../lib/theme';
import { AMB, ENDS, endText, ERR, GREY, GRN, VIO } from './parts';

// ---------- digits that can be dropped / kept / ringed ----------
export type Dg = { at?: number; ch: string; mode?: 'drop' | 'keep' | 'ink'; color?: string; ring?: string; ringAt?: number; round?: boolean };

/** `lead` tex, then separate digits. At `markAt` the dropped digits grey out (same line: a lifted digit reads as an exponent), the kept ones turn `keepColor`. */
export const CalcRow: React.FC<{ x: number; y: number; start: number; end?: number; lead?: string; digits: Dg[]; tail?: string; markAt?: number; size?: number; keepColor?: string; gap?: number }> = ({ x, y, start, end, lead, digits, tail, markAt = 1e9, size = 76, keepColor = GRN,  gap = 22 }) => {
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
          const da = d.at === undefined ? 1 : ease(f, d.at, 8);
          return (
            <div key={i} style={{ position: 'relative', padding: '0 1px', opacity: (drop ? 1 - 0.55 * m : 1) * da }}>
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
const PY = 126;
export const cellPos = (k: number) => {
  const c = (k - 1) % 4;
  const r = Math.floor((k - 1) / 4);
  return { x: c * PX, y: r * PY, cx: c * PX + 85, cy: r * PY + 61 };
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
    <div style={{ position: 'absolute', left: x, top: y, width: 900, height: 640, transform: `scale(${s})`, transformOrigin: '0 0', opacity: o }}>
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
            <div style={{ position: 'absolute', left: p.x, top: p.y, width: 170, height: 122, boxSizing: 'border-box', borderRadius: 20, background: C.card, border: `5px solid ${mo > 0.02 ? mk!.color : pu > 0.02 ? `rgba(123,97,255,${pu})` : v > 0.5 && amber ? AMB : C.line}`, boxShadow: pu > 0.02 ? `0 0 ${26 * pu}px rgba(123,97,255,${0.5 * pu})` : '0 4px 14px rgba(30,40,80,0.06)', transform: `scale(${1 + 0.1 * pu + 0.05 * mo})`, textAlign: 'center' }}>
              <div style={{ marginTop: -3, color: lp > 0.05 ? VIO : GREY, transform: `scale(${1 + 0.25 * lp})`, lineHeight: 1 }}>
                <Tex tex={`13^{${k}}`} size={48} />
              </div>
              <div style={{ position: 'absolute', left: 0, right: 0, bottom: -4, fontSize: 56, fontWeight: 900, lineHeight: 1, color: amber ? AMB : GRN, opacity: v, transform: `scale(${(0.6 + 0.4 * v) * (amber ? Math.max(0.6, popv) : 1)})` }}>{endText(k)}</div>
            </div>
            {hops && k % 4 !== 0 && k < 20 && (
              <div style={{ position: 'absolute', left: p.x + 170, top: p.y + 24, width: 70, textAlign: 'center', fontSize: 48, fontWeight: 900, color: VIO, opacity: ease(f, fill(k + 1), 8) * (1 - ease(f, fill(k + 1) + 40, 20) * 0.45), lineHeight: 1 }}>
                <div>×13</div>
                <svg width={50} height={22} viewBox="0 0 44 20"><path d="M2 10 H38 M28 2 L38 10 L28 18" fill="none" stroke={VIO} strokeWidth={5} strokeLinecap="round" strokeLinejoin="round" /></svg>
              </div>
            )}
          </div>
        );
      })}
      {children}
    </div>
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
  marks?: { j: number; color: string; at: number; end?: number }[];
  arrowAt?: number;
  fadeAt?: number;
  children?: React.ReactNode;
}> = ({ cx, cy, R, r = 42, appear, pos = null, ghost, glow, marks = [], arrowAt = 1e9, fadeAt = 1e9, children }) => {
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
          <div key={j} style={{ position: 'absolute', left: p.x - r, top: p.y - r, width: 2 * r, height: 2 * r, boxSizing: 'border-box', borderRadius: '50%', background: g > 0.3 ? C.primarySoft : C.card, border: `5px solid ${amber ? AMB : GRN}`, boxShadow: g > 0.02 ? `0 0 ${34 * g}px ${8 * g}px rgba(12,194,129,${0.55 * g})` : '0 3px 10px rgba(30,40,80,0.08)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 48, fontWeight: 900, color: amber ? AMB : GRN, opacity: o, transform: `scale(${(0.5 + 0.5 * o) * (1 + 0.18 * g)})` }}>
            {endText(k)}
          </div>
        );
      })}
      {marks.map((m, i) => {
        const p = spot(m.j, cx, cy, R);
        const mo = ease(f, m.at, 8) * (m.end === undefined ? 1 : 1 - ease(f, m.end, 8));
        return <div key={i} style={{ position: 'absolute', left: p.x - r - 11, top: p.y - r - 11, width: 2 * r + 22, height: 2 * r + 22, boxSizing: 'border-box', borderRadius: '50%', border: `9px solid ${m.color}`, opacity: mo }} />;
      })}
      {pos !== null && (() => {
        const p = spot(pos, cx, cy, R);
        return <div style={{ position: 'absolute', left: p.x - r - 11, top: p.y - r - 11, width: 2 * r + 22, height: 2 * r + 22, boxSizing: 'border-box', borderRadius: '50%', border: `9px solid ${VIO}`, opacity: ghost ? 0.5 : 1, boxShadow: '0 0 18px rgba(123,97,255,0.45)' }} />;
      })()}
      <div style={{ position: 'absolute', left: cx - 200, top: cy - 110, width: 400, textAlign: 'center' }}>{children}</div>
    </div>
  );
};

// ---------- the small wheel of 4 (the exponent's cycle) ----------
/** Spots 1, 13, 9, 17 clockwise from the top. `fill[j]` = frame spot j fills, `arc[j]` = frame the x3 arrow from spot j to j+1 draws. `mark` = ring position (0-3) or null. */
export const Wheel: React.FC<{ cx: number; cy: number; R?: number; r?: number; show: number; fill: number[]; arc: number[]; mark?: number | null; labels?: string[]; hue?: string; xLabel?: boolean; markHue?: string }> = ({ cx, cy, R = 170, r = 56, show, fill, arc, mark = null, labels = ['1', '13', '9', '17'], hue = VIO, xLabel = true, markHue = GRN }) => {
  const f = useCurrentFrame();
  const o = ease(f, show, 12);
  const ang = (deg: number) => ((-90 + deg) * Math.PI) / 180;
  const pt = (deg: number, rad = R) => ({ x: cx + rad * Math.cos(ang(deg)), y: cy + rad * Math.sin(ang(deg)) });
  const gap = Math.round((r / R) * (180 / Math.PI)) + 8;
  return (
    <div style={{ position: 'absolute', inset: 0, opacity: o }}>
      <svg width={1920} height={1080} style={{ position: 'absolute', inset: 0 }}>
        {[0, 1, 2, 3].map((j) => {
          const a = pt(90 * j + gap);
          const b = pt(90 * (j + 1) - gap);
          const e = ease(f, arc[j], 10);
          const h = ang(90 * (j + 1) - gap);
          const tip = { x: b.x, y: b.y };
          const dx = -Math.sin(h);
          const dy = Math.cos(h);
          return (
            <g key={j} opacity={e}>
              <path d={`M ${a.x} ${a.y} A ${R} ${R} 0 0 1 ${b.x} ${b.y}`} fill="none" stroke={hue} strokeWidth={8} strokeLinecap="round" />
              <path d={`M ${tip.x - 22 * dx + 14 * dy} ${tip.y - 22 * dy - 14 * dx} L ${tip.x + 6 * dx} ${tip.y + 6 * dy} L ${tip.x - 22 * dx - 14 * dy} ${tip.y - 22 * dy + 14 * dx} Z`} fill={hue} stroke={hue} strokeWidth={5} strokeLinejoin="round" />
            </g>
          );
        })}
      </svg>
      {xLabel && [0, 1, 2, 3].map((j) => {
        const p = pt(90 * j + 45, R + 74);
        return (
          <div key={j} style={{ position: 'absolute', left: p.x - 60, top: p.y - 30, width: 120, textAlign: 'center', fontSize: 48, fontWeight: 900, color: hue, opacity: ease(f, arc[j], 10) }}>
            ×13
          </div>
        );
      })}
      {[0, 1, 2, 3].map((j) => {
        const p = pt(90 * j);
        const v = ease(f, fill[j], 8);
        return (
          <div key={j} style={{ position: 'absolute', left: p.x - r, top: p.y - r, width: 2 * r, height: 2 * r, boxSizing: 'border-box', borderRadius: '50%', background: C.card, border: `6px ${v > 0.02 ? 'solid' : 'dashed'} ${v > 0.02 ? hue : C.line}`, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 56, fontWeight: 900, color: hue, opacity: v > 0.02 ? 1 : 0.8 }}>
            <span style={{ opacity: v, transform: `scale(${0.6 + 0.4 * v})` }}>{labels[j]}</span>
          </div>
        );
      })}
      {mark !== null && (() => {
        const p = pt(90 * mark);
        return <div style={{ position: 'absolute', left: p.x - r - 12, top: p.y - r - 12, width: 2 * r + 24, height: 2 * r + 24, boxSizing: 'border-box', borderRadius: '50%', border: `10px solid ${markHue}`, boxShadow: `0 0 18px ${markHue}80` }} />;
      })()}
    </div>
  );
};
