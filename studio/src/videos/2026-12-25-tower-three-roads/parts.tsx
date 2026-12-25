import { Easing, interpolate, staticFile, useCurrentFrame } from 'remotion';
import { clamp, ease, pop } from '../../lib/anim';
import { Stage } from '../../lib/grid';
import { Tex } from '../../lib/Tex';
import { C } from '../../lib/theme';

export const SLUG = '2026-12-25-tower-three-roads';
export const CHIME = staticFile(`${SLUG}/sfx/fs-541985.mp3`); // Freesound CC0, see sfx/FREESOUND-CREDITS.md
export const TICK = staticFile(`${SLUG}/sfx/fs-668355.mp3`);
export const NEVER = 1e9;
export const Svg = Stage;

export type V = [number, number];
export const mk = (sc: number, ox: number, oy: number) => (x: number, y: number): V => [ox + sc * x, oy - sc * y];
export const lerpV = (p: V, q: V, t: number): V => [p[0] + (q[0] - p[0]) * t, p[1] + (q[1] - p[1]) * t];
export const unit = (p: V, q: V): V => {
  const d = Math.hypot(q[0] - p[0], q[1] - p[1]);
  return [(q[0] - p[0]) / d, (q[1] - p[1]) / d];
};
export const add = (p: V, u: V, s: number): V => [p[0] + u[0] * s, p[1] + u[1] * s];
export const win = (f: number, a: number, b?: number) => ease(f, a, 8) * (b === undefined ? 1 : 1 - ease(f, b, 8));
export const keys = (f: number, k: [number, number][]) => interpolate(f, k.map((a) => a[0]), k.map((a) => a[1]), { ...clamp, easing: Easing.inOut(Easing.ease) });

// ---- MAIN figure: 36 px per unit, (0,0) at (128, 648.5) ----
export const PM = mk(36, 128, 648.5);
export const MA = PM(5, 12), MB = PM(0, 0), MC = PM(14, 0), MO = PM(7, 33 / 8), MH = PM(5, 0), MD = PM(9, -15 / 4);
export const MF_AB = PM(2.5, 6), MF_BC = PM(7, 0), MF_CA = PM(9.5, 6);
export const MR = 36 * (65 / 8);
// ---- VARIANT figure: 44 px per unit ----
export const PV = mk(44, 116, 557);
export const VA = PV(6, 8), VB = PV(0, 0), VC = PV(12, 0), VO = PV(6, 7 / 4), VH = PV(6, 0), VD = PV(6, -4.5);
export const VF_AB = PV(3, 4), VF_BC = PV(6, 0), VF_CA = PV(9, 4);
export const VR = 44 * (25 / 4);

const pts = (...p: V[]) => p.map((q) => q.join(',')).join(' ');

// ---------- SVG pieces (inside <Svg>) ----------
export const Seg: React.FC<{ p: V; q: V; a: number; b?: number; color?: string; w?: number; dash?: string; dur?: number; op?: number }> = ({ p, q, a, b, color = C.ink, w = 6, dash, dur = 14, op = 1 }) => {
  const f = useCurrentFrame();
  const o = win(f, a, b);
  if (o <= 0) return null;
  const e = lerpV(p, q, ease(f, a, dur));
  return <line x1={p[0]} y1={p[1]} x2={e[0]} y2={e[1]} stroke={color} strokeWidth={w} strokeLinecap="round" strokeDasharray={dash} opacity={o * op} />;
};

export const Dot: React.FC<{ p: V; a: number; b?: number; color?: string; r?: number }> = ({ p, a, b, color = C.ink, r = 11 }) => {
  const f = useCurrentFrame();
  const o = win(f, a, b);
  if (o <= 0) return null;
  return <circle cx={p[0]} cy={p[1]} r={r * pop(f, a)} fill={color} opacity={o} />;
};

export const Ring: React.FC<{ c: V; r: number; a: number; b?: number; color?: string; w?: number; dur?: number; op?: number; fill?: string }> = ({ c, r, a, b, color = C.primary, w = 5, dur = 40, op = 1, fill = 'none' }) => {
  const f = useCurrentFrame();
  const o = win(f, a, b);
  if (o <= 0) return null;
  const circ = 2 * Math.PI * r;
  return <circle cx={c[0]} cy={c[1]} r={r} fill={fill} stroke={color} strokeWidth={w} strokeDasharray={circ} strokeDashoffset={circ * (1 - ease(f, a, dur))} transform={`rotate(-90 ${c[0]} ${c[1]})`} opacity={o * op} />;
};

export const Poly: React.FC<{ p: V[]; a: number; b?: number; fill: string; stroke?: string; w?: number; op?: number }> = ({ p, a, b, fill, stroke, w = 4, op = 1 }) => {
  const f = useCurrentFrame();
  const o = win(f, a, b);
  if (o <= 0) return null;
  return <polygon points={pts(...p)} fill={fill} stroke={stroke} strokeWidth={stroke ? w : 0} strokeLinejoin="round" opacity={o * op} />;
};

/** Right-angle mark at `p`, between the directions towards `q` and `r`. */
export const RA: React.FC<{ p: V; q: V; r: V; a: number; b?: number; s?: number; color?: string }> = ({ p, q, r, a, b, s = 24, color = C.ink }) => {
  const f = useCurrentFrame();
  const o = win(f, a, b);
  if (o <= 0) return null;
  const u = unit(p, q), v = unit(p, r);
  const A1 = add(p, u, s), A2: V = [A1[0] + v[0] * s, A1[1] + v[1] * s], A3 = add(p, v, s);
  return <polyline points={pts(A1, A2, A3)} fill="none" stroke={color} strokeWidth={4} strokeLinejoin="miter" opacity={o} />;
};

/** Angle arc at `p` between the directions towards `q` and `r` (the small angle). */
export const Arc: React.FC<{ p: V; q: V; r: V; a: number; b?: number; rad?: number; color?: string; w?: number; n?: number }> = ({ p, q, r, a, b, rad = 46, color = C.amber, w = 6, n = 1 }) => {
  const f = useCurrentFrame();
  const o = win(f, a, b);
  if (o <= 0) return null;
  const u = unit(p, q), v = unit(p, r);
  const sweep = u[0] * v[1] - u[1] * v[0] > 0 ? 1 : 0;
  return (
    <g opacity={o}>
      {Array.from({ length: n }, (_, i) => {
        const rr = rad + i * 12;
        const s = add(p, u, rr), e = add(p, v, rr);
        return <path key={i} d={`M ${s[0]} ${s[1]} A ${rr} ${rr} 0 0 ${sweep} ${e[0]} ${e[1]}`} fill="none" stroke={color} strokeWidth={w} strokeLinecap="round" />;
      })}
    </g>
  );
};

/** Equal tick marks across segment p-q, `n` of them around its middle. */
export const Ticks: React.FC<{ p: V; q: V; a: number; b?: number; n?: number; color?: string }> = ({ p, q, a, b, n = 1, color = C.primary }) => {
  const f = useCurrentFrame();
  const o = win(f, a, b);
  if (o <= 0) return null;
  const u = unit(p, q), m = lerpV(p, q, 0.5), nv: V = [-u[1], u[0]];
  return (
    <g opacity={o}>
      {Array.from({ length: n }, (_, i) => {
        const c = add(m, u, (i - (n - 1) / 2) * 14);
        const A1 = add(c, nv, 14), A2 = add(c, nv, -14);
        return <line key={i} x1={A1[0]} y1={A1[1]} x2={A2[0]} y2={A2[1]} stroke={color} strokeWidth={5} strokeLinecap="round" />;
      })}
    </g>
  );
};

// ---------- HTML pieces (positions are centres unless align="left") ----------
export const Lbl: React.FC<{ x: number; y: number; a: number; b?: number; color?: string; size?: number; weight?: number; align?: 'center' | 'left'; bg?: string; children: React.ReactNode }> = ({ x, y, a, b, color = C.ink, size = 52, weight = 900, align = 'center', bg, children }) => {
  const f = useCurrentFrame();
  const o = win(f, a, b);
  if (o <= 0) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, transform: `translate(${align === 'center' ? '-50%' : '0'}, calc(-50% + ${(1 - o) * 10}px))`, fontSize: size, fontWeight: weight, color, opacity: o, whiteSpace: 'nowrap', lineHeight: 1.15, ...(bg && { background: bg, borderRadius: 14, padding: '2px 12px' }) }}>
      {children}
    </div>
  );
};

export const Tx: React.FC<{ x: number; y: number; a: number; b?: number; tex: string; size?: number; color?: string; align?: 'center' | 'left'; bg?: string; pulse?: number }> = ({ x, y, a, b, tex, size = 56, color = C.ink, align = 'left', bg, pulse }) => {
  const f = useCurrentFrame();
  const o = win(f, a, b);
  if (o <= 0) return null;
  const sc = pulse !== undefined && f >= pulse ? 1 + 0.08 * Math.max(0, Math.sin((f - pulse) / 5)) * Math.max(0, 1 - (f - pulse) / 60) : 1;
  return (
    <div style={{ position: 'absolute', left: x, top: y, transform: `translate(${align === 'center' ? '-50%' : '0'}, calc(-50% + ${(1 - o) * 10}px)) scale(${sc})`, transformOrigin: align === 'center' ? 'center' : 'left center', opacity: o, whiteSpace: 'nowrap', lineHeight: 1.15, ...(bg && { background: bg, borderRadius: 14, padding: '4px 14px' }) }}>
      <Tex tex={tex} size={size} color={color} />
    </div>
  );
};

export const Chip: React.FC<{ x: number; y: number; a: number; b?: number; color: string; size?: number; children: React.ReactNode }> = ({ x, y, a, b, color, size = 44, children }) => {
  const f = useCurrentFrame();
  const o = win(f, a, b);
  if (o <= 0) return null;
  return <div style={{ position: 'absolute', left: x, top: y, transform: `translateY(calc(-50% + ${(1 - o) * 12}px))`, opacity: o, background: color, color: '#fff', borderRadius: 999, padding: '8px 28px', fontSize: size, fontWeight: 900, whiteSpace: 'nowrap' }}>{children}</div>;
};

export const Card: React.FC<{ x: number; y: number; w: number; h: number; a: number; b?: number; border?: string; children?: React.ReactNode }> = ({ x, y, w, h, a, b, border = C.line, children }) => {
  const f = useCurrentFrame();
  const o = win(f, a, b);
  if (o <= 0) return null;
  return <div style={{ position: 'absolute', left: x, top: y, width: w, height: h, background: C.card, borderRadius: 24, border: `4px solid ${border}`, boxShadow: '0 6px 24px rgba(30,40,80,0.07)', opacity: o, transform: `translateY(${(1 - o) * 16}px)` }}>{children}</div>;
};

// ---------- MAIN figure base: triangle, vertex letters, side labels, circle, O ----------
const SIDE_LBL: { t: string; p: V }[] = [
  { t: '13', p: [MF_AB[0] - 56, MF_AB[1] - 24] },
  { t: '14', p: [MF_BC[0], MF_BC[1] + 62] },
  { t: '15', p: [MF_CA[0] + 52, MF_CA[1] - 38] },
];
export const SIDE_STARTS = (a: number, gap = 0): number[] => [a, a + gap, a + 2 * gap];

export const Main: React.FC<{
  map?: number; letters?: number; sides?: number[]; sidesEnd?: number; circle?: number; circleOp?: number; o?: number; oEnd?: number; tower?: number; tri?: number;
}> = ({ map = 0, letters = 0, sides = [NEVER, NEVER, NEVER], sidesEnd, circle = NEVER, circleOp = 1, o = NEVER, oEnd, tower = NEVER, tri = 1 }) => {
  const f = useCurrentFrame();
  const vs: [V, string, V][] = [[MA, 'A', [MA[0] - 34, MA[1] - 24]], [MB, 'B', [MB[0] - 38, MB[1] + 8]], [MC, 'C', [MC[0] + 40, MC[1] + 8]]];
  return (
    <>
      <Svg>
        <Ring c={MO} r={MR} a={circle} color={C.primary} w={6} op={circleOp} />
        <polygon points={pts(MA, MB, MC)} fill="none" stroke={map > 0.01 ? '#aab1c0' : C.ink} strokeWidth={5 + 9 * map} strokeLinejoin="round" opacity={tri} />
        {vs.map(([p], i) => (
          <g key={i}>
            <circle cx={p[0]} cy={p[1]} r={9} fill={C.ink} opacity={tri * (1 - map)} />
            <circle cx={p[0]} cy={p[1]} r={18 * map} fill={C.amber} stroke="#fff" strokeWidth={4 * map} />
          </g>
        ))}
        {tower < NEVER && (() => {
          const s = pop(f, tower);
          const [x, y] = MO;
          return <g transform={`translate(${x} ${y}) scale(${s * 1.5})`} opacity={1 - ease(f, o - 6, 10) * (o < NEVER ? 1 : 0)}>
            <polygon points="-17,24 17,24 0,-26" fill={C.primary} stroke="#fff" strokeWidth={3} />
            <line x1={-9} y1={8} x2={9} y2={8} stroke="#fff" strokeWidth={4} />
            <circle cx={0} cy={-32} r={8} fill={C.primary} />
          </g>;
        })()}
        <Dot p={MO} a={o} b={oEnd} color={C.primary} r={12} />
      </Svg>
      {vs.map(([, t, lp]) => <Lbl key={t} x={lp[0]} y={lp[1]} a={letters} b={undefined} size={52}>{t}</Lbl>)}
      {SIDE_LBL.map((s, i) => <Lbl key={s.t} x={s.p[0]} y={s.p[1]} a={sides[i]} b={sidesEnd} size={56} color={C.ink}>{s.t}</Lbl>)}
    </>
  );
};

/** The MAIN foot paths with proper right-angle marks (along the side towards the second end point). */
export const RAmarks: React.FC<{ a: number[]; b?: number }> = ({ a, b }) => (
  <Svg>
    <RA p={MF_AB} q={MO} r={MA} a={a[0]} b={b} color={C.violet} />
    <RA p={MF_BC} q={MO} r={MC} a={a[1]} b={b} color={C.violet} />
    <RA p={MF_CA} q={MO} r={MA} a={a[2]} b={b} color={C.violet} />
  </Svg>
);

export const MainPathsDashed: React.FC<{ a: number[]; b?: number; op?: number; w?: number }> = ({ a, b, op = 1, w = 9 }) => (
  <Svg>
    <Seg p={MO} q={MF_AB} a={a[0]} b={b} color={C.violet} w={w} dash="2 15" op={op} />
    <Seg p={MO} q={MF_BC} a={a[1]} b={b} color={C.violet} w={w} dash="2 15" op={op} />
    <Seg p={MO} q={MF_CA} a={a[2]} b={b} color={C.violet} w={w} dash="2 15" op={op} />
  </Svg>
);

/** A right triangle (from `h`) turning about `a` by `deg` (counter-clockwise on screen) and growing by k onto the target. */
export const TurnTri: React.FC<{ pa: V; ph: V; pb: V; start: number; end: number; deg: number; k: number; color?: string; showRA?: boolean; showArc?: boolean; ghost?: number }> = ({ pa, ph, pb, start, end, deg, k, color = C.blue, showRA = true, showArc = true }) => {
  const f = useCurrentFrame();
  const t = keys(f, [[start, 0], [end, 1]]);
  const s = 1 + (k - 1) * t;
  return (
    <g transform={`translate(${pa[0]} ${pa[1]}) rotate(${-deg * t}) scale(${s}) translate(${-pa[0]} ${-pa[1]})`}>
      <polygon points={pts(pa, ph, pb)} fill={`${color}33`} stroke={color} strokeWidth={6 / s} strokeLinejoin="round" />
      {showRA && <polyline points={pts(add(ph, unit(ph, pa), 22 / s), add(add(ph, unit(ph, pa), 22 / s), unit(ph, pb), 22 / s), add(ph, unit(ph, pb), 22 / s))} fill="none" stroke={color} strokeWidth={5 / s} />}
      {showArc && <Arc p={pb} q={pa} r={ph} a={0} rad={40 / s} color={C.amber} w={6 / s} />}
    </g>
  );
};

/** Row of five answer choices in one column; `start(i)` is each one's frame. `dim` greys them (no highlight in this video). */
export const CHOICE_TEX = ['65/8', '97/8', '129/8', '97/4', '195/8'];
export const ChoiceCol: React.FC<{ x: number; y: number; start: (i: number) => number; pitch?: number }> = ({ x, y, start, pitch = 88 }) => {
  const f = useCurrentFrame();
  return (
    <>
      {CHOICE_TEX.map((t, i) => {
        const p = ease(f, start(i), 12);
        return (
          <div key={i} style={{ position: 'absolute', left: x, top: y + i * pitch, opacity: p, transform: `translateY(${(1 - p) * 20}px)`, background: C.card, borderRadius: 18, padding: '4px 30px', display: 'flex', alignItems: 'center', gap: 20, height: 76, minWidth: 280, boxShadow: '0 4px 14px rgba(30,40,80,0.07)' }}>
            <span style={{ color: C.muted, fontSize: 40, fontWeight: 800 }}>{'ABCDE'[i]}</span>
            <Tex tex={t} size={50} />
          </div>
        );
      })}
    </>
  );
};

export const QuestionCard: React.FC<{ a?: number; text: string }> = ({ a = 0, text }) => (
  <Card x={780} y={110} w={1080} h={216} a={a} border={C.line}>
    <div style={{ padding: '22px 34px', fontSize: 44, fontWeight: 700, lineHeight: 1.3 }}>{text}</div>
  </Card>
);
