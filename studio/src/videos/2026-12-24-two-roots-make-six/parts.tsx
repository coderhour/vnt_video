import { staticFile, useCurrentFrame } from 'remotion';
import { ease, fadeUp, range } from '../../lib/anim';
import { Stage } from '../../lib/grid';
import { Tex } from '../../lib/Tex';
import { C } from '../../lib/theme';

export const SLUG = '2026-12-24-two-roots-make-six';
export const CHIME = staticFile(`${SLUG}/sfx/fs-541985.mp3`); // Freesound CC0, see sfx/FREESOUND-CREDITS.md
export const TICK = staticFile(`${SLUG}/sfx/fs-668355.mp3`);
export const NEVER = 1e9;
export const Svg = Stage;
export const U = C.primary; // u = green
export const V = C.violet; // v = purple
export const K = C.amber; // k = orange
export const D = C.blue; // d = blue
export const win = (f: number, a: number, b?: number) => ease(f, a, 8) * (b === undefined ? 1 : 1 - ease(f, b, 8));
export const lerp = (a: number, b: number, t: number) => a + (b - a) * t;
/** Piecewise value over frames: pts = [frame, value][], smooth-eased between neighbours. */
export const kf = (f: number, pts: [number, number][]) => {
  if (f <= pts[0][0]) return pts[0][1];
  for (let i = 1; i < pts.length; i++) {
    if (f <= pts[i][0]) {
      const [a, va] = pts[i - 1], [b, vb] = pts[i];
      const t = (f - a) / Math.max(1, b - a);
      return va + (vb - va) * (t * t * (3 - 2 * t));
    }
  }
  return pts[pts.length - 1][1];
};
export const col = (c: string, t: string) => `\\textcolor{${c}}{${t}}`;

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

export const Mk: React.FC<{ x: number; y: number; ok: boolean; start: number; size?: number }> = ({ x, y, ok, start, size = 56 }) => {
  const f = useCurrentFrame();
  const s = ease(f, start, 10);
  if (s <= 0.01) return null;
  const col = ok ? C.green : C.red;
  return (
    <svg style={{ position: 'absolute', left: x, top: y, transform: `scale(${s})` }} width={size} height={size} viewBox="0 0 54 54">
      <circle cx={27} cy={27} r={27} fill={col} />
      {ok ? <path d="M15 28 L24 37 L40 19" stroke="#fff" strokeWidth={6} fill="none" strokeLinecap="round" strokeLinejoin="round" /> : <path d="M16 16 L38 38 M38 16 L16 38" stroke="#fff" strokeWidth={6} fill="none" strokeLinecap="round" />}
    </svg>
  );
};

export const Card: React.FC<{ x: number; y: number; w: number; start: number; end?: number; border?: string; bg?: string; size?: number; children: React.ReactNode }> = ({ x, y, w, start, end, border, bg = '#fff', size = 44, children }) => {
  const f = useCurrentFrame();
  const o = win(f, start, end);
  if (o <= 0) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, boxSizing: 'border-box', background: bg, borderRadius: 28, padding: '16px 34px', fontSize: size, fontWeight: 800, lineHeight: 1.3, border: border ? `5px solid ${border}` : undefined, boxShadow: '0 6px 24px rgba(30,40,80,0.08)', opacity: o, transform: `translateY(${(1 - o) * 14}px)` }}>
      {children}
    </div>
  );
};


export const EQ = '\\sqrt{x-1}+\\sqrt{k-x}=6';
export const EQC = `${col(U, '\\sqrt{x-1}')}+${col(V, '\\sqrt{k-x}')}=6`;
export const CHOICES = ['16', '17', '18', '19', '36'];

/** The five choices; each fades in at show(i) and lights up at light(i). `markC` = frame the green mark lands on C. */
export const Choices5: React.FC<{ x: number; y: number; size?: number; w?: number; gap?: number; show: (i: number) => number; light: (i: number) => number; markC?: number }> = ({ x, y, size = 64, w = 1700, gap = 22, show, light, markC = NEVER }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, display: 'flex', flexWrap: 'wrap', gap }}>
      {CHOICES.map((c, i) => {
        const o = ease(f, show(i), 12);
        const lit = ease(f, light(i), 8);
        const mk = i === 2 ? ease(f, markC, 10) : 0;
        const cc = mk > 0 ? C.green : C.violet;
        return (
          <div key={i} style={{ opacity: (0.45 + 0.55 * Math.max(lit, mk)) * o, transform: `scale(${1 + 0.05 * lit + 0.05 * mk})`, background: mk > 0 ? 'rgba(33,196,93,0.14)' : '#fff', border: `5px solid ${lit > 0 ? cc : C.line}`, borderRadius: 20, padding: '8px 26px', display: 'flex', alignItems: 'center', gap: 14, boxShadow: '0 4px 14px rgba(30,40,80,0.07)' }}>
            <span style={{ color: lit > 0 ? cc : C.muted, fontSize: 44, fontWeight: 900 }}>{'ABCDE'[i]}</span>
            <Tex tex={c} size={size} />
          </div>
        );
      })}
    </div>
  );
};

/** The question card: the sentence is up from frame 0; the equation shows at `eqT`. */
export const QCard: React.FC<{ x: number; y: number; w: number; size?: number; eqT?: number; sweepT?: number }> = ({ x, y, w, size = 52, eqT = 0, sweepT = NEVER }) => {
  const f = useCurrentFrame();
  const sw = ease(f, sweepT, 24);
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, boxSizing: 'border-box', background: C.card, borderRadius: 28, padding: '20px 40px', fontSize: size, fontWeight: 700, lineHeight: 1.45, boxShadow: '0 6px 24px rgba(30,40,80,0.08)' }}>
      <div>For how many <b>integers</b> <Tex tex="k" size={size + 6} /> does this equation have</div>
      <div>exactly two real solutions <Tex tex="x" size={size + 6} />?</div>
      <div style={{ textAlign: 'center', marginTop: 8, opacity: ease(f, eqT, 10), position: 'relative' }}>
        <span style={{ display: 'inline-block', position: 'relative' }}>
        <Tex tex={EQC} size={72} />
        <div style={{ position: 'absolute', left: 0, bottom: -2, width: `${sw * 100}%`, height: 10, borderRadius: 5, background: C.amber, opacity: 0.8 }} />
        </span>
      </div>
    </div>
  );
};

/** Garden: two square beds along a wall (s px per metre). Left side = total/2 + d, right = total/2 - d. */
export const Garden: React.FC<{ d: number; x0?: number; wallY?: number; s?: number; total?: number; o?: number; labL?: string; labR?: string; inL?: string; inR?: string; ghost?: number; dArrow?: number; fs?: number; wallText?: string }> = ({ d, x0 = 140, wallY = 730, s = 90, total = 6, o = 1, labL, labR, inL, inR, ghost = 0, dArrow = 0, fs = 56, wallText }) => {
  const u = total / 2 + d, v = total / 2 - d;
  const big = s >= 80;
  const bh = big ? 56 : Math.round(s * 0.5);
  const div = x0 + s * u;
  const ghostX = x0 + (s * total) / 2;
  const top = wallY - s * Math.max(u, v);
  return (
    <g opacity={o}>
      <rect x={x0} y={wallY} width={s * total} height={bh} rx={6} fill="#b8734c" />
      {big && <text x={x0 + (s * total) / 2} y={wallY + 44} textAnchor="middle" fontSize={48} fontWeight={900} fill="#fff">{wallText ?? `${total} m`}</text>}
      {u > 0.01 && <rect x={x0} y={wallY - s * u} width={s * u} height={s * u} fill={C.primarySoft} stroke={U} strokeWidth={big ? 6 : 4} />}
      {v > 0.01 && <rect x={div} y={wallY - s * v} width={s * v} height={s * v} fill={C.violetSoft} stroke={V} strokeWidth={big ? 6 : 4} />}
      {inL && u > 0.4 && <text x={x0 + (s * u) / 2} y={wallY - (s * u) / 2 + fs * 0.35} textAnchor="middle" fontSize={fs} fontWeight={900} fill={U}>{inL}</text>}
      {inR && v > 0.4 && <text x={div + (s * v) / 2} y={wallY - (s * v) / 2 + fs * 0.35} textAnchor="middle" fontSize={fs} fontWeight={900} fill={V}>{inR}</text>}
      {labL && <text x={x0 + (s * u) / 2} y={wallY + bh + 52} textAnchor="middle" fontSize={52} fontWeight={900} fill={U}>{labL}</text>}
      {labR && v > 0.3 && <text x={div + (s * v) / 2} y={wallY + bh + 52} textAnchor="middle" fontSize={52} fontWeight={900} fill={V}>{labR}</text>}
      {ghost > 0 && <line x1={ghostX} y1={top - 30} x2={ghostX} y2={wallY} stroke={C.muted} strokeWidth={4} strokeDasharray="12 10" opacity={ghost} />}
      {dArrow > 0 && Math.abs(d) > 0.05 && (() => {
        const ay = top - 30, a = Math.min(ghostX, div), b = Math.max(ghostX, div), h = 14;
        return (
          <g opacity={dArrow} stroke={D} strokeWidth={7} fill="none" strokeLinecap="round" strokeLinejoin="round">
            <path d={`M ${a + 3} ${ay} H ${b - 3}`} />
            <path d={`M ${a + h} ${ay - h} L ${a + 3} ${ay} L ${a + h} ${ay + h}`} />
            <path d={`M ${b - h} ${ay - h} L ${b - 3} ${ay} L ${b - h} ${ay + h}`} />
            <text x={(a + b) / 2} y={ay - 22} textAnchor="middle" fontSize={60} fontWeight={900} fill={D} stroke="none">d</text>
          </g>
        );
      })()}
    </g>
  );
};

/** Axes u (right) and v (up), the segment u + v = 6, and the quarter circle u² + v² = R2. */
export const LineCircle: React.FC<{ ox?: number; oy?: number; s?: number; R2?: number | null; axes?: number; line?: number; ext?: number; ends?: number; circ?: number; dots?: number; radius?: number; q?: boolean; fs?: number }> = ({ ox = 170, oy = 760, s = 90, R2 = null, axes = 1, line = 1, ext = 0, ends = 0, circ = 1, dots = 1, radius = 0, q = false, fs = 52 }) => {
  const P = (a: number, b: number): [number, number] => [ox + s * a, oy - s * b];
  const seg = (a: [number, number], b: [number, number], t: number, w: number, c: string, op = 1) => {
    if (t <= 0) return null;
    const [x1, y1] = P(...a), [x2, y2] = P(...b);
    return <line x1={x1} y1={y1} x2={x1 + (x2 - x1) * t} y2={y1 + (y2 - y1) * t} stroke={c} strokeWidth={w} strokeLinecap="round" opacity={op} />;
  };
  const cl = (t: number) => Math.max(0, Math.min(1, t));
  const aw = s >= 80 ? 8 : 5;
  const pts: [number, number][] = [];
  if (R2 !== null && R2 >= 18 - 1e-9 && R2 <= 36 + 1e-9) {
    const sd = Math.sqrt(Math.max(0, (R2 - 18) / 2));
    pts.push([3 + sd, 3 - sd]);
    if (sd > 1e-6) pts.push([3 - sd, 3 + sd]);
  }
  const r = R2 !== null ? Math.sqrt(R2) : 0;
  const [cx0, cy0] = P(r, 0);
  const [cx1, cy1] = P(0, r);
  const ang = 0.6;
  return (
    <g>
      <g opacity={axes} stroke={C.ink} strokeWidth={aw} fill="none" strokeLinecap="round" strokeLinejoin="round">
        <path d={`M ${ox} ${oy} H ${ox + 6.6 * s}`} />
        <path d={`M ${ox + 6.6 * s - 18} ${oy - 14} L ${ox + 6.6 * s} ${oy} L ${ox + 6.6 * s - 18} ${oy + 14}`} />
        <path d={`M ${ox} ${oy} V ${oy - 6.6 * s}`} />
        <path d={`M ${ox - 14} ${oy - 6.6 * s + 18} L ${ox} ${oy - 6.6 * s} L ${ox + 14} ${oy - 6.6 * s + 18}`} />
        <text x={ox + 6.6 * s + 14} y={oy + 18} fontSize={fs + 4} fontWeight={900} fill={U} stroke="none">u</text>
        <text x={ox + 40} y={oy - 6.6 * s + 20} fontSize={fs + 4} fontWeight={900} fill={V} stroke="none" textAnchor="start">v</text>
      </g>
      {seg([-0.8, 6.8], [0, 6], cl(line / 0.105), aw, C.muted, ext)}
      {seg([0, 6], [6, 0], cl((line - 0.105) / 0.79), aw + 3, C.ink)}
      {seg([6, 0], [6.8, -0.8], cl((line - 0.895) / 0.105), aw, C.muted, ext)}
      {ends > 0 && (
        <g opacity={ends} fontSize={fs - 4} fontWeight={800} fill={C.ink}>
          <circle cx={P(0, 6)[0]} cy={P(0, 6)[1]} r={s * 0.1} fill={C.ink} />
          <circle cx={P(6, 0)[0]} cy={P(6, 0)[1]} r={s * 0.1} fill={C.ink} />
          <text x={P(0, 6)[0] - 20} y={P(0, 6)[1] + 14} textAnchor="end">(0, 6)</text>
          <text x={P(6, 0)[0]} y={P(6, 0)[1] + fs + 20} textAnchor="middle">(6, 0)</text>
        </g>
      )}
      {R2 !== null && circ > 0 && (
        <path d={`M ${cx0} ${cy0} A ${s * r} ${s * r} 0 0 0 ${cx1} ${cy1}`} stroke={K} strokeWidth={aw + 2} fill="none" strokeLinecap="round" opacity={circ} />
      )}
      {radius > 0 && R2 !== null && <line x1={ox} y1={oy} x2={ox + s * r * Math.cos(ang)} y2={oy - s * r * Math.sin(ang)} stroke={K} strokeWidth={aw - 1} strokeDasharray="4 12" strokeLinecap="round" opacity={radius} />}
      {pts.map(([a, b], i) => <circle key={i} cx={P(a, b)[0]} cy={P(a, b)[1]} r={s * 0.14} fill={C.ink} stroke="#fff" strokeWidth={4} opacity={dots} />)}
      {q && (
        <g fontSize={s * 0.95} fontWeight={900} fill={C.red} textAnchor="middle">
          <text x={P(6, 0)[0] + s * 0.42} y={P(6, 0)[1] - s * 0.5}>?</text>
          <text x={P(0, 6)[0] + s * 2.0} y={P(0, 6)[1] - s * 0.4}>?</text>
        </g>
      )}
    </g>
  );
};
