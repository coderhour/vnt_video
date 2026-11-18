import { Audio, Sequence, useCurrentFrame } from 'remotion';
import { ease, fadeUp, pop } from '../../lib/anim';
import { Tex } from '../../lib/Tex';
import { C } from '../../lib/theme';
import { AMB, B, BLU, Cc, MAG, R, S, SLT, TICK, VIO, TokRow, type Tok } from './parts';

export const F = (f: number, a: number, d = 12) => ease(f, a, d);

/** A maths row, optionally inside a coloured outline (sum = blue, product = magenta). Fades in at `start`, out at `out`. */
export const Eqb: React.FC<{ x: number; y: number; tex: string; start: number; out?: number; box?: string; label?: string; size?: number; color?: string; centre?: number; pop?: boolean; glow?: number }> = ({
  x, y, tex, start, out, box, label, size = 56, color = C.ink, centre, pop: popIn, glow = 0,
}) => {
  const f = useCurrentFrame();
  const s = fadeUp(f, start);
  const o = (s.opacity as number) * (out === undefined ? 1 : 1 - ease(f, out, 10));
  if (o <= 0) return null;
  const sc = popIn ? 0.9 + 0.1 * pop(f, start) + 0.06 * glow : 1 + 0.06 * glow;
  const inner = (
    <div style={{ position: 'relative', whiteSpace: 'nowrap', background: C.card, borderRadius: 24, padding: '10px 30px', border: `${box ? 6 : 0}px solid ${box ?? 'transparent'}`, boxShadow: glow > 0 && box ? `0 0 ${40 * glow}px ${box}` : '0 6px 22px rgba(30,40,80,0.08)' }}>
      {label && <div style={{ position: 'absolute', left: 22, top: -22, background: box, color: '#fff', borderRadius: 999, padding: '0 18px', fontSize: 30, fontWeight: 900, lineHeight: '40px' }}>{label}</div>}
      <Tex tex={tex} size={size} color={color} />
    </div>
  );
  if (centre !== undefined)
    return <div style={{ position: 'absolute', left: centre - 1000, width: 2000, top: y, display: 'flex', justifyContent: 'center', ...s, opacity: o, transform: `${s.transform} scale(${sc})` }}>{inner}</div>;
  return <div style={{ position: 'absolute', left: x, top: y, ...s, opacity: o, transform: `${s.transform} scale(${sc})`, transformOrigin: 'left center' }}>{inner}</div>;
};

/** Small pill label. */
export const Pillx: React.FC<{ x?: number; y: number; start: number; out?: number; color: string; size?: number; children: React.ReactNode; centre?: number }> = ({ x, y, start, out, color, size = 42, children, centre }) => {
  const f = useCurrentFrame();
  const p = pop(f, start);
  const o = Math.min(1, p * 2) * (out === undefined ? 1 : 1 - ease(f, out, 10));
  if (o <= 0) return null;
  const el = (
    <div style={{ background: color, color: '#fff', borderRadius: 999, padding: '8px 28px', fontSize: size, fontWeight: 900, whiteSpace: 'nowrap', opacity: o, transform: `scale(${0.8 + 0.2 * p})` }}>{children}</div>
  );
  if (centre !== undefined) return <div style={{ position: 'absolute', left: centre - 800, width: 1600, top: y, display: 'flex', justifyContent: 'center' }}>{el}</div>;
  return <div style={{ position: "absolute", left: x ?? 0, top: y }}>{el}</div>;
};

// ------------------------------------------------------------------------------------------------
// The formula card: rows 0-2. Everything is HTML so it works in the long video, the thumbnail and the short.
// ------------------------------------------------------------------------------------------------
export const ROW0 = (tex = 'x^2') => tex; // placeholder to keep the export list tidy
export const T_A = 'a x^2';
export const T_B = `+ ${B()}\\,x`;
export const T_C = `+ ${Cc()}`;
export const T_EQ0 = '= 0';
export const T_SUM_L = `${R()} + ${S()}`;
export const T_SUM_R = `= -\\dfrac{${B()}}{a}`;
export const T_PRO_L = `${R()}\\,${S()}`;
export const T_PRO_R = `= \\dfrac{${Cc()}}{a}`;

export const Card: React.FC<{
  x: number; y: number; s0?: number; s1?: number; s2?: number; gap1?: number; gap2?: number;
  t: { a?: number; b?: number; c?: number; eq?: number; sum?: number; sumR?: number; pro?: number; proR?: number; roots?: number };
  glow?: number; nobox?: boolean;
}> = ({ x, y, s0 = 60, s1 = 84, gap1 = 110, gap2 = 215, t, glow = 0 }) => {
  const f = useCurrentFrame();
  const sh = (a?: number) => (a === undefined ? 1 : F(f, a, 10));
  const toks0: Tok[] = [
    { tex: T_A, show: sh(t.a) },
    { tex: T_B, show: sh(t.b) },
    { tex: T_C, show: sh(t.c) },
    { tex: T_EQ0, show: sh(t.eq) },
    ...(t.roots === undefined ? [] : [{ tex: `\\text{roots: } ${R()},\\ ${S()}`, show: sh(t.roots) }]),
  ];
  const box = (col: string, top: number, label: string, l: Tok, r: Tok, a1?: number, a2?: number) => {
    const o = Math.min(sh(a1), 1);
    if (o <= 0) return null;
    return (
      <div style={{ position: 'absolute', left: x, top, border: `6px solid ${col}`, borderRadius: 26, background: C.card, padding: '8px 26px 8px 26px', opacity: o, boxShadow: glow > 0 ? `0 0 ${46 * glow}px ${col}` : '0 6px 22px rgba(30,40,80,0.08)', transform: `scale(${1 + 0.04 * glow})`, transformOrigin: 'left center' }}>
        <div style={{ position: 'absolute', left: 24, top: -24, background: col, color: '#fff', borderRadius: 999, padding: '0 20px', fontSize: 32, fontWeight: 900, lineHeight: '42px' }}>{label}</div>
        <div style={{ display: 'flex', alignItems: 'center', whiteSpace: 'nowrap' }}>
          <span style={{ opacity: sh(a1) }}><Tex tex={l.tex} size={s1} /></span>
          <span style={{ opacity: sh(a2), marginLeft: 10 }}><Tex tex={r.tex} size={s1} /></span>
        </div>
      </div>
    );
  };
  return (
    <>
      <TokRow x={x} y={y} toks={toks0} size={s0} />
      {box(BLU, y + gap1, 'sum', { tex: T_SUM_L }, { tex: T_SUM_R }, t.sum, t.sumR)}
      {box(MAG, y + gap2, 'product', { tex: T_PRO_L }, { tex: T_PRO_R }, t.pro, t.proR)}
    </>
  );
};

// ------------------------------------------------------------------------------------------------
// The multiplication box: headers x, -r (left) and x, -s (top); cells fill on cue.
// ------------------------------------------------------------------------------------------------
const TINT = {
  xx: '#eef0f6',
  xs: 'rgba(245,159,10,0.20)',
  rx: 'rgba(123,97,255,0.18)',
  rs: 'linear-gradient(135deg, rgba(123,97,255,0.22) 50%, rgba(245,159,10,0.24) 50%)',
};
export const CELLS = [
  { tex: 'x^2', tint: TINT.xx },
  { tex: `-${S()}\\,x`, tint: TINT.xs },
  { tex: `-${R()}\\,x`, tint: TINT.rx },
  { tex: `+${R()}${S()}`, tint: TINT.rs },
];

export const BoxFig: React.FC<{
  x: number; y: number; cw?: number; ch?: number; hs?: number; cs?: number;
  hdr?: number; // frame the headers arrive (undefined = already there)
  hdrFrom?: number; // px offset the headers fly in from
  cells: (number | undefined)[]; // frame each of the 4 cells fills (undefined = never)
  merge?: number; // 0..1 glow of the two middle cells
  outline?: string;
  hideHdr?: boolean;
}> = ({ x, y, cw = 230, ch = 150, hs = 64, cs = 60, hdr, hdrFrom = 0, cells, merge = 0, outline = '#333', hideHdr }) => {
  const f = useCurrentFrame();
  const hp = hdr === undefined ? 1 : F(f, hdr, 22);
  const hdrStyle = (cx: number, cy: number, tex: string, dx: number, dy: number): React.CSSProperties => ({
    position: 'absolute', left: cx - 100, width: 200, top: cy - hs * 0.7, display: 'flex', justifyContent: 'center', opacity: hp, transform: `translate(${(1 - hp) * dx}px, ${(1 - hp) * dy}px)`,
  });
  return (
    <>
      {!hideHdr && (
        <>
          <div style={hdrStyle(x + cw / 2, y - hs * 0.9, '', hdrFrom, 0)}><Tex tex="x" size={hs} /></div>
          <div style={hdrStyle(x + cw * 1.5, y - hs * 0.9, '', hdrFrom, 0)}><Tex tex={`-${S()}`} size={hs} /></div>
          <div style={hdrStyle(x - 90, y + ch / 2 + hs * 0.35, '', hdrFrom, 0)}><Tex tex="x" size={hs} /></div>
          <div style={hdrStyle(x - 90, y + ch * 1.5 + hs * 0.35, '', hdrFrom, 0)}><Tex tex={`-${R()}`} size={hs} /></div>
        </>
      )}
      {CELLS.map((c, i) => {
        const cx = x + (i % 2) * cw;
        const cy = y + Math.floor(i / 2) * ch;
        const p = cells[i] === undefined ? 0 : F(f, cells[i]!, 14);
        const g = (i === 1 || i === 2) ? merge : 0;
        return (
          <div key={i} style={{ position: 'absolute', left: cx, top: cy, width: cw, height: ch, boxSizing: 'border-box', border: `3px solid ${outline}`, background: p > 0 ? c.tint : 'transparent', opacity: 1, display: 'flex', alignItems: 'center', justifyContent: 'center', boxShadow: g > 0 ? `0 0 ${36 * g}px 6px rgba(12,194,129,${0.7 * g})` : undefined, zIndex: g > 0 ? 2 : 1 }}>
            <div style={{ opacity: p, transform: `scale(${0.7 + 0.3 * p})` }}><Tex tex={c.tex} size={cs} /></div>
          </div>
        );
      })}
    </>
  );
};

// ------------------------------------------------------------------------------------------------
// Parabola graph (maths coords -> px)
// ------------------------------------------------------------------------------------------------
export const Parabola: React.FC<{
  ox: number; oy: number; kx: number; ky: number; // px of maths (0,0), px per unit
  fn: (x: number) => number; x0: number; x1: number; ymin: number; ymax: number;
  color?: string; w?: number; axis?: boolean; draw?: number;
}> = ({ ox, oy, kx, ky, fn, x0, x1, ymin, ymax, color = C.ink, w = 7, axis = true, draw = 1 }) => {
  const pts: string[] = [];
  const N = 160;
  for (let i = 0; i <= N; i++) {
    const x = x0 + ((x1 - x0) * i) / N;
    const y = Math.max(ymin - 1, Math.min(ymax + 1, fn(x)));
    pts.push(`${ox + x * kx},${oy - y * ky}`);
  }
  return (
    <svg style={{ position: 'absolute', left: 0, top: 0, width: 1920, height: 1080, overflow: 'visible' }}>
      <defs>
        <clipPath id={`pc-${ox}-${oy}`}><rect x={ox + x0 * kx} y={oy - ymax * ky} width={(x1 - x0) * kx} height={(ymax - ymin) * ky} /></clipPath>
      </defs>
      {axis && <line x1={ox + x0 * kx} x2={ox + x1 * kx} y1={oy} y2={oy} stroke={C.muted} strokeWidth={4} />}
      <g clipPath={`url(#pc-${ox}-${oy})`} opacity={draw}>
        <polyline points={pts.join(' ')} fill="none" stroke={color} strokeWidth={w} strokeLinejoin="round" strokeLinecap="round" />
      </g>
    </svg>
  );
};

export const Dotx: React.FC<{ x: number; y: number; color: string; start: number; r?: number }> = ({ x, y, color, start, r = 16 }) => {
  const f = useCurrentFrame();
  const p = pop(f, start);
  if (p <= 0) return null;
  return (
    <svg style={{ position: 'absolute', left: 0, top: 0, width: 1920, height: 1080, overflow: 'visible' }}>
      <circle cx={x} cy={y} r={r * Math.min(1.3, p)} fill={color} stroke="#fff" strokeWidth={4} />
    </svg>
  );
};

export const TexAt: React.FC<{ x: number; y: number; tex: string; start: number; out?: number; size?: number; color?: string }> = ({ x, y, tex, start, out, size = 56, color = C.ink }) => {
  const f = useCurrentFrame();
  const s = fadeUp(f, start);
  const o = (s.opacity as number) * (out === undefined ? 1 : 1 - ease(f, out, 10));
  if (o <= 0) return null;
  return (
    <div style={{ position: 'absolute', left: x - 300, width: 600, top: y - size * 0.7, display: 'flex', justifyContent: 'center', whiteSpace: 'nowrap', ...s, opacity: o }}>
      <Tex tex={tex} size={size} color={color} />
    </div>
  );
};

void [AMB, VIO, SLT];

/** Soft tick at frame `at` of the current scene. */
export const Tk: React.FC<{ at: number; v?: number }> = ({ at, v = 0.22 }) => (
  <Sequence from={Math.max(0, Math.round(at))} durationInFrames={20} layout="none">
    <Audio src={TICK} volume={v} />
  </Sequence>
);
