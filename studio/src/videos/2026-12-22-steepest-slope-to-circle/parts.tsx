import { staticFile, useCurrentFrame } from 'remotion';
import { ease, fadeUp, range } from '../../lib/anim';
import { Stage } from '../../lib/grid';
import { Tex } from '../../lib/Tex';
import { C } from '../../lib/theme';

export const SLUG = '2026-12-22-steepest-slope-to-circle';
export const CHIME = staticFile(`${SLUG}/sfx/fs-541985.mp3`); // Freesound CC0, see sfx/FREESOUND-CREDITS.md
export const TICK = staticFile(`${SLUG}/sfx/fs-668355.mp3`);
export const NEVER = 1e9;
export const Svg = Stage;
export const win = (f: number, a: number, b?: number) => ease(f, a, 8) * (b === undefined ? 1 : 1 - ease(f, b, 8));

// ---------------------------------------------------------------- figure maths (y up, one helper P)
export const P = (x: number, y: number): [number, number] => [260 + 88 * x, 790 - 88 * y];
export const XMAX = 6.2;
export const YMAX = 7.6;
export const exitX = (k: number) => Math.min(XMAX, YMAX / k);
export const K1 = (12 + 2 * Math.sqrt(21)) / 5; // steep tangent slope
export const K2 = (12 - 2 * Math.sqrt(21)) / 5; // shallow tangent slope
export const tangentPt = (k: number, cx = 3, cy = 4): [number, number] => {
  const t = (cx + cy * k) / (1 + k * k);
  return [t, k * t];
};
export const T1 = tangentPt(K1);
export const T2 = tangentPt(K2);
export const EP: [number, number] = [21 / 17, 84 / 17];
export const RED = C.red;
export const VIO = C.violet;
export const GRN = C.green;

export const Axes: React.FC<{ op?: number }> = ({ op = 1 }) => (
  <g opacity={op}>
    <line x1={P(-0.5, 0)[0]} y1={790} x2={P(XMAX, 0)[0]} y2={790} stroke="#9aa1b2" strokeWidth={4} />
    <line x1={260} y1={P(0, -0.5)[1]} x2={260} y2={P(0, YMAX)[1]} stroke="#9aa1b2" strokeWidth={4} />
    {range(6).map((i) => (
      <g key={'x' + i}>
        <line x1={P(i + 1, 0)[0]} y1={782} x2={P(i + 1, 0)[0]} y2={798} stroke="#9aa1b2" strokeWidth={3} />
        <text x={P(i + 1, 0)[0]} y={832} textAnchor="middle" fontSize={34} fontWeight={700} fill={C.muted}>{i + 1}</text>
      </g>
    ))}
    {range(7).map((j) => (
      <g key={'y' + j}>
        <line x1={252} y1={P(0, j + 1)[1]} x2={268} y2={P(0, j + 1)[1]} stroke="#9aa1b2" strokeWidth={3} />
        <text x={242} y={P(0, j + 1)[1] + 12} textAnchor="end" fontSize={34} fontWeight={700} fill={C.muted}>{j + 1}</text>
      </g>
    ))}
    <text x={P(XMAX, 0)[0] - 4} y={770} textAnchor="end" fontSize={38} fontWeight={800} fill={C.muted}>x</text>
    <text x={282} y={P(0, YMAX)[1] + 30} fontSize={38} fontWeight={800} fill={C.muted}>y</text>
    <text x={226} y={826} textAnchor="end" fontSize={34} fontWeight={800} fill={C.ink}>O</text>
  </g>
);

export const Circ: React.FC<{ cx?: number; cy?: number; op?: number; center?: boolean }> = ({ cx = 3, cy = 4, op = 1, center = true }) => {
  const [sx, sy] = P(cx, cy);
  return (
    <g opacity={op}>
      <circle cx={sx} cy={sy} r={176} fill="rgba(12,194,129,0.07)" stroke={C.primary} strokeWidth={8} />
      {center && <circle cx={sx} cy={sy} r={8} fill={C.muted} />}
    </g>
  );
};

/** Line from the origin with slope k, clipped to the plot box. Draws in from t0; fades to `ghost` opacity at t1. */
export const Ln: React.FC<{ k: number; t0: number; t1?: number; ghost?: number; color: string; w?: number; dash?: string; op?: number }> = ({ k, t0, t1 = NEVER, ghost = 0, color, w = 7, dash, op = 1 }) => {
  const f = useCurrentFrame();
  const p = ease(f, t0, 16);
  if (p <= 0) return null;
  const xe = exitX(k);
  const [x0, y0] = P(0, 0);
  const [x1, y1] = P(xe, k * xe);
  const o = op * (1 - (1 - ghost) * ease(f, t1, 10));
  return <line x1={x0} y1={y0} x2={x0 + (x1 - x0) * p} y2={y0 + (y1 - y0) * p} stroke={color} strokeWidth={w} strokeLinecap="round" strokeDasharray={dash} opacity={o} />;
};

/** Segment between two maths points. */
export const Sg: React.FC<{ a: [number, number]; b: [number, number]; t0: number; t1?: number; ghost?: number; color: string; w?: number; dash?: string; op?: number }> = ({ a, b, t0, t1 = NEVER, ghost = 0, color, w = 6, dash, op = 1 }) => {
  const f = useCurrentFrame();
  const p = ease(f, t0, 14);
  if (p <= 0) return null;
  const [x0, y0] = P(...a);
  const [x1, y1] = P(...b);
  const o = op * (1 - (1 - ghost) * ease(f, t1, 10));
  return <line x1={x0} y1={y0} x2={x0 + (x1 - x0) * p} y2={y0 + (y1 - y0) * p} stroke={color} strokeWidth={w} strokeLinecap="round" strokeDasharray={dash} opacity={o} />;
};

export const Dt: React.FC<{ x: number; y: number; t0: number; t1?: number; ghost?: number; color?: string; r?: number; ring?: boolean }> = ({ x, y, t0, t1 = NEVER, ghost = 0, color = C.ink, r = 10, ring }) => {
  const f = useCurrentFrame();
  const p = ease(f, t0, 10);
  if (p <= 0) return null;
  const [sx, sy] = P(x, y);
  const o = 1 - (1 - ghost) * ease(f, t1, 10);
  return (
    <g opacity={o}>
      {ring && <circle cx={sx} cy={sy} r={r + 12} fill="none" stroke={color} strokeWidth={5} opacity={0.55 * p} />}
      <circle cx={sx} cy={sy} r={r * p} fill={color} stroke="#fff" strokeWidth={3} />
    </g>
  );
};

/** Right-angle mark at `at`, with arms toward points a and b. */
export const RA: React.FC<{ at: [number, number]; a: [number, number]; b: [number, number]; t0: number; t1?: number; size?: number }> = ({ at, a, b, t0, t1 = NEVER, size = 26 }) => {
  const f = useCurrentFrame();
  const o = ease(f, t0, 10) * (1 - ease(f, t1, 10));
  if (o <= 0) return null;
  const s0 = P(...at);
  const sa = P(...a);
  const sb = P(...b);
  const n = (v: [number, number]): [number, number] => { const l = Math.hypot(v[0], v[1]); return [v[0] / l, v[1] / l]; };
  const ua = n([sa[0] - s0[0], sa[1] - s0[1]]);
  const ub = n([sb[0] - s0[0], sb[1] - s0[1]]);
  const p1 = [s0[0] + ua[0] * size, s0[1] + ua[1] * size];
  const p2 = [s0[0] + (ua[0] + ub[0]) * size, s0[1] + (ua[1] + ub[1]) * size];
  const p3 = [s0[0] + ub[0] * size, s0[1] + ub[1] * size];
  return <path d={`M ${p1[0]} ${p1[1]} L ${p2[0]} ${p2[1]} L ${p3[0]} ${p3[1]}`} fill="none" stroke={C.ink} strokeWidth={4} opacity={o} />;
};

/** Arc of the main circle between two angles (degrees, maths orientation). */
export const arcPath = (a0: number, a1: number, cx = 3, cy = 4) => {
  const [sx, sy] = P(cx, cy);
  const pts = range(25).map((i) => {
    const th = ((a0 + ((a1 - a0) * i) / 24) * Math.PI) / 180;
    return `${i ? 'L' : 'M'} ${sx + 176 * Math.cos(th)} ${sy - 176 * Math.sin(th)}`;
  });
  return pts.join(' ');
};

// ---------------------------------------------------------------- HTML helpers
export const Lb: React.FC<{ x: number; y: number; start: number; end?: number; color?: string; size?: number; bg?: boolean; align?: 'left' | 'right' | 'center'; children: React.ReactNode }> = ({ x, y, start, end, color = C.ink, size = 48, bg = true, align = 'left', children }) => {
  const f = useCurrentFrame();
  const o = win(f, start, end);
  if (o <= 0) return null;
  const tr = align === 'right' ? 'translateX(-100%)' : align === 'center' ? 'translateX(-50%)' : '';
  return (
    <div style={{ position: 'absolute', left: x, top: y, opacity: o, whiteSpace: 'nowrap', fontSize: size, fontWeight: 800, color, lineHeight: 1.1, background: bg ? 'rgba(246,247,251,0.88)' : undefined, borderRadius: 14, padding: bg ? '2px 10px' : 0, transform: `${tr} translateY(${(1 - o) * 10}px)` }}>
      {children}
    </div>
  );
};

/** Label next to a maths point (px offset from the point's screen position). */
export const LP: React.FC<{ at: [number, number]; dx: number; dy: number; start: number; end?: number; color?: string; size?: number; align?: 'left' | 'right' | 'center'; children: React.ReactNode }> = ({ at, dx, dy, start, end, color, size, align, children }) => {
  const [sx, sy] = P(...at);
  return <Lb x={sx + dx} y={sy + dy} start={start} end={end} color={color} size={size} align={align}>{children}</Lb>;
};

export const TexAt: React.FC<{ x?: number; y: number; start: number; end?: number; tex: string; size?: number; color?: string; w?: number; align?: 'left' | 'center'; ghost?: number; ghostAt?: number }> = ({ x = 900, y, start, end, tex, size = 56, color = C.ink, w = 980, align = 'left', ghost = 0, ghostAt = NEVER }) => {
  const f = useCurrentFrame();
  const o = win(f, start, end) * (1 - (1 - ghost) * ease(f, ghostAt, 10));
  if (o <= 0) return null;
  return (
    <div style={{ position: 'absolute', left: align === 'center' ? x - w / 2 : x, top: y, width: w, textAlign: align, opacity: o, transform: `translateY(${(1 - o) * 14}px)`, whiteSpace: 'nowrap' }}>
      <Tex tex={tex} size={size} color={color} />
    </div>
  );
};

export const Chip: React.FC<{ x: number; y: number; start: number; end?: number; color: string; size?: number; solid?: boolean; children: React.ReactNode }> = ({ x, y, start, end, color, size = 46, solid, children }) => {
  const f = useCurrentFrame();
  const o = win(f, start, end);
  if (o <= 0) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, opacity: o, transform: `translateY(${(1 - o) * 14}px)`, whiteSpace: 'nowrap', background: solid ? color : '#fff', color: solid ? '#fff' : color, border: `4px solid ${color}`, borderRadius: 999, padding: '4px 26px', fontSize: size, fontWeight: 900 }}>
      {children}
    </div>
  );
};

export const Card: React.FC<{ x: number; y: number; w: number; start: number; end?: number; border?: string; bg?: string; size?: number; children: React.ReactNode }> = ({ x, y, w, start, end, border, bg = '#fff', size = 46, children }) => {
  const f = useCurrentFrame();
  const o = win(f, start, end);
  if (o <= 0) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, boxSizing: 'border-box', background: bg, borderRadius: 28, padding: '16px 34px', fontSize: size, fontWeight: 800, lineHeight: 1.3, border: border ? `5px solid ${border}` : undefined, boxShadow: '0 6px 24px rgba(30,40,80,0.08)', opacity: o, transform: `translateY(${(1 - o) * 14}px)` }}>
      {children}
    </div>
  );
};

export const CH = ['\\dfrac{12-2\\sqrt{21}}{5}', '\\dfrac43', '2', '4', '\\dfrac{12+2\\sqrt{21}}{5}'];

/** The five choices in a 2-column grid. show(i) = frame i fades in; light(i) = frame it lights up. */
export const Choices5: React.FC<{ x: number; y: number; w?: number; size?: number; show: (i: number) => number; light?: (i: number) => number }> = ({ x, y, w = 980, size = 52, show, light = () => NEVER }) => {
  const f = useCurrentFrame();
  const cw = (w - 20) / 2;
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, display: 'flex', flexWrap: 'wrap', gap: 12 }}>
      {CH.map((c, i) => {
        const lit = ease(f, light(i), 8);
        return (
          <div key={i} style={{ ...fadeUp(f, show(i), 10), width: cw, boxSizing: 'border-box', minHeight: 96, background: '#fff', border: `5px solid ${lit > 0 ? C.violet : C.line}`, borderRadius: 20, padding: '4px 26px', display: 'flex', alignItems: 'center', gap: 16, boxShadow: '0 4px 14px rgba(30,40,80,0.07)' }}>
            <span style={{ color: C.muted, fontSize: 44, fontWeight: 900 }}>{'ABCDE'[i]}</span>
            <Tex tex={c} size={size} />
          </div>
        );
      })}
    </div>
  );
};
