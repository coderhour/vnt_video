import { useCurrentFrame } from 'remotion';
import { ease, fadeUp, pop, range } from '../../lib/anim';
import { C } from '../../lib/theme';
import { INK, OK, RED, VIO, win } from './parts';

/** Patch colours by index (sides 1, 1, 2, 3, 5, 8, 13). */
export const PCOL = ['#0cc281', '#7dd3a8', '#7b61ff', '#f59e0b', '#38bdf8', '#f472b6', '#a3a3a3'];
export const SIDES = [1, 1, 2, 3, 5, 8, 13];
/** Quilt: lower-left corner x, y and side, y up. */
export const PAT: [number, number, number][] = [[0, 0, 1], [1, 0, 1], [0, 1, 2], [-3, 0, 3], [-3, -5, 5], [2, -5, 8], [-3, 3, 13]];
/** The long side each patch is sewn to: x1, y1, x2, y2 (unit coordinates). */
export const ATT: ([number, number, number, number] | null)[] = [null, [1, 0, 1, 1], [0, 1, 2, 1], [0, 0, 0, 3], [-3, 0, 2, 0], [2, -5, 2, 3], [-3, 3, 10, 3]];
const DIRS = [[0, 0], [1, 0], [0, -1], [-1, 0], [0, 1], [1, 0], [0, -1]];

export type QV = { sc: number; ox: number; oy: number; ymax: number };
export const V60: QV = { sc: 60, ox: 140, oy: 200, ymax: 3 };
export const V30: QV = { sc: 30, ox: 300, oy: 180, ymax: 16 };
export const V40: QV = { sc: 40, ox: 120, oy: 230, ymax: 3 };
export const lerpV = (a: QV, b: QV, p: number): QV => ({ sc: a.sc + (b.sc - a.sc) * p, ox: a.ox + (b.ox - a.ox) * p, oy: a.oy + (b.oy - a.oy) * p, ymax: a.ymax + (b.ymax - a.ymax) * p });
export const px = (v: QV, x: number) => v.ox + v.sc * (x + 3);
export const py = (v: QV, y: number) => v.oy + v.sc * (v.ymax - y);

export type PSpec = { i: number; start: number; lab?: string; labAt?: number; pulse?: number[]; fade?: [number, number?] };
export const Sq: React.FC<{ l: number; t: number; w: number; color: string; fill?: number; lab?: string; labSize?: number; labOp?: number }> = ({ l, t, w, color, fill = 0.35, lab, labSize, labOp = 1 }) => (
  <g>
    <rect x={l} y={t} width={w} height={w} fill={color} fillOpacity={fill} stroke={color} strokeWidth={5} />
    {w > 30 && <rect x={l + 7} y={t + 7} width={w - 14} height={w - 14} fill="none" stroke={color} strokeWidth={2.5} strokeDasharray="7 6" />}
    {lab && <text x={l + w / 2} y={t + w / 2} textAnchor="middle" dominantBaseline="central" fontWeight={900} fill={INK} fontSize={labSize ?? Math.min(56, Math.max(36, w * 0.42))} opacity={labOp}>{lab}</text>}
  </g>
);

export const Quilt: React.FC<{ view: QV; patches: PSpec[]; edges?: { i: number; start: number; end: number }[]; children?: React.ReactNode }> = ({ view, patches, edges = [], children }) => {
  const f = useCurrentFrame();
  return (
    <svg style={{ position: 'absolute', left: 0, top: 0 }} width={1920} height={1080}>
      {patches.map((p) => {
        const [x, y, s] = PAT[p.i];
        const o = ease(f, p.start, 6) * (p.fade ? 1 - ease(f, p.fade[0], 8) : 1);
        if (o <= 0) return null;
        const d = (1 - ease(f, p.start, 18)) * 520;
        const [dx, dy] = DIRS[p.i];
        const bump = Math.max(0, ...(p.pulse ?? []).map((t) => 1 - Math.abs(f - t - 8) / 16));
        const w = s * view.sc;
        const sc = p.i === 0 ? Math.min(1.1, pop(f, p.start)) : 1;
        const l = px(view, x), t = py(view, y + s);
        return (
          <g key={p.i} opacity={o} transform={`translate(${dx * d} ${dy * d}) translate(${l + w / 2} ${t + w / 2}) scale(${sc}) translate(${-l - w / 2} ${-t - w / 2})`}>
            <Sq l={l} t={t} w={w} color={PCOL[p.i]} fill={0.35 + 0.4 * bump} lab={p.lab} labOp={p.labAt === undefined ? 1 : ease(f, p.labAt, 8)} />
          </g>
        );
      })}
      {edges.map((e) => {
        const a = ATT[e.i];
        const o = win(f, e.start, e.end);
        if (!a || o <= 0) return null;
        return <line key={e.i} x1={px(view, a[0])} y1={py(view, a[1])} x2={px(view, a[2])} y2={py(view, a[3])} stroke={INK} strokeWidth={11} strokeLinecap="round" opacity={o} />;
      })}
      {children}
    </svg>
  );
};
/** SVG text in unit coordinates of a view (dx, dy in pixels). */
export const VT: React.FC<{ view: QV; x: number; y: number; dx?: number; dy?: number; t: string; start: number; end?: number; size?: number; color?: string }> = ({ view, x, y, dx = 0, dy = 0, t, start, end, size = 52, color = INK }) => {
  const f = useCurrentFrame();
  const o = win(f, start, end);
  if (o <= 0) return null;
  return <text x={px(view, x) + dx} y={py(view, y) + dy} textAnchor="middle" dominantBaseline="central" fontSize={size} fontWeight={900} fill={color} opacity={o}>{t}</text>;
};
export const Outline: React.FC<{ view: QV; x1: number; y1: number; x2: number; y2: number; start: number; end?: number; color?: string }> = ({ view, x1, y1, x2, y2, start, end, color = INK }) => {
  const f = useCurrentFrame();
  const o = win(f, start, end);
  if (o <= 0) return null;
  return <rect x={px(view, x1)} y={py(view, y2)} width={(x2 - x1) * view.sc} height={(y2 - y1) * view.sc} fill="none" stroke={color} strokeWidth={9} rx={4} opacity={o} />;
};
/** A bracket right of x, between y1 and y2 (unit coordinates). */
export const VBracket: React.FC<{ view: QV; x: number; y1: number; y2: number; color: string; start: number; end?: number }> = ({ view, x, y1, y2, color, start, end }) => {
  const f = useCurrentFrame();
  const o = win(f, start, end);
  if (o <= 0) return null;
  const X = px(view, x) + 16, a = py(view, y2) + 4, b = py(view, y1) - 4;
  return <path d={`M${X} ${a} H${X + 18} V${b} H${X}`} stroke={color} strokeWidth={8} fill="none" strokeLinecap="round" opacity={o} />;
};

// ---------------------------------------------------------------- the row of separate patches
const ROW_X = [240, 340, 440, 600, 820, 1160];
export const PatchRow: React.FC<{ n: number; starts: number[]; labs?: number[]; areas?: number; end?: number; scale?: number }> = ({ n, starts, labs, areas, end }) => {
  const f = useCurrentFrame();
  return (
    <>
      {range(n).map((i) => {
        const s = SIDES[i] * 60;
        const o = win(f, starts[i], end);
        const lo = labs ? win(f, labs[i], end) : 0;
        return (
          <div key={i}>
            <svg style={{ position: 'absolute', left: 0, top: 0, opacity: o }} width={1920} height={1080}>
              <g transform={`translate(0 ${(1 - ease(f, starts[i], 12)) * 18})`}>
                <Sq l={ROW_X[i]} t={760 - s} w={s} color={PCOL[i]} lab={areas !== undefined ? `${SIDES[i]}²` : undefined} labSize={SIDES[i] === 1 ? 40 : 52} labOp={areas === undefined ? 0 : ease(f, areas, 10)} />
              </g>
            </svg>
            {labs && lo > 0 && <div style={{ position: 'absolute', left: ROW_X[i] - 20, top: 790, width: s + 40, textAlign: 'center', fontSize: 52, fontWeight: 900, color: INK, opacity: lo, transform: `scale(${Math.min(1.15, pop(f, labs[i]))})` }}>{SIDES[i]}</div>}
          </div>
        );
      })}
    </>
  );
};

// ---------------------------------------------------------------- shared small pieces
export const Arrow: React.FC<{ d: string; color?: string; start: number; end?: number; head: [number, number, number] }> = ({ d, color = VIO, start, end, head }) => {
  const f = useCurrentFrame();
  const o = win(f, start, end);
  if (o <= 0) return null;
  const [x, y, a] = head;
  return (
    <g opacity={o}>
      <path d={d} fill="none" stroke={color} strokeWidth={7} strokeLinecap="round" pathLength={1} strokeDasharray="1 1" strokeDashoffset={1 - ease(f, start, 16)} />
      <polygon points="-18,14 18,14 0,-16" fill={color} transform={`translate(${x} ${y}) rotate(${a})`} opacity={ease(f, start + 12, 6)} />
    </g>
  );
};
export const Ring: React.FC<{ x: number; y: number; r: number; color?: string; start: number; end?: number }> = ({ x, y, r, color = OK, start, end }) => {
  const f = useCurrentFrame();
  const o = win(f, start, end);
  if (o <= 0) return null;
  return <circle cx={x} cy={y} r={r} fill="none" stroke={color} strokeWidth={8} strokeDasharray={2 * Math.PI * r} strokeDashoffset={(1 - ease(f, start, 16)) * 2 * Math.PI * r} opacity={o} transform={`rotate(-90 ${x} ${y})`} />;
};
export const Cross: React.FC<{ x: number; y: number; start: number; size?: number }> = ({ x, y, start, size = 64 }) => {
  const f = useCurrentFrame();
  if (f < start) return null;
  return (
    <svg style={{ position: 'absolute', left: x - size / 2, top: y - size / 2, transform: `scale(${Math.min(1.1, pop(f, start))})` }} width={size} height={size} viewBox="0 0 54 54">
      <circle cx={27} cy={27} r={27} fill={RED} />
      <path d="M16 16 L38 38 M38 16 L16 38" stroke="#fff" strokeWidth={6} strokeLinecap="round" />
    </svg>
  );
};
export const Tick: React.FC<{ x: number; y: number; start: number; size?: number }> = ({ x, y, start, size = 64 }) => {
  const f = useCurrentFrame();
  if (f < start) return null;
  return (
    <svg style={{ position: 'absolute', left: x - size / 2, top: y - size / 2, transform: `scale(${Math.min(1.1, pop(f, start))})` }} width={size} height={size} viewBox="0 0 54 54">
      <circle cx={27} cy={27} r={27} fill={C.green} />
      <path d="M15 28 L24 37 L40 19" stroke="#fff" strokeWidth={6} fill="none" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
};
/** The five answer choices; `lit` boxes in red; `fade` makes them calm. */
export const Choices5: React.FC<{ x: number; y: number; w?: number; size?: number; cols?: number; lit?: { i: number; start: number; end?: number }[]; start?: (i: number) => number; gap?: number }> = ({ x, y, w = 230, size = 48, cols = 5, lit = [], start = () => 0, gap = 22 }) => {
  const f = useCurrentFrame();
  return (
    <>
      {['1', '3', '5', '6', '9'].map((c, i) => {
        const l = lit.filter((q) => q.i === i).reduce((m, q) => Math.max(m, win(f, q.start, q.end)), 0);
        return (
          <div key={i} style={{ position: 'absolute', left: x + (i % cols) * (w + gap), top: y + Math.floor(i / cols) * 100, width: w, height: 80, boxSizing: 'border-box', display: 'flex', alignItems: 'center', gap: 16, padding: '0 24px', ...fadeUp(f, start(i), 10), background: l > 0 ? `rgba(239,67,67,${0.12 * l})` : '#fff', color: INK, borderRadius: 22, fontWeight: 900, border: `4px solid ${l > 0 ? RED : C.line}`, boxShadow: '0 4px 14px rgba(30,40,80,0.09)' }}>
            <span style={{ color: C.muted, fontSize: size * 0.8 }}>{'ABCDE'[i]}</span>
            <span style={{ fontSize: size }}>{c}</span>
          </div>
        );
      })}
    </>
  );
};
export const Rect: React.FC<{ x: number; y: number; w: number; h: number; start: number; end?: number; color?: string; children?: React.ReactNode }> = ({ x, y, w, h, start, end, color = VIO, children }) => {
  const f = useCurrentFrame();
  const o = win(f, start, end);
  if (o <= 0) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, height: h, boxSizing: 'border-box', border: `7px solid ${color}`, borderRadius: 10, background: 'rgba(123,97,255,0.12)', opacity: o, transform: `scale(${0.96 + 0.04 * ease(f, start, 10)})`, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 44, fontWeight: 800, color: C.muted }}>{children}</div>
  );
};
