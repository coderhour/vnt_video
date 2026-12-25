import { staticFile, useCurrentFrame } from 'remotion';
import { ease, fadeUp, range } from '../../lib/anim';
import { Stage } from '../../lib/grid';
import { Tex } from '../../lib/Tex';
import { C } from '../../lib/theme';

export const SLUG = '2026-12-25-two-roots-tug-of-war';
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


// ---------------------------------------------------------------- the maths (same formula as verify.py)
export const F = (x: number) => 2 * Math.sqrt(Math.max(0, x - 1)) + 3 * Math.sqrt(Math.max(0, 9 - x));
export const GX = (x: number) => 140 + 90 * (x - 1);
export const GY = (v: number) => 790 - 55 * v;
/** x in [5, 9] where f = n (f falls on [5, 9]). */
export const solveX = (n: number) => {
  let a = 5, b = 9;
  for (let i = 0; i < 60; i++) {
    const m = (a + b) / 2;
    if (F(m) > n) a = m; else b = m;
  }
  return (a + b) / 2;
};
export const FT = `${col(U, '2\\sqrt{x-1}')}+${col(V, '3\\sqrt{9-x}')}`;
export const FTX = '2\\sqrt{x-1}+3\\sqrt{9-x}';
export const CHOICES = ['2', '3', '4', '5', '6'];

const curvePath = (xa: number, xb: number) => {
  const N = 150;
  return range(N + 1).map((i) => {
    const x = xa + ((xb - xa) * (1 - Math.cos((Math.PI * i) / N))) / 2;
    return `${i ? 'L' : 'M'}${GX(x).toFixed(1)} ${GY(F(x)).toFixed(1)}`;
  }).join(' ');
};

/** The graph of f: G(x, f) = (140 + 90(x-1), 790 - 55 f). All parts opt-in. */
export const Graph: React.FC<{
  axes?: number; curves?: [number, number][]; curveOp?: number; rider?: number | null;
  lit?: Record<number, number>; hits?: Record<number, number>; dots?: Record<number, number>;
  q?: Record<number, number>; cross?: Record<number, number>; band?: [number, number, number] | null;
  glow?: number; red?: Record<number, number>;
}> = ({ axes = 1, curves = [], curveOp = 1, rider = null, lit = {}, hits = {}, dots = {}, q = {}, cross = {}, band = null, glow = 0, red = {} }) => (
  <g>
    {band && band[2] > 0 && <rect x={140} y={GY(band[1])} width={720} height={GY(band[0]) - GY(band[1])} fill={C.blue} opacity={0.16 * band[2]} />}
    <g opacity={axes}>
      {range(11).map((i) => <line key={i} x1={140} y1={GY(i + 1)} x2={860} y2={GY(i + 1)} stroke={C.line} strokeWidth={3} />)}
      <g stroke={C.ink} strokeWidth={7} fill="none" strokeLinecap="round" strokeLinejoin="round">
        <path d="M140 790 H885 M868 776 L885 790 L868 804" />
        <path d="M140 790 V160 M126 177 L140 160 L154 177" />
      </g>
      <g fontSize={46} fontWeight={900} fill={C.ink} textAnchor="middle">
        <text x={140} y={842}>1</text>
        <text x={860} y={842}>9</text>
        <text x={905} y={805} fill={C.muted}>x</text>
        <text x={190} y={165} fill={K} textAnchor="start">f</text>
      </g>
    </g>
    {range(11).map((i) => {
      const n = i + 1;
      const l = lit[n] ?? 0, qq = q[n] ?? 0, cc = cross[n] ?? 0, rr = red[n] ?? 0;
      return (
        <g key={n}>
          {l > 0 && <line x1={140} y1={GY(n)} x2={860} y2={GY(n)} stroke={K} strokeWidth={8} opacity={l} />}
          {rr > 0 && <line x1={140} y1={GY(n)} x2={860} y2={GY(n)} stroke={C.red} strokeWidth={8} opacity={rr} />}
          {qq > 0 && <line x1={140} y1={GY(n)} x2={860} y2={GY(n)} stroke={C.violet} strokeWidth={6} strokeDasharray="14 12" opacity={qq} />}
          {(l > 0 || qq > 0 || cc > 0 || rr > 0) && <text x={124} y={GY(n) + 16} fontSize={46} fontWeight={900} textAnchor="end" fill={rr > 0 || cc > 0 ? C.red : l > 0 ? K : C.violet} opacity={Math.max(l, qq, cc, rr)}>{n}</text>}
          {qq > 0 && <text x={890} y={GY(n) + 24} fontSize={64} fontWeight={900} fill={C.violet} opacity={qq}>?</text>}
          {cc > 0 && (
            <g opacity={cc} transform={`translate(895 ${GY(n)}) scale(${0.6 + 0.4 * cc})`} stroke={C.red} strokeWidth={11} strokeLinecap="round">
              <path d="M-22 -22 L22 22 M22 -22 L-22 22" />
            </g>
          )}
        </g>
      );
    })}
    <g opacity={curveOp}>
      {curves.filter(([a, b]) => b - a > 0.001).map(([a, b], i) => <path key={i} d={curvePath(a, b)} stroke={C.ink} strokeWidth={9} fill="none" strokeLinecap="round" />)}
    </g>
    {Object.entries(hits).map(([n, o]) => o > 0 && <circle key={n} cx={GX(solveX(+n))} cy={GY(+n)} r={15} fill={K} stroke="#fff" strokeWidth={4} opacity={o} />)}
    {Object.entries(dots).map(([x, o]) => o > 0 && <circle key={x} cx={GX(+x)} cy={GY(F(+x))} r={17} fill={C.ink} stroke="#fff" strokeWidth={5} opacity={o} />)}
    {rider !== null && <circle cx={GX(rider)} cy={GY(F(rider))} r={20} fill={C.blue} stroke="#fff" strokeWidth={5} />}
    {glow > 0 && <circle cx={GX(45 / 13)} cy={GY(Math.sqrt(104))} r={20 + 22 * glow} fill="none" stroke={K} strokeWidth={9} opacity={glow} />}
  </g>
);

/** Slider for x from 1 to 9: track, ticks, knob (x or null), "?" marks (opacity). */
export const Slider: React.FC<{ left?: number; width?: number; y?: number; knob?: number | null; q?: number; fs?: number; tag?: boolean }> = ({ left = 360, width = 1200, y = 700, knob = null, q = 0, fs = 46 }) => {
  const P = (x: number) => left + ((x - 1) / 8) * width;
  return (
    <g>
      <line x1={P(1)} y1={y} x2={P(9)} y2={y} stroke={C.ink} strokeWidth={12} strokeLinecap="round" />
      {range(9).map((i) => (
        <g key={i}>
          <line x1={P(i + 1)} y1={y - 16} x2={P(i + 1)} y2={y + 16} stroke={C.ink} strokeWidth={6} />
          <text x={P(i + 1)} y={y + fs + 20} textAnchor="middle" fontSize={fs} fontWeight={900} fill={C.ink}>{i + 1}</text>
        </g>
      ))}
      {knob !== null && <circle cx={P(knob)} cy={y} r={30} fill={K} stroke="#fff" strokeWidth={7} />}
      {q > 0 && [P(1), P(5), P(9)].map((x, i) => <text key={i} x={x} y={y - 60} textAnchor="middle" fontSize={120 * (0.7 + 0.3 * q)} fontWeight={900} fill={C.red} opacity={q}>?</text>)}
    </g>
  );
};

/** Formula f(x) with the two terms in colour and an arrow under each (up = grows, down = shrinks). */
export const FormulaArrows: React.FC<{ x: number; y: number; size?: number; a1?: number; a2?: number }> = ({ x, y, size = 110, a1 = 0, a2 = 0 }) => (
  <div style={{ position: 'absolute', left: x, top: y, width: 1400, display: 'flex', justifyContent: 'center', alignItems: 'flex-start', gap: 30 }}>
    <div style={{ textAlign: 'center' }}>
      <Tex tex={col(U, '2\\sqrt{x-1}')} size={size} />
      <div style={{ opacity: a1, height: 150, transform: `translateY(${(1 - a1) * 10}px)` }}>
        <svg width={480} height={150}><path d="M150 130 V30 M110 70 L150 28 L190 70" stroke={U} strokeWidth={14} fill="none" strokeLinecap="round" strokeLinejoin="round" /><text x={215} y={100} fontSize={52} fontWeight={900} fill={U}>grows</text></svg>
      </div>
    </div>
    <div style={{ paddingTop: 0 }}><Tex tex="+" size={size} /></div>
    <div style={{ textAlign: 'center' }}>
      <Tex tex={col(V, '3\\sqrt{9-x}')} size={size} />
      <div style={{ opacity: a2, height: 150, transform: `translateY(${(1 - a2) * 10}px)` }}>
        <svg width={480} height={150}><path d="M150 20 V120 M110 80 L150 122 L190 80" stroke={V} strokeWidth={14} fill="none" strokeLinecap="round" strokeLinejoin="round" /><text x={215} y={90} fontSize={52} fontWeight={900} fill={V}>shrinks</text></svg>
      </div>
    </div>
  </div>
);

/** The five choices. */
export const Choices5: React.FC<{ x: number; y: number; size?: number; w?: number; gap?: number; show: (i: number) => number; light: (i: number) => number }> = ({ x, y, size = 64, w = 1700, gap = 22, show, light }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, display: 'flex', flexWrap: 'wrap', gap }}>
      {CHOICES.map((c, i) => {
        const o = ease(f, show(i), 12);
        const lit = ease(f, light(i), 8);
        const cc = C.violet;
        return (
          <div key={i} style={{ opacity: (0.45 + 0.55 * lit) * o, transform: `scale(${1 + 0.05 * lit})`, background: '#fff', border: `5px solid ${lit > 0 ? cc : C.line}`, borderRadius: 20, padding: '8px 26px', display: 'flex', alignItems: 'center', gap: 14, boxShadow: '0 4px 14px rgba(30,40,80,0.07)' }}>
            <span style={{ color: lit > 0 ? cc : C.muted, fontSize: 44, fontWeight: 900 }}>{'ABCDE'[i]}</span>
            <Tex tex={c} size={size} />
          </div>
        );
      })}
    </div>
  );
};

const Hl: React.FC<{ t: number; children: React.ReactNode }> = ({ t, children }) => (
  <span style={{ display: 'inline-block', position: 'relative' }}>
    {children}
    <span style={{ position: 'absolute', left: 0, bottom: 2, height: 10, width: `${t * 100}%`, borderRadius: 5, background: C.amber, opacity: 0.85 }} />
  </span>
);

/** Question card: full question from frame 0; sweeps under "integers" and the range; term colours from frames t1, t2. */
export const QCard: React.FC<{ x: number; y: number; w: number; size?: number; sw1?: number; sw2?: number; t1?: number; t2?: number }> = ({ x, y, w, size = 52, sw1 = NEVER, sw2 = NEVER, t1 = NEVER, t2 = NEVER }) => {
  const f = useCurrentFrame();
  const c1 = f >= t1 ? U : C.ink, c2 = f >= t2 ? V : C.ink;
  const tex = `f(x)=${col(c1, '2\\sqrt{x-1}')}+${col(c2, '3\\sqrt{9-x}')}`;
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, boxSizing: 'border-box', background: C.card, borderRadius: 28, padding: '20px 40px', fontSize: size, fontWeight: 700, lineHeight: 1.45, boxShadow: '0 6px 24px rgba(30,40,80,0.08)' }}>
      <div>How many <Hl t={ease(f, sw1, 24)}>integers</Hl> are values of</div>
      <div style={{ textAlign: 'center', margin: '6px 0' }}><Tex tex={tex} size={size + 28} /></div>
      <div>for <Hl t={ease(f, sw2, 24)}>x from 1 to 9</Hl>?</div>
    </div>
  );
};

// ---------------------------------------------------------------- circle picture, P(u, v) = (160 + 170u, 790 - 170v)
export const PU = (u: number) => 160 + 170 * u;
export const PV = (v: number) => 790 - 170 * v;
const R8 = Math.sqrt(8);
export const Circle: React.FC<{
  axes?: number; full?: number; fullOp?: number; quarter?: number; dot?: number | null; c?: number | null;
  ends?: number; radius?: number; touch?: number; tri?: number; faint?: number; glow?: number;
}> = ({ axes = 1, full = 0, fullOp = 1, quarter = 0, dot = null, c = null, ends = 0, radius = 0, touch = 0, tri = 0, faint = 0, glow = 0 }) => {
  const tx = PU((c ?? 0) / 13 * 2), ty = PV((c ?? 0) / 13 * 3);
  const A: [number, number] = [PU((c ?? 0) / 2), PV(0)], B: [number, number] = [PU(0), PV((c ?? 0) / 3)];
  const s = 30;
  const a: [number, number] = [-0.5547 * s, 0.8321 * s]; // towards the center (screen)
  const b: [number, number] = [-0.8321 * s, -0.5547 * s]; // along the line, up and left
  const th = (dot ?? 0) * Math.PI / 180;
  return (
    <g>
      <clipPath id="circClip"><rect x={0} y={120} width={1090} height={740} /></clipPath>
      <g opacity={axes} stroke={C.ink} strokeWidth={7} fill="none" strokeLinecap="round" strokeLinejoin="round">
        <path d={`M160 790 H${PU(5.3)} M${PU(5.3) - 18} 776 L${PU(5.3)} 790 L${PU(5.3) - 18} 804`} />
        <path d={`M160 790 V${PV(3.6)} M146 ${PV(3.6) + 18} L160 ${PV(3.6)} L174 ${PV(3.6) + 18}`} />
        <text x={PU(5.3) + 12} y={780} fontSize={54} fontWeight={900} fill={U} stroke="none">u</text>
        <text x={200} y={PV(3.6) + 24} fontSize={54} fontWeight={900} fill={V} stroke="none">v</text>
      </g>
      {full > 0 && <circle cx={160} cy={790} r={170 * R8} clipPath="url(#circClip)" fill="none" stroke={C.violet} strokeWidth={7} pathLength={1} strokeDasharray={1} strokeDashoffset={1 - full} opacity={fullOp} />}
      {quarter > 0 && <path d={`M${PU(R8)} 790 A${170 * R8} ${170 * R8} 0 0 0 160 ${PV(R8)}`} fill="none" stroke={C.ink} strokeWidth={10} strokeLinecap="round" opacity={quarter} />}
      {radius > 0 && (
        <g opacity={radius}>
          <line x1={160} y1={790} x2={160 + 170 * R8 * Math.cos(0.52)} y2={790 - 170 * R8 * Math.sin(0.52)} stroke={K} strokeWidth={6} strokeDasharray="4 12" strokeLinecap="round" />
          <text x={160 + 170 * R8 * 0.5 * Math.cos(0.52) - 120} y={790 - 170 * R8 * 0.5 * Math.sin(0.52) - 6} fontSize={52} fontWeight={900} fill={K}>{'√8'}</text>
        </g>
      )}
      {tri > 0 && <path d={`M160 790 L${A[0]} ${A[1]} L${B[0]} ${B[1]} Z`} fill={K} opacity={0.14 * tri} />}
      {faint > 0 && [6, 7, 8, 9, 10].map((k) => <line key={k} x1={PU(k / 2)} y1={790} x2={160} y2={PV(k / 3)} stroke={K} strokeWidth={5} opacity={0.4 * faint} />)}
      {c !== null && <line x1={PU(c / 2)} y1={790} x2={160} y2={PV(c / 3)} stroke={K} strokeWidth={10} strokeLinecap="round" />}
      {touch > 0 && (
        <g opacity={touch}>
          <line x1={160} y1={790} x2={tx} y2={ty} stroke={K} strokeWidth={7} />
          <path d={`M${tx + a[0]} ${ty + a[1]} L${tx + a[0] + b[0]} ${ty + a[1] + b[1]} L${tx + b[0]} ${ty + b[1]}`} fill="none" stroke={C.ink} strokeWidth={5} />
          <circle cx={tx} cy={ty} r={14} fill={K} stroke="#fff" strokeWidth={4} />
          <text x={tx - 90} y={ty + 170} fontSize={52} fontWeight={900} fill={K}>{'√8'}</text>
        </g>
      )}
      {tri > 0 && <path d="M160 760 H190 V790" fill="none" stroke={C.ink} strokeWidth={5} opacity={tri} />}
      {ends > 0 && (
        <g opacity={ends} fontSize={48} fontWeight={900} fill={C.ink}>
          <circle cx={160} cy={PV(R8)} r={15} fill={C.ink} />
          <circle cx={PU(R8)} cy={790} r={15} fill={C.ink} />
          <text x={200} y={PV(R8) - 14}>x = 1</text>
          <text x={PU(R8) + 24} y={735}>x = 9</text>
        </g>
      )}
      {dot !== null && <circle cx={160 + 170 * R8 * Math.cos(th)} cy={790 - 170 * R8 * Math.sin(th)} r={20} fill={C.blue} stroke="#fff" strokeWidth={5} />}
      {glow > 0 && <circle cx={PU(R8)} cy={790} r={22 + 20 * glow} fill="none" stroke={K} strokeWidth={9} opacity={glow} />}
    </g>
  );
};

/** 2u+3v over 3u-2v: each glyph in its own slot, arrows swap the 2 and the 3. */
export const SwapRows: React.FC<{ x: number; y: number; y2: number; start: number; arrows: number }> = ({ x, y, y2, start, arrows }) => {
  const f = useCurrentFrame();
  const o = win(f, start);
  if (o <= 0) return null;
  const g1 = ['2', 'u', '+', '3', 'v'], g2 = ['3', 'u', '-', '2', 'v'];
  const colr = (g: string) => (g === 'u' ? U : g === 'v' ? V : C.ink);
  const W = 64;
  const row = (gs: string[], yy: number, hi: number[]) => gs.map((g, j) => (
    <div key={j} style={{ position: 'absolute', left: x + j * W, top: yy, width: W, textAlign: 'center' }}>
      <Tex tex={g} size={72} color={hi.includes(j) ? K : colr(g)} />
    </div>
  ));
  const a = ease(f, arrows, 14);
  return (
    <div style={{ opacity: o }}>
      {row(g1, y, [0, 3])}
      {row(g2, y2, [0, 3])}
      <svg style={{ position: 'absolute', left: 0, top: 0, overflow: 'visible' }} width={1} height={1}>
        {a > 0 && (
          <g stroke={K} strokeWidth={7} fill="none" strokeLinecap="round" strokeLinejoin="round" opacity={a}>
            {[[0, 3], [3, 0]].map(([a0, b0], i) => {
              const x1 = x + a0 * W + W / 2, y1 = y + 95, x2 = x + b0 * W + W / 2, y2e = y2 - 12;
              const ang = Math.atan2(y2e - y1, x2 - x1), h = 26;
              const p = (da: number) => `${x2 - h * Math.cos(ang + da)} ${y2e - h * Math.sin(ang + da)}`;
              return <path key={i} d={`M${x1} ${y1} L${x2} ${y2e} M${p(0.5)} L${x2} ${y2e} L${p(-0.5)}`} />;
            })}
          </g>
        )}
      </svg>
    </div>
  );
};
