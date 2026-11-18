import { useCurrentFrame } from 'remotion';
import { ease, fadeUp } from '../../lib/anim';
import { ZH_FONT } from '../../lib/fonts';
import type { Pt } from '../../lib/grid';
import { Tex } from '../../lib/Tex';
import { C } from '../../lib/theme';
import { AMB, type Map, VIO, kOf, view } from './parts';

// Figure P: the proof square. a = 7, b = 3, units, y up. Each piece carries its own unit-grid cells.
export const PM = view(190, 700, 64);
export const G1 = '#eef0f6';
export const G2 = '#e2e6f0';
export const BLUE_T = 'rgba(60,131,246,0.18)';
export const AMB_T = 'rgba(245,159,10,0.25)';
const INK = C.ink;

export type PS = {
  o?: number; // overall opacity
  tint?: number; // violet tint multiplier of the L/square (1 = 0.12)
  sq?: number; // outline of the whole 7x7 square
  l?: number; // outline of the L
  amb?: number; // corner K amber tint + outline
  ks?: number; // K slide 0..1
  ko?: number; // K opacity
  ghost?: number;
  cut?: number; // cut line + R1 fill/outline
  cut2?: number; // R2 fill/outline
  mv?: number[]; // R2 moves i..iv, each 0..1
  blue?: number; // R2 blue tint while moving
  green?: number; // final rectangle outline
  gridO?: number; // grid opacity multiplier
  count?: number; // grid lines go to 0.6
  rows?: number[]; // 4 row flashes of the final rectangle
};

export const fin: PS = { o: 1, tint: 1, sq: 0, l: 0, amb: 1, ks: 1, ko: 0, ghost: 0, cut: 1, cut2: 1, mv: [1, 1, 1, 1], blue: 0, green: 1, gridO: 1, count: 0, rows: [0, 0, 0, 0] };
export const lshape: PS = { o: 1, tint: 1, sq: 0, l: 1, amb: 1, ks: 1, ko: 0, ghost: 0, cut: 0, cut2: 0, mv: [0, 0, 0, 0], blue: 0, green: 0, gridO: 1, count: 0, rows: [0, 0, 0, 0] };
export const start: PS = { o: 1, tint: 1, sq: 1, l: 0, amb: 1, ks: 0, ko: 1, ghost: 0, cut: 0, cut2: 0, mv: [0, 0, 0, 0], blue: 0, green: 0, gridO: 1, count: 0, rows: [0, 0, 0, 0] };

const E = (t: number) => t; // moves are already eased by the caller

/** R2's pose after the moves: translation (maths units) and clockwise rotation (deg) about its (lifted) centre. */
export const r2pose = (mv: number[]) => ({ dx: 6.5 * mv[2], dy: 1.5 * mv[0] - 5 * mv[3], rot: 90 * mv[1] });
/** Maths point on R2 (rest position) -> maths point after the moves. */
export const r2pt = (p: Pt, mv: number[]): Pt => {
  const { dx, dy, rot } = r2pose(mv);
  const th = (rot * Math.PI) / 180;
  const [cx, cy] = [2, 5.5];
  const rx = p[0] - cx;
  const ry = p[1] - cy;
  return [cx + rx * Math.cos(th) + ry * Math.sin(th) + dx, cy - rx * Math.sin(th) + ry * Math.cos(th) + dy];
};

const rectPath = (m: Map, x0: number, y0: number, x1: number, y1: number) => {
  const a = m([x0, y1]);
  const b = m([x1, y0]);
  return { x: a[0], y: a[1], w: b[0] - a[0], h: b[1] - a[1] };
};

export const Grid: React.FC<{ m: Map; x0: number; y0: number; x1: number; y1: number; o: number; w?: number }> = ({ m, x0, y0, x1, y1, o, w = 1.5 }) => {
  if (o <= 0) return null;
  const xs = Array.from({ length: x1 - x0 + 1 }, (_, i) => x0 + i);
  const ys = Array.from({ length: y1 - y0 + 1 }, (_, i) => y0 + i);
  return (
    <g stroke={INK} strokeWidth={w} opacity={o}>
      {xs.map((x) => <line key={`x${x}`} x1={m([x, y0])[0]} y1={m([x, y0])[1]} x2={m([x, y1])[0]} y2={m([x, y1])[1]} />)}
      {ys.map((y) => <line key={`y${y}`} x1={m([x0, y])[0]} y1={m([x0, y])[1]} x2={m([x1, y])[0]} y2={m([x1, y])[1]} />)}
    </g>
  );
};

export const Rc: React.FC<{ m: Map; r: [number, number, number, number]; fill?: string; stroke?: string; sw?: number; o?: number; dash?: string; fo?: number }> = ({ m, r, fill = 'none', stroke = 'none', sw = 3, o = 1, dash, fo = 1 }) => {
  if (o <= 0) return null;
  const p = rectPath(m, ...r);
  return <rect x={p.x} y={p.y} width={p.w} height={p.h} fill={fill} fillOpacity={fo} stroke={stroke} strokeWidth={sw} strokeLinejoin="round" strokeDasharray={dash} opacity={o} />;
};

export const FigP: React.FC<{ m?: Map; s: PS; sw?: number }> = ({ m = PM, s, sw = 3 }) => {
  const k = kOf(m);
  const o = s.o ?? 1;
  const tint = s.tint ?? 1;
  const mv = s.mv ?? [0, 0, 0, 0];
  const cut = s.cut ?? 0;
  const cut2 = s.cut2 ?? 0;
  const amb = s.amb ?? 0;
  const ks = s.ks ?? 0;
  const ko = s.ko ?? 1;
  const blue = s.blue ?? 0;
  const gridO = s.gridO ?? 1;
  const go = (0.2 + 0.4 * (s.count ?? 0)) * gridO;
  const { dx, dy, rot } = r2pose(mv);
  const c2 = m([2, 5.5]);
  const lPts = [[0, 0], [7, 0], [7, 4], [4, 4], [4, 7], [0, 7]].map((p) => m(p as Pt).join(',')).join(' ');
  const rows = s.rows ?? [0, 0, 0, 0];
  const cl = m([0, 4]);
  const cr = m([4, 4]);
  return (
    <g opacity={o}>
      {/* violet tint of the square / L */}
      <Rc m={m} r={[0, 0, 7, 4]} fill={VIO} fo={0.12 * tint * (1 - cut)} />
      {/* R1 / R2 fills once cut */}
      <Rc m={m} r={[0, 0, 7, 4]} fill={G1} o={cut} />
      <Rc m={m} r={[0, 4, 4, 7]} fill={G1} o={0} />
      {/* R2 (moving piece) */}
      <g transform={`translate(${dx * k} ${-dy * k}) rotate(${rot} ${c2[0]} ${c2[1]})`}>
        <Rc m={m} r={[0, 4, 4, 7]} fill={G2} o={cut2} />
        <Rc m={m} r={[0, 4, 4, 7]} fill={VIO} fo={0.12 * tint * (1 - cut2)} o={1 - cut2 > 0 ? 1 : 0} />
        <Rc m={m} r={[0, 4, 4, 7]} fill={C.blue} fo={0.18} o={blue} />
        <Grid m={m} x0={0} y0={4} x1={4} y1={7} o={go} />
        <Rc m={m} r={[0, 4, 4, 7]} stroke={INK} sw={sw} o={cut2 * (1 - blue)} />
        <Rc m={m} r={[0, 4, 4, 7]} stroke={C.blue} sw={sw + 1} o={cut2 * blue} />
      </g>
      <Grid m={m} x0={0} y0={0} x1={7} y1={4} o={go} />
      {/* ghost of the hole */}
      <Rc m={m} r={[4, 4, 7, 7]} stroke="#9aa0ad" sw={3} dash="10 8" o={s.ghost ?? 0} />
      {/* corner K */}
      <g transform={`translate(${4.5 * ks * k} 0)`} opacity={ko}>
        <Rc m={m} r={[4, 4, 7, 7]} fill={VIO} fo={0.12 * tint * (1 - amb)} />
        <Rc m={m} r={[4, 4, 7, 7]} fill={AMB} fo={0.25} o={amb} />
        <Grid m={m} x0={4} y0={4} x1={7} y1={7} o={go} />
        <Rc m={m} r={[4, 4, 7, 7]} stroke={AMB} sw={sw + 1} o={amb} />
      </g>
      {/* outlines of the whole square / the L */}
      <Rc m={m} r={[0, 0, 7, 7]} stroke={INK} sw={sw} o={(s.sq ?? 0) * (1 - cut)} />
      {(s.l ?? 0) > 0 && <polygon points={lPts} fill="none" stroke={INK} strokeWidth={sw} strokeLinejoin="round" opacity={(s.l ?? 0) * (1 - cut)} />}
      <Rc m={m} r={[0, 0, 7, 4]} stroke={INK} sw={sw} o={cut} />
      {/* cut line */}
      {cut > 0 && cut < 1 && <line x1={cl[0]} y1={cl[1]} x2={cl[0] + (cr[0] - cl[0]) * cut} y2={cl[1]} stroke={C.red} strokeWidth={5} strokeDasharray="12 9" />}
      {/* row flashes + final outline */}
      {rows.map((r, i) => <Rc key={i} m={m} r={[0, i, 10, i + 1]} fill={C.green} fo={0.38 * r} o={r} />)}
      <Rc m={m} r={[0, 0, 10, 4]} stroke={C.green} sw={sw + 4} o={s.green ?? 0} />
    </g>
  );
};

// ---------- labels ----------

const colOf = (t: string) => t.split('').map((ch, i, a) => {
  if (ch === 'a') return VIO;
  if (ch === 'b') return AMB;
  if (ch === '²') {
    for (let j = i - 1; j >= 0; j--) if (a[j] === 'a') return VIO; else if (a[j] === 'b') return AMB;
  }
  return INK;
});

/** Text with a in violet and b in amber, ink everything else ("-" shown as a minus). */
export const AB: React.FC<{ p: Pt; t: string; size?: number; o?: number; anchor?: 'start' | 'middle' | 'end'; color?: string }> = ({ p, t, size = 52, o = 1, anchor = 'middle', color }) => {
  if (o <= 0) return null;
  const cs = colOf(t);
  return (
    <text x={p[0]} y={p[1]} opacity={o} fontFamily={ZH_FONT} fontWeight={900} fontSize={size} textAnchor={anchor} dominantBaseline="central" paintOrder="stroke" stroke={C.bg} strokeWidth={9} strokeLinejoin="round">
      {t.split('').map((ch, i) => <tspan key={i} fill={color ?? cs[i]}>{ch === '-' ? '−' : ch}</tspan>)}
    </text>
  );
};

/** Square bracket along pixel segment A-B bulging toward unit normal n, with the label beyond it. */
export const Dim: React.FC<{ A: Pt; B: Pt; n: Pt; t: string; size?: number; d?: number; o?: number; color?: string; gap?: number }> = ({ A, B, n, t, size = 50, d = 14, o = 1, color = '#7b8394', gap = 8 }) => {
  if (o <= 0) return null;
  const g0 = 8; // gap between the figure's edge and the bracket
  const A1: Pt = [A[0] + n[0] * g0, A[1] + n[1] * g0];
  const B1: Pt = [B[0] + n[0] * g0, B[1] + n[1] * g0];
  const A2: Pt = [A[0] + n[0] * (d + g0), A[1] + n[1] * (d + g0)];
  const B2: Pt = [B[0] + n[0] * (d + g0), B[1] + n[1] * (d + g0)];
  const M: Pt = [(A2[0] + B2[0]) / 2, (A2[1] + B2[1]) / 2];
  const M2: Pt = [M[0] + n[0] * d, M[1] + n[1] * d];
  const anchor = n[0] > 0.5 ? 'start' : n[0] < -0.5 ? 'end' : 'middle';
  const off = d + gap;
  const lp: Pt = [M[0] + n[0] * off + (anchor === 'middle' ? 0 : 0), M[1] + n[1] * off + (anchor === 'middle' ? n[1] * size * 0.5 : 0)];
  return (
    <g opacity={o}>
      <path d={`M ${A1[0]} ${A1[1]} L ${A2[0]} ${A2[1]} L ${B2[0]} ${B2[1]} L ${B1[0]} ${B1[1]} M ${M[0]} ${M[1]} L ${M2[0]} ${M2[1]}`} fill="none" stroke={color} strokeWidth={3} strokeLinecap="round" strokeLinejoin="round" />
      <AB p={lp} t={t} size={size} anchor={anchor} />
    </g>
  );
};

/** Dimension along a maths segment; n is the outward normal in SCREEN pixels (unit). */
export const DimM: React.FC<{ m: Map; a: Pt; b: Pt; n: Pt; t: string; size?: number; d?: number; o?: number; color?: string; gap?: number }> = ({ m, a, b, ...rest }) => <Dim A={m(a)} B={m(b)} {...rest} />;

/** Long bracket under a row of labels, its own label at the right end. */
export const DimWide: React.FC<{ A: Pt; B: Pt; t: string; size?: number; d?: number; o?: number }> = ({ A, B, t, size = 50, d = 12, o = 1 }) => {
  if (o <= 0) return null;
  const mx = (A[0] + B[0]) / 2;
  return (
    <g opacity={o}>
      <path d={`M ${A[0]} ${A[1]} L ${A[0]} ${A[1] + d} L ${B[0]} ${A[1] + d} L ${B[0]} ${A[1]} M ${mx} ${A[1] + d} L ${mx} ${A[1] + 2 * d}`} fill="none" stroke="#7b8394" strokeWidth={4} strokeLinecap="round" strokeLinejoin="round" />
      <AB p={[B[0] + 24, A[1] + d]} t={t} size={size} anchor="start" />
    </g>
  );
};

export const UP: Pt = [0, -1];
export const DOWN: Pt = [0, 1];
export const LEFT: Pt = [-1, 0];
export const RIGHT: Pt = [1, 0];
const rotN = (n: Pt, deg: number): Pt => {
  const th = (deg * Math.PI) / 180;
  return [n[0] * Math.cos(th) - n[1] * Math.sin(th), n[0] * Math.sin(th) + n[1] * Math.cos(th)];
};

/** R2's edges, riding with it: the old top edge (a-b), the old left edge (b). Text stays upright. */
export const R2Dims: React.FC<{ m?: Map; mv: number[]; o?: number; size?: number }> = ({ m = PM, mv, o = 1, size = 50 }) => {
  const rot = r2pose(mv).rot;
  const top = r2pt([0, 7], mv);
  const top1 = r2pt([4, 7], mv);
  const left0 = r2pt([0, 4], mv);
  const left1 = r2pt([0, 7], mv);
  return (
    <>
      <Dim A={m(top)} B={m(top1)} n={rotN(UP, rot)} t="a-b" size={size} o={o} />
      <Dim A={m(left0)} B={m(left1)} n={rotN(LEFT, rot)} t="b" size={size} o={o} />
    </>
  );
};

// ---------- panel rows with letter tags ----------

export type TT = { tex: string; color?: string; show?: number; tag?: { t: string; color: string; show?: number }; sub?: { t: string; color?: string; show?: number; size?: number }; hl?: number; strike?: number };
/** A formula row of separately styled tokens; a token may carry a small coloured tag above it (a / b). */
export const TRow: React.FC<{ x: number; y: number; toks: TT[]; size?: number; out?: number; center?: number }> = ({ x, y, toks, size = 60, out, center }) => {
  const f = useCurrentFrame();
  const fo = out === undefined ? 1 : 1 - ease(f, out, 10);
  if (fo <= 0) return null;
  return (
    <div style={{ position: 'absolute', left: center === undefined ? x : center - 1000, width: center === undefined ? undefined : 2000, top: y, display: 'flex', justifyContent: center === undefined ? undefined : 'center', alignItems: 'center', gap: 4, whiteSpace: 'nowrap', opacity: fo }}>
      {toks.map((t, i) => {
        const sh = t.show === undefined ? 1 : t.show;
        const hl = t.hl ?? 0;
        const st = t.strike ?? 0;
        return (
          <span key={i} style={{ position: 'relative', display: 'inline-block', padding: '2px 8px', borderRadius: 14, background: `rgba(12,194,129,${0.28 * hl})`, opacity: sh * (1 - 0.7 * st), transform: `translateY(${(1 - sh) * 20}px)` }}>
            <Tex tex={t.tex} size={size} color={t.color ?? C.ink} />
            {st > 0 && <span style={{ position: 'absolute', left: 4, top: '50%', height: 7, width: `calc(${st * 100}% - 8px)`, background: C.red, borderRadius: 4 }} />}
            {t.sub && (
              <span style={{ position: 'absolute', left: '50%', top: '100%', transform: 'translateX(-50%)', color: t.sub.color ?? C.muted, fontSize: t.sub.size ?? 48, fontWeight: 800, opacity: t.sub.show === undefined ? 1 : t.sub.show }}>{t.sub.t}</span>
            )}
            {t.tag && (
              <span style={{ position: 'absolute', left: '50%', top: -size * 0.62, transform: 'translateX(-50%)', background: t.tag.color, color: '#fff', borderRadius: 999, padding: '0 14px', fontSize: size * 0.5, fontWeight: 900, lineHeight: 1.25, opacity: t.tag.show === undefined ? 1 : t.tag.show }}>{t.tag.t}</span>
            )}
          </span>
        );
      })}
    </div>
  );
};

export const F = (f: number, a: number, d = 12) => ease(f, a, d);
export const FU = fadeUp;
